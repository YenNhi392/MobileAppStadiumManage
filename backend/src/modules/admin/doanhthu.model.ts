import { supabaseAdminClient as supabase } from '../../config/supabase.js';

/** Các trạng thái phiếu được tính là doanh thu (loại trừ "Đã hủy") */
const TRANG_THAI_DOANH_THU = ['Đã xác nhận', 'Đã thanh toán', 'Đã thanh toán '];

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Trả khoảng [start, end) cho tháng/năm; nếu thiếu tháng -> cả năm */
function buildRange(month?: number, year?: number) {
  const y = year ?? new Date().getFullYear();
  if (month && month >= 1 && month <= 12) {
    const start = `${y}-${pad2(month)}-01`;
    const end =
      month === 12 ? `${y + 1}-01-01` : `${y}-${pad2(month + 1)}-01`;
    return { start, end };
  }
  return { start: `${y}-01-01`, end: `${y + 1}-01-01` };
}

/** Tổng quan doanh thu theo cơ sở + tháng/năm */
export async function getTongQuan(
  macs: string | undefined,
  month: number | undefined,
  year: number | undefined,
) {
  const { start, end } = buildRange(month, year);

  let query = supabase
    .from('phieuthue')
    .select('maphieuthue, ngaylap, tongtienphieuthue, trangthai, macs')
    .gte('ngaylap', start)
    .lt('ngaylap', end);

  if (macs && macs !== 'ALL') query = query.eq('macs', macs);

  const { data, error } = await query;
  if (error) return { data: null, error };

  const rows = (data ?? []).filter((r) =>
    TRANG_THAI_DOANH_THU.includes(String(r.trangthai ?? '').trim()),
  );

  const doanhThu = rows.reduce(
    (s, r) => s + Number(r.tongtienphieuthue ?? 0),
    0,
  );

  // Biểu đồ theo ngày trong khoảng (index theo ngày trong tháng nếu có month)
  const bieuDoMap = new Map<string, number>();
  for (const r of rows) {
    const day = String(r.ngaylap ?? '').slice(0, 10);
    bieuDoMap.set(day, (bieuDoMap.get(day) ?? 0) + Number(r.tongtienphieuthue ?? 0));
  }
  const bieuDoTheoNgay = Array.from(bieuDoMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([ngay, tong]) => ({ ngay, tong }));

  // Bug #9: doanh thu theo 12 tháng trong năm (không phụ thuộc tháng đang chọn)
  const y = year ?? new Date().getFullYear();
  let yearQuery = supabase
    .from('phieuthue')
    .select('ngaylap, tongtienphieuthue, trangthai, macs')
    .gte('ngaylap', `${y}-01-01`)
    .lt('ngaylap', `${y + 1}-01-01`);
  if (macs && macs !== 'ALL') yearQuery = yearQuery.eq('macs', macs);

  const { data: yearData } = await yearQuery;
  const yearRows = (yearData ?? []).filter((r) =>
    TRANG_THAI_DOANH_THU.includes(String(r.trangthai ?? '').trim()),
  );
  const thangTong = new Array(12).fill(0);
  for (const r of yearRows) {
    const mm = Number(String(r.ngaylap ?? '').slice(5, 7));
    if (mm >= 1 && mm <= 12) {
      thangTong[mm - 1] += Number(r.tongtienphieuthue ?? 0);
    }
  }
  const bieuDoTheoThang = thangTong.map((tong, i) => ({ thang: i + 1, tong }));

  return {
    data: {
      doanhThu,
      chiPhi: 0, // hệ thống chưa có bảng chi phí
      loiNhuan: doanhThu,
      soHoaDon: rows.length,
      bieuDoTheoNgay,
      bieuDoTheoThang,
    },
    error: null,
  };
}

/** Danh sách hóa đơn (phiếu thuê) theo cơ sở + tháng/năm + tìm kiếm */
export async function listHoaDon(filters: {
  macs?: string;
  month?: number;
  year?: number;
  search?: string;
}) {
  const { start, end } = buildRange(filters.month, filters.year);

  let query = supabase
    .from('phieuthue')
    .select(
      'maphieuthue, ngaylap, tongtienphieuthue, trangthai, macs, coso (tencs, diachi)',
    )
    .gte('ngaylap', start)
    .lt('ngaylap', end)
    .order('ngaylap', { ascending: false });

  if (filters.macs && filters.macs !== 'ALL') query = query.eq('macs', filters.macs);
  if (filters.search) query = query.ilike('maphieuthue', `%${filters.search}%`);

  return await query;
}

/** Chi tiết 1 hóa đơn */
export async function getHoaDonDetail(maphieuthue: string) {
  return await supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      tongtienthuesan,
      tongtienthuedc,
      tongtienthechandc,
      tongtienphieuthue,
      phuongthuctt,
      trangthai,
      macs,
      makh,
      khachhang (hovaten, sdt),
      coso (tencs, diachi, hotline),
      ct_thuesan (masan, giobd, giokt, giamgia, thanhtien, san (tensan, dongiathuesan, loaithethao (tenloaithethao))),
      ct_thuedungcu (madc, dongiachothue, soluong, dungcu (loaidungcu (tenloaidc)))
    `,
    )
    .eq('maphieuthue', maphieuthue)
    .single();
}
