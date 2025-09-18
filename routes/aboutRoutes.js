const express = require('express');
const router = express.Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');

// Image upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// POST - Insert About Us
router.post('/about-us', upload.single('about_image'), async (req, res) => {
  const { about_text, aim, vision, mission, why_choose_us } = req.body;
  const about_image = `/uploads/${req.file.filename}`;

  try {
    await db.query('DELETE FROM about_us'); // single row only
    await db.query('INSERT INTO about_us SET ?', {
      about_text, aim, vision, mission, why_choose_us, about_image
    });
    res.status(200).json({ message: 'About Us saved' });
  } catch (err) {
    res.status(500).json({ message: 'Error saving About Us', error: err });
  }
});

// GET - Fetch About Us
router.get('/about-us', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM about_us LIMIT 1');
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error loading About Us' });
  }
});

module.exports = router;
