const express = require('express');
const router = express.Router();
const transporter = require('../utils/mailer');
const db = require('../db');
const multer = require('multer');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const otpStore = {};

// Send OTP
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[email] = otp;

  const mailOptions = {
    from: `"ShopSmart" <${process.env.EMAIL_USER}>`, // ✅ nice display name
    to: email,
    subject: 'Your OTP for Login',
    text: `Your OTP is ${otp}. Valid for 5 minutes.`,
  };

  try {
    // verify transporter before sending
    await transporter.verify();

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent:", info.response);

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    console.error("❌ Email sending error:", err);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: err.message, // ✅ now you’ll see the real error
    });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ success: false, message: 'Email and OTP are required' });
  }

  if (otpStore[email]?.toString() === otp.toString()) {
    delete otpStore[email];

    try {
      const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

      if (existingUser.length === 0) {
        await db.query('INSERT INTO users (email, created_at) VALUES (?, NOW())', [email]);
        return res.json({ success: true, message: 'OTP verified', isNewUser: true });
      } else {
        const user = existingUser[0];
        const isProfileComplete = !!(user.name && user.mobile && user.photo);

        return res.json({
          success: true,
          message: 'OTP verified',
          isNewUser: false,
          isProfileComplete,
        });
      }
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Database error', error: error.message });
    }
  } else {
    res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
});

// Save or Update Profile
router.post('/save-profile', upload.single('photo'), async (req, res) => {
  const { email, name, mobile } = req.body;
  const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!email || !name || !mobile) {
    return res.status(400).json({ success: false, message: 'Email, name, and mobile are required' });
  }

  try {
    const updateFields = [];
    const params = [];

    updateFields.push('name = ?', 'mobile = ?');
    params.push(name, mobile);

    if (photoPath) {
      updateFields.push('photo = ?');
      params.push(photoPath);
    }

    params.push(email);

    await db.query(`UPDATE users SET ${updateFields.join(', ')} WHERE email = ?`, params);

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Database error', error: error.message });
  }
});

// Get Profile
router.get('/profile', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

  try {
    const [users] = await db.query('SELECT name, email, mobile, photo FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

    const user = users[0];
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const fullPhotoUrl = user.photo ? `${baseUrl}${user.photo}` : null;

    const isProfileComplete = !!(user.name && user.mobile && user.photo);

    res.json({
      success: true,
      user: { ...user, photo: fullPhotoUrl },
      isProfileComplete,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
