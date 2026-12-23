const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// GET /api/earnings/my - Worker earnings dashboard
router.get('/my', protect, authorize('worker', 'team_leader'), async (req, res) => {
  try {
    const userId = req.user.id;
    // Today
    const [[today]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) as total FROM earnings WHERE worker_id=? AND earnings_date=CURDATE()`, [userId]
    );
    // This week
    const [[week]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) as total FROM earnings WHERE worker_id=? AND YEARWEEK(earnings_date,1)=YEARWEEK(CURDATE(),1)`, [userId]
    );
    // This month
    const [[month]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) as total FROM earnings WHERE worker_id=? AND MONTH(earnings_date)=MONTH(CURDATE()) AND YEAR(earnings_date)=YEAR(CURDATE())`, [userId]
    );
    // Total all time
    const [[allTime]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) as total FROM earnings WHERE worker_id=?`, [userId]
    );
    // Pending payments
    const [[pending]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) as total, COUNT(*) as count FROM earnings WHERE worker_id=? AND status='pending'`, [userId]
    );
    // Monthly chart (last 6 months)
    const [monthly] = await pool.query(
      `SELECT DATE_FORMAT(earnings_date,'%Y-%m') as month, SUM(amount) as total, COUNT(*) as jobs
       FROM earnings WHERE worker_id=? AND earnings_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY month ORDER BY month`, [userId]
    );
    // Recent earnings
    const [recent] = await pool.query(
      `SELECT e.*, j.title as job_title, j.work_type FROM earnings e
       LEFT JOIN bookings b ON e.booking_id=b.id LEFT JOIN jobs j ON b.job_id=j.id
       WHERE e.worker_id=? ORDER BY e.created_at DESC LIMIT 15`, [userId]
    );
    // Jobs completed count
    const [[workerStats]] = await pool.query('SELECT total_jobs_completed FROM worker_profiles WHERE user_id=?', [userId]);

    res.json({
      success: true,
      dashboard: {
        today: today.total,
        week: week.total,
        month: month.total,
        allTime: allTime.total,
        pendingAmount: pending.total,
        pendingCount: pending.count,
        totalJobsCompleted: workerStats?.total_jobs_completed || 0,
      },
      monthly,
      recent,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/earnings/team/:teamId - Team earnings for leader
router.get('/team/:teamId', protect, authorize('team_leader'), async (req, res) => {
  try {
    const [team] = await pool.query('SELECT * FROM teams WHERE id=? AND leader_id=?', [req.params.teamId, req.user.id]);
    if (!team.length) return res.status(403).json({ success: false, message: 'Not authorized' });
    const [memberEarnings] = await pool.query(
      `SELECT u.id, u.name, u.village, SUM(e.amount) as total_earnings, COUNT(e.id) as jobs_done
       FROM team_members tm JOIN users u ON tm.worker_id=u.id
       LEFT JOIN earnings e ON e.worker_id=u.id AND MONTH(e.earnings_date)=MONTH(CURDATE())
       WHERE tm.team_id=? GROUP BY u.id ORDER BY total_earnings DESC`, [req.params.teamId]
    );
    const [[teamTotal]] = await pool.query(
      `SELECT COALESCE(SUM(e.amount),0) as total FROM earnings e JOIN team_members tm ON e.worker_id=tm.worker_id WHERE tm.team_id=? AND MONTH(e.earnings_date)=MONTH(CURDATE())`,
      [req.params.teamId]
    );
    res.json({ success: true, teamTotal: teamTotal.total, memberEarnings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/earnings/booking/:bookingId/mark-paid
router.put('/booking/:bookingId/mark-paid', protect, authorize('farmer', 'admin'), async (req, res) => {
  try {
    const paymentMethod = ['cash', 'upi', 'bank_transfer'].includes(req.body.payment_method) ? req.body.payment_method : 'cash';
    const [bookings] = await pool.query(
      `SELECT b.*, j.title, j.wage_per_day, t.leader_id as team_leader_id
       FROM bookings b JOIN jobs j ON b.job_id = j.id LEFT JOIN teams t ON b.team_id = t.id
       WHERE b.id = ?`,
      [req.params.bookingId]
    );
    if (!bookings.length) return res.status(404).json({ success: false, message: 'Booking not found' });
    const booking = bookings[0];
    if (req.user.role !== 'admin' && booking.farmer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only mark payment for completed bookings' });
    }

    const amount = booking.agreed_wage || booking.wage_per_day;
    const recipientId = booking.worker_id || booking.team_leader_id;
    const [existing] = await pool.query('SELECT id FROM earnings WHERE booking_id = ?', [booking.id]);
    if (existing.length) {
      await pool.query('UPDATE earnings SET status="paid", payment_method=? WHERE booking_id=?', [paymentMethod, booking.id]);
    } else if (recipientId) {
      await pool.query(
        'INSERT INTO earnings (worker_id, booking_id, amount, earnings_date, payment_method, status) VALUES (?,?,?,CURDATE(),?,"paid")',
        [recipientId, booking.id, amount, paymentMethod]
      );
    }

    await pool.query('UPDATE bookings SET payment_status="paid", payment_amount=? WHERE id=?', [amount, booking.id]);
    if (recipientId) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type, reference_id, reference_type) VALUES (?,?,?,?,?,?)',
        [recipientId, 'Payment Received', `${req.user.name} marked ₹${amount} as paid (${paymentMethod}) for: ${booking.title}`, 'payment_received', booking.id, 'booking']
      );
    }
    res.json({ success: true, message: 'Payment marked as paid' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/earnings/:id/mark-paid
router.put('/:id/mark-paid', protect, authorize('farmer', 'admin'), async (req, res) => {
  try {
    const paymentMethod = ['cash', 'upi', 'bank_transfer'].includes(req.body.payment_method) ? req.body.payment_method : 'cash';
    const [rows] = await pool.query(
      `SELECT e.*, b.farmer_id FROM earnings e LEFT JOIN bookings b ON e.booking_id = b.id WHERE e.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Earning record not found' });
    if (req.user.role !== 'admin' && rows[0].farmer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await pool.query('UPDATE earnings SET status="paid", payment_method=? WHERE id=?', [paymentMethod, req.params.id]);
    if (rows[0].booking_id) {
      await pool.query('UPDATE bookings SET payment_status="paid", payment_amount=? WHERE id=?', [rows[0].amount, rows[0].booking_id]);
    }
    res.json({ success: true, message: 'Payment marked as paid' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
