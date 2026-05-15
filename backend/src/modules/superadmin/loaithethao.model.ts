import supabase from "../../config/supabase.config";

export const loaiTheThaoModel = {
  // Lấy danh sách
  getAll: async (searchQuery?: string) => {
    let query = supabase
      .from("loaithethao")
      .select("*")
      .order("tenloaithethao", { ascending: true });

    if (searchQuery) {
      query = query.ilike("tenloaithethao", `%${searchQuery}%`);
    }

    const { data, error } = await query;
    return { data, error };
  },

  // Lấy chi tiết
  getById: async (maloaithethao: string) => {
    const { data, error } = await supabase
      .from("loaithethao")
      .select("*")
      .eq("maloaithethao", maloaithethao)
      .single();
    return { data, error };
  },

  // Thêm mới
  create: async (loaiData: {
    maloaithethao: string;
    tenloaithethao: string;
    ghichu?: string;
  }) => {
    const { data, error } = await supabase
      .from("loaithethao")
      .insert([loaiData])
      .select();
    return { data, error };
  },

  // Cập nhật
  update: async (maloaithethao: string, updateData: any) => {
    const { data, error } = await supabase
      .from("loaithethao")
      .update(updateData)
      .eq("maloaithethao", maloaithethao)
      .select();
    return { data, error };
  },

  // Xóa cứng
  delete: async (maloaithethao: string) => {
    const { data, error } = await supabase
      .from("loaithethao")
      .delete()
      .eq("maloaithethao", maloaithethao);

    if (error) throw error;
    return data;
  },
};
