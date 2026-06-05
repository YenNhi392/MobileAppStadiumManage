create extension if not exists pgcrypto;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  maphieuthue text not null references public.phieuthue(maphieuthue) on delete cascade,
  provider text not null default 'PAYOS',
  order_code bigint not null unique,
  payment_link_id text unique,
  checkout_url text not null,
  qr_code text not null,
  amount integer not null check (amount > 0),
  status text not null default 'PENDING',
  expires_at timestamptz,
  paid_at timestamptz,
  canceled_at timestamptz,
  cancel_reason text,
  webhook_payload jsonb,
  last_polled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_payments_booking_id on public.payments(maphieuthue);
create index if not exists idx_payments_status on public.payments(status);
create index if not exists idx_payments_expires_at on public.payments(expires_at);

create or replace function public.set_payments_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
before update on public.payments
for each row
execute function public.set_payments_updated_at();

create or replace function public.expire_old_bookings()
returns void
language plpgsql
as $$
begin
  update public.payments
  set
    status = 'EXPIRED',
    canceled_at = timezone('utc', now()),
    cancel_reason = coalesce(cancel_reason, 'Hết hạn thanh toán'),
    updated_at = timezone('utc', now())
  where status in ('PENDING', 'PROCESSING', 'UNDERPAID')
    and expires_at is not null
    and expires_at <= timezone('utc', now());

  update public.phieuthue pt
  set trangthai = 'Đã hủy'
  where pt.trangthai = 'Chưa thanh toán'
    and exists (
      select 1
      from public.payments p
      where p.maphieuthue = pt.maphieuthue
        and p.status = 'EXPIRED'
    );
end;
$$;
