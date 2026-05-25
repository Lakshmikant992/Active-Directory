const express = require('express');
const router = express.Router();
const ldapService = require('../services/ldap');

// Demo OUs structure
const demoOUs = [
  {
    name: 'Sales',
    description: 'Sales department',
    userCount: 2,
    users: ['jsmith', 'mdavis']
  },
  {
    name: 'Engineering',
    description: 'Engineering and development team',
    userCount: 1,
    users: ['rwilson']
  },
  {
    name: 'HR',
    description: 'Human Resources',
    userCount: 0,
    users: []
  }
];

// Get OU structure
router.get('/', async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // Return demo OUs
      return res.json(demoOUs);
    }

    const ous = await ldapService.getOUStructure(process.env.LDAP_BASE_DN);
    res.json(ous);
  } catch (err) {
    console.error('Error fetching OUs:', err);
    res.status(500).json({ error: 'Failed to fetch OUs' });
  }
});

// Get users in OU
router.get('/:ouName/users', async (req, res) => {
  try {
    // Check if LDAP is configured
    if (!process.env.LDAP_URL) {
      // Return demo users in OU
      const ou = demoOUs.find(o => o.name === req.params.ouName);
      if (!ou) {
        return res.status(404).json({ error: 'OU not found' });
      }
      
      // For demo, return mock users
      const demoUsers = [
        { uid: 'jsmith', cn: 'John Smith', mail: 'john.smith@company.com' },
        { uid: 'mdavis', cn: 'Mary Davis', mail: 'mary.davis@company.com' },
        { uid: 'rwilson', cn: 'Robert Wilson', mail: 'robert.wilson@company.com' }
      ];
      
      const usersInOU = demoUsers.filter(u => ou.users.includes(u.uid));
      return res.json(usersInOU);
    }

    const ouDN = `ou=${req.params.ouName},${process.env.LDAP_BASE_DN}`;
    const filter = '(objectClass=inetOrgPerson)';
    const users = await ldapService.search(ouDN, filter, ['uid', 'cn', 'mail']);

    res.json(users);
  } catch (err) {
    console.error('Error fetching users in OU:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
