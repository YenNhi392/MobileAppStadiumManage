import { supabaseAdminClient as supabase } from '../../config/supabase.js';

const SELECT_DC = `
  madc,
  dongiachothue,
  sotienthechan,
  trangthai,
  hinhanh,
  maloaidc,
  macs,
  loaidungcu (maloaidc, tenloaidc, maloaithethao, loaithethao (tenloaithethao))
`;

// ─── Helpers ────────────────────────────────────────────────────────────────

const nextCode = (rows: any[] | null, key: string, prefix: string, pad: number) => {
  let max = 0;
  for (const r of rows ?? []) {
    const m = String(r[key]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
};

/** Tìm loại thể thao theo tên (không phân biệt hoa thường), tạo mới nếu chưa có */
async function timHoacTaoLoaiTheThao(ten?: string): Promise<string | null> {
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

/**
 * Tìm loại dụng cụ theo tên (không phân biệt hoa thường), tạo mới nếu chưa có.
 * Trả về maloaidc.
 */
export async function timHoacTaoLoaiDungCu(
  tenloaidc: string,
  tenloaithethao?: string,
): Promise<string> {
  const name = (tenloaidc ?? '').trim();
  if (!name) throw new Error('Thiếu tên loại dụng cụ.');

  const { data: found } = await supabase
    .from('loaidungcu')
    .select('maloaidc')
    .ilike('tenloaidc', name)
    .limit(1)
    .maybeSingle();
  if (found?.maloaidc) return found.maloaidc as string;

  const maloaithethao = await timHoacTaoLoaiTheThao(tenloaithethao);

  const { data: all } = await supabase.from('loaidungcu').select('maloaidc');
  const ma = nextCode(all, 'maloaidc', 'LDC', 3);
  const { error } = await supabase.from('loaidungcu').insert({
    maloaidc: ma,
    tenloaidc: name,
    soluonghienco: 1,
    maloaithethao,
  });
  if (error) throw error;
  return ma;
}

// ─── CRUD dụng cụ ────────────────────────────────────────────────────────────

/** Lấy tất cả dụng cụ theo cơ sở */
export async function getAllDungCuByCoSo(macs: string) {
  const { data, error } = await supabase
    .from('dungcu')
    .select(SELECT_DC)
    .eq('macs', macs);
  if (error) return { data: null, error };
  return { data: data ?? [], error: null };
}

/** Lấy tất cả dụng cụ toàn hệ thống */
export async function getAllDungCu() {
  const { data, error } = await supabase.from('dungcu').select(SELECT_DC);
  if (error) return { data: null, error };
  return { data: data ?? [], error: null };
}

/** Lấy chi tiết 1 dụng cụ */
export async function getDungCuById(madc: string) {
  const { data, error } = await supabase
    .from('dungcu')
    .select(SELECT_DC)
    .eq('madc', madc)
    .single();
  if (error) return { data: null, error };
  return { data, error: null };
}

/** Thêm dụng cụ mới. Cho phép truyền maloaidc trực tiếp hoặc tenloaidc để tự tạo loại. */
export async function themDungCu(payload: {
  madc?: string;
  maloaidc?: string;
  tenloaidc?: string;
  tenloaithethao?: string;
  macs: string;
  dongiachothue?: number;
  trangthai?: string;
  hinhanh?: string;
}) {
  let maloaidc = payload.maloaidc;
  if (!maloaidc) {
    maloaidc = await timHoacTaoLoaiDungCu(
      payload.tenloaidc ?? '',
      payload.tenloaithethao,
    );
  }

  let madc = payload.madc;
  if (!madc) {
    const { data: all } = await supabase.from('dungcu').select('madc');
    madc = nextCode(all, 'madc', 'EQ', 3);
  }

  const { data, error } = await supabase
    .from('dungcu')
    .insert({
      madc,
      maloaidc,
      macs: payload.macs,
      dongiachothue: payload.dongiachothue ?? 0,
      trangthai: payload.trangthai ?? 'Sẵn sàng',
      hinhanh: payload.hinhanh ?? null,
    })
    .select(SELECT_DC)
    .single();

  if (error) return { data: null, error };
  return { data, error: null };
}

/** Cập nhật dụng cụ */
export async function capNhatDungCu(
  madc: string,
  payload: { dongiachothue?: number; trangthai?: string; hinhanh?: string },
) {
  const updateData: Record<string, any> = {};
  if (payload.dongiachothue !== undefined) updateData.dongiachothue = payload.dongiachothue;
  if (payload.trangthai !== undefined) updateData.trangthai = payload.trangthai;
  if (payload.hinhanh !== undefined) updateData.hinhanh = payload.hinhanh;

  const { data, error } = await supabase
    .from('dungcu')
    .update(updateData)
    .eq('madc', madc)
    .select(SELECT_DC)
    .single();

  if (error) return { data: null, error };
  return { data, error: null };
}

/** Xóa dụng cụ (hard delete — bảng dungcu không có cột is_delete) */
export async function xoaDungCu(madc: string) {
  const { error } = await supabase.from('dungcu').delete().eq('madc', madc);
  return { error };
}
