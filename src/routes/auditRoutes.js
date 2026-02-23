const express = require('express');
const router = express.Router();
const AuditLog = require('../models/AuditLog');

// View all audit logs with pagination
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;
        const offset = (page - 1) * limit;

        const { count, rows: logs } = await AuditLog.findAndCountAll({
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        const totalPages = Math.ceil(count / limit);

        res.render('audit-logs', {
            title: 'Audit Logs',
            logs,
            currentPage: page,
            totalPages,
            error: null
        });
    } catch (error) {
        console.error(error);
        res.render('audit-logs', {
            title: 'Audit Logs',
            logs: [],
            currentPage: 1,
            totalPages: 1,
            error: 'Failed to load audit logs.'
        });
    }
});

module.exports = router;
