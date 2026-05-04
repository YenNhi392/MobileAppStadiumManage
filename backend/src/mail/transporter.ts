import nodemailer from 'nodemailer';
import { getMailConfig } from './config.js';

let cachedTransporter: nodemailer.Transporter | null = null;

export function getMailTransporter() {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const config = getMailConfig();
  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  return cachedTransporter;
}
