import { PayOS } from '@payos/node';
import type { Webhook, WebhookData } from '@payos/node/lib/resources/webhooks/webhook.js';
import { env } from '../../config/env.js';

let cachedClient: PayOS | null = null;

const DEFAULT_PAYOS_RETURN_URL = 'https://example.com/payos/return';
const DEFAULT_PAYOS_CANCEL_URL = 'https://example.com/payos/cancel';

function requirePayOSConfig() {
  if (!env.PAYOS_CLIENT_ID || !env.PAYOS_API_KEY || !env.PAYOS_CHECKSUM_KEY) {
    throw new Error(
      'PayOS chua duoc cau hinh. Hay them PAYOS_CLIENT_ID, PAYOS_API_KEY va PAYOS_CHECKSUM_KEY.',
    );
  }
}

export function getPayOSClient() {
  requirePayOSConfig();
  if (!cachedClient) {
    cachedClient = new PayOS({
      clientId: env.PAYOS_CLIENT_ID,
      apiKey: env.PAYOS_API_KEY,
      checksumKey: env.PAYOS_CHECKSUM_KEY,
      timeout: 30000,
    });
  }
  return cachedClient;
}

import fs from 'node:fs';
import path from 'node:path';

export function getPaymentHoldMinutes() {
  try {
    const THAMSO_PATH = path.resolve(process.cwd(), 'src', 'config', 'thamso.json');
    if (fs.existsSync(THAMSO_PATH)) {
      const data = JSON.parse(fs.readFileSync(THAMSO_PATH, 'utf-8'));
      if (data && typeof data.holdTime === 'number' && data.holdTime > 0) {
        return data.holdTime;
      }
    }
  } catch (error) {
    // Ignore error and fallback
  }
  return Number.isFinite(env.PAYMENT_HOLD_MINUTES) && env.PAYMENT_HOLD_MINUTES > 0
    ? env.PAYMENT_HOLD_MINUTES
    : 10;
}

export function getReturnUrl() {
  return env.PAYOS_RETURN_URL || DEFAULT_PAYOS_RETURN_URL;
}

export function getCancelUrl() {
  return env.PAYOS_CANCEL_URL || DEFAULT_PAYOS_CANCEL_URL;
}

export function buildPayOSDescription(bookingId: string) {
  return String(bookingId).slice(0, 9);
}

export async function createPayOSPaymentLink(input: {
  orderCode: number;
  amount: number;
  description: string;
  buyerName?: string | null;
  buyerPhone?: string | null;
  items: { name: string; quantity: number; price: number; unit?: string }[];
  expiredAt?: number;
}) {
  return getPayOSClient().paymentRequests.create({
    orderCode: input.orderCode,
    amount: input.amount,
    description: input.description,
    buyerName: input.buyerName ?? undefined,
    buyerPhone: input.buyerPhone ?? undefined,
    items: input.items,
    returnUrl: getReturnUrl(),
    cancelUrl: getCancelUrl(),
    expiredAt: input.expiredAt,
  });
}

export async function getPayOSPaymentLink(orderCode: number) {
  return getPayOSClient().paymentRequests.get(orderCode);
}

export async function cancelPayOSPaymentLink(orderCode: number, reason?: string) {
  return getPayOSClient().paymentRequests.cancel(orderCode, reason);
}

export async function verifyPayOSWebhook(payload: Record<string, unknown>) {
  return getPayOSClient().webhooks.verify(payload as Webhook);
}

export type PayOSWebhookData = WebhookData;
