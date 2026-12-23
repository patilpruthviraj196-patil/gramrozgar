const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// PUT /api/farmers/profile
router.put('/profile', protect, authorize('farmer'), async (req, res) => {
  try {
    const { farm_size_acres, crops, land_location, lat, lng } = req.body;
    await pool.query(
      'UPDATE farmers SET farm_size_acres=?, crops=?, land_location=?, lat=?, lng=? WHERE user_id=?',
      [
        farm_size_acres !== '' && farm_size_acres != null ? Number(farm_size_acres) : null,
        crops ? JSON.stringify(crops) : null,
        land_location || null,
        lat != null && lat !== '' ? Number(lat) : null,
        lng != null && lng !== '' ? Number(lng) : null,
        req.user.id,
      ]
    );
    res.json({ success: true, message: 'Farmer profile updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/farmers/my/dashboard
router.get('/my/dashboard', protect, authorize('farmer'), async (req, res) => {
  try {
    const [[posted]] = await pool.query("SELECT COUNT(*) as total FROM jobs WHERE farmer_id=?", [req.user.id]);
    const [[open]] = await pool.query("SELECT COUNT(*) as total FROM jobs WHERE farmer_id=? AND status='open'", [req.user.id]);
    const [[completed]] = await pool.query("SELECT COUNT(*) as total FROM jobs WHERE farmer_id=? AND status='completed'", [req.user.id]);
    const [[pending]] = await pool.query("SELECT COUNT(*) as total FROM bookings WHERE farmer_id=? AND status='pending'", [req.user.id]);
    const [[totalSpent]] = await pool.query("SELECT COALESCE(SUM(amount),0) as total FROM earnings e JOIN bookings b ON e.booking_id=b.id WHERE b.farmer_id=? AND e.status='paid'", [req.user.id]);
    const [recentJobs] = await pool.query(
      `SELECT j.*, (SELECT COUNT(*) FROM bookings b WHERE b.job_id=j.id) as applications FROM jobs j WHERE j.farmer_id=? ORDER BY j.created_at DESC LIMIT 5`, [req.user.id]
    );
    const [recentBookings] = await pool.query(
      `SELECT b.*, j.title, j.work_type, uw.name as worker_name, uw.phone as worker_phone, t.name as team_name
       FROM bookings b JOIN jobs j ON b.job_id=j.id LEFT JOIN users uw ON b.worker_id=uw.id LEFT JOIN teams t ON b.team_id=t.id
       WHERE b.farmer_id=? ORDER BY b.created_at DESC LIMIT 5`, [req.user.id]
    );
    const [[farmerInfo]] = await pool.query('SELECT * FROM farmers WHERE user_id=?', [req.user.id]);
    res.json({
      success: true,
      stats: { totalPosted: posted.total, openJobs: open.total, completedJobs: completed.total, pendingBookings: pending.total, totalSpent: totalSpent.total },
      recentJobs, recentBookings, farmerInfo,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/farmers/:id
router.get('/:id', async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid farmer ID' });
    }
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.phone, u.village, u.district, u.profile_photo, f.*
       FROM users u JOIN farmers f ON u.id=f.user_id WHERE u.id=? AND u.is_active=1`, [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Farmer not found' });
    const [recentJobs] = await pool.query(
      'SELECT id, title, work_type, status, wage_per_day, work_date FROM jobs WHERE farmer_id=? ORDER BY created_at DESC LIMIT 5', [req.params.id]
    );
    res.json({ success: true, farmer: rows[0], recentJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
