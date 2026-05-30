import supabase from "../config/supabase.config";

export interface ICoso {
  macs: string;
  tencs: string;
  hotline: string;
  diachi: string;
  trangthai: string;
  GioMC?: string | null;
  GioDC?: string | null;
}

type SportRecord = {
  MaLoaiTT?: string | null;
  TenLoaiTT?: string | null;
  maloaitt?: string | null;
  tenloaitt?: string | null;
  maloaithethao?: string | null;
  tenloaithethao?: string | null;
};

type SanSportRecord = {
  MaCS?: string | null;
  maCS?: string | null;
  macs?: string | null;
  MaLoaiTT?: string | null;
  maloaitt?: string | null;
  maloaithethao?: string | null;
};

type CourtRecord = {
  MaSan?: string | null;
  masan?: string | null;
  TenSan?: string | null;
  tensan?: string | null;
  TrangThai?: string | null;
  trangthai?: string | null;
  MoTa?: string | null;
  mota?: string | null;
  MaLoaiTT?: string | null;
  maloaitt?: string | null;
  maloaithethao?: string | null;
};

async function getSportLabelByCodeMap() {
  const sportLabelByCode = new Map<string, string>();
  const sportCandidates = ["LOAITHETHAO", "loaithethao", "loaithao", "loaithểthao"];
  for (const tableName of sportCandidates) {
    const { data, error } = await supabase.from(tableName).select("*");
    if (!error) {
      ((data ?? []) as SportRecord[]).forEach((item) => {
        const code = String(item.MaLoaiTT ?? item.maloaitt ?? item.maloaithethao ?? "").trim();
        const label = String(
          item.TenLoaiTT ?? item.tenloaitt ?? item.tenloaithethao ?? "",
        ).trim();
        if (code && label) {
          sportLabelByCode.set(code, label);
        }
      });
      break;
    }
  }
  return sportLabelByCode;
}

async function generateNextCosoId() {
  const { data, error } = await supabase.from("coso").select("macs");
  if (error) throw error;

  const nextNumber = (data ?? []).length + 1;
  return `CS${String(nextNumber).padStart(4, "0")}`;
}

// Lay danh sach
export const getAllCoso = async () => {
  const { data, error } = await supabase.from("coso").select("*");
  if (error) throw error;
  return data ?? [];
};

export const getAllSports = async () => {
  const sportCandidates = ["LOAITHETHAO", "loaithethao", "loaithao", "loaithểthao"];
  let sports: SportRecord[] = [];

  for (const tableName of sportCandidates) {
    const { data, error } = await supabase.from(tableName).select("*");
    if (!error) {
      sports = (data ?? []) as SportRecord[];
      break;
    }
  }

  const sportNames = sports
    .map((item) =>
      String(item.TenLoaiTT ?? item.tenloaitt ?? item.tenloaithethao ?? "").trim(),
    )
    .filter(Boolean);

  return Array.from(new Set(sportNames));
};

export const getFacilitySportsMap = async () => {
  const sportLabelByCode = await getSportLabelByCodeMap();

  const facilitySports = new Map<string, Set<string>>();
  const sanCandidates = ["SAN", "san"];
  for (const tableName of sanCandidates) {
    const { data, error } = await supabase.from(tableName).select("*");
    if (!error) {
      ((data ?? []) as SanSportRecord[]).forEach((item) => {
        const facilityId = String(item.MaCS ?? item.maCS ?? item.macs ?? "").trim();
        const sportCode = String(
          item.MaLoaiTT ?? item.maloaitt ?? item.maloaithethao ?? "",
        ).trim();
        const sportName = sportLabelByCode.get(sportCode);
        if (!facilityId || !sportName) {
          return;
        }

        if (!facilitySports.has(facilityId)) {
          facilitySports.set(facilityId, new Set<string>());
        }
        facilitySports.get(facilityId)?.add(sportName);
      });
      break;
    }
  }

  return Array.from(facilitySports.entries()).map(([facilityId, sports]) => ({
    facilityId,
    sports: Array.from(sports),
  }));
};

export const getCourtsByFacilityId = async (facilityId: string) => {
  const sportLabelByCode = await getSportLabelByCodeMap();
  const sanCandidates = ["SAN", "san"];
  let courts: CourtRecord[] = [];
  for (const tableName of sanCandidates) {
    const upper = await supabase.from(tableName).select("*").eq("MaCS", facilityId);
    if (!upper.error) {
      courts = (upper.data ?? []) as CourtRecord[];
      break;
    }

    const lower = await supabase.from(tableName).select("*").eq("macs", facilityId);
    if (!lower.error) {
      courts = (lower.data ?? []) as CourtRecord[];
      break;
    }
  }

  return courts.map((item) => {
    const sportCode = String(item.MaLoaiTT ?? item.maloaitt ?? item.maloaithethao ?? "").trim();
    return {
      id: String(item.MaSan ?? item.masan ?? "").trim(),
      name: String(item.TenSan ?? item.tensan ?? "").trim() || "Sân",
      status: String(item.TrangThai ?? item.trangthai ?? "").trim() || "Chưa rõ",
      note: String(item.MoTa ?? item.mota ?? "").trim() || "Không có mô tả",
      sportCode,
      sportName: sportLabelByCode.get(sportCode) ?? "Môn khác",
    };
  });
};

// Lay chi tiet 1 co so
export const getCosoById = async (maCS: string) => {
  const { data, error } = await supabase
    .from("coso")
    .select("*")
    .eq("macs", maCS)
    .single();

  if (error) throw error;
  return data;
};

// Them moi
export const createCoso = async (coso: ICoso) => {
  const macs = await generateNextCosoId();
  const { data, error } = await supabase.from("coso").insert([{ ...coso, macs }]);

  if (error) throw error;
  return data;
};

// Cap nhat
export const updateCoso = async (maCS: string, coso: Partial<ICoso>) => {
  const { data, error } = await supabase
    .from("coso")
    .update(coso)
    .eq("macs", maCS);

  if (error) throw error;
  return data;
};

// Xoa
export const deleteCoso = async (maCS: string) => {
  const { data, error } = await supabase
    .from("coso")
    .delete()
    .eq("macs", maCS);

  if (error) throw error;
  return data;
};

// --- TÌM KIẾM SÂN TRỐNG (AVAILABLE COURTS) ---
export interface GetSanTrongInput {
  ngay: string;       // 'DD/MM/YYYY' hoặc 'YYYY-MM-DD'
  giobd: string;      // 'HH:mm'
  giokt: string;      // 'HH:mm'
  sports?: string[];  // ['Bóng đá', 'Pickleball']
  city?: string;
  district?: string;
}

export const getDanhSachSanTrong = async (input: GetSanTrongInput) => {
  // 1. Chuyển đổi ngày từ DD/MM/YYYY (Frontend) sang YYYY-MM-DD (Database)
  let ngayChuan = input.ngay;
  if (ngayChuan.includes('/')) {
    const [d, m, y] = ngayChuan.split('/');
    ngayChuan = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // 2. Gọi hàm RPC SQL trên Supabase
  const { data, error } = await supabase.rpc('check_san_trong_kem_coso', {
    p_ngay: ngayChuan,
    p_giobd: input.giobd ? `${input.giobd}:00` : null, // Thêm :00 để khớp kiểu TIME
    p_giokt: input.giokt ? `${input.giokt}:00` : null,
    p_sports: input.sports && input.sports.length > 0 ? input.sports : null,
    p_city: input.city || null,
    p_district: input.district || null
  });

  if (error) throw error;
  return data ?? [];
};