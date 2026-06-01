import { supabaseAdminClient as supabase } from '../../config/supabase.js';

const nextCode = (rows: any[] | null, key: string, prefix: string, pad: number) => {
  let max = 0;
  for (const r of rows ?? []) {
    const m = String(r[key]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
};

// ─── Loại thể thao ───────────────────────────────────────────────────────────

export async function listLoaiTheThao() {
  return await supabase
    .from('loaithethao')
    .select('*')
    .order('maloaithethao', { ascending: true });
}

export async function createLoaiTheThao(payload: {
  tenloaithethao: string;
  ghichu?: string;
}) {
  const { data: all } = await supabase.from('loaithethao').select('maloaithethao');
  const ma = nextCode(all, 'maloaithethao', 'LTT', 2);
  return await supabase
    .from('loaithethao')
    .insert({
      maloaithethao: ma,
      tenloaithethao: payload.tenloaithethao,
      ghichu: payload.ghichu ?? null,
    })
    .select()
    .single();
}

export async function updateLoaiTheThao(
  id: string,
  payload: { tenloaithethao?: string; ghichu?: string },
) {
  const upd: Record<string, any> = {};
  if (payload.tenloaithethao !== undefined) upd.tenloaithethao = payload.tenloaithethao;
  if (payload.ghichu !== undefined) upd.ghichu = payload.ghichu;
  return await supabase
    .from('loaithethao')
    .update(upd)
    .eq('maloaithethao', id)
    .select()
    .single();
}

export async function deleteLoaiTheThao(id: string) {
  return await supabase.from('loaithethao').delete().eq('maloaithethao', id);
}

// ─── Loại dụng cụ ────────────────────────────────────────────────────────────

export async function listLoaiDungCu() {
  return await supabase
    .from('loaidungcu')
    .select('*, loaithethao (tenloaithethao)')
    .order('maloaidc', { ascending: true });
}

async function timHoacTaoLoaiTheThaoTheoTen(ten?: string): Promise<string | null> {
  const name = (ten ?? '').trim();
  if (!name) return null;
  const { data: found } = await supabase
    .from('loaithethao')
    .select('maloaithethao')
    .ilike('tenloaithethao', name)
    .limit(1)
    .maybeSingle();
  if (found?.maloaithethao) return found.maloaithethao as string;
  const { data: all } = await supabase.from('loaithethao').select('maloaithethao');
  const ma = nextCode(all, 'maloaithethao', 'LTT', 2);
  const { error } = await supabase
    .from('loaithethao')
    .insert({ maloaithethao: ma, tenloaithethao: name });
  if (error) throw error;
  return ma;
}

export async function createLoaiDungCu(payload: {
  tenloaidc: string;
  soluonghienco?: number;
  maloaithethao?: string;
  tenloaithethao?: string;
}) {
  let maloaithethao = payload.maloaithethao ?? null;
  if (!maloaithethao && payload.tenloaithethao) {
    maloaithethao = await timHoacTaoLoaiTheThaoTheoTen(payload.tenloaithethao);
  }
  const { data: all } = await supabase.from('loaidungcu').select('maloaidc');
  const ma = nextCode(all, 'maloaidc', 'LDC', 3);
  return await supabase
    .from('loaidungcu')
    .insert({
      maloaidc: ma,
      tenloaidc: payload.tenloaidc,
      soluonghienco: payload.soluonghienco ?? 0,
      maloaithethao,
    })
    .select('*, loaithethao (tenloaithethao)')
    .single();
}

export async function updateLoaiDungCu(
  id: string,
  payload: { tenloaidc?: string; soluonghienco?: number; maloaithethao?: string },
) {
  const upd: Record<string, any> = {};
  if (payload.tenloaidc !== undefined) upd.tenloaidc = payload.tenloaidc;
  if (payload.soluonghienco !== undefined) upd.soluonghienco = payload.soluonghienco;
  if (payload.maloaithethao !== undefined) upd.maloaithethao = payload.maloaithethao;
  return await supabase
    .from('loaidungcu')
    .update(upd)
    .eq('maloaidc', id)
    .select('*, loaithethao (tenloaithethao)')
    .single();
}

export async function deleteLoaiDungCu(id: string) {
  return await supabase.from('loaidungcu').delete().eq('maloaidc', id);
}
