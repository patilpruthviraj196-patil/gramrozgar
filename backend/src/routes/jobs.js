const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// GET /api/jobs - List/search jobs
router.get('/', async (req, res) => {
  try {
    const { work_type, village, is_emergency, crop_type, minWage, maxWage, status = 'open', sort = 'date', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = ['j.status = ?'];
    const params = [status];
    if (work_type) { where.push('j.work_type = ?'); params.push(work_type); }
    if (village) { where.push('j.village LIKE ?'); params.push(`%${village}%`); }
    if (is_emergency) { where.push('j.is_emergency = ?'); params.push(is_emergency === 'true' ? 1 : 0); }
    if (crop_type) { where.push('j.crop_type = ?'); params.push(crop_type); }
    if (minWage) { where.push('j.wage_per_day >= ?'); params.push(minWage); }
    if (maxWage) { where.push('j.wage_per_day <= ?'); params.push(maxWage); }

    const orderMap = { date: 'j.work_date ASC', wage_desc: 'j.wage_per_day DESC', wage_asc: 'j.wage_per_day ASC', newest: 'j.created_at DESC' };
    const orderBy = orderMap[sort] || 'j.work_date ASC';

    const whereClause = 'WHERE ' + where.join(' AND ');
    const [jobs] = await pool.query(
      `SELECT j.*, u.name as farmer_name, u.village as farmer_village, u.phone as farmer_phone
       FROM jobs j JOIN users u ON j.farmer_id = u.id
       ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM jobs j JOIN users u ON j.farmer_id = u.id ${whereClause}`, params);
    res.json({ success: true, jobs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/jobs/emergency
router.get('/emergency', async (req, res) => {
  try {
    const [jobs] = await pool.query(
      `SELECT j.*, u.name as farmer_name, u.phone as farmer_phone, u.village as farmer_village
       FROM jobs j JOIN users u ON j.farmer_id = u.id
       WHERE j.is_emergency = 1 AND j.status = 'open' ORDER BY j.created_at DESC LIMIT 10`
    );
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/jobs/my & /api/jobs/my/posted - Farmer's own jobs
const getMyJobsHandler = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `SELECT j.*, (SELECT COUNT(*) FROM bookings b WHERE b.job_id = j.id) as total_applications
                 FROM jobs j WHERE j.farmer_id = ?`;
    const params = [req.user.id];
    if (status) {
      query += ' AND j.status = ?';
      params.push(status);
    }
    query += ' ORDER BY j.created_at DESC';
    const [jobs] = await pool.query(query, params);
    res.json({ success: true, jobs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

router.get('/my', protect, authorize('farmer'), getMyJobsHandler);
router.get('/my/posted', protect, authorize('farmer'), getMyJobsHandler);

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID' });
    }
    const [jobs] = await pool.query(
      `SELECT j.*, u.name as farmer_name, u.phone as farmer_phone, u.village as farmer_village, f.avg_rating as farmer_rating
       FROM jobs j JOIN users u ON j.farmer_id = u.id LEFT JOIN farmers f ON j.farmer_id = f.user_id
       WHERE j.id = ?`, [req.params.id]
    );
    if (!jobs.length) return res.status(404).json({ success: false, message: 'Job not found' });
    await pool.query('UPDATE jobs SET views_count = views_count + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, job: jobs[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/jobs - Post a job
router.post('/', protect, authorize('farmer'), async (req, res) => {
  try {
    const { title, work_type, description, village, district, workers_needed, wage_per_day, work_date, work_time, duration_days, is_emergency, crop_type, season, requires_team, team_id } = req.body;
    if (!title || !work_type || !wage_per_day || !work_date) {
      return res.status(400).json({ success: false, message: 'Title, work type, wage and date are required' });
    }
    const safeVillage = village || req.user.village || '';
    const safeDistrict = district || req.user.district || '';
    const [result] = await pool.query(
      `INSERT INTO jobs (farmer_id, title, work_type, description, village, district, workers_needed, wage_per_day, work_date, work_time, duration_days, is_emergency, crop_type, season, requires_team, team_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(title).trim(),
        work_type,
        description || null,
        safeVillage,
        safeDistrict,
        Number(workers_needed) || 1,
        Number(wage_per_day),
        work_date,
        work_time || '06:00:00',
        Number(duration_days) || 1,
        is_emergency ? 1 : 0,
        crop_type || null,
        season || 'kharif',
        requires_team ? 1 : 0,
        team_id || null,
      ]
    );
    await pool.query('UPDATE farmers SET total_jobs_posted = total_jobs_posted + 1 WHERE user_id = ?', [req.user.id]);

    if (is_emergency) {
      // Send notifications to available workers in same village
      const [availWorkers] = await pool.query(
        `SELECT u.id FROM users u JOIN worker_profiles wp ON u.id = wp.user_id
         WHERE u.village = ? AND wp.availability_status = 'available_today' AND u.role IN ('worker','team_leader')`,
        [safeVillage]
      );
      if (availWorkers.length) {
        const notifValues = availWorkers.map(w => [w.id, '🚨 Emergency Job Alert', `URGENT: ${title} in ${safeVillage}. ₹${wage_per_day}/day. Apply NOW!`, 'emergency_alert', result.insertId, 'job']);
        if (notifValues.length) {
          await pool.query('INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES ?', [notifValues]);
        }
      }
    }

    res.status(201).json({ success: true, message: 'Job posted successfully', jobId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/jobs/:id/status
router.put('/:id/status', protect, authorize('farmer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['open', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid job status' });
    }
    const [job] = await pool.query('SELECT farmer_id FROM jobs WHERE id = ?', [req.params.id]);
    if (!job.length) return res.status(404).json({ success: false, message: 'Job not found' });
    if (req.user.role !== 'admin' && job[0].farmer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await pool.query('UPDATE jobs SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Job status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
