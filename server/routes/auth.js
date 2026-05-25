const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const ldapService = require('../services/ldap');
const AuditLog = require('../models/AuditLog');

// Demo credentials for testing (can be disabled by setting DEMO_MODE=false)
const DEMO_USERS = {
  'admin': { password: 'admin123', role: 'Admin' },
  'ituser': { password: 'ituser123', role: 'IT Support' },
  'viewer': { password: 'viewer123', role: 'Viewer' }
};

// Initialize LDAP on startup
(async () => {
  try {
    await ldapService.connect();
    await ldapService.bind();
  } catch (err) {
    console.error('LDAP initialization error:', err);
  }
})();

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    let user;
    let role = 'Viewer';
    let authMethod = 'ldap';

    // Check demo mode first
    if (process.env.DEMO_MODE !== 'false' && DEMO_USERS[username]) {
      if (DEMO_USERS[username].password === password) {
        user = { dn: `cn=${username},dc=demo,dc=local` };
        role = DEMO_USERS[username].role;
        authMethod = 'demo';
      } else {
        return res.status(401).json({ error: 'Authentication failed: Invalid credentials' });
      }
    } else {
      // Authenticate against LDAP
      user = await ldapService.authenticate(username, password);
      // Determine role (default: Viewer, can be customized based on LDAP groups)
      role = 'Viewer'; // In production, check LDAP groups
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: username, role, dn: user.dn },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );

    // Log successful login (fire and forget - don't block on audit logging)
    AuditLog.create({
      adminId: username,
      adminName: username,
      action: 'LOGIN',
      resourceType: 'USER',
      resourceId: username,
      status: 'SUCCESS',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    }).catch(err => console.error('Failed to log login event:', err));

    res.json({
      token,
      user: { username, role },
      expiresIn: '24h'
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(401).json({ error: 'Authentication failed: Invalid credentials' });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// Verify token endpoint
router.post('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (err) {
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
});

module.exports = router;
