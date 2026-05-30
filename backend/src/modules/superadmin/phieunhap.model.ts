import { supabaseAdminClient as supabase } from '../../config/supabase.js';

const SELECT_HEADER = `
  maphieunhap,
  ngaynhap,
  tongtiennhap,
  macs,
  coso ( macs, tencs, diachi )
`;

const SELECT_DETAIL = `
  maphieunhap,
  maloaidc,
  soluong,
  dongianhap,
  dongiachothue,
  sotienthechan,
  thanhtien,
  loaidungcu (
    maloaidc,
    tenloaidc,
    maloaithethao,
    loaithethao ( tenloaithethao )
  )
`;

const nextCode = (rows: any[] | null, key: string, prefix: string, pad: number) => {
  let max = 0;
  for (const r of rows ?? []) {
    const m = String(r[key]).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
};

export interface ChiTietPhieuNhapInput {
  maloaidc: string;
  soluong: number;
  dongianhap: number;
  dongiachothue?: number;
  sotienthechan?: number;
}

export interface ThemPhieuNhapPayload {
  macs: string;
  ngaynhap?: string;
  chitiet: ChiTietPhieuNhapInput[];
}

/** GET danh sách phiếu nhập, lọc theo cơ sở/khoảng ngày */
export async function getAllPhieuNhap(filters: {
  macs?: string;
  fromDate?: string;
  toDate?: string;
}) {
  let q = supabase.from('phieunhapdc').select(SELECT_HEADER).order('ngaynhap', { ascending: false });
  if (filters.macs) q = q.eq('macs', filters.macs);
  if (filters.fromDate) q = q.gte('ngaynhap', filters.fromDate);
  if (filters.toDate) q = q.lte('ngaynhap', filters.toDate);
  const { data, error } = await q;
  if (error) return { data: null, error };
  return { data: data ?? [], error: null };
}

/** GET chi tiết phiếu nhập (header + lines) */
export async function getPhieuNhapById(maphieunhap: string) {
  const { data: header, error: e1 } = await supabase
    .from('phieunhapdc')
    .select(SELECT_HEADER)
    .eq('maphieunhap', maphieunhap)
    .maybeSingle();
  if (e1) return { data: null, error: e1 };
  if (!header) return { data: null, error: null };

  const { data: lines, error: e2 } = await supabase
    .from('ct_phieunhapdc')
    .select(SELECT_DETAIL)
    .eq('maphieunhap', maphieunhap);
  if (e2) return { data: null, error: e2 };

  return { data: { ...header, chitiet: lines ?? [] }, error: null };
}

/**
 * Tạo phiếu nhập:
 *  - Validate macs/maloaidc tồn tại
 *  - Chèn header phieunhapdc
 *  - Chèn từng dòng ct_phieunhapdc (thanhtien = soluong * dongianhap)
 *  - Sinh `dungcu` tương ứng (madc auto), gán maphieunhap & macs
 *  - Cộng dồn loaidungcu.soluonghienco
 *  - Cập nhật tongtiennhap = sum(thanhtien)
 */
export async function themPhieuNhap(payload: ThemPhieuNhapPayload) {
  if (!payload.macs) return { data: null, error: new Error('Thiếu macs.') };
  if (!Array.isArray(payload.chitiet) || payload.chitiet.length === 0) {
    return { data: null, error: new Error('Phiếu nhập phải có ít nhất 1 dòng chi tiết.') };
  }

  // Validate macs tồn tại
  const { data: cs } = await supabase
    .from('coso')
    .select('macs')
    .eq('macs', payload.macs)
    .maybeSingle();
  if (!cs) return { data: null, error: new Error(`Cơ sở "${payload.macs}" không tồn tại.`) };

  // Gộp & validate dòng
  const seen = new Set<string>();
  for (const ct of payload.chitiet) {
    if (!ct.maloaidc) return { data: null, error: new Error('Thiếu maloaidc trong dòng.') };
    if (seen.has(ct.maloaidc)) {
      return {
        data: null,
        error: new Error(`Loại dụng cụ "${ct.maloaidc}" bị trùng. Gộp số lượng vào 1 dòng.`),
      };
    }
    seen.add(ct.maloaidc);
    if (!Number.isFinite(ct.soluong) || ct.soluong <= 0) {
      return { data: null, error: new Error('Số lượng dòng phải > 0.') };
    }
    if (!Number.isFinite(ct.dongianhap) || ct.dongianhap < 0) {
      return { data: null, error: new Error('Đơn giá nhập không hợp lệ.') };
    }
    if (ct.dongiachothue !== undefined && ct.dongiachothue < 0) {
      return { data: null, error: new Error('Đơn giá cho thuê không hợp lệ.') };
    }
    if (ct.sotienthechan !== undefined && ct.sotienthechan < 0) {
      return { data: null, error: new Error('Tiền thế chân không hợp lệ.') };
    }
  }

  // Validate maloaidc tồn tại + check scope theo cơ sở
  // (loaidungcu.macs có thể NULL = dùng chung; nếu có giá trị thì phải khớp payload.macs)
  const maloaidcs = Array.from(seen);
  const { data: foundLoai } = await supabase
    .from('loaidungcu')
    .select('maloaidc, macs')
    .in('maloaidc', maloaidcs);
  const loaiMap = new Map<string, string | null>(
    (foundLoai ?? []).map(r => [r.maloaidc as string, (r.macs as string | null) ?? null]),
  );
  const missing = maloaidcs.filter(m => !loaiMap.has(m));
  if (missing.length > 0) {
    return {
      data: null,
      error: new Error(`Loại dụng cụ không tồn tại: ${missing.join(', ')}`),
    };
  }
  const wrongScope = maloaidcs.filter(m => {
    const scope = loaiMap.get(m);
    return scope !== null && scope !== payload.macs;
  });
  if (wrongScope.length > 0) {
    return {
      data: null,
      error: new Error(
        `Loại dụng cụ không thuộc cơ sở ${payload.macs}: ${wrongScope.join(', ')}`,
      ),
    };
  }

  // Sinh mã phiếu nhập
  const { data: allHeaders } = await supabase.from('phieunhapdc').select('maphieunhap');
  const maphieunhap = nextCode(allHeaders, 'maphieunhap', 'PN', 4);
  const ngaynhap = payload.ngaynhap ?? new Date().toISOString().slice(0, 10);

  // Tính tổng
  const lines = payload.chitiet.map(ct => ({
    maphieunhap,
    maloaidc: ct.maloaidc,
    soluong: ct.soluong,
    dongianhap: ct.dongianhap,
    dongiachothue: ct.dongiachothue ?? 0,
    sotienthechan: ct.sotienthechan ?? 0,
    thanhtien: ct.soluong * ct.dongianhap,
  }));
  const tongtiennhap = lines.reduce((sum, l) => sum + Number(l.thanhtien || 0), 0);

  // Insert header
  const { error: e1 } = await supabase.from('phieunhapdc').insert({
    maphieunhap,
    ngaynhap,
    tongtiennhap,
    macs: payload.macs,
  });
  if (e1) return { data: null, error: e1 };

  // Insert detail
  const { error: e2 } = await supabase.from('ct_phieunhapdc').insert(lines);
  if (e2) {
    // rollback header
    await supabase.from('phieunhapdc').delete().eq('maphieunhap', maphieunhap);
    return { data: null, error: e2 };
  }

  // Sinh dụng cụ & cộng dồn loaidungcu.soluonghienco
  const { data: allDC } = await supabase.from('dungcu').select('madc');
  let nextSeq = (() => {
    let max = 0;
    for (const r of allDC ?? []) {
      const m = String(r.madc).match(/(\d+)\s*$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    }
    return max;
  })();

  const dungcuRows: any[] = [];
  for (const ct of payload.chitiet) {
    for (let i = 0; i < ct.soluong; i++) {
      nextSeq += 1;
      dungcuRows.push({
        madc: `DC${String(nextSeq).padStart(3, '0')}`,
        maloaidc: ct.maloaidc,
        maphieunhap,
        dongiachothue: ct.dongiachothue ?? 0,
        sotienthechan: ct.sotienthechan ?? 0,
        trangthai: 'Sẵn sàng',
      });
    }
  }
  if (dungcuRows.length > 0) {
    const { error: e3 } = await supabase.from('dungcu').insert(dungcuRows);
    if (e3) {
      await supabase.from('ct_phieunhapdc').delete().eq('maphieunhap', maphieunhap);
      await supabase.from('phieunhapdc').delete().eq('maphieunhap', maphieunhap);
      return { data: null, error: e3 };
    }
  }

  // Cộng dồn soluonghienco
  const byLoai: Record<string, number> = {};
  for (const ct of payload.chitiet) {
    byLoai[ct.maloaidc] = (byLoai[ct.maloaidc] ?? 0) + ct.soluong;
  }
  for (const [maloaidc, delta] of Object.entries(byLoai)) {
    const { data: row } = await supabase
      .from('loaidungcu')
      .select('soluonghienco')
      .eq('maloaidc', maloaidc)
      .maybeSingle();
    const current = Number(row?.soluonghienco ?? 0);
    await supabase
      .from('loaidungcu')
      .update({ soluonghienco: current + delta })
      .eq('maloaidc', maloaidc);
  }

  return getPhieuNhapById(maphieunhap);
}

/**
 * Cập nhật header phiếu nhập (chỉ ngày nhập).
 * Không cho sửa chi tiết vì đã sinh dụng cụ thực tế và có thể đã được thuê.
 */
export async function capNhatPhieuNhap(
  maphieunhap: string,
  payload: { ngaynhap?: string },
) {
  const updateData: Record<string, any> = {};
  if (payload.ngaynhap !== undefined) updateData.ngaynhap = payload.ngaynhap;

  if (Object.keys(updateData).length === 0) {
    return { data: null, error: new Error('Không có trường nào để cập nhật.') };
  }

  const { data, error } = await supabase
    .from('phieunhapdc')
    .update(updateData)
    .eq('maphieunhap', maphieunhap)
    .select(SELECT_HEADER)
    .single();
  if (error) return { data: null, error };
  if (!data) return { data: null, error: new Error('Phiếu nhập không tồn tại.') };
  return { data, error: null };
}

/**
 * Xóa phiếu nhập:
 *  - Trừ ngược loaidungcu.soluonghienco
 *  - Xóa dungcu đã gắn maphieunhap (chặn nếu có ràng buộc ct_thuedungcu)
 *  - Xóa ct_phieunhapdc, phieunhapdc
 */
export async function xoaPhieuNhap(maphieunhap: string) {
  // Kiểm tra phiếu nhập tồn tại
  const { data: existing } = await supabase
    .from('phieunhapdc')
    .select('maphieunhap')
    .eq('maphieunhap', maphieunhap)
    .maybeSingle();
  if (!existing) return { error: new Error('Phiếu nhập không tồn tại.') };

  const { data: lines, error: e1 } = await supabase
    .from('ct_phieunhapdc')
    .select('maloaidc, soluong')
    .eq('maphieunhap', maphieunhap);
  if (e1) return { error: e1 };

  // Kiểm tra dụng cụ thuộc phiếu đã từng được thuê chưa
  const { data: dcRows, error: e2 } = await supabase
    .from('dungcu')
    .select('madc')
    .eq('maphieunhap', maphieunhap);
  if (e2) return { error: e2 };

  const madcList = (dcRows ?? []).map(r => r.madc);
  if (madcList.length > 0) {
    const { data: used } = await supabase
      .from('ct_thuedungcu')
      .select('madc')
      .in('madc', madcList)
      .limit(1);
    if (used && used.length > 0) {
      return { error: new Error('Không thể xóa: có dụng cụ thuộc phiếu đang/đã được thuê.') };
    }
    const { error: e3 } = await supabase.from('dungcu').delete().eq('maphieunhap', maphieunhap);
    if (e3) return { error: e3 };
  }

  // Trừ ngược tồn loại dụng cụ
  const byLoai: Record<string, number> = {};
  for (const l of lines ?? []) {
    byLoai[l.maloaidc] = (byLoai[l.maloaidc] ?? 0) + Number(l.soluong ?? 0);
  }
  for (const [maloaidc, delta] of Object.entries(byLoai)) {
    const { data: row } = await supabase
      .from('loaidungcu')
      .select('soluonghienco')
      .eq('maloaidc', maloaidc)
      .maybeSingle();
    const current = Number(row?.soluonghienco ?? 0);
    await supabase
      .from('loaidungcu')
      .update({ soluonghienco: Math.max(0, current - delta) })
      .eq('maloaidc', maloaidc);
  }

  const { error: e4 } = await supabase
    .from('ct_phieunhapdc')
    .delete()
    .eq('maphieunhap', maphieunhap);
  if (e4) return { error: e4 };

  const { error: e5 } = await supabase.from('phieunhapdc').delete().eq('maphieunhap', maphieunhap);
  return { error: e5 };
}
