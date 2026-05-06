import supabase from "../../config/supabase.config";

export const khachHangModel = {
  // Lấy danh sách khách hàng
  getAllKhachHang: async () => {
    const { data, error } = await supabase
      .from("khachhang")
      .select("*")
      .eq("is_delete", 0);
    return { data, error };
  },

  // Lấy chi tiết 1 khách hàng
  getKhachHangById: async (makh: string) => {
    const { data, error } = await supabase
      .from("khachhang")
      .select("*")
      .eq("makh", makh)
      .eq("is_delete", 0)
      .maybeSingle();
    return { data, error };
  },

  // Thêm khách hàng mới
  createKhachHang: async (khachHangData: any) => {
    // Khởi tạo với is_delete = 0
    const insertData = { ...khachHangData, is_delete: 0 };

    const { data, error } = await supabase
      .from("khachhang")
      .insert([insertData])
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

  // Xóa mềm
  deleteKhachHang: async (makh: string) => {
    const { data, error } = await supabase
      .from("khachhang")
      .update({ is_delete: 1 })
      .eq("makh", makh)
      .select();
    return { data, error };
  },
};
