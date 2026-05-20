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
          maloaithethao,
          macs,
          loaithethao (
            tenloaithethao
          )
        ) 
      `)
      .eq('loaidungcu.macs', macs) 
      .eq('trangthai', 'Sẵn sàng'); 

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

    const finalArray = Array.from(grouped.values());
    
    // 👉 Sắp xếp mảng theo thứ tự chữ cái của tên dụng cụ (A-Z)
    finalArray.sort((a: any, b: any) => {
      const nameA = a.tenloaidc || '';
      const nameB = b.tenloaidc || '';
      return nameA.localeCompare(nameB, 'vi'); // 'vi' để hiểu bảng chữ cái tiếng Việt
    });

    // Trả về mảng đã sắp xếp
    return { data: finalArray, error: null }
  },

  // Lấy danh sách phân loại (Bóng đá, Pickleball...)
  getLoaiTheThao: async () => {
    const { data, error } = await supabase
      .from('loaithethao')
      .select('maloaithethao, tenloaithethao');
    return { data, error };
  }
};