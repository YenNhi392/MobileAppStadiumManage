import supabase from "../../config/supabase.config";

export const hangKhachHangModel = {
  // Lấy tất cả hạng
  getAllHang: async (searchQuery?: string) => {
    let query = supabase.from('hangkhachhang').select('*').order('tilegiamgia', { ascending: true });; 
    
    if (searchQuery) {
        query = query.ilike('tenhtv', `%${searchQuery}%`); 
    }
    
    const { data, error } = await query;
    return { data, error };
  },

  // Lấy chi tiết 1 hạng
  getHangById: async (mahtv: string) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .select("*")
      .eq("mahtv", mahtv)
      .maybeSingle();
    return { data, error };
  },

  // Thêm hạng mới (tự sinh mã hạng HTVxxx nếu chưa truyền)
  createHang: async (hangData: any) => {
    const payload = { ...hangData };

    if (!payload.mahtv) {
      const { data: all } = await supabase
        .from("hangkhachhang")
        .select("mahtv");
      let max = 0;
      for (const r of all ?? []) {
        const m = String(r.mahtv).match(/(\d+)\s*$/);
        if (m) max = Math.max(max, parseInt(m[1], 10));
      }
      payload.mahtv = `HTV${String(max + 1).padStart(3, "0")}`;
    }

    const { data, error } = await supabase
      .from("hangkhachhang")
      .insert([payload])
      .select();
    return { data, error };
  },

  // Cập nhật hạng
  updateHang: async (mahtv: string, updateData: any) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .update(updateData)
      .eq("mahtv", mahtv)
      .select();
    return { data, error };
  },

  // Xóa cứng hạng khách hàng
  deleteHang: async (mahtv: string) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .delete()
      .eq("mahtv", mahtv)
      .select();
    return { data, error };
  },
};
