import { http } from "../http"
import { getAuthSession } from '../auth-session'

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

export interface CtThueDungCu {
  madc: string
  dongiachothue: number
  soluong: number
  dungcu?: {
    madc?: string
    loaidungcu?: { tenloaidc?: string; phanbiet?: boolean }
  }
}

export interface PhieuThueChiTiet {
  maphieuthue: string
  ngaylap: string
  tongtienthuesan: number
  tongtienthuedc: number
  tongtienthechandc: number
  tongtienphieuthue: number
  phuongthuctt: string
  trangthai: string
  makh: string
  macs: string
  anhcccdmattruoc: string | null
  anhcccdmatsau: string | null
  coso?: { tencs?: string; diachi?: string; hotline?: string } | null
  khachhang?: { makh: string; hovaten: string; sdt: string; cccd: string | null } | null
  ct_thuesan?: Array<{
    masan: string
    giobd: string
    giokt: string
    thanhtien: number
    san?: { tensan?: string; loaithethao?: { tenloaithethao?: string } }
  }>
  ct_thuedungcu?: CtThueDungCu[]
}

/** Một dòng dụng cụ khi xác nhận trả (kèm hư hỏng / phát sinh) */
export interface TraDungCuItem {
  madc: string
  ghichuhuhong?: string
  tienphatsinh?: number
  anhhuhong?: string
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

function getMacs() {
  return getAuthSession().macs ?? ''
}

export const managerHoatDongService = {
  async getDanhSach(params?: { date?: string }): Promise<{
    items: HoatDongItem[]
    tongKhach: number
  }> {
    try {
      const res = await http.get<{ data: HoatDongItem[]; tongKhach: number }>(
        '/manager/hoatdong',
        { params: { ...params, macs: getMacs() } },
      )
      return { items: res.data.data ?? [], tongKhach: res.data.tongKhach ?? 0 }
    } catch {
      return { items: [], tongKhach: 0 }
    }
  },

  /** Chi tiết 1 phiếu thuê (khách hàng, dụng cụ, khung giờ, ảnh CCCD) */
  async getChiTietPhieuThue(maphieuthue: string): Promise<PhieuThueChiTiet | null> {
    try {
      const res = await http.get<{ data: PhieuThueChiTiet }>(
        `/manager/hoatdong/${maphieuthue}`,
      )
      return res.data.data ?? null
    } catch {
      return null
    }
  },

  /** Xác nhận cho thuê dụng cụ, kèm ảnh CCCD mặt trước / mặt sau (nếu có) */
  async choThueDungCu(
    maphieuthue: string,
    cccd?: { anhcccdmattruoc?: string; anhcccdmatsau?: string },
  ): Promise<boolean> {
    await http.post(`/manager/hoatdong/${maphieuthue}/cho-thue-dungcu`, cccd ?? {})
    return true
  },

  /** Xác nhận trả dụng cụ (tạo phiếu trả + ghi nhận hư hỏng/phát sinh) */
  async traDungCu(
    maphieuthue: string,
    items: TraDungCuItem[] = [],
  ): Promise<{ success: boolean; tongtienphatsinh: number }> {
    try {
      const res = await http.post<{ data?: { tongtienphatsinh?: number } }>(
        `/manager/hoatdong/${maphieuthue}/tra-dungcu`,
        { items },
      )
      return { success: true, tongtienphatsinh: res.data?.data?.tongtienphatsinh ?? 0 }
    } catch {
      return { success: false, tongtienphatsinh: 0 }
    }
  },

  async thanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<boolean> {
    try {
      await http.post(`/manager/hoatdong/${maphieuthue}/thanh-toan-phat-sinh`, {
        soTien,
      })
      return true
    } catch {
      return false
    }
  },

  async taoThanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<ExtraFeePaymentStatus> {
    const res = await http.post<ExtraFeePaymentStatus>(
      `/manager/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment`,
      { soTien },
    )
    return res.data
  },

  async getTrangThaiThanhToanPhatSinh(
    maphieuthue: string,
    force = false,
  ): Promise<ExtraFeePaymentStatus> {
    const res = await http.get<ExtraFeePaymentStatus>(
      `/manager/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment-status`,
      { params: { force } },
    )
    return res.data
  },

  async taoLaiThanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<ExtraFeePaymentStatus> {
    const res = await http.post<ExtraFeePaymentStatus>(
      `/manager/hoatdong/${maphieuthue}/thanh-toan-phat-sinh/payment/recreate`,
      { soTien },
    )
    return res.data
  },
}
