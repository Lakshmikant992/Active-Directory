const express = require('express');
const router = express.Router();
const AuditLog = require('../models/AuditLog');
const { authorize } = require('../middleware/auth');

// Get audit logs
router.get('/', authorize('Admin', 'IT Support'), async (req, res) => {
  try {
    const { page = 1, limit = 50, adminId, resourceType, action } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (adminId) filter.adminId = adminId;
    if (resourceType) filter.resourceType = resourceType;
    if (action) filter.action = action;

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AuditLog.countDocuments(filter);

    res.json({
      logs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// Get audit log by ID
router.get('/:logId', authorize('Admin', 'IT Support'), async (req, res) => {
  try {
    const log = await AuditLog.findById(req.params.logId);

    if (!log) {
      return res.status(404).json({ error: 'Audit log not found' });
    }

    res.json(log);
  } catch (err) {
    console.error('Error fetching audit log:', err);
    res.status(500).json({ error: 'Failed to fetch audit log' });
  }
});

// Export audit logs
router.get('/export/csv', authorize('Admin'), async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 });

    let csv = 'Admin ID,Admin Name,Action,Resource Type,Resource ID,Status,Timestamp\n';
    logs.forEach(log => {
      csv += `${log.adminId},${log.adminName},${log.action},${log.resourceType},${log.resourceId},${log.status},${log.timestamp}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
    res.send(csv);
  } catch (err) {
    console.error('Error exporting audit logs:', err);
    res.status(500).json({ error: 'Failed to export audit logs' });
  }
});

module.exports = router;
