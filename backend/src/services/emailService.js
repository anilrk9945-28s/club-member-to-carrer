import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;
const emailAuditLog = [];

function getTransporter() {
  if (transporter) return transporter;

  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  } else {
    // Free local JSON/stream transport when SMTP is not configured
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return transporter;
}

export async function sendEmailAlert({ to, subject, text, html }) {
  if (!to) return null;
  try {
    const tx = getTransporter();
    const info = await tx.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    });

    const record = {
      to,
      subject,
      text,
      sentAt: new Date().toISOString(),
      mode: env.smtp.host ? 'smtp' : 'local-json',
      messageId: info.messageId,
    };
    emailAuditLog.unshift(record);
    if (emailAuditLog.length > 100) emailAuditLog.pop();

    if (env.nodeEnv !== 'test') {
      console.log(`[email] (${record.mode}) -> ${to} | ${subject}`);
    }
    return record;
  } catch (err) {
    console.error('[email] Failed to send email alert:', err.message);
    return null;
  }
}

export function getRecentEmailAlerts() {
  return [...emailAuditLog];
}
