// Vietnam administrative data exports for 34 provinces/cities after the 2025 merger.
// Model: province/city -> ward/commune list (phường/xã/đặc khu)
//
// NOTE: This file keeps the same PROVINCE_NAMES and PROVINCES_DATA exports for compatibility,
// but ward data is loaded lazily via initProvincesData().

export type ProvinceWardsData = Record<string, string[]>;

export type ApiWard = {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  province_code: number;
};

export type ApiProvince = {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  phone_code?: number;
  wards?: ApiWard[] | null;
};

export const VIETNAM_ADMIN_API_V2 =
  'https://provinces.open-api.vn/api/v2/?depth=2' as const;

export const PROVINCE_NAMES_34 = [
  'An Giang',
  'Bắc Ninh',
  'Cà Mau',
  'Cao Bằng',
  'Cần Thơ',
  'Đà Nẵng',
  'Đắk Lắk',
  'Điện Biên',
  'Đồng Nai',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Nội',
  'Hà Tĩnh',
  'Hải Phòng',
  'Huế',
  'Hưng Yên',
  'Khánh Hòa',
  'Lai Châu',
  'Lạng Sơn',
  'Lào Cai',
  'Lâm Đồng',
  'Nghệ An',
  'Ninh Bình',
  'Phú Thọ',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sơn La',
  'Tây Ninh',
  'Thái Nguyên',
  'Thanh Hóa',
  'TP Hồ Chí Minh',
  'Tuyên Quang',
  'Vĩnh Long',
].sort((a, b) => a.localeCompare(b, 'vi'));

function normalizeProvinceName(name: string): string {
  return name
    .replace(/^Thành phố\s+/i, '')
    .replace(/^Tỉnh\s+/i, '')
    .replace(/^TP\.\s*/i, '')
    .replace(/Hồ Chí Minh/i, 'TP Hồ Chí Minh')
    .trim();
}

function normalizeWardName(name: string): string {
  return name.trim();
}

function sortVietnamese(values: string[]): string[] {
  return [...values].sort((a, b) => a.localeCompare(b, 'vi'));
}

export async function loadProvincesData(
  apiUrl: string = VIETNAM_ADMIN_API_V2,
): Promise<ProvinceWardsData> {
  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Không tải được dữ liệu hành chính: HTTP ${response.status}`);
  }

  const provinces = (await response.json()) as ApiProvince[];
  const result: ProvinceWardsData = {};

  for (const province of provinces) {
    const provinceName = normalizeProvinceName(province.name);
    const wards = province.wards ?? [];
    result[provinceName] = sortVietnamese(
      wards.map((ward) => normalizeWardName(ward.name)),
    );
  }

  return Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b, 'vi')),
  ) as ProvinceWardsData;
}

export let PROVINCES_DATA: ProvinceWardsData = Object.fromEntries(
  PROVINCE_NAMES_34.map((province) => [province, []]),
) as ProvinceWardsData;

export let PROVINCE_NAMES = PROVINCE_NAMES_34;

export async function initProvincesData(): Promise<ProvinceWardsData> {
  PROVINCES_DATA = await loadProvincesData();
  PROVINCE_NAMES = Object.keys(PROVINCES_DATA).sort((a, b) =>
    a.localeCompare(b, 'vi'),
  );
  return PROVINCES_DATA;
}

export function getWardsByProvince(provinceName: string): string[] {
  const normalized = normalizeProvinceName(provinceName);
  return PROVINCES_DATA[normalized] ?? [];
}
