import { http } from '../http';

export interface BookingEquipmentInput {
  maloaidc: string;
  soluong: number;
  dongiachothue: number;
  thanhtien: number;
}

// Định nghĩa cấu trúc 1 slot (1 sân)
export interface SlotInput {
  masan: string;
  giobd: string;
  giokt: string;
  thanhtien: number;
}

export interface CreateBookingInput {
  macs: string;
  ngaylap: string;        // 'YYYY-MM-DD'
  slots: SlotInput[];
  equipment?: BookingEquipmentInput[];
  ghichu?: string;
}

export interface BookingHistoryItem {
  maphieuthue: string;
  ngaylap: string;
  tongtienphieuthue: number;
  trangthai: string;
  macs: string;
  coso: { tencs: string; diachi: string } | null;
  ct_thuesan: {
    masan: string;
    giobd: string;
    giokt: string;
    thanhtien: number;
    san: { tensan: string } | null;
  }[];
}

export interface BookingDetail {
  maphieuthue: string;
  ngaylap: string;
  tongtienthuesan: number;
  tongtienthuedc: number;
  tongtienphieuthue: number;
  phuongthuctt: string;
  trangthai: string;
  macs: string;
  coso: { tencs: string; diachi: string; hotline: string } | null;
  ct_thuesan: {
    masan: string;
    giobd: string;
    giokt: string;
    thanhtien: number;
    san: {
      tensan: string;
      dongiathuesan: number;
      loaithethao: { tenloaithethao: string } | null;
    } | null;
  }[];
  ct_thuedungcu: {
    madc: string;
    dongiachothue: number;
    dungcu: { loaidungcu: { tenloaidc: string } | null } | null;
  }[];
}

export const bookingService = {
  // POST /customer/booking — Tạo phiếu thuê
  createBooking: async (input: CreateBookingInput): Promise<{
    maphieuthue: string;
    tongtienphieuthue: number;
    trangthai: string;
  }> => {
    const response = await http.post('/customer/booking', input);
    return response.data;
  },

  // GET /customer/booking/history — Lịch sử đặt sân
  getHistory: async (): Promise<BookingHistoryItem[]> => {
    const response = await http.get('/customer/booking/history');
    return response.data;
  },

  // GET /customer/booking/:id — Chi tiết 1 phiếu
  getDetail: async (maphieuthue: string): Promise<BookingDetail> => {
    const response = await http.get(`/customer/booking/${maphieuthue}`);
    return response.data;
  },

  // PUT /customer/booking/:id/cancel — Hủy đặt sân
  cancelBooking: async (maphieuthue: string): Promise<{ message: string }> => {
    const response = await http.put(`/customer/booking/${maphieuthue}/cancel`);
    return response.data;
  },
};
