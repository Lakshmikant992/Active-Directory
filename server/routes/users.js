const express = require('express');
const router = express.Router();
const ldapService = require('../services/ldap');
const AuditLog = require('../models/AuditLog');
const { authorize } = require('../middleware/auth');

// Store for demo users created during the session
const demoUsersStore = [
  {
    uid: 'jsmith',
    cn: 'John Smith',
    mail: 'john.smith@company.com',
    department: 'IT',
    telephoneNumber: '555-0001'
  },
  {
    uid: 'mdavis',
    cn: 'Mary Davis',
    mail: 'mary.davis@company.com',
    department: 'HR',
    telephoneNumber: '555-0002'
  },
  {
    uid: 'rwilson',
    cn: 'Robert Wilson',
    mail: 'robert.wilson@company.com',
    department: 'Finance',
    telephoneNumber: '555-0003'
  }
];

// Get all users
router.get('/', async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // Return demo users (including any created during this session)
      return res.json(demoUsersStore);
    }

    const filter = '(objectClass=inetOrgPerson)';
    const users = await ldapService.search(process.env.LDAP_BASE_DN, filter, [
      'uid', 'cn', 'mail', 'telephoneNumber', 'department', 'employeeNumber'
    ]);

    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Search users
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const filter = `(|(uid=*${query}*)(cn=*${query}*)(mail=*${query}*))`;
    const users = await ldapService.search(process.env.LDAP_BASE_DN, filter, [
      'uid', 'cn', 'mail', 'department'
    ]);

    res.json(users);
  } catch (err) {
    console.error('Error searching users:', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Get user by ID
router.get('/:userId', async (req, res) => {
  try {
    const filter = `(uid=${req.params.userId})`;
    const users = await ldapService.search(process.env.LDAP_BASE_DN, filter);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create user
router.post('/', authorize('Admin'), async (req, res) => {
  try {
    const { uid, cn, mail, telephoneNumber, department } = req.body;

    if (!uid || !cn) {
      return res.status(400).json({ error: 'Username and Full Name are required' });
    }

    const userData = {
      uid,
      cn,
      mail,
      telephoneNumber,
      department,
      objectClass: ['inetOrgPerson', 'organizationalPerson', 'person', 'top']
    };

    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode without LDAP, create and store the user
      const mockUser = {
        uid,
        cn,
        mail,
        department,
        telephoneNumber: '',
        dn: `uid=${uid},dc=demo,dc=local`,
        created: true,
        isDemoUser: true
      };

      // Add to demo store if not already exists
      if (!demoUsersStore.find(u => u.uid === uid)) {
        demoUsersStore.push(mockUser);
      }

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'CREATE',
        resourceType: 'USER',
        resourceId: uid,
        resourceName: cn,
        changes: { after: userData },
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log create user event:', err));

      return res.status(201).json(mockUser);
    }

    const result = await ldapService.createUser(userData);

    // Log audit (non-blocking)
    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'CREATE',
      resourceType: 'USER',
      resourceId: uid,
      resourceName: cn,
      changes: { after: userData },
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log create user event:', err));

    res.status(201).json(result);
  } catch (err) {
    console.error('Error creating user:', err);
    
    // Log audit failure (non-blocking)
    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'CREATE',
      resourceType: 'USER',
      resourceId: req.body.uid,
      status: 'FAILED',
      errorMessage: err.message
    }).catch(err => console.error('Failed to log audit event:', err));

    res.status(500).json({ error: 'Failed to create user: ' + err.message });
  }
});

// Update user
router.put('/:userId', authorize('Admin'), async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode, update the user in the demo store
      const userIndex = demoUsersStore.findIndex(u => u.uid === req.params.userId);
      if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      const oldUser = demoUsersStore[userIndex];
      const updatedUser = {
        ...oldUser,
        ...req.body
      };
      
      demoUsersStore[userIndex] = updatedUser;

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'UPDATE',
        resourceType: 'USER',
        resourceId: req.params.userId,
        changes: { before: oldUser, after: updatedUser },
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log update user event:', err));

      return res.json(updatedUser);
    }

    const filter = `(uid=${req.params.userId})`;
    const users = await ldapService.search(process.env.LDAP_BASE_DN, filter);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const dn = users[0].dn;
    const updatedUser = await ldapService.modifyUser(dn, req.body);

    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'UPDATE',
      resourceType: 'USER',
      resourceId: req.params.userId,
      changes: { before: users[0], after: req.body },
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log update user event:', err));

    res.json(updatedUser);
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/:userId', authorize('Admin'), async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // In demo mode, remove user from the demo store
      const userIndex = demoUsersStore.findIndex(u => u.uid === req.params.userId);
      if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      const deletedUser = demoUsersStore[userIndex];
      demoUsersStore.splice(userIndex, 1);

      // Log audit (non-blocking)
      AuditLog.create({
        adminId: req.user.userId,
        adminName: req.user.userId,
        action: 'DELETE',
        resourceType: 'USER',
        resourceId: req.params.userId,
        resourceName: deletedUser.cn,
        status: 'SUCCESS'
      }).catch(err => console.error('Failed to log delete user event:', err));

      return res.json({ message: 'User deleted' });
    }

    const filter = `(uid=${req.params.userId})`;
    const users = await ldapService.search(process.env.LDAP_BASE_DN, filter);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const dn = users[0].dn;
    await ldapService.deleteUser(dn);

    AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'DELETE',
      resourceType: 'USER',
      resourceId: req.params.userId,
      status: 'SUCCESS'
    }).catch(err => console.error('Failed to log delete user event:', err));

    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Reset password (placeholder)
router.post('/:userId/reset-password', authorize('Admin'), async (req, res) => {
  try {
    await AuditLog.create({
      adminId: req.user.userId,
      adminName: req.user.userId,
      action: 'RESET_PASSWORD',
      resourceType: 'USER',
      resourceId: req.params.userId,
      status: 'SUCCESS'
    });

    res.json({ message: 'Password reset link sent to user' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

module.exports = router;
