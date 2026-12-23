const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');

const ALLOWED_REGISTER_ROLES = ['farmer', 'worker', 'team_leader'];
const ALLOWED_LANGUAGES = ['en', 'hi', 'mr'];
const DEMO_ACCOUNT_PHONES = new Set(['9876543201', '9876543203', '9876543207', '9999999999']);

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const addMissingColumnIfNeeded = async (columnName, definition) => {
  try {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS count FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
      ['users', columnName]
    );

    if (rows[0].count === 0) {
      await pool.query(`ALTER TABLE users ADD COLUMN ${columnName} ${definition}`);
    }
  } catch (err) {
    console.error(`Reset column check failed for ${columnName}:`, err.message);
  }
};

const ensureResetColumns = async () => {
  await addMissingColumnIfNeeded('reset_otp', 'VARCHAR(60)');
  await addMissingColumnIfNeeded('reset_otp_expires_at', 'DATETIME');
};

ensureResetColumns().catch(console.error);

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, role, village, district, language } = req.body;
    if (!name || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, phone, password and role are required' });
    }
    const cleanPhone = String(phone).trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Phone number must be 10 digits' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }
    if (!ALLOWED_REGISTER_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role selected' });
    }
    const safeLang = ALLOWED_LANGUAGES.includes(language) ? language : 'mr';

    const [existing] = await pool.query('SELECT id FROM users WHERE phone = ?', [cleanPhone]);
    if (existing.length) return res.status(400).json({ success: false, message: 'Phone number already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, phone, password, role, village, district, language) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [String(name).trim(), cleanPhone, hashedPassword, role, village || '', district || '', safeLang]
    );
    const userId = result.insertId;

    // Create role-specific profile
    if (role === 'worker') {
      await pool.query('INSERT INTO worker_profiles (user_id) VALUES (?)', [userId]);
    } else if (role === 'farmer') {
      await pool.query('INSERT INTO farmers (user_id) VALUES (?)', [userId]);
    } else if (role === 'team_leader') {
      await pool.query('INSERT INTO team_leaders (user_id) VALUES (?)', [userId]);
      await pool.query('INSERT INTO worker_profiles (user_id) VALUES (?)', [userId]);
    }

    const [user] = await pool.query('SELECT id, name, phone, role, village, district, language, profile_photo FROM users WHERE id = ?', [userId]);
    const token = generateToken(userId);
    res.status(201).json({ success: true, message: 'Registration successful', token, user: user[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ success: false, message: 'Phone and password are required' });

    const [rows] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const user = rows[0];
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Account deactivated. Contact admin.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
    const token = generateToken(user.id);
    const { password: _, ...safeUser } = user;
    res.json({ success: true, message: 'Login successful', token, user: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    await ensureResetColumns();
    const cleanPhone = String(req.body.phone || '').trim();
    if (!cleanPhone) return res.status(400).json({ success: false, message: 'Phone number is required' });

    if (DEMO_ACCOUNT_PHONES.has(cleanPhone)) {
      return res.status(403).json({
        success: false,
        message: 'Demo account passwords cannot be reset.',
      });
    }

    const [rows] = await pool.query('SELECT id FROM users WHERE phone = ?', [cleanPhone]);
    if (!rows.length) {
      return res.json({ success: true, message: 'If the account exists, an OTP has been sent to the registered phone number.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query('UPDATE users SET reset_otp = ?, reset_otp_expires_at = ? WHERE id = ?', [otpHash, expiry, rows[0].id]);

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV OTP] phone=${cleanPhone} otp=${otp}`);
    }

    res.json({
      success: true,
      message: 'OTP sent successfully. Please use it to reset your password.',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while sending OTP' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    await ensureResetColumns();
    const cleanPhone = String(req.body.phone || '').trim();
    const { otp, newPassword } = req.body;
    if (!cleanPhone || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Phone, OTP and new password are required' });
    }

    if (DEMO_ACCOUNT_PHONES.has(cleanPhone)) {
      return res.status(403).json({
        success: false,
        message: 'Demo account passwords cannot be reset.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const [rows] = await pool.query('SELECT id, reset_otp, reset_otp_expires_at FROM users WHERE phone = ?', [cleanPhone]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Account not found' });

    const user = rows[0];
    if (!user.reset_otp || !user.reset_otp_expires_at || new Date(user.reset_otp_expires_at) < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired or not requested' });
    }

    const isMatch = await bcrypt.compare(otp, user.reset_otp);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid OTP' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ?, reset_otp = NULL, reset_otp_expires_at = NULL WHERE id = ?', [hashedPassword, user.id]);

    res.json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while resetting password' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    let profile = null;
    if (req.user.role === 'worker' || req.user.role === 'team_leader') {
      const [wp] = await pool.query('SELECT * FROM worker_profiles WHERE user_id = ?', [req.user.id]);
      profile = wp[0] || null;
    } else if (req.user.role === 'farmer') {
      const [fp] = await pool.query('SELECT * FROM farmers WHERE user_id = ?', [req.user.id]);
      profile = fp[0] || null;
    }
    res.json({ success: true, user: req.user, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/auth/update-profile
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { name, village, district, language } = req.body;
    const nextName = name !== undefined ? String(name).trim() : req.user.name;
    const nextVillage = village !== undefined ? String(village).trim() : req.user.village;
    const nextDistrict = district !== undefined ? String(district).trim() : req.user.district;
    const nextLanguage = ALLOWED_LANGUAGES.includes(language) ? language : (req.user.language || 'mr');

    if (!nextName) {
      return res.status(400).json({ success: false, message: 'Name cannot be empty' });
    }

    await pool.query('UPDATE users SET name=?, village=?, district=?, language=? WHERE id=?',
      [nextName, nextVillage, nextDistrict, nextLanguage, req.user.id]);
    res.json({ success: true, message: 'Profile updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    if (DEMO_ACCOUNT_PHONES.has(req.user.phone)) {
      return res.status(403).json({ success: false, message: 'Demo account passwords cannot be modified.' });
    }
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'Valid current password and new password (min 6 chars) required' });
    }
    const [rows] = await pool.query('SELECT password FROM users WHERE id=?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password incorrect' });
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password=? WHERE id=?', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
