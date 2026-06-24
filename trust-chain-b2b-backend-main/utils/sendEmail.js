import nodemailer from "nodemailer"

const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false, // MUST be false for 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false, // ✅ THIS FIXES THE ERROR
    },
  })

  await transporter.sendMail({
    from: `"TrustChain" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  })
}

export default sendEmail
