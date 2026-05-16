import supabase from '../../config/supabase.config';

export const dungCuModel = {
  getAllDungCu: async (macs: string, searchQuery?: string, maLoaiTheThao?: string) => {
    // Lấy tất cả dụng cụ cụ thể tại cơ sở đó
    let query = supabase
      .from('dungcu')
      .select(`
        madc,
        dongiachothue,
        hinhanh,
        trangthai,
        maloaidc,
        loaidungcu!inner (
          tenloaidc,
          maloaithethao
        ) 
      `)
      .eq('macs', macs)
      .eq('trangthai', 'sẵn sàng'); 

    // Tìm kiếm và lọc theo danh mục
    if (searchQuery) {
      query = query.ilike('loaidungcu.tenloaidc', `%${searchQuery}%`);
    }
    if (maLoaiTheThao) {
      query = query.eq('loaidungcu.maloaithethao', maLoaiTheThao);
    }

    const { data, error } = await query;
    if (error) return { data: null, error };

    // Logic gom nhóm theo giá tiền
    const grouped = new Map();
    data?.forEach((item: any) => {
      // Tạo một cái ID duy nhất kết hợp giữa Mã loại và Giá tiền (VD: LD01_20000)
      const uniqueKey = `${item.maloaidc}_${item.dongiachothue}`;

      if (!grouped.has(uniqueKey)) {
        grouped.set(uniqueKey, {
          id: uniqueKey, // Dùng ID này cho Frontend để phân biệt
          maloaidc: item.maloaidc,
          tenloaidc: item.loaidungcu?.tenloaidc,
          maloaithethao: item.loaidungcu?.maloaithethao,
          dongiachothue: item.dongiachothue,
          hinhanh: item.hinhanh,
          soluonghienco: 1, 
          danhSachMaDc: [item.madc] // Gom các mã con lại để mốt làm phiếu thuê
        });
      } else {
        const existing = grouped.get(uniqueKey);
        existing.soluonghienco += 1;
        existing.danhSachMaDc.push(item.madc);
      }
    });

    // Trả về mảng đã được gom nhóm
    return { data: Array.from(grouped.values()), error: null };
  },

  // Lấy danh sách phân loại (Bóng đá, Pickleball...)
  getLoaiTheThao: async () => {
    const { data, error } = await supabase
      .from('loaithethao')
      .select('maloaithethao, tenloaithethao');
    return { data, error };
  }
};