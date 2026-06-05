import { supabaseAdminClient as supabase } from '../../config/supabase.js';
import {
  buildPayOSDescription,
  cancelPayOSPaymentLink,
  createPayOSPaymentLink,
  getPayOSPaymentLink,
  getPaymentHoldMinutes,
} from './payos.service.js';

type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'UNDERPAID'
  | 'PAID'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'FAILED';

type PaymentRow = {
  id: string;
  maphieuthue: string;
  provider: string;
  order_code: number;
  payment_link_id: string | null;
  checkout_url: string;
  qr_code: string;
  amount: number;
  status: PaymentStatus;
  expires_at: string | null;
  paid_at: string | null;
  canceled_at: string | null;
  cancel_reason: string | null;
  webhook_payload: unknown;
  last_polled_at: string | null;
  created_at: string;
  updated_at: string;
};

type BookingPayment = {
  provider: string;
  orderCode: number;
  paymentLinkId: string | null;
  checkoutUrl: string;
  qrCode: string;
  amount: number;
  status: PaymentStatus;
  accountNumber: string | null;
  accountName: string | null;
  bin: string | null;
  expiresAt: string | null;
  paidAt: string | null;
  canceledAt: string | null;
  cancelReason: string | null;
};

const ACTIVE_STATUSES: PaymentStatus[] = ['PENDING', 'PROCESSING', 'UNDERPAID'];
const TERMINAL_STATUSES: PaymentStatus[] = ['PAID', 'CANCELLED', 'EXPIRED', 'FAILED'];
const DISPLAY_ACCOUNT_NAME = 'CAO DANG KHOI';
const DISPLAY_ACCOUNT_NUMBER = '2042 5621';

function toIsoDateOnly(value = new Date()) {
  return value.toISOString().slice(0, 10);
}

