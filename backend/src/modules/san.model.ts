import supabase from "../config/supabase.config";

// Lấy thông tin thống kê về sân: tổng số, hoạt động, bảo trì
export const getThongKeSan = async (macs?: string) => {
  let query = supabase.from("san").select("trangthai");

  if (macs) query = query.eq("macs", macs);

  return await query;
};

// Lấy tất cả sân kèm bộ lọc
export const findAll = async (filters: {
  search?: string;
  status?: string;
  macs?: string;
}) => {
  let query = supabase.from("san").select("*");

  if (filters.macs) query = query.eq("macs", filters.macs);
  if (filters.status) query = query.eq("trangthai", filters.status);
  if (filters.search) query = query.ilike("tensan", `%${filters.search}%`);

  return await query;
};

// Tìm 1 sân theo ID
export const findById = async (id: string) => {
  return await supabase
    .from("san")
    .select("*, khunggio(*)")
    .eq("masan", id)
    .single();
};

// Thêm mới sân
export const create = async (payload: any) => {
  return await supabase
    .from("san")
    .insert([{ ...payload, is_delete: 0 }])
    .select();
};

// Cập nhật các thông tin của sân
export const updateSanVaKhungGio = async (
  id: string,
  sanData: any,
  danhSachKhungGio: any[],
) => {
  // Cập nhật thông tin cơ bản của bảng 'san'
  const { error: errorSan } = await supabase
    .from("san")
    .update(sanData)
    .eq("masan", id);

  if (errorSan) throw errorSan;

  // Xóa tất cả khung giờ cũ của sân này
  const { error: errorDeleteKG } = await supabase
    .from("khunggio")
    .delete()
    .eq("masan", id);

  if (errorDeleteKG) throw errorDeleteKG;

  // Thêm lại danh sách khung giờ mới
  if (danhSachKhungGio && danhSachKhungGio.length > 0) {
    const duLieuInsert = danhSachKhungGio.map((kg: any) => ({
      ...kg,
      masan: id,
    }));

    const { error: errorInsertKG } = await supabase
      .from("khunggio")
      .insert(duLieuInsert);

    if (errorInsertKG) throw errorInsertKG;
  }

  return { success: true };
};

// Xóa cứng
export const Delete = async (id: string) => {
  return await supabase.from("san").delete().eq("masan", id).select();
};
