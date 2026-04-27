import supabase from "../config/supabase.config";

// Lấy tất cả sân kèm bộ lọc
export const findAll = async (filters: {
  search?: string;
  status?: string;
  macs?: string;
}) => {
  let query = supabase.from("san").select("*").eq("is_delete", 0);

  if (filters.macs) query = query.eq("macs", filters.macs);
  if (filters.status) query = query.eq("trangthai", filters.status);
  if (filters.search) query = query.ilike("tensan", `%${filters.search}%`);

  return await query;
};

// Tìm 1 sân theo ID
export const findById = async (id: string) => {
  return await supabase
    .from("san")
    .select("*")
    .eq("masan", id)
    .eq("is_delete", 0)
    .single();
};

// Thêm mới sân
export const create = async (payload: any) => {
  return await supabase
    .from("san")
    .insert([{ ...payload, is_delete: 0 }])
    .select();
};

// Cập nhật sân
export const update = async (id: string, updates: any) => {
  return await supabase.from("san").update(updates).eq("masan", id).select();
};

// Xóa mềm
export const softDelete = async (id: string) => {
  return await supabase
    .from("san")
    .update({ is_delete: 1 })
    .eq("masan", id)
    .select();
};