function toIsoTimestamp(value: string | number | Date | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function toUnixTimestamp(value: Date) {
  return Math.floor(value.getTime() / 1000);
}

function isExpired(row: Pick<PaymentRow, 'expires_at' | 'status'>) {
  return (
    !!row.expires_at &&
    ACTIVE_STATUSES.includes(row.status) &&
    new Date(row.expires_at).getTime() <= Date.now()
  );
}

function normalizePayment(row: PaymentRow | null): BookingPayment | null {
  if (!row) return null;
  return {
    provider: row.provider,
    orderCode: Number(row.order_code),
    paymentLinkId: row.payment_link_id,
    checkoutUrl: row.checkout_url,
    qrCode: row.qr_code,
    amount: Number(row.amount ?? 0),
    status: row.status,
    accountNumber: DISPLAY_ACCOUNT_NUMBER,
    accountName: DISPLAY_ACCOUNT_NAME,
    bin: null,
    expiresAt: row.expires_at,
    paidAt: row.paid_at,
    canceledAt: row.canceled_at,
    cancelReason: row.cancel_reason,
  };
}

function generateOrderCode() {
  const suffix = Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0');
  return Number(`${Date.now()}${suffix}`);
}

async function getBookingForPayment(maphieuthue: string) {
  const { data, error } = await supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      tongtienphieuthue,
      trangthai,
      khachhang (hovaten, sdt)
    `,
    )
    .eq('maphieuthue', maphieuthue)
    .single();

  if (error || !data) {
    throw new Error('Khong tim thay phieu thue de tao thanh toan.');
  }

  return data as any;
}

async function getLatestPaymentRow(maphieuthue: string) {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('maphieuthue', maphieuthue)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as PaymentRow | null) ?? null;
}

async function updatePaymentRow(id: string, patch: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('payments')
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw error ?? new Error('Khong the cap nhat payment.');
  return data as PaymentRow;
}

async function markBookingPaid(maphieuthue: string) {
  const { error } = await supabase
    .from('phieuthue')
    .update({
      trangthai: 'Đã xác nhận',
      phuongthuctt: 'PayOS',
      ngaythanhtoan: toIsoDateOnly(),
    })
    .eq('maphieuthue', maphieuthue)
    .eq('trangthai', 'Chưa thanh toán');

  if (error) throw error;
}

async function markBookingCancelledIfUnpaid(maphieuthue: string) {
  const { error } = await supabase
    .from('phieuthue')
    .update({ trangthai: 'Đã hủy' })
    .eq('maphieuthue', maphieuthue)
    .eq('trangthai', 'Chưa thanh toán');

  if (error) throw error;
}

async function expireRowIfNeeded(row: PaymentRow) {
  if (!isExpired(row)) return row;
  const updated = await updatePaymentRow(row.id, {
    status: 'EXPIRED',
    canceled_at: new Date().toISOString(),
    cancel_reason: row.cancel_reason ?? 'Hết hạn thanh toán',
  });
  await markBookingCancelledIfUnpaid(row.maphieuthue);
  return updated;
}

async function syncPaymentRow(row: PaymentRow, force = false) {
  const expiredRow = await expireRowIfNeeded(row);
  if (TERMINAL_STATUSES.includes(expiredRow.status)) return expiredRow;

  const recentlyPolled =
    !force &&
    expiredRow.last_polled_at &&
    Date.now() - new Date(expiredRow.last_polled_at).getTime() < 4000;

  if (recentlyPolled) return expiredRow;

  const remote = await getPayOSPaymentLink(Number(expiredRow.order_code));
  const nextStatus = remote.status as PaymentStatus;
  const patch: Record<string, unknown> = {
    status: nextStatus,
    payment_link_id: remote.id ?? expiredRow.payment_link_id,
    last_polled_at: new Date().toISOString(),
  };

  if (nextStatus === 'PAID') {
    patch.paid_at = new Date().toISOString();
    await markBookingPaid(expiredRow.maphieuthue);
  }

  if (nextStatus === 'CANCELLED' || nextStatus === 'EXPIRED' || nextStatus === 'FAILED') {
    patch.canceled_at = new Date().toISOString();
    patch.cancel_reason = expiredRow.cancel_reason ?? nextStatus;
    await markBookingCancelledIfUnpaid(expiredRow.maphieuthue);
  }

  return updatePaymentRow(expiredRow.id, patch);
}

async function cancelExistingActivePayment(row: PaymentRow, reason: string) {
  let status: PaymentStatus = row.status;
  try {
    const remote = await cancelPayOSPaymentLink(Number(row.order_code), reason);
    status = remote.status as PaymentStatus;
  } catch {
    if (row.status !== 'PAID') status = 'CANCELLED';
  }

  return updatePaymentRow(row.id, {
    status,
    canceled_at: new Date().toISOString(),
    cancel_reason: reason,
  });
}

export async function createPaymentForBooking(maphieuthue: string) {
  const booking = await getBookingForPayment(maphieuthue);
  const bookingStatus = String(booking.trangthai ?? '').trim();

  if (bookingStatus === 'Đã hủy') {
    throw new Error('Phieu thue da bi huy, khong the tao thanh toan.');
  }

  const existing = await getLatestPaymentRow(maphieuthue);
  if (existing) {
    const synced = await syncPaymentRow(existing, true);
    if (ACTIVE_STATUSES.includes(synced.status)) {
      return { bookingId: maphieuthue, bookingStatus: 'Chờ thanh toán', payment: normalizePayment(synced) };
    }
    if (synced.status === 'PAID') {
      return { bookingId: maphieuthue, bookingStatus: 'Đã xác nhận', payment: normalizePayment(synced) };
    }
  }

  if (bookingStatus !== 'Chưa thanh toán') {
    throw new Error('Phieu thue nay khong con o trang thai cho thanh toan.');
  }

  const amount = Math.round(Number(booking.tongtienphieuthue ?? 0));
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('So tien thanh toan khong hop le.');
  }

  const orderCode = generateOrderCode();
  const expiresAt = new Date(Date.now() + getPaymentHoldMinutes() * 60 * 1000);
  const paymentLink = await createPayOSPaymentLink({
    orderCode,
    amount,
    description: buildPayOSDescription(maphieuthue),
    buyerName: booking.khachhang?.hovaten ?? undefined,
    buyerPhone: booking.khachhang?.sdt ?? undefined,
    expiredAt: toUnixTimestamp(expiresAt),
    items: [
      {
        name: `Phieu ${String(maphieuthue).slice(0, 20)}`,
        quantity: 1,
        price: amount,
      },
    ],
  });

  const { data, error } = await supabase
    .from('payments')
    .insert({
      maphieuthue,
      provider: 'PAYOS',
      order_code: orderCode,
      payment_link_id: paymentLink.paymentLinkId,
      checkout_url: paymentLink.checkoutUrl,
      qr_code: paymentLink.qrCode,
      amount,
      status: paymentLink.status,
      expires_at: toIsoTimestamp(paymentLink.expiredAt ? paymentLink.expiredAt * 1000 : expiresAt),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Khong the luu payment vao Supabase.');
  }

  return {
    bookingId: maphieuthue,
    bookingStatus: 'Chờ thanh toán',
    payment: normalizePayment(data as PaymentRow),
  };
}

export async function getPaymentStatusForBooking(
  maphieuthue: string,
  options?: { forceSync?: boolean },
) {
  await getBookingForPayment(maphieuthue);
  const latest = await getLatestPaymentRow(maphieuthue);
  if (!latest) {
    return {
      bookingId: maphieuthue,
      bookingStatus: 'Chờ thanh toán',
      payment: null,
    };
  }

  const synced = await syncPaymentRow(latest, options?.forceSync ?? false);
  return {
    bookingId: maphieuthue,
    bookingStatus: synced.status === 'PAID' ? 'Đã xác nhận' : synced.status === 'EXPIRED' || synced.status === 'CANCELLED' || synced.status === 'FAILED' ? 'Đã hủy' : 'Chờ thanh toán',
    payment: normalizePayment(synced),
  };
}

export async function recreatePaymentForBooking(maphieuthue: string) {
  const latest = await getLatestPaymentRow(maphieuthue);
  if (latest && ACTIVE_STATUSES.includes(latest.status)) {
    await cancelExistingActivePayment(latest, 'Tao ma thanh toan moi');
  }
  return createPaymentForBooking(maphieuthue);
}

export async function cancelActivePaymentForBooking(maphieuthue: string, reason: string) {
  const latest = await getLatestPaymentRow(maphieuthue);
  if (!latest || TERMINAL_STATUSES.includes(latest.status)) {
    return null;
  }
  return cancelExistingActivePayment(latest, reason);
}
