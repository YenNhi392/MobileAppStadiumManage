import { http } from '../http';
import { getAuthSession } from '../auth-session';

export interface StaffSlotInput {
  masan: string;
  giobd: string;
  giokt: string;
  thanhtien: number;
}

export interface StaffEquipmentInput {
  maloaidc: string;
  soluong: number;
  dongiachothue: number;
  thanhtien: number;
}

export interface StaffCreateBookingInput {
  sdt: string;
  hovaten?: string;
  macs: string;
  ngaylap: string; // 'YYYY-MM-DD'
  slots: StaffSlotInput[];
  equipment?: StaffEquipmentInput[];
  ghichu?: string;
}

export interface KhachHangLite {
  makh: string;
  hovaten: string | null;
  sdt: string | null;
}

export const staffBookingService = {
  /** GET /staff/booking/khachhang?q= — tra khách theo SĐT hoặc tên (danh sách) */
  async searchCustomers(q: string): Promise<KhachHangLite[]> {
    const res = await http.get<{ data: KhachHangLite[] }>(
      '/staff/booking/khachhang',
      { params: { q } },
    );
    return res.data?.data ?? [];
  },

  /** POST /staff/booking — staff tạo phiếu thuê hộ khách (tự tạo khách vãng lai nếu chưa có) */
  async createBooking(input: StaffCreateBookingInput): Promise<{
    maphieuthue: string;
    tongtienphieuthue: number;
    trangthai: string;
  }> {
    const res = await http.post('/staff/booking', {
      ...input,
      macs: input.macs || getAuthSession().macs || '',
    });
    return res.data;
  },
};
