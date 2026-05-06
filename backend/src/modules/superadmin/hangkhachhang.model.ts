import supabase from "../../config/supabase.config";

export const hangKhachHangModel = {
  // Lấy tất cả hạng
  getAllHang: async () => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .select("*")
      .eq("is_delete", 0);
    return { data, error };
  },

  // Lấy chi tiết 1 hạng
  getHangById: async (mahtv: string) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .select("*")
      .eq("mahtv", mahtv)
      .eq("is_delete", 0)
      .maybeSingle();
    return { data, error };
  },

  // Thêm hạng mới
  createHang: async (hangData: any) => {
    // Khởi tạo is_delete = 0 khi tạo mới
    const insertData = { ...hangData, is_delete: 0 };

    const { data, error } = await supabase
      .from("hangkhachhang")
      .insert([insertData])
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

  // Xóa mềm hạng khách hàng
  deleteHang: async (mahtv: string) => {
    const { data, error } = await supabase
      .from("hangkhachhang")
      .update({ is_delete: 1 })
      .eq("mahtv", mahtv)
      .select();
    return { data, error };
  },
};
