const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// GET /api/workers - Search workers with filters
router.get('/', async (req, res) => {
  try {
    const { skill, village, availability, minWage, maxWage, minRating, experience, sort = 'rating', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = ['u.is_active = 1', 'u.role IN ("worker","team_leader")'];
    const params = [];
    if (skill) { where.push('wp.skill_category = ?'); params.push(skill); }
    if (village) { where.push('u.village LIKE ?'); params.push(`%${village}%`); }
    if (availability) { where.push('wp.availability_status = ?'); params.push(availability); }
    if (minWage) { where.push('wp.daily_wage >= ?'); params.push(minWage); }
    if (maxWage) { where.push('wp.daily_wage <= ?'); params.push(maxWage); }
    if (minRating) { where.push('wp.avg_rating >= ?'); params.push(minRating); }
    if (experience) { where.push('wp.experience_years >= ?'); params.push(experience); }

    const orderMap = { rating: 'wp.avg_rating DESC', wage_asc: 'wp.daily_wage ASC', wage_desc: 'wp.daily_wage DESC', experience: 'wp.experience_years DESC', jobs: 'wp.total_jobs_completed DESC' };
    const orderBy = orderMap[sort] || 'wp.avg_rating DESC';

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [workers] = await pool.query(
      `SELECT u.id, u.name, u.phone, u.village, u.district, u.profile_photo,
              wp.age, wp.gender, wp.experience_years, wp.skill_category, wp.secondary_skills,
              wp.daily_wage, wp.availability_status, wp.availability_note, wp.avg_rating,
              wp.total_ratings, wp.total_jobs_completed, wp.reliability_score,
              wp.languages_spoken, wp.bio, wp.is_team_member, wp.team_id
       FROM users u JOIN worker_profiles wp ON u.id = wp.user_id
       ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM users u JOIN worker_profiles wp ON u.id = wp.user_id ${whereClause}`, params
    );
    res.json({ success: true, workers, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/workers/profile - Update worker profile
router.put('/profile', protect, authorize('worker', 'team_leader'), async (req, res) => {
  try {
    const { age, gender, experience_years, skill_category, daily_wage, languages_spoken, bio, secondary_skills } = req.body;
    await pool.query(
      `UPDATE worker_profiles SET age=?, gender=?, experience_years=?, skill_category=?, daily_wage=?, languages_spoken=?, bio=?, secondary_skills=? WHERE user_id=?`,
      [
        age !== '' && age != null ? Number(age) : null,
        gender || 'male',
        experience_years !== '' && experience_years != null ? Number(experience_years) : 0,
        skill_category || 'general',
        daily_wage !== '' && daily_wage != null ? Number(daily_wage) : 0,
        languages_spoken ? JSON.stringify(languages_spoken) : null,
        bio || null,
        secondary_skills ? JSON.stringify(secondary_skills) : null,
        req.user.id,
      ]
    );
    res.json({ success: true, message: 'Worker profile updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/workers/availability - Update availability
router.put('/availability', protect, authorize('worker', 'team_leader'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['available_today', 'available_tomorrow', 'busy', 'out_of_village'];
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    await pool.query('UPDATE worker_profiles SET availability_status=?, availability_note=? WHERE user_id=?', [status, note || '', req.user.id]);
    await pool.query('INSERT INTO availability_logs (worker_id, status, note) VALUES (?, ?, ?)', [req.user.id, status, note || '']);
    // Update team available count if worker is in a team
    const [wp] = await pool.query('SELECT team_id FROM worker_profiles WHERE user_id=?', [req.user.id]);
    if (wp[0]?.team_id) {
      await pool.query(
        `UPDATE teams SET available_workers = (SELECT COUNT(*) FROM worker_profiles wp JOIN team_members tm ON wp.user_id = tm.worker_id WHERE tm.team_id = ? AND tm.is_active = 1 AND wp.availability_status = 'available_today') WHERE id=?`,
        [wp[0].team_id, wp[0].team_id]
      );
    }
    res.json({ success: true, message: 'Availability updated', status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/workers/my/history - Work history
router.get('/my/history', protect, authorize('worker', 'team_leader'), async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, j.title, j.work_type, j.village, j.wage_per_day, u.name as farmer_name
       FROM bookings b JOIN jobs j ON b.job_id = j.id JOIN users u ON b.farmer_id = u.id
       WHERE b.worker_id = ? ORDER BY b.created_at DESC LIMIT 50`, [req.user.id]
    );
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/workers/my/availability-log
router.get('/my/availability-log', protect, authorize('worker', 'team_leader'), async (req, res) => {
  try {
    const [logs] = await pool.query('SELECT * FROM availability_logs WHERE worker_id=? ORDER BY logged_at DESC LIMIT 30', [req.user.id]);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/workers/availability/stats - Overall availability stats
router.get('/availability/stats', async (req, res) => {
  try {
    const { village } = req.query;
    let where = "u.is_active=1 AND u.role IN ('worker','team_leader')";
    const params = [];
    if (village) { where += ' AND u.village=?'; params.push(village); }
    const [stats] = await pool.query(
      `SELECT wp.availability_status, COUNT(*) as count
       FROM worker_profiles wp JOIN users u ON wp.user_id = u.id
       WHERE ${where} GROUP BY wp.availability_status`, params
    );
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/workers/:id
router.get('/:id', async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid worker ID' });
    }
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.phone, u.village, u.district, u.profile_photo, u.language,
              wp.*, t.name as team_name
       FROM users u 
       JOIN worker_profiles wp ON u.id = wp.user_id
       LEFT JOIN teams t ON wp.team_id = t.id
       WHERE u.id = ? AND u.is_active = 1`, [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Worker not found' });
    const [ratings] = await pool.query(
      `SELECT r.*, u.name as rater_name FROM ratings r 
       JOIN users u ON r.rater_id = u.id 
       WHERE r.ratee_id = ? AND r.ratee_type = 'worker' ORDER BY r.created_at DESC LIMIT 10`, [req.params.id]
    );
    res.json({ success: true, worker: rows[0], ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
