import { supabaseAdminClient as supabase } from '../../config/supabase.js';

/** Danh sách phiếu thuê trong 1 ngày của cơ sở */
export async function getHoatDongTrongNgay(macs: string | undefined, date: string) {
  const start = date; // 'YYYY-MM-DD'
  // Tính ngày kế tiếp bằng UTC để tránh lệch timezone của server
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  const end = d.toISOString().slice(0, 10);

  let query = supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      trangthai,
      macs,
      ct_thuesan ( masan, giobd, giokt, san (tensan, hinhanh) ),
      ct_thuedungcu ( madc )
    `,
    )
    .gte('ngaylap', start)
    .lt('ngaylap', end)
    .order('ngaylap', { ascending: false });

  if (macs) query = query.eq('macs', macs);

  return await query;
}

function madcListByPhieu(maphieuthue: string) {
  return supabase
    .from('ct_thuedungcu')
    .select('madc')
    .eq('maphieuthue', maphieuthue);
}

/** Xác nhận cho thuê dụng cụ -> dụng cụ chuyển "Đang thuê" */
export async function xacNhanChoThueDungCu(maphieuthue: string) {
  const { data, error } = await madcListByPhieu(maphieuthue);
  if (error) return { error };
  const ids = (data ?? []).map((r: any) => r.madc);
  if (ids.length > 0) {
    const { error: e2 } = await supabase
      .from('dungcu')
      .update({ trangthai: 'Đang thuê' })
      .in('madc', ids);
    if (e2) return { error: e2 };
  }
  const { error: e3 } = await supabase
    .from('phieuthue')
    .update({ trangthai: 'Đang thuê' })
    .eq('maphieuthue', maphieuthue);
  return { error: e3 ?? null };
}

/** Xác nhận trả dụng cụ -> dụng cụ chuyển "Sẵn sàng" */
export async function xacNhanTraDungCu(maphieuthue: string) {
  const { data, error } = await madcListByPhieu(maphieuthue);
  if (error) return { error };
  const ids = (data ?? []).map((r: any) => r.madc);
  if (ids.length > 0) {
    const { error: e2 } = await supabase
      .from('dungcu')
      .update({ trangthai: 'Sẵn sàng' })
      .in('madc', ids);
    if (e2) return { error: e2 };
  }
  return { error: null };
}

/** Thanh toán phát sinh: cộng tiền phát sinh + hoàn tất phiếu */
export async function thanhToanPhatSinh(maphieuthue: string, soTien: number) {
  const { data: pt, error } = await supabase
    .from('phieuthue')
    .select('tongtienphieuthue, tongtienthechandc')
    .eq('maphieuthue', maphieuthue)
    .single();
  if (error) return { error };

  const tongMoi = Number(pt?.tongtienphieuthue ?? 0) + Number(soTien || 0);
  const phatSinhMoi = Number(pt?.tongtienthechandc ?? 0) + Number(soTien || 0);

  const { error: e2 } = await supabase
    .from('phieuthue')
    .update({
      tongtienphieuthue: tongMoi,
      tongtienthechandc: phatSinhMoi,
      trangthai: 'Đã thanh toán',
      ngaythanhtoan: new Date().toISOString().slice(0, 10),
    })
    .eq('maphieuthue', maphieuthue);

  return { error: e2 ?? null, data: { tongtienphieuthue: tongMoi } };
}
