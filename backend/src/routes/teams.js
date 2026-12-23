const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// GET /api/teams - List teams with filters
router.get('/', async (req, res) => {
  try {
    const { village, specialization, minWorkers, minRating, sort = 'rating', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = ['t.is_active = 1'];
    const params = [];
    if (village) { where.push('t.village LIKE ?'); params.push(`%${village}%`); }
    if (specialization) { where.push('t.specialization = ?'); params.push(specialization); }
    if (minWorkers) { where.push('t.available_workers >= ?'); params.push(minWorkers); }
    if (minRating) { where.push('t.avg_rating >= ?'); params.push(minRating); }
    const orderMap = { rating: 't.avg_rating DESC', workers: 't.total_workers DESC', jobs: 't.total_jobs_completed DESC', wage_asc: 't.avg_wage ASC' };
    const orderBy = orderMap[sort] || 't.avg_rating DESC';
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [teams] = await pool.query(
      `SELECT t.*, u.name as leader_name, u.phone as leader_phone, u.village as leader_village
       FROM teams t JOIN users u ON t.leader_id = u.id ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM teams t ${whereClause}`, params);
    res.json({ success: true, teams, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Helper to recalculate team stats
const syncTeamStats = async (teamId) => {
  const [[counts]] = await pool.query(
    `SELECT
       COUNT(*) as total_workers,
       SUM(CASE WHEN wp.availability_status = 'available_today' THEN 1 ELSE 0 END) as available_workers,
       COALESCE(AVG(NULLIF(wp.daily_wage, 0)), 0) as avg_wage
     FROM team_members tm
     JOIN worker_profiles wp ON tm.worker_id = wp.user_id
     WHERE tm.team_id = ? AND tm.is_active = 1`,
    [teamId]
  );
  await pool.query(
    'UPDATE teams SET total_workers = ?, available_workers = ?, avg_wage = ? WHERE id = ?',
    [counts.total_workers || 0, counts.available_workers || 0, Number(counts.avg_wage || 0).toFixed(2), teamId]
  );
};

// GET /api/teams/my/team
router.get('/my/team', protect, authorize('team_leader'), async (req, res) => {
  try {
    const [tl] = await pool.query('SELECT team_id FROM team_leaders WHERE user_id = ?', [req.user.id]);
    let teamId = tl[0]?.team_id;
    if (!teamId) {
      const [owned] = await pool.query('SELECT id FROM teams WHERE leader_id = ? AND is_active = 1 LIMIT 1', [req.user.id]);
      teamId = owned[0]?.id;
    }
    if (!teamId) return res.status(404).json({ success: false, message: 'No team found' });
    const [teams] = await pool.query('SELECT * FROM teams WHERE id = ?', [teamId]);
    if (!teams.length) return res.status(404).json({ success: false, message: 'No team found' });
    const [members] = await pool.query(
      `SELECT u.id, u.name, u.phone, u.village, u.profile_photo, wp.skill_category, wp.availability_status, wp.daily_wage, wp.avg_rating
       FROM team_members tm JOIN users u ON tm.worker_id = u.id JOIN worker_profiles wp ON u.id = wp.user_id
       WHERE tm.team_id = ? AND tm.is_active = 1`, [teamId]
    );
    res.json({ success: true, team: teams[0], members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/teams/:id
router.get('/:id', async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID' });
    }
    const [teams] = await pool.query(
      `SELECT t.*, u.name as leader_name, u.phone as leader_phone, u.profile_photo as leader_photo
       FROM teams t JOIN users u ON t.leader_id = u.id WHERE t.id = ?`, [req.params.id]
    );
    if (!teams.length) return res.status(404).json({ success: false, message: 'Team not found' });
    const [members] = await pool.query(
      `SELECT u.id, u.name, u.phone, u.village, u.profile_photo, wp.skill_category, wp.availability_status, wp.daily_wage, wp.avg_rating
       FROM team_members tm JOIN users u ON tm.worker_id = u.id JOIN worker_profiles wp ON u.id = wp.user_id
       WHERE tm.team_id = ? AND tm.is_active = 1`, [req.params.id]
    );
    res.json({ success: true, team: teams[0], members });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/teams - Create team
router.post('/', protect, authorize('team_leader'), async (req, res) => {
  try {
    const { name, village, district, specialization, description } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Team name is required' });
    const [existing] = await pool.query('SELECT id FROM teams WHERE leader_id = ? AND is_active = 1', [req.user.id]);
    if (existing.length) {
      return res.status(400).json({ success: false, message: 'You already manage a team' });
    }

    const [result] = await pool.query(
      'INSERT INTO teams (name, leader_id, village, district, specialization, description) VALUES (?, ?, ?, ?, ?, ?)',
      [String(name).trim(), req.user.id, village || req.user.village || '', district || req.user.district || '', specialization || 'general', description || null]
    );
    await pool.query('UPDATE team_leaders SET team_id = ? WHERE user_id = ?', [result.insertId, req.user.id]);
    await pool.query('UPDATE worker_profiles SET team_id = ?, is_team_member = 1 WHERE user_id = ?', [result.insertId, req.user.id]);
    res.status(201).json({ success: true, message: 'Team created', teamId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/teams/:id/add-member
router.post('/:id/add-member', protect, authorize('team_leader'), async (req, res) => {
  try {
    const { worker_id, phone } = req.body;
    const [team] = await pool.query('SELECT * FROM teams WHERE id = ? AND leader_id = ?', [req.params.id, req.user.id]);
    if (!team.length) return res.status(403).json({ success: false, message: 'Not authorized' });

    let targetWorkerId = worker_id ? Number(worker_id) : null;
    if (!targetWorkerId && phone) {
      const [found] = await pool.query(
        'SELECT id FROM users WHERE phone = ? AND is_active = 1 AND role IN ("worker", "team_leader")',
        [String(phone).trim()]
      );
      if (!found.length) return res.status(404).json({ success: false, message: 'Worker not found with this phone number' });
      targetWorkerId = found[0].id;
    }
    if (!targetWorkerId) return res.status(400).json({ success: false, message: 'Worker ID or phone number required' });

    await pool.query('INSERT INTO team_members (team_id, worker_id) VALUES (?, ?)', [req.params.id, targetWorkerId]);
    await pool.query('UPDATE worker_profiles SET team_id = ?, is_team_member = 1 WHERE user_id = ?', [req.params.id, targetWorkerId]);
    await syncTeamStats(req.params.id);
    res.json({ success: true, message: 'Member added to team' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Worker already in team' });
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/teams/:id/remove-member/:workerId
router.delete('/:id/remove-member/:workerId', protect, authorize('team_leader'), async (req, res) => {
  try {
    const [team] = await pool.query('SELECT * FROM teams WHERE id = ? AND leader_id = ?', [req.params.id, req.user.id]);
    if (!team.length) return res.status(403).json({ success: false, message: 'Not authorized' });
    await pool.query('DELETE FROM team_members WHERE team_id = ? AND worker_id = ?', [req.params.id, req.params.workerId]);
    await pool.query('UPDATE worker_profiles SET team_id = NULL, is_team_member = 0 WHERE user_id = ?', [req.params.workerId]);
    await syncTeamStats(req.params.id);
    res.json({ success: true, message: 'Member removed from team' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
