const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,           // ✅ Gmail SMTP Port, NOT your server port
  secure: false,       // ✅ For port 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
