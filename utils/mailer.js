const nodemailer = require('nodemailer');

// ✅ Create transporter for Gmail with App Password
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // your Gmail address
    pass: process.env.EMAIL_PASS, // your Gmail App Password
  },
});

// ✅ Verify connection once at startup
const verifyTransporter = async () => {
  try {
    await transporter.verify();
    console.log("✅ Nodemailer is ready to send emails");
  } catch (error) {
    console.error("❌ Nodemailer connection error:", error.message);
  }
};

verifyTransporter();

module.exports = transporter;
