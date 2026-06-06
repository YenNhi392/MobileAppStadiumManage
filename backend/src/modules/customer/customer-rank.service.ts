import { supabaseAdminClient as supabase } from '../../config/supabase.js';

export type CustomerRankDiscount = {
  mahtv: string | null;
  tenhtv: string | null;
  tilegiamgia: number;
};

function normalizeDiscountRate(value: unknown) {
  const rate = Number(value ?? 0);
  if (!Number.isFinite(rate)) return 0;
  return Math.min(100, Math.max(0, rate));
}

async function getBestRankForSpending(totalSpending: number) {
  const { data, error } = await supabase
    .from('hangkhachhang')
    .select('mahtv, dk_chitieu')
    .order('dk_chitieu', { ascending: true });

  if (error) {
    return null;
  }

  let bestRankId: string | null = null;
  for (const rank of data ?? []) {
    const threshold = Number((rank as any).dk_chitieu);
    if (!Number.isFinite(threshold)) continue;
    if (totalSpending >= threshold) {
      bestRankId = (rank as any).mahtv ?? bestRankId;
    } else {
      break;
    }
  }

  return bestRankId;
}

export async function getCustomerRankDiscount(makh: string): Promise<CustomerRankDiscount> {
  const { data: customer, error: customerError } = await supabase
    .from('khachhang')
    .select('mahtv')
    .eq('makh', makh)
    .maybeSingle();

  if (customerError) {
    throw new Error(`Khong the lay hang khach hang: ${customerError.message}`);
  }

  const mahtv = (customer?.mahtv as string | null) ?? null;
  if (!mahtv) {
    return { mahtv: null, tenhtv: null, tilegiamgia: 0 };
  }

  const { data: rank, error: rankError } = await supabase
    .from('hangkhachhang')
    .select('mahtv, tenhtv, tilegiamgia')
    .eq('mahtv', mahtv)
    .maybeSingle();

  if (rankError) {
    throw new Error(`Khong the lay ti le giam gia: ${rankError.message}`);
  }

  return {
    mahtv,
    tenhtv: (rank?.tenhtv as string | null) ?? null,
    tilegiamgia: normalizeDiscountRate(rank?.tilegiamgia),
  };
}

export async function addCustomerSpendingAndRefreshRank(makh: string | null, amount: number) {
  const spendingDelta = Math.round(Number(amount ?? 0));
  if (!makh || !Number.isFinite(spendingDelta) || spendingDelta <= 0) return;

  const { data: customer, error: customerError } = await supabase
    .from('khachhang')
    .select('tongchitieu')
    .eq('makh', makh)
    .maybeSingle();

  if (customerError || !customer) {
    if (customerError) throw new Error(`Khong the cap nhat chi tieu: ${customerError.message}`);
    return;
  }

  const nextSpending = Number(customer.tongchitieu ?? 0) + spendingDelta;
  const nextRankId = await getBestRankForSpending(nextSpending);
  const patch: Record<string, unknown> = { tongchitieu: nextSpending };

  if (nextRankId) {
    patch.mahtv = nextRankId;
  }

  const { error: updateError } = await supabase
    .from('khachhang')
    .update(patch)
    .eq('makh', makh);

  if (updateError) {
    throw new Error(`Khong the cap nhat hang khach hang: ${updateError.message}`);
  }
}
