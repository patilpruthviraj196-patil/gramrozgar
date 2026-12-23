const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// POST /api/complaints
router.post('/', protect, async (req, res) => {
  try {
    const { accused_id, booking_id, type, title, description } = req.body;
    const validTypes = ['fraud', 'fake_worker', 'fake_farmer', 'payment_issue', 'harassment', 'other'];
    if (!type || !validTypes.includes(type) || !title || !description) {
      return res.status(400).json({ success: false, message: 'Valid type, title and description required' });
    }
    const [result] = await pool.query(
      'INSERT INTO complaints (complainant_id, accused_id, booking_id, type, title, description) VALUES (?,?,?,?,?,?)',
      [req.user.id, accused_id ? Number(accused_id) : null, booking_id ? Number(booking_id) : null, type, String(title).trim(), String(description).trim()]
    );
    // Notify admin
    const [admins] = await pool.query('SELECT id FROM users WHERE role="admin"');
    const notifs = admins.map(a => [a.id, 'New Complaint Filed', `${req.user.name} filed a ${type} complaint: ${title}`, 'complaint', result.insertId, 'complaint']);
    if (notifs.length) await pool.query('INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES ?', [notifs]);
    res.status(201).json({ success: true, message: 'Complaint filed successfully', complaintId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/complaints/my
router.get('/my', protect, async (req, res) => {
  try {
    const [complaints] = await pool.query(
      `SELECT c.*, u.name as accused_name FROM complaints c LEFT JOIN users u ON c.accused_id=u.id WHERE c.complainant_id=? ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, complaints });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/complaints - Admin: all complaints
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];
    if (status) { where.push('c.status=?'); params.push(status); }
    if (type) { where.push('c.type=?'); params.push(type); }
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [complaints] = await pool.query(
      `SELECT c.*, uc.name as complainant_name, ua.name as accused_name
       FROM complaints c JOIN users uc ON c.complainant_id=uc.id LEFT JOIN users ua ON c.accused_id=ua.id
       ${whereClause} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM complaints c ${whereClause}`, params);
    res.json({ success: true, complaints, total });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/complaints/:id/resolve - Admin resolve
router.put('/:id/resolve', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, admin_notes } = req.body;
    const validStatuses = ['pending', 'under_review', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid complaint status' });
    }
    const resolvedAt = ['resolved', 'rejected'].includes(status) ? new Date() : null;
    await pool.query(
      'UPDATE complaints SET status=?, admin_notes=?, resolved_at=? WHERE id=?',
      [status, admin_notes || null, resolvedAt, req.params.id]
    );
    res.json({ success: true, message: 'Complaint updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
