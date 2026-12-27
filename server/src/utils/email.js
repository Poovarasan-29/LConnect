import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

const isSmtpConfigured = () =>
  Boolean(env.email.host && env.email.user && env.email.pass && !env.email.user.includes('your_email'));

const getTransporter = () => {
  if (!isSmtpConfigured()) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.port === 465,
      requireTLS: env.email.port !== 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      disableFileAccess: true,
      disableUrlAccess: true,
      auth: {
        user: env.email.user,
        pass: env.email.pass,
      },
    });
  }

  return transporter;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  const client = getTransporter();

  if (!client) {
    if (!env.isProduction) {
      console.info(`[Email Dev Notice] SMTP is not configured. Intended recipient: ${to} | Subject: ${subject}`);
      return { delivered: false, reason: 'smtp_not_configured' };
    }
    throw new Error('Email service is not configured.');
  }

  const normalizedRecipient = String(to || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedRecipient)) {
    throw new Error('Email recipient is invalid.');
  }

  await client.sendMail({
    from: env.email.from,
    to: normalizedRecipient,
    subject,
    text,
    html,
  });

  return { delivered: true };
};
