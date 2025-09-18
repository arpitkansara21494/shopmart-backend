const express = require('express');
const router = express.Router();
const db = require('../db');

// ✅ Get User Profile by Email
router.get('/profile/:email', async (req, res) => {
    const { email } = req.params;

    try {
        const [rows] = await db.query('SELECT name, email, mobile, photo FROM users WHERE email = ?', [email]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const user = rows[0];

        // ✅ Attach full URL for the photo
        const fullPhotoUrl = user.photo ? `${process.env.BASE_URL || 'http://localhost:5000'}${user.photo}` : null;

        res.json({
            success: true,
            user: {
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                photo: fullPhotoUrl,
            },
        });
    } catch (error) {
        console.error('❌ Profile fetch error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
