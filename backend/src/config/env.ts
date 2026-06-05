import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const envCandidates = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'backend/.env'),
];

const resolvedEnvPath = envCandidates.find((candidate) => fs.existsSync(candidate));

dotenv.config(resolvedEnvPath ? { path: resolvedEnvPath } : undefined);

function readEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 3000),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? '*',
  SUPABASE_URL: readEnv('SUPABASE_URL'),
  SUPABASE_ANON_KEY: readEnv(
    'SUPABASE_ANON_KEY',
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_KEY,
  ),
  SUPABASE_SERVICE_ROLE_KEY: readEnv(
    'SUPABASE_SERVICE_ROLE_KEY',
    process.env.SUPABASE_KEY ??
      process.env.SUPABASE_ANON_KEY ??
      process.env.SUPABASE_PUBLISHABLE_KEY,
  ),
  PAYOS_CLIENT_ID: process.env.PAYOS_CLIENT_ID ?? '',
  PAYOS_API_KEY: process.env.PAYOS_API_KEY ?? '',
  PAYOS_CHECKSUM_KEY: process.env.PAYOS_CHECKSUM_KEY ?? '',
  PAYOS_RETURN_URL: process.env.PAYOS_RETURN_URL ?? '',
  PAYOS_CANCEL_URL: process.env.PAYOS_CANCEL_URL ?? '',
  PAYMENT_HOLD_MINUTES: Number(process.env.PAYMENT_HOLD_MINUTES ?? 10),
};
