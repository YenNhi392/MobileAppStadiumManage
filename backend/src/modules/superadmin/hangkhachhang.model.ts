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

  // Thêm hạng mới
  createHang: async (hangData: any) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .insert([hangData])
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
