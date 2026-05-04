import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

export interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
}

const MAIL_PROPERTIES_FILE_NAME = 'mail.properties';

function parseProperties(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (key) {
      result[key] = value;
    }
  }

  return result;
}

function readMailProperties(): Record<string, string> {
  const filePath = resolve(process.cwd(), MAIL_PROPERTIES_FILE_NAME);
  if (!existsSync(filePath)) {
    throw new Error(`Missing ${MAIL_PROPERTIES_FILE_NAME} at backend root`);
  }

  const content = readFileSync(filePath, 'utf-8');
  return parseProperties(content);
}

export function getMailConfig(): MailConfig {
  const props = readMailProperties();
  const host = props['mail.host'] ?? 'smtp.gmail.com';
  const port = Number(props['mail.port'] ?? 587);
  const secure = (props['mail.secure'] ?? 'false').toLowerCase() === 'true';
  const user = props['mail.user'] ?? '';
  const pass = props['mail.pass'] ?? '';
  const fromName = props['mail.from_name'] ?? 'Rensta';
  const fromEmail = props['mail.from_email'] ?? user;

  if (!user || !pass) {
    throw new Error('Missing mail.user or mail.pass in mail.properties');
  }

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromName,
    fromEmail,
  };
}
