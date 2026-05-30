import supabase from "../config/supabase.config";

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Sinh mã sân mới dạng S<số> dựa trên hậu tố số lớn nhất hiện có */
const generateMaSan = async (): Promise<string> => {
  const { data } = await supabase.from("san").select("masan");
  let max = 0;
  for (const row of data ?? []) {
    const m = String((row as any).masan).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `S${String(max + 1).padStart(2, "0")}`;
};

/** Sinh mã khung giờ KG_<số> liên tiếp, bắt đầu từ offset */
const generateMaKhungGio = async (count: number): Promise<string[]> => {
  const { data } = await supabase.from("khunggio").select("makhunggio");
  let max = 0;
  for (const row of data ?? []) {
    const m = String((row as any).makhunggio).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return Array.from({ length: count }, (_, i) =>
    `KG_${String(max + 1 + i).padStart(3, "0")}`,
  );
};

/**
 * Tìm loại thể thao theo tên (không phân biệt hoa thường); nếu chưa có thì tạo
 * mới và trả về maloaithethao. Phục vụ auto-create khi thêm sân theo tên.
 */
export const timHoacTaoLoaiTheThao = async (
  tenloaithethao: string,
): Promise<string | null> => {
  const ten = (tenloaithethao ?? "").trim();
  if (!ten) return null;

  const { data: found } = await supabase
    .from("loaithethao")
    .select("maloaithethao")
    .ilike("tenloaithethao", ten)
    .limit(1)
    .maybeSingle();

  if (found?.maloaithethao) return found.maloaithethao as string;

  const { data: all } = await supabase
    .from("loaithethao")
    .select("maloaithethao");
  let max = 0;
  for (const row of all ?? []) {
    const m = String((row as any).maloaithethao).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  const maMoi = `LTT${String(max + 1).padStart(2, "0")}`;

  const { error } = await supabase
    .from("loaithethao")
    .insert({ maloaithethao: maMoi, tenloaithethao: ten });
  if (error) throw error;

  return maMoi;
};

/** Chỉ giữ các cột hợp lệ của bảng san để tránh lỗi insert/update */
const pickSanFields = (payload: any) => {
  const out: Record<string, any> = {};
  const allowed = [
    "masan",
    "tensan",
    "dongiathuesan",
    "trangthai",
    "hinhanh",
    "maloaithethao",
    "macs",
  ];
  for (const k of allowed) {
    if (payload[k] !== undefined) out[k] = payload[k];
  }
  return out;
};

// ─── Thống kê ────────────────────────────────────────────────────────────────

// Lấy thông tin thống kê về sân: tổng số, hoạt động, bảo trì
export const getThongKeSan = async (macs?: string) => {
  let query = supabase.from("san").select("trangthai").eq("is_delete", 0);
  if (macs) query = query.eq("macs", macs);
  return await query;
};

// ─── Đọc ─────────────────────────────────────────────────────────────────────

// Lấy tất cả sân kèm bộ lọc + tên loại thể thao
export const findAll = async (filters: {
  search?: string;
  status?: string;
  macs?: string;
}) => {
  let query = supabase
    .from("san")
    .select("*, loaithethao(tenloaithethao)")
    .eq("is_delete", 0);

  if (filters.macs) query = query.eq("macs", filters.macs);
  if (filters.status) query = query.eq("trangthai", filters.status);
  if (filters.search) query = query.ilike("tensan", `%${filters.search}%`);

  return await query.order("masan", { ascending: true });
};

// Tìm 1 sân theo ID kèm khung giờ + tên loại thể thao
export const findById = async (id: string) => {
  return await supabase
    .from("san")
    .select("*, khunggio(*), loaithethao(tenloaithethao)")
    .eq("masan", id)
    .single();
};

// ─── Tạo ─────────────────────────────────────────────────────────────────────

/**
 * Thêm sân mới. payload có thể kèm `danhSachKhungGio` để tạo luôn khung giờ.
 * Tự sinh masan nếu không truyền.
 */
export const create = async (payload: any) => {
  const { danhSachKhungGio, ...rest } = payload ?? {};
  const sanData = pickSanFields(rest);

  if (!sanData.masan) sanData.masan = await generateMaSan();
  if (!sanData.trangthai) sanData.trangthai = "Hoạt động";

  const { data: sanInserted, error: errorSan } = await supabase
    .from("san")
    .insert([{ ...sanData, is_delete: 0 }])
    .select()
    .single();

  if (errorSan) return { data: null, error: errorSan };

  const masan = sanInserted.masan as string;

  if (Array.isArray(danhSachKhungGio) && danhSachKhungGio.length > 0) {
    const maList = await generateMaKhungGio(danhSachKhungGio.length);
    const rows = danhSachKhungGio.map((kg: any, i: number) => ({
      makhunggio: maList[i],
      masan,
      giobatdau: kg.giobatdau ?? kg.gio ?? null,
      gioketthuc: kg.gioketthuc ?? null,
      giathue: kg.giathue ?? kg.dongia ?? sanData.dongiathuesan ?? 0,
      is_delete: 0,
    }));
    const { error: errorKG } = await supabase.from("khunggio").insert(rows);
    if (errorKG) return { data: sanInserted, error: errorKG };
  }

  return { data: sanInserted, error: null };
};

// ─── Cập nhật (sân + khung giờ) ──────────────────────────────────────────────

export const updateSanVaKhungGio = async (
  id: string,
  sanData: any,
  danhSachKhungGio: any[],
) => {
  const cleanSan = pickSanFields(sanData);

  if (Object.keys(cleanSan).length > 0) {
    const { error: errorSan } = await supabase
      .from("san")
      .update(cleanSan)
      .eq("masan", id);
    if (errorSan) throw errorSan;
  }

  // Chỉ thay khung giờ khi FE thực sự gửi mảng (kể cả rỗng = xóa hết)
  if (Array.isArray(danhSachKhungGio)) {
    const { error: errorDeleteKG } = await supabase
      .from("khunggio")
      .delete()
      .eq("masan", id);
    if (errorDeleteKG) throw errorDeleteKG;

    if (danhSachKhungGio.length > 0) {
      const maList = await generateMaKhungGio(danhSachKhungGio.length);
      const rows = danhSachKhungGio.map((kg: any, i: number) => ({
        makhunggio: kg.makhunggio ?? maList[i],
        masan: id,
        giobatdau: kg.giobatdau ?? kg.gio ?? null,
        gioketthuc: kg.gioketthuc ?? null,
        giathue: kg.giathue ?? kg.dongia ?? 0,
        is_delete: 0,
      }));
      const { error: errorInsertKG } = await supabase
        .from("khunggio")
        .insert(rows);
      if (errorInsertKG) throw errorInsertKG;
    }
  }

  return { success: true };
};

// ─── Xóa (mềm) ───────────────────────────────────────────────────────────────

export const Delete = async (id: string) => {
  return await supabase
    .from("san")
    .update({ is_delete: 1 })
    .eq("masan", id)
    .select();
};
