import dotenv from 'dotenv';

dotenv.config();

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
};
