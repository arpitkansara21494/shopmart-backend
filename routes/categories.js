const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db'); // promise pool
const router = express.Router();

// ✅ Setup multer for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

/** ✅ Add Category */
router.post('/categories', upload.single('image'), async (req, res) => {
  const { name } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !image) {
    return res.status(400).json({ success: false, message: 'Name and image are required' });
  }

  try {
    const [result] = await db.query('INSERT INTO categories (name, image) VALUES (?, ?)', [name, image]);
    res.json({ success: true, message: 'Category added', categoryId: result.insertId });
  } catch (error) {
    console.error('❌ Error adding category:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/** ✅ Get All Categories */
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories');
    res.json(rows);
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/** ✅ Get Single Category */
router.get('/categories/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error('❌ Error fetching category:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/** ✅ Get Products by Category */
router.get('/categories/:id/products', async (req, res) => {
  const { id } = req.params;

  try {
    const [[category]] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    const [products] = await db.query('SELECT * FROM products WHERE category_id = ?', [id]);
    res.json({ success: true, categoryName: category.name, products });
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/** ✅ Update Category */
router.put('/categories/:id', upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [rows] = image
      ? await db.query('UPDATE categories SET name = ?, image = ? WHERE id = ?', [name, image, id])
      : await db.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);

    if (rows.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    console.error('❌ Error updating category:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/** ✅ Delete Category */
router.delete('/categories/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Category not found or already deleted' });
    }

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting category:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

module.exports = router;
