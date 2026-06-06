// Dùng service-role client (bỏ qua RLS) giống booking.model & các module khác.
// Trước đây dùng anon key (supabase.config) khiến query dungcu/loaidungcu bị
// chặn quyền -> backend trả 500 -> FE customer "Không có dụng cụ khả dụng".
import { supabaseAdminClient as supabase } from '../../config/supabase.js';

export const dungCuModel = {
  getAllDungCu: async (
    macs: string,
    searchQuery?: string,
    maLoaiTheThao?: string,
    date?: string,
    gioBd?: string,
    gioKt?: string,
  ) => {
    // Lấy tất cả dụng cụ cụ thể tại cơ sở đó (chỉ loại trừ Bảo trì;
    // "bận" sẽ tính động theo khung giờ, không dựa vào trạng thái)
    let query = supabase
      .from('dungcu')
      .select(`
        madc,
        dongiachothue,
        soluong,
        trangthai,
        maloaidc,
        macs,
        loaidungcu!inner (
          tenloaidc,
          maloaithethao,
          loaithethao (
            tenloaithethao
          )
        )
      `)
      .eq('macs', macs) // Mã cơ sở nằm ở bảng dungcu, KHÔNG có trên loaidungcu
      .neq('trangthai', 'Bảo trì');

    // Tìm kiếm và lọc theo danh mục
    if (searchQuery) {
      query = query.ilike('loaidungcu.tenloaidc', `%${searchQuery}%`);
    }
    if (maLoaiTheThao) {
      query = query.eq('loaidungcu.maloaithethao', maLoaiTheThao);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Lỗi Query Dụng Cụ:', error);
      return { data: null, error };
    }

    // Logic gom nhóm theo giá tiền
    const grouped = new Map();
    data?.forEach((item: any) => {
      // Tạo một cái ID duy nhất kết hợp giữa Mã loại và Giá tiền (VD: LD01_20000)
      const uniqueKey = `${item.maloaidc}_${item.dongiachothue}`;

      if (!grouped.has(uniqueKey)) {
        grouped.set(uniqueKey, {
          id: uniqueKey, 
          maloaidc: item.maloaidc,
          tenloaidc: item.loaidungcu?.tenloaidc,
          maloaithethao: item.loaidungcu?.maloaithethao,
          loaithethao: {
            tenloaithethao: item.loaidungcu?.loaithethao?.tenloaithethao
          },
          dongiachothue: item.dongiachothue,
          hinhanh: null, // bảng dungcu không có cột hinhanh
          soluonghienco: Number(item.soluong ?? 1), // gom theo soluong (loại gộp 1 dòng = nhiều cái)
          danhSachMaDc: [item.madc] // Gom các mã con lại để làm phiếu thuê
        });
      } else {
        const existing = grouped.get(uniqueKey);
        existing.soluonghienco += Number(item.soluong ?? 1);
        existing.danhSachMaDc.push(item.madc);
      }
    });

    const finalArray = Array.from(grouped.values());

    // 👉 Truy vết theo KHUNG GIỜ: trừ số lượng đang bận bởi các phiếu thuê giao giờ
    //    (con = tổng tồn - đang bận trong [gioBd, gioKt] cùng ngày, cùng cơ sở)
    if (date && gioBd && gioKt) {
      const toMin = (t: string) => {
        const [h, m] = String(t).split(':').map(Number);
        return h * 60 + (m || 0);
      };
      const s = toMin(gioBd);
      const e = toMin(gioKt);

      const { data: pts } = await supabase
        .from('phieuthue')
        .select('maphieuthue, ct_thuesan(giobd, giokt)')
        .eq('macs', macs)
        .eq('ngaylap', date)
        .neq('trangthai', 'Đã hủy');

      const overlapIds: string[] = [];
      for (const pt of pts ?? []) {
        const sans = (pt as any).ct_thuesan ?? [];
        if (sans.length === 0) continue;
        const ps = Math.min(...sans.map((c: any) => toMin(c.giobd)));
        const pe = Math.max(...sans.map((c: any) => toMin(c.giokt)));
        if (ps < e && pe > s) overlapIds.push((pt as any).maphieuthue);
      }

      const busyByLoai = new Map<string, number>();
      if (overlapIds.length > 0) {
        const { data: busyRows } = await supabase
          .from('ct_thuedungcu')
          .select('soluong, dungcu(maloaidc)')
          .in('maphieuthue', overlapIds);
        for (const r of busyRows ?? []) {
          const ml = (r as any).dungcu?.maloaidc;
          if (ml) busyByLoai.set(ml, (busyByLoai.get(ml) ?? 0) + Number((r as any).soluong ?? 0));
        }
      }

      for (const item of finalArray) {
        const busy = busyByLoai.get(item.maloaidc) ?? 0;
        item.soluonghienco = Math.max(0, item.soluonghienco - busy);
      }
    }

    const visibleArray = finalArray.filter((item: any) => Number(item.soluonghienco ?? 0) > 0);

    // Sắp xếp theo tên (A-Z)
    visibleArray.sort((a: any, b: any) => {
      const nameA = a.tenloaidc || '';
      const nameB = b.tenloaidc || '';
      return nameA.localeCompare(nameB, 'vi');
    });

    return { data: visibleArray, error: null }
  },

  // Lấy danh sách phân loại (Bóng đá, Pickleball...)
  getLoaiTheThao: async () => {
    const { data, error } = await supabase
      .from('loaithethao')
      .select('maloaithethao, tenloaithethao');
    return { data, error };
  }
};
