import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface StaffSlotInput {
  masan: string
  giobd: string
  giokt: string
  thanhtien: number
}

export interface StaffEquipmentInput {
  maloaidc: string
  soluong: number
  dongiachothue: number
  thanhtien: number
}

export interface StaffBookingPayment {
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

export interface StaffCreateBookingInput {
  sdt: string
  hovaten?: string
  macs: string
  ngaylap: string
  slots: StaffSlotInput[]
  equipment?: StaffEquipmentInput[]
  ghichu?: string
}

export interface KhachHangLite {
  makh: string
  hovaten: string | null
  sdt: string | null
}

export const staffBookingService = {
  async searchCustomers(q: string): Promise<KhachHangLite[]> {
    const res = await http.get<{ data: KhachHangLite[] }>('/staff/booking/khachhang', {
      params: { q },
    })
    return res.data?.data ?? []
  },

  async createBooking(
    input: StaffCreateBookingInput,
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
    payment: StaffBookingPayment | null
  }> {
    const res = await http.post('/staff/booking', {
      ...input,
      macs: input.macs || getAuthSession().macs || '',
    })
    return res.data
  },

  async getPaymentStatus(
    maphieuthue: string,
    force = false,
  ): Promise<{
    paymentRef: string
    bookingId: string | null
    bookingStatus: string
    payment: StaffBookingPayment | null
  }> {
    const res = await http.get(`/staff/booking/${maphieuthue}/payment-status`, {
      params: { force },
    })
    return res.data
  },

  async recreatePayment(
    maphieuthue: string,
  ): Promise<{
    paymentRef: string
    bookingId: string | null
    bookingStatus: string
    payment: StaffBookingPayment | null
  }> {
    const res = await http.post(`/staff/booking/${maphieuthue}/payment/recreate`)
    return res.data
  },
}
