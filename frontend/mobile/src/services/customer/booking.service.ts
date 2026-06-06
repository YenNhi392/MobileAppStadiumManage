import { http } from '../http'

export interface BookingPayment {
  provider: string
  orderCode: number
  paymentLinkId: string | null
  checkoutUrl: string
  qrCode: string
  amount: number
  status: string
  accountNumber: string | null
  accountName: string | null
  bin: string | null
  expiresAt: string | null
  paidAt: string | null
  canceledAt: string | null
  cancelReason: string | null
}

export interface BookingEquipmentInput {
  maloaidc: string
  soluong: number
  dongiachothue: number
  thanhtien: number
}

export interface SlotInput {
  masan: string
  giobd: string
  giokt: string
  thanhtien: number
}

export interface CreateBookingInput {
  macs: string
  ngaylap: string
  slots: SlotInput[]
  equipment?: BookingEquipmentInput[]
  ghichu?: string
}

export interface BookingHistoryItem {
  maphieuthue: string
  ngaylap: string
  tongtienphieuthue: number
  trangthai: string
  macs: string
  coso: { tencs: string; diachi: string } | null
  ct_thuesan: {
    masan: string
    giobd: string
    giokt: string
    giamgia?: number | null
    thanhtien: number
    san: { tensan: string } | null
  }[]
  payments?: Array<{
    order_code: number
    payment_link_id: string | null
    status: string
    expires_at: string | null
  }>
}

export interface BookingDetail {
  maphieuthue: string
  ngaylap: string
  tongtienthuesan: number
  tongtienthuedc: number
  tongtienphieuthue: number
  phuongthuctt: string
  trangthai: string
  macs: string
  coso: { tencs: string; diachi: string; hotline: string } | null
  ct_thuesan: {
    masan: string
    giobd: string
    giokt: string
    giamgia?: number | null
    thanhtien: number
    san: {
      tensan: string
      dongiathuesan: number
      loaithethao: { tenloaithethao: string } | null
    } | null
  }[]
  ct_thuedungcu: {
    madc: string
    dongiachothue: number
    dungcu: { loaidungcu: { tenloaidc: string } | null } | null
  }[]
  payments?: Array<{
    order_code: number
    payment_link_id: string | null
    status: string
    expires_at: string | null
    paid_at?: string | null
    canceled_at?: string | null
  }>
}

export const bookingService = {
  createBooking: async (
    input: CreateBookingInput,
  ): Promise<{
    maphieuthue: string
    paymentRef?: string
    bookingId?: string | null
    tongtienthuesan?: number
    tongtienthuedc?: number
    tongtienphieuthue: number
    tonggiamgia?: number
    tilegiamgia?: number
    mahtv?: string | null
    tenhangkhachhang?: string | null
    trangthai: string
    payment: BookingPayment | null
  }> => {
    const response = await http.post('/customer/booking', input)
    return response.data
  },

  getPaymentStatus: async (
    maphieuthue: string,
    force = false,
  ): Promise<{
    paymentRef: string
    bookingId: string | null
    bookingStatus: string
    payment: BookingPayment | null
  }> => {
    const response = await http.get(`/customer/booking/${maphieuthue}/payment-status`, {
      params: { force },
    })
    return response.data
  },

  recreatePayment: async (
    maphieuthue: string,
  ): Promise<{
    paymentRef: string
    bookingId: string | null
    bookingStatus: string
    payment: BookingPayment | null
  }> => {
    const response = await http.post(`/customer/booking/${maphieuthue}/payment/recreate`)
    return response.data
  },

  getHistory: async (): Promise<BookingHistoryItem[]> => {
    const response = await http.get('/customer/booking/history')
    return response.data
  },

  getDetail: async (maphieuthue: string): Promise<BookingDetail> => {
    const response = await http.get(`/customer/booking/${maphieuthue}`)
    return response.data
  },

  cancelBooking: async (maphieuthue: string): Promise<{ message: string }> => {
    const response = await http.put(`/customer/booking/${maphieuthue}/cancel`)
    return response.data
  },
}
