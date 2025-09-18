const express = require('express');
const router = express.Router();
const db = require('../db'); // ✅ DB Connection

// ➕ Add to Cart
router.post('/add', async (req, res) => {
  const { userEmail, productName, productPhoto, productPrice, qty, total } = req.body;
  if (!userEmail || !productName || !productPhoto || !productPrice || qty == null || total == null) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const sql = `
      INSERT INTO cart (user_email, product_name, product_photo, product_price, qty, total)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await db.query(sql, [userEmail, productName, productPhoto, productPrice, qty, total]);
    res.json({ success: true, message: '✅ Product added to cart' });
  } catch (error) {
    console.error('❌ Error adding to cart:', error.message);
    res.status(500).json({ success: false, message: 'Database error', error: error.message });
  }
});

// 🔍 Get Cart Items for a user
router.get('/:userEmail', async (req, res) => {
  const { userEmail } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM cart WHERE user_email = ?', [userEmail]);
    res.json({ success: true, cartItems: rows });
  } catch (error) {
    console.error('❌ Error fetching cart:', error.message);
    res.status(500).json({ success: false, message: 'Database error', error: error.message });
  }
});

module.exports = router;
