export interface KhungGioHienThi {
  makhunggio: string;
  masan: string;
  giobatdau: string;
  gioketthuc: string;
  giathue: number;
  isBooked: boolean; // Cờ ảo Backend trả về
}

export interface SanHienThi {
  masan: string;
  tensan: string;
  maloaithethao?: string;
  loaithethao?: {
    tenloaithethao: string;
  };
  hinhanh?: string;
  khunggio: KhungGioHienThi[];
}
