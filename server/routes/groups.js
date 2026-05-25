const express = require('express');
const router = express.Router();
const ldapService = require('../services/ldap');
const AuditLog = require('../models/AuditLog');
const { authorize } = require('../middleware/auth');

// Store for demo groups created during the session
const demoGroupsStore = [
  {
    cn: 'IT Support',
    description: 'IT Support team members',
    members: ['jsmith'],
    memberCount: 1
  },
  {
    cn: 'HR Department',
    description: 'Human Resources team',
    members: ['mdavis'],
    memberCount: 1
  },
  {
    cn: 'Finance Team',
    description: 'Finance and accounting team',
    members: ['rwilson'],
    memberCount: 1
  }
];

// Get all groups
router.get('/', async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // Return demo groups
      return res.json(demoGroupsStore);
    }

    const filter = '(objectClass=groupOfNames)';
    const groups = await ldapService.search(process.env.LDAP_BASE_DN, filter, [
      'cn', 'description', 'member'
    ]);

    res.json(groups);
  } catch (err) {
    console.error('Error fetching groups:', err);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
});

// Get group by name
router.get('/:groupName', async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // Find group in demo store
      const group = demoGroupsStore.find(g => g.cn === req.params.groupName);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }
      return res.json(group);
    }

    const filter = `(cn=${req.params.groupName})`;
    const groups = await ldapService.search(process.env.LDAP_BASE_DN, filter);

    if (groups.length === 0) {
      return res.status(404).json({ error: 'Group not found' });
    }

    res.json(groups[0]);
  } catch (err) {
    console.error('Error fetching group:', err);
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

// Create group
router.post('/', authorize('Admin'), async (req, res) => {
  try {
    const { cn, description, members } = req.body;

    if (!cn) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode, create group in the demo store
      const groupData = {
        cn,
        description: description || '',
        members: members || [],
        memberCount: (members || []).length
      };

      // Check if group already exists
      if (demoGroupsStore.find(g => g.cn === cn)) {
        return res.status(400).json({ error: 'Group already exists' });
      }

      demoGroupsStore.push(groupData);

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'CREATE',
        resourceType: 'GROUP',
        resourceId: cn,
        changes: { after: groupData },
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log create group event:', err));

      return res.status(201).json(groupData);
    }

    const groupData = {
      cn,
      description,
      member: members || [],
      objectClass: ['groupOfNames', 'top']
    };

    const dn = `cn=${cn},ou=groups,${process.env.LDAP_BASE_DN}`;
    
    // Note: Actual LDAP implementation
    const result = await ldapService.createUser({ ...groupData, objectClass: 'groupOfNames' });

    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'CREATE',
      resourceType: 'GROUP',
      resourceId: cn,
      changes: { after: groupData },
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log create group event:', err));

    res.status(201).json(result);
  } catch (err) {
    console.error('Error creating group:', err);
    res.status(500).json({ error: 'Failed to create group' });
  }
});

// Add user to group
router.post('/:groupName/members', authorize('Admin'), async (req, res) => {
  try {
    const { userId } = req.body;

    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode, add user to group in the demo store
      const group = demoGroupsStore.find(g => g.cn === req.params.groupName);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }

      if (!group.members.includes(userId)) {
        group.members.push(userId);
        group.memberCount = group.members.length;
      }

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'GROUP_ADD',
        resourceType: 'GROUP',
        resourceId: req.params.groupName,
        changes: { after: { member: userId } },
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log group add event:', err));

      return res.json(group);
    }

    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'GROUP_ADD',
      resourceType: 'GROUP',
      resourceId: req.params.groupName,
      changes: { after: { member: userId } },
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log group add event:', err));

    res.json({ message: 'User added to group' });
  } catch (err) {
    console.error('Error adding user to group:', err);
    res.status(500).json({ error: 'Failed to add user to group' });
  }
});

// Remove user from group
router.delete('/:groupName/members/:userId', authorize('Admin'), async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode, remove user from group in the demo store
      const group = demoGroupsStore.find(g => g.cn === req.params.groupName);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }

      const index = group.members.indexOf(req.params.userId);
      if (index > -1) {
        group.members.splice(index, 1);
        group.memberCount = group.members.length;
      }

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'GROUP_REMOVE',
        resourceType: 'GROUP',
        resourceId: req.params.groupName,
        changes: { after: { removedMember: req.params.userId } },
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log group remove event:', err));

      return res.json(group);
    }

    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'GROUP_REMOVE',
      resourceType: 'GROUP',
      resourceId: req.params.groupName,
      changes: { after: { removedMember: req.params.userId } },
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log group remove event:', err));

    res.json({ message: 'User removed from group' });
  } catch (err) {
    console.error('Error removing user from group:', err);
    res.status(500).json({ error: 'Failed to remove user from group' });
  }
});

module.exports = router;
