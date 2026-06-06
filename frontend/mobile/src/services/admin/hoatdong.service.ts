import { http } from "../http";

export interface HoatDongItem {
  orderId: string
  court: string
  image: string | null
  time: string
  date: string
  hasEquipment: boolean
  trangthai: string
  status: 'pending_checkin' | 'renting' | 'completed' | string
}

export interface ExtraFeePayment {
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

export interface ExtraFeePaymentStatus {
  bookingId: string
  bookingStatus: string
  payment: ExtraFeePayment | null
}

export const hoatDongService = {
  async getDanhSach(params: { macs?: string; date?: string }): Promise<{
    items: HoatDongItem[]
    tongKhach: number
  }> {
    try {
      const res = await http.get<{ data: HoatDongItem[]; tongKhach: number }>(
        '/admin/hoatdong',
        { params },
      )
      return { items: res.data.data ?? [], tongKhach: res.data.tongKhach ?? 0 }
    } catch (err: any) {
      // Đừng nuốt lỗi im lặng: ghi log để phân biệt "không có dữ liệu" với
      // "không gọi được backend" (mất mạng / sai baseURL / endpoint lỗi).
      console.warn(
        '[hoatDongService.getDanhSach] FAILED',
        err?.response?.status,
        err?.response?.data ?? err?.message ?? err,
      )
      return { items: [], tongKhach: 0 }
    }
  },

  async choThueDungCu(maphieuthue: string): Promise<boolean> {
    await http.post(`/admin/hoatdong/${maphieuthue}/cho-thue-dungcu`)
    return true
  },

  async traDungCu(maphieuthue: string): Promise<boolean> {
    try {
      await http.post(`/admin/hoatdong/${maphieuthue}/tra-dungcu`)
      return true
    } catch {
      return false
    }
  },

  async thanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<boolean> {
    try {
      await http.post(`/admin/hoatdong/${maphieuthue}/thanh-toan-phat-sinh`, {
        soTien,
      })
      return true
    } catch {
      return false
    }
  },

  async taoThanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<ExtraFeePaymentStatus> {
    const res = await http.post<ExtraFeePaymentStatus>(
      `/admin/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment`,
      { soTien },
    )
    return res.data
  },

  async getTrangThaiThanhToanPhatSinh(
    maphieuthue: string,
    force = false,
  ): Promise<ExtraFeePaymentStatus> {
    const res = await http.get<ExtraFeePaymentStatus>(
      `/admin/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment-status`,
      { params: { force } },
    )
    return res.data
  },

  async taoLaiThanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<ExtraFeePaymentStatus> {
    const res = await http.post<ExtraFeePaymentStatus>(
      `/admin/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment/recreate`,
      { soTien },
    )
    return res.data
  },
}
