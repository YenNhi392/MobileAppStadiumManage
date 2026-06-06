import supabase from "../../config/supabase.config";

export const khachHangModel = {
  // Lấy danh sách khách hàng
  getAllKhachHang: async () => {
    const { data, error } = await supabase
      .from("khachhang")
      .select("*")
    return { data, error };
  },

  // Lấy chi tiết 1 khách hàng
  getKhachHangById: async (makh: string) => {
    const { data, error } = await supabase
      .from("khachhang")
      .select("*")
      .eq("makh", makh)
      .maybeSingle();
    return { data, error };
  },

  // Thêm khách hàng mới
  createKhachHang: async (khachHangData: any) => {
    const { data, error } = await supabase
      .from("khachhang")
      .insert([khachHangData])
      .select();
    return { data, error };
  },

  // Cập nhật thông tin khách hàng
  updateKhachHang: async (makh: string, updateData: any) => {
    const { data, error } = await supabase
      .from("khachhang")
      .update(updateData)
      .eq("makh", makh)
      .select();
    return { data, error };
  },

  // Xóa cứng
  deleteKhachHang: async (makh: string) => {
    const { data, error } = await supabase
      .from("khachhang")
      .delete()
      .eq("makh", makh)
      .select();
    return { data, error };
  },
};
