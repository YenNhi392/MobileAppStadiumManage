-- Create OTP table for backend email verification flow.
-- Run in Supabase SQL Editor.

create table if not exists public.email_otps (
  id bigserial primary key,
  email text not null,
  purpose text not null check (purpose in ('register', 'reset_password')),
  otp_hash text not null,
  expires_at timestamptz not null,
  attempt_count int not null default 0,
  is_used boolean not null default false,
  created_at timestamptz not null default now(),
  used_at timestamptz
);

create index if not exists idx_email_otps_lookup
  on public.email_otps (email, purpose, is_used, created_at desc);
