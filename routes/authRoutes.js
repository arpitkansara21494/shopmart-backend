const express = require('express');
const db = require('../db');
const router = express.Router();

// ➕ Your send-otp and verify-otp code above

router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  try {
    // ✔ Example OTP check — replace this with your real OTP verification logic
    const [rows] = await db.query('SELECT * FROM otp_table WHERE email = ? AND otp = ?', [email, otp]);

    if (rows.length === 0) {
      return res.json({ success: false, message: 'Invalid OTP' });
    }

    // ✅ Insert email into users table (if not already exists)
    await db.query('INSERT INTO users (email) VALUES (?) ON DUPLICATE KEY UPDATE email=email', [email]);

    return res.json({ success: true, message: 'OTP Verified' });
  } catch (error) {
    console.error('❌ Error verifying OTP:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
