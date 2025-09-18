const express = require('express');
const router = express.Router();
const db = require('../db');
const fs = require('fs');
const path = require('path');
const pdf = require('html-pdf');

// ➕ Add New Order
router.post('/', async (req, res) => {
  const { customerName, email, mobile, address, items, subtotal, shipping, total, paymentMethod, status } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO orders (customer_name, email, mobile, address, items, subtotal, shipping, total, payment_method, status, invoice_downloaded, order_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())`,
      [customerName, email, mobile, address, JSON.stringify(items), subtotal, shipping, total, paymentMethod, status || 'Pending']
    );
    res.status(201).json({ message: '✅ Order placed successfully', orderId: result.insertId });
  } catch (error) {
    console.error('❌ Error placing order:', error);
    res.status(500).json({ message: '❌ Failed to place order' });
  }
});

// ➡️ Get All Orders
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM orders ORDER BY order_date DESC`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({ message: '❌ Failed to fetch orders' });
  }
});

// ✅ Update Status + Generate Invoice
router.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Pending', 'Complete'].includes(status)) {
    return res.status(400).json({ message: '❌ Invalid status' });
  }

  try {
    const [orders] = await db.query(`SELECT * FROM orders WHERE id = ?`, [id]);
    if (orders.length === 0) return res.status(404).json({ message: '❌ Order not found' });

    await db.query(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);

    if (status === 'Complete') {
      const order = orders[0];
      const html = generateInvoiceHTML(order);
      const invoiceDir = path.join(__dirname, '../invoices');
      if (!fs.existsSync(invoiceDir)) fs.mkdirSync(invoiceDir, { recursive: true });
      const pdfPath = path.join(invoiceDir, `invoice_${order.id}.pdf`);

      await new Promise((resolve, reject) => {
        pdf.create(html).toFile(pdfPath, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    res.json({ success: true, message: '✅ Status updated' });
  } catch (error) {
    console.error('❌ Error updating status:', error);
    res.status(500).json({ message: '❌ Failed to update order status' });
  }
});

// ✅ Download Invoice + Mark as Downloaded
router.get('/:id/invoice', async (req, res) => {
  const invoicePath = path.join(__dirname, '../invoices', `invoice_${req.params.id}.pdf`);
  try {
    if (fs.existsSync(invoicePath)) {
      await db.query(`UPDATE orders SET invoice_downloaded = 1 WHERE id = ?`, [req.params.id]);
      res.download(invoicePath);
    } else {
      res.status(404).json({ message: '❌ Invoice not found' });
    }
  } catch (error) {
    console.error('❌ Error sending invoice:', error);
    res.status(500).json({ message: '❌ Failed to download invoice' });
  }
});

// ✅ Generate Invoice HTML
function generateInvoiceHTML(order) {
  const items = JSON.parse(order.items);
  const rows = items.map((item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>₹${item.price}</td>
        <td>₹${item.qty * item.price}</td>
      </tr>
    `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice</title>
 <style>
    body { font-family: Arial; padding: 20px; background: #f5f7fa; }
    .invoice-container { max-width: 800px; margin: auto; background: #fff; padding: 25px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { text-align: center; background: #0b3c71; color: white; padding: 20px; border-radius: 10px 10px 0 0; position: relative; }
    .header .logo-text { position: absolute; top: 20px; left: 20px; font-size: 22px; }
    .header h1 { margin: 0; font-size: 28px; }
    .header p { margin: 5px 0 0 0; font-size: 14px; }
    .items-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .items-table th { background-color: #0b3c71; color: white; padding: 8px; }
    .items-table td { border: 1px solid #ccc; padding: 8px; text-align: center; }
    .totals { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .totals td { border: 1px solid #ccc; padding: 8px; text-align: right; font-weight: bold; }
    .bank-details { margin-top: 20px; font-size: 14px; padding: 15px; border: 1px solid #0b3c71; border-radius: 8px; background-color: #f0f8ff; color: #333; }
    .bank-details h4 { margin-bottom: 10px; color: #0b3c71; text-decoration: underline; }
    .thank-you { text-align: center; margin-top: 30px; color: #0b3c71; font-weight: bold; }
  </style>
</head>
<body>
<div class="invoice-container">
  <div class="header">
 
    <h1>ShopSmart Pvt. Ltd.</h1>
    <p>Dominion Towers, House No.548N, E Buckeye Road, Phoenix, Arizona</p>
    <p>Contact: +1-4879-899-898 | info@shopsmart.com | www.shopsmart.com</p>
  </div>

  <h3 style="text-align:right; margin-top:10px;">INVOICE #${order.id}</h3>

  <p><strong>Client Name:</strong> ${order.customer_name}</p>
  <p><strong>Email:</strong> ${order.email}</p>
  <p><strong>Mobile:</strong> ${order.mobile}</p>
  <p><strong>Address:</strong> ${order.address}</p>

  <table class="items-table">
    <thead>
      <tr><th>No.</th><th>Item(s)</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <table class="totals">
    <tr><td colspan="4">Subtotal:</td><td>₹${order.subtotal}</td></tr>
    <tr><td colspan="4">Shipping:</td><td>₹${order.shipping}</td></tr>
    <tr><td colspan="4">Total:</td><td>₹${order.total}</td></tr>
  </table>

  <div class="bank-details">
    <h4>Bank Details</h4>
    <p><strong>Account Name:</strong> ShopSmart Pvt. Ltd.</p>
    <p><strong>Account Number:</strong> 123456789012</p>
    <p><strong>IFSC Code:</strong> HDFC0001234</p>
    <p><strong>Bank Name:</strong> HDFC Bank</p>
    <p><strong>Branch:</strong> Phoenix, Arizona</p>
  </div>

  <p class="thank-you">Thank you for your business.</p>
</div>
</body>
</html>`;

}

// ➡️ Get Orders Status Count
router.get('/status-count', async (req, res) => {
  try {
    const [result] = await db.query(`
      SELECT 
        SUM(CASE WHEN status = 'Complete' THEN 1 ELSE 0 END) AS completeOrders,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingOrders
      FROM orders
    `);
    res.json(result[0]);
  } catch (error) {
    console.error('❌ Failed to fetch order status count:', error);
    res.status(500).json({ message: '❌ Error fetching order counts' });
  }
});

module.exports = router;
