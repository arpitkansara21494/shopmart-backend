// routes/adminProductRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../db');

/** ✅ GET all products for admin */
router.get('/view-products', (req, res) => {
  const sql = 'SELECT * FROM products ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(results);
  });
});

/** ✅ ADD new product */
router.post('/add-product', (req, res) => {
  const { name, price, description, image } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: 'Name and price are required' });
  }

  const sql = `
    INSERT INTO products (name, price, description, image, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `;
  db.query(sql, [name, price, description, image], (err, result) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    res.status(201).json({
      message: '✅ Product added successfully',
      productId: result.insertId,
    });
  });
});

/** ✅ DELETE product */
router.delete('/delete-product/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM products WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: '✅ Product deleted successfully' });
  });
});

/** ✅ UPDATE product */
router.put('/update-product/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, description, image } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: 'Name and price are required' });
  }

  const sql = `
    UPDATE products
    SET name = ?, price = ?, description = ?, image = ?
    WHERE id = ?
  `;
  db.query(sql, [name, price, description, image, id], (err, result) => {
    if (err) {
      console.error('❌ Database error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: '✅ Product updated successfully' });
  });
});

module.exports = router;
