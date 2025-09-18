const express = require('express');
const multer = require('multer');
const db = require('../db');
const router = express.Router();

// ✅ Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

/** ➕ Add Product */
router.post('/products', upload.single('image'), async (req, res) => {
  const { name, price, description, category_id, product_seller } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !price || !description || !image || !category_id || !product_seller) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO products (name, price, description, image, category_id, product_seller) VALUES (?, ?, ?, ?, ?, ?)`,
      [name, price, description, image, category_id, product_seller]
    );
    res.json({ success: true, message: 'Product added successfully', productId: result.insertId });
  } catch (error) {
    console.error('❌ Error adding product:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Get All Products with Category Name */
router.get('/get-products', async (req, res) => {
  try {
    const [results] = await db.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
    `);
    res.json(results);
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Get Products by Category ID */
router.get('/products-by-category/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [results] = await db.query(
      `
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.category_id = ?
    `,
      [id]
    );
    res.json(results);
  } catch (error) {
    console.error('❌ Error fetching category products:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Get Single Product by ID */
router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    res.json(result[0]);
  } catch (error) {
    console.error('❌ Error fetching product:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Get Best Seller Products by product_seller field */
router.get('/best-sellers', async (req, res) => {
  try {
    const [results] = await db.query(
      `SELECT * FROM products WHERE product_seller = 'Seller'`
    );
    res.json(results);
  } catch (error) {
    console.error('❌ Error fetching best sellers:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Update Product by ID (optional new image) */
router.put('/products/:id', upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { name, price, description, category_id, product_seller } = req.body;

  try {
    if (req.file) {
      const image = `/uploads/${req.file.filename}`;
      await db.query(
        `UPDATE products SET name = ?, price = ?, description = ?, image = ?, category_id = ?, product_seller = ? WHERE id = ?`,
        [name, price, description, image, category_id, product_seller, id]
      );
    } else {
      await db.query(
        `UPDATE products SET name = ?, price = ?, description = ?, category_id = ?, product_seller = ? WHERE id = ?`,
        [name, price, description, category_id, product_seller, id]
      );
    }
    res.json({ success: true, message: 'Product updated successfully' });
  } catch (error) {
    console.error('❌ Error updating product:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Delete Product by ID */
router.delete('/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

/** ✅ Get Total Product Count */
router.get('/product-count', async (req, res) => {
  try {
    const [result] = await db.query('SELECT COUNT(*) AS total FROM products');
    res.json({ total: result[0].total });
  } catch (error) {
    console.error('❌ Error counting products:', error);
    res.status(500).json({ message: 'Database error' });
  }
});

module.exports = router;
