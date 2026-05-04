import { getMailConfig } from './config.js';
import { buildOtpEmailTemplate } from './templates.js';
import { getMailTransporter } from './transporter.js';

type OtpPurpose = 'register' | 'reset_password';

export async function sendOtpMail(toEmail: string, otpCode: string, purpose: OtpPurpose) {
  const transporter = getMailTransporter();
  const config = getMailConfig();
  const template = buildOtpEmailTemplate(otpCode, purpose);

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.fromEmail}>`,
    to: toEmail,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });
}
