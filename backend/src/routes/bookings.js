const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// GET /api/bookings/my - Get my bookings
router.get('/my', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where, params;
    if (req.user.role === 'farmer') {
      where = 'b.farmer_id = ?';
      params = [req.user.id];
    } else if (req.user.role === 'team_leader') {
      const [teams] = await pool.query('SELECT id FROM teams WHERE leader_id = ?', [req.user.id]);
      const [tl] = await pool.query('SELECT team_id FROM team_leaders WHERE user_id = ?', [req.user.id]);
      const teamId = teams[0]?.id || tl[0]?.team_id || 0;
      where = '(b.worker_id = ? OR b.team_id = ?)';
      params = [req.user.id, teamId];
    } else {
      where = 'b.worker_id = ?';
      params = [req.user.id];
    }
    if (status) { where += ' AND b.status = ?'; params.push(status); }
    const [bookings] = await pool.query(
      `SELECT b.*, j.title, j.work_type, j.village, j.wage_per_day, j.is_emergency,
              uf.name as farmer_name, uf.phone as farmer_phone,
              uw.name as worker_name, uw.phone as worker_phone,
              t.name as team_name, t.leader_id as team_leader_id,
              (SELECT e.id FROM earnings e WHERE e.booking_id = b.id ORDER BY e.id DESC LIMIT 1) as earning_id
       FROM bookings b JOIN jobs j ON b.job_id = j.id
       JOIN users uf ON b.farmer_id = uf.id
       LEFT JOIN users uw ON b.worker_id = uw.id
       LEFT JOIN teams t ON b.team_id = t.id
       WHERE ${where} ORDER BY b.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM bookings b WHERE ${where}`, params);
    res.json({ success: true, bookings, total, page: parseInt(page) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/bookings - Create booking (farmer hires worker/team)
router.post('/', protect, authorize('farmer'), async (req, res) => {
  try {
    const { job_id, worker_id, team_id, booking_type, message, agreed_wage } = req.body;
    const numericJobId = Number(job_id);
    if (!numericJobId || !['individual', 'team'].includes(booking_type)) {
      return res.status(400).json({ success: false, message: 'Valid job_id and booking_type (individual or team) are required' });
    }
    if (booking_type === 'individual' && !worker_id) {
      return res.status(400).json({ success: false, message: 'worker_id is required for individual booking' });
    }
    if (booking_type === 'team' && !team_id) {
      return res.status(400).json({ success: false, message: 'team_id is required for team booking' });
    }

    const [job] = await pool.query('SELECT * FROM jobs WHERE id = ? AND farmer_id = ? AND status = "open"', [numericJobId, req.user.id]);
    if (!job.length) return res.status(404).json({ success: false, message: 'Job not found or not authorized' });

    let notifUserId = null;
    if (booking_type === 'individual') {
      const [workerRows] = await pool.query(
        'SELECT id FROM users WHERE id = ? AND is_active = 1 AND role IN ("worker", "team_leader")',
        [Number(worker_id)]
      );
      if (!workerRows.length) return res.status(404).json({ success: false, message: 'Worker not found' });
      const [dup] = await pool.query(
        'SELECT id FROM bookings WHERE job_id = ? AND worker_id = ? AND status IN ("pending", "accepted")',
        [numericJobId, Number(worker_id)]
      );
      if (dup.length) return res.status(400).json({ success: false, message: 'Hiring request already sent to this worker for this job' });
      notifUserId = Number(worker_id);
    } else {
      const [teamRows] = await pool.query('SELECT id, leader_id FROM teams WHERE id = ? AND is_active = 1', [Number(team_id)]);
      if (!teamRows.length) return res.status(404).json({ success: false, message: 'Team not found' });
      const [dup] = await pool.query(
        'SELECT id FROM bookings WHERE job_id = ? AND team_id = ? AND status IN ("pending", "accepted")',
        [numericJobId, Number(team_id)]
      );
      if (dup.length) return res.status(400).json({ success: false, message: 'Hiring request already sent to this team for this job' });
      notifUserId = teamRows[0].leader_id;
    }

    const finalWage = agreed_wage ? Number(agreed_wage) : job[0].wage_per_day;
    const [result] = await pool.query(
      'INSERT INTO bookings (job_id, farmer_id, worker_id, team_id, booking_type, message, agreed_wage, work_date) VALUES (?,?,?,?,?,?,?,?)',
      [
        numericJobId,
        req.user.id,
        booking_type === 'individual' ? Number(worker_id) : null,
        booking_type === 'team' ? Number(team_id) : null,
        booking_type,
        message || null,
        finalWage,
        job[0].work_date,
      ]
    );
    await pool.query('UPDATE jobs SET applications_count = applications_count + 1 WHERE id = ?', [numericJobId]);

    if (notifUserId) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES (?,?,?,?,?,?)',
        [notifUserId, 'New Hiring Request', `${req.user.name} wants to hire you for: ${job[0].title}. ₹${finalWage}/day.`, 'hiring_request', result.insertId, 'booking']
      );
    }
    res.status(201).json({ success: true, message: 'Booking request sent', bookingId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/bookings/:id/status - Accept/Reject/Complete/Cancel
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;
    const validStatuses = ['accepted', 'rejected', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const [bookings] = await pool.query(
      `SELECT b.*, j.title, j.wage_per_day, t.leader_id as team_leader_id
       FROM bookings b
       JOIN jobs j ON b.job_id = j.id
       LEFT JOIN teams t ON b.team_id = t.id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (!bookings.length) return res.status(404).json({ success: false, message: 'Booking not found' });
    const booking = bookings[0];

    const isWorker = booking.worker_id === req.user.id;
    const isFarmer = booking.farmer_id === req.user.id;
    const isTeamLeader = Boolean(booking.team_id && booking.team_leader_id === req.user.id);

    if (!isWorker && !isFarmer && !isTeamLeader && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.status === 'completed' || booking.status === 'rejected' || booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: `Cannot change status of a ${booking.status} booking` });
    }
    if (status === 'accepted' || status === 'rejected') {
      if (booking.status !== 'pending') {
        return res.status(400).json({ success: false, message: 'Only pending bookings can be accepted or rejected' });
      }
      if (!isWorker && !isTeamLeader && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only the assigned worker or team leader can accept or decline' });
      }
    }
    if (status === 'completed' && booking.status !== 'accepted') {
      return res.status(400).json({ success: false, message: 'Only accepted bookings can be marked completed' });
    }

    const startedAt = status === 'accepted' ? new Date() : null;
    const completedAt = status === 'completed' ? new Date() : null;

    if (status === 'completed') {
      await pool.query('UPDATE jobs SET status = "completed" WHERE id = ?', [booking.job_id]);
      const earningRecipientId = booking.worker_id || booking.team_leader_id;
      if (earningRecipientId) {
        const [existingEarning] = await pool.query('SELECT id FROM earnings WHERE booking_id = ?', [booking.id]);
        if (!existingEarning.length) {
          await pool.query(
            'INSERT INTO earnings (worker_id, booking_id, amount, earnings_date, status) VALUES (?,?,?,CURDATE(),"pending")',
            [earningRecipientId, booking.id, booking.agreed_wage || booking.wage_per_day]
          );
        }
      }
      if (booking.worker_id) {
        await pool.query('UPDATE worker_profiles SET total_jobs_completed = total_jobs_completed + 1 WHERE user_id = ?', [booking.worker_id]);
      }
      if (booking.team_id) {
        await pool.query('UPDATE teams SET total_jobs_completed = total_jobs_completed + 1 WHERE id = ?', [booking.team_id]);
      }
    }

    await pool.query(
      'UPDATE bookings SET status = ?, rejection_reason = COALESCE(?, rejection_reason), started_at = COALESCE(?, started_at), completed_at = COALESCE(?, completed_at) WHERE id = ?',
      [status, rejection_reason || null, startedAt, completedAt, req.params.id]
    );

    // Notify counterparty
    const notifyFarmer = isWorker || isTeamLeader;
    const recipientId = notifyFarmer ? booking.farmer_id : (booking.worker_id || booking.team_leader_id);
    if (recipientId) {
      const actorLabel = notifyFarmer ? (booking.team_id ? 'Team leader' : 'Worker') : 'Farmer';
      const notifMsg =
        status === 'accepted' ? 'accepted your hiring request'
          : status === 'rejected' ? 'rejected your hiring request'
            : `marked booking as ${status}`;
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES (?,?,?,?,?,?)',
        [recipientId, `Booking ${status}`, `${actorLabel} ${notifMsg} for job: ${booking.title}`, 'booking_confirmation', req.params.id, 'booking']
      );
    }

    res.json({ success: true, message: `Booking ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/bookings/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, j.title, j.work_type, j.village, j.wage_per_day, j.description as job_desc,
              uf.name as farmer_name, uf.phone as farmer_phone, uf.village as farmer_village,
              uw.name as worker_name, uw.phone as worker_phone,
              t.name as team_name, t.leader_id as team_leader_id
       FROM bookings b JOIN jobs j ON b.job_id = j.id JOIN users uf ON b.farmer_id = uf.id
       LEFT JOIN users uw ON b.worker_id = uw.id LEFT JOIN teams t ON b.team_id = t.id
       WHERE b.id = ?`, [req.params.id]
    );
    if (!bookings.length) return res.status(404).json({ success: false, message: 'Booking not found' });
    const b = bookings[0];
    if (
      b.farmer_id !== req.user.id &&
      b.worker_id !== req.user.id &&
      b.team_leader_id !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, booking: b });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
