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
  phanbiet?: boolean;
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
      phanbiet: payload.phanbiet ?? true, // true = phân biệt từng cái, false = gộp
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

/**
 * Xóa loại dụng cụ kèm cascade:
 *  - Lấy dụng cụ thuộc loại; CHẶN nếu có cái đang/đã được thuê (ct_thuedungcu)
 *  - Xóa dungcu của loại
 *  - Xóa chi tiết phiếu nhập (ct_phieunhapdc) tham chiếu loại
 *  - Xóa loại
 */
export async function deleteLoaiDungCu(id: string) {
  // 1. Dụng cụ thuộc loại
  const { data: dcRows, error: e0 } = await supabase
    .from('dungcu')
    .select('madc')
    .eq('maloaidc', id);
  if (e0) return { error: e0 };
  const madcList = (dcRows ?? []).map(r => r.madc as string);

  // 2. Chặn nếu có dụng cụ đang/đã được thuê
  if (madcList.length > 0) {
    const { data: used } = await supabase
      .from('ct_thuedungcu')
      .select('madc')
      .in('madc', madcList)
      .limit(1);
    if (used && used.length > 0) {
      return {
        error: new Error('Không thể xóa: có dụng cụ thuộc loại này đang/đã được thuê.'),
      };
    }
    // 3. Xóa dụng cụ của loại
    const { error: e1 } = await supabase.from('dungcu').delete().eq('maloaidc', id);
    if (e1) return { error: e1 };
  }

  // 4. Xóa chi tiết phiếu nhập tham chiếu loại
  const { error: e2 } = await supabase.from('ct_phieunhapdc').delete().eq('maloaidc', id);
  if (e2) return { error: e2 };

  // 5. Xóa loại
  return await supabase.from('loaidungcu').delete().eq('maloaidc', id);
}
