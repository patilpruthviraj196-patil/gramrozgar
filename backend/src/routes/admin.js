const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [[users]] = await pool.query('SELECT COUNT(*) as total FROM users WHERE is_active=1');
    const [[workers]] = await pool.query("SELECT COUNT(*) as total FROM users WHERE role IN ('worker','team_leader') AND is_active=1");
    const [[farmers]] = await pool.query("SELECT COUNT(*) as total FROM users WHERE role='farmer' AND is_active=1");
    const [[teams]] = await pool.query('SELECT COUNT(*) as total FROM teams WHERE is_active=1');
    const [[jobs]] = await pool.query("SELECT COUNT(*) as total FROM jobs WHERE status='open'");
    const [[completedJobs]] = await pool.query("SELECT COUNT(*) as total FROM jobs WHERE status='completed'");
    const [[bookings]] = await pool.query('SELECT COUNT(*) as total FROM bookings');
    const [[complaints]] = await pool.query("SELECT COUNT(*) as total FROM complaints WHERE status='pending'");
    const [[revenue]] = await pool.query("SELECT COALESCE(SUM(amount),0) as total FROM earnings WHERE status='paid' AND MONTH(earnings_date)=MONTH(CURDATE())");

    // Jobs by type
    const [jobsByType] = await pool.query('SELECT work_type, COUNT(*) as count FROM jobs GROUP BY work_type ORDER BY count DESC');
    // Users by role
    const [usersByRole] = await pool.query('SELECT role, COUNT(*) as count FROM users WHERE is_active=1 GROUP BY role');
    // Recent activity
    const [recentJobs] = await pool.query(
      `SELECT j.id, j.title, j.work_type, j.status, j.created_at, u.name as farmer_name FROM jobs j JOIN users u ON j.farmer_id=u.id ORDER BY j.created_at DESC LIMIT 10`
    );
    const [recentUsers] = await pool.query('SELECT id, name, role, village, created_at FROM users ORDER BY created_at DESC LIMIT 10');

    res.json({
      success: true,
      stats: { users: users.total, workers: workers.total, farmers: farmers.total, teams: teams.total, openJobs: jobs.total, completedJobs: completedJobs.total, bookings: bookings.total, pendingComplaints: complaints.total, monthlyRevenue: revenue.total },
      jobsByType, usersByRole, recentJobs, recentUsers,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role, village, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];
    if (role) { where.push('role=?'); params.push(role); }
    if (village) { where.push('village LIKE ?'); params.push(`%${village}%`); }
    if (search) { where.push('(name LIKE ? OR phone LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [users] = await pool.query(
      `SELECT id, name, phone, role, village, district, language, is_active, is_verified, last_login, created_at FROM users ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);
    res.json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/admin/users/:id/status
router.put('/users/:id/status', async (req, res) => {
  try {
    const { is_active } = req.body;
    await pool.query('UPDATE users SET is_active=? WHERE id=?', [is_active ? 1 : 0, req.params.id]);
    res.json({ success: true, message: `User ${is_active ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/admin/users/:id/verify
router.put('/users/:id/verify', async (req, res) => {
  try {
    await pool.query('UPDATE users SET is_verified=1 WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'User verified' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/jobs
router.get('/jobs', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = status ? 'WHERE j.status=?' : '';
    const params = status ? [status] : [];
    const [jobs] = await pool.query(
      `SELECT j.*, u.name as farmer_name, u.phone as farmer_phone FROM jobs j JOIN users u ON j.farmer_id=u.id ${where} ORDER BY j.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM jobs j ${where}`, params);
    res.json({ success: true, jobs, total });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/analytics
router.get('/analytics', async (req, res) => {
  try {
    // Jobs per week (last 8 weeks)
    const [jobsWeekly] = await pool.query(
      `SELECT YEARWEEK(created_at,1) as week, COUNT(*) as count FROM jobs GROUP BY week ORDER BY week DESC LIMIT 8`
    );
    // Avg wages by skill
    const [avgWages] = await pool.query(
      `SELECT skill_category, AVG(daily_wage) as avg_wage FROM worker_profiles GROUP BY skill_category ORDER BY avg_wage DESC`
    );
    // Available vs busy workers
    const [workerStatus] = await pool.query(
      `SELECT availability_status, COUNT(*) as count FROM worker_profiles GROUP BY availability_status`
    );
    // Village-wise worker count
    const [villageWorkers] = await pool.query(
      `SELECT u.village, COUNT(*) as workers FROM users u WHERE u.role IN ('worker','team_leader') AND u.is_active=1 GROUP BY u.village ORDER BY workers DESC LIMIT 10`
    );
    res.json({ success: true, jobsWeekly, avgWages, workerStatus, villageWorkers });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/admin/jobs/:id
router.delete('/jobs/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM jobs WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
