import nodemailer from 'nodemailer';
import { config } from './config.js';

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: config.SMTP_PORT === 465, // 465 = TLS from the first byte
  auth: { user: config.SMTP_USER, pass: config.SMTP_PASS },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 15_000,
});

export async function verifyMailer() {
  await transporter.verify();
}

export async function sendNotification({ id, firstName, lastName, email, message, ip }) {
  const name = [firstName, lastName].filter(Boolean).join(' ') || 'Anonymous';

  await transporter.sendMail({
    from: { name: 'Portfolio Contact', address: config.SMTP_USER },
    to: config.MAIL_TO,
    // Hitting "Reply" in Gmail goes straight to the visitor.
    replyTo: { name, address: email },
    subject: `[Portfolio #${id}] Message from ${name}`,
    text: [
      `Name:    ${name}`,
      `Email:   ${email}`,
      `IP:      ${ip ?? 'unknown'}`,
      `ID:      ${id}`,
      '',
      message,
    ].join('\n'),
  });
}
