const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');

// POST /api/ratings - Submit rating
router.post('/', protect, async (req, res) => {
  try {
    const { booking_id, ratee_id, ratee_type, rating, review, punctuality, quality, communication } = req.body;
    if (!booking_id || !ratee_id || !ratee_type || !rating) {
      return res.status(400).json({ success: false, message: 'booking_id, ratee_id, ratee_type and rating are required' });
    }
    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    if (!['worker', 'farmer', 'team'].includes(ratee_type)) {
      return res.status(400).json({ success: false, message: 'Invalid ratee_type' });
    }

    const [booking] = await pool.query(
      `SELECT b.*, t.leader_id as team_leader_id
       FROM bookings b LEFT JOIN teams t ON b.team_id = t.id
       WHERE b.id = ? AND b.status = "completed"`,
      [booking_id]
    );
    if (!booking.length) return res.status(400).json({ success: false, message: 'Can only rate completed bookings' });
    const b = booking[0];
    if (b.farmer_id !== req.user.id && b.worker_id !== req.user.id && b.team_leader_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to rate this booking' });
    }

    await pool.query(
      'INSERT INTO ratings (booking_id, rater_id, ratee_id, ratee_type, rating, review, punctuality, quality, communication) VALUES (?,?,?,?,?,?,?,?,?)',
      [
        booking_id,
        req.user.id,
        ratee_id,
        ratee_type,
        numRating,
        review || null,
        punctuality ? Number(punctuality) : numRating,
        quality ? Number(quality) : numRating,
        communication ? Number(communication) : numRating,
      ]
    );

    let notifUserId = ratee_id;

    // Update avg rating
    if (ratee_type === 'worker') {
      await pool.query(
        `UPDATE worker_profiles SET avg_rating = (SELECT AVG(rating) FROM ratings WHERE ratee_id = ? AND ratee_type = 'worker'), total_ratings = (SELECT COUNT(*) FROM ratings WHERE ratee_id = ? AND ratee_type = 'worker') WHERE user_id = ?`,
        [ratee_id, ratee_id, ratee_id]
      );
      const [wp] = await pool.query('SELECT total_jobs_completed, cancellation_count FROM worker_profiles WHERE user_id = ?', [ratee_id]);
      if (wp.length) {
        const total = wp[0].total_jobs_completed + wp[0].cancellation_count;
        const reliability = total > 0 ? Math.min(100, ((wp[0].total_jobs_completed / total) * 100)).toFixed(2) : 100;
        await pool.query('UPDATE worker_profiles SET reliability_score = ? WHERE user_id = ?', [reliability, ratee_id]);
      }
    } else if (ratee_type === 'farmer') {
      await pool.query(
        `UPDATE farmers SET avg_rating = (SELECT AVG(rating) FROM ratings WHERE ratee_id = ? AND ratee_type = 'farmer'), total_ratings = (SELECT COUNT(*) FROM ratings WHERE ratee_id = ? AND ratee_type = 'farmer') WHERE user_id = ?`,
        [ratee_id, ratee_id, ratee_id]
      );
    } else if (ratee_type === 'team') {
      await pool.query(
        `UPDATE teams SET avg_rating = (SELECT AVG(rating) FROM ratings WHERE ratee_id = ? AND ratee_type = 'team'), total_ratings = (SELECT COUNT(*) FROM ratings WHERE ratee_id = ? AND ratee_type = 'team') WHERE id = ?`,
        [ratee_id, ratee_id, ratee_id]
      );
      const [tRows] = await pool.query('SELECT leader_id FROM teams WHERE id = ?', [ratee_id]);
      notifUserId = tRows[0]?.leader_id || null;
    }

    // Mark booking as reviewed
    const col = req.user.role === 'farmer' ? 'farmer_reviewed' : 'worker_reviewed';
    await pool.query(`UPDATE bookings SET ${col} = 1 WHERE id = ?`, [booking_id]);

    // Notify ratee
    if (notifUserId) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES (?,?,?,?,?,?)',
        [notifUserId, 'New Rating Received', `${req.user.name} gave you a ${numRating}/5 rating. ${review || ''}`, 'rating_received', booking_id, 'booking']
      );
    }

    res.status(201).json({ success: true, message: 'Rating submitted successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'You have already rated this booking' });
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/ratings/worker/:id
router.get('/worker/:id', async (req, res) => {
  try {
    const [ratings] = await pool.query(
      `SELECT r.*, u.name as rater_name, u.village as rater_village, u.profile_photo as rater_photo
       FROM ratings r JOIN users u ON r.rater_id = u.id
       WHERE r.ratee_id = ? AND r.ratee_type = 'worker' ORDER BY r.created_at DESC`, [req.params.id]
    );
    const [[stats]] = await pool.query(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as total, AVG(punctuality) as avg_punctuality, AVG(quality) as avg_quality, AVG(communication) as avg_communication
       FROM ratings WHERE ratee_id = ? AND ratee_type = 'worker'`, [req.params.id]
    );
    res.json({ success: true, ratings, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
