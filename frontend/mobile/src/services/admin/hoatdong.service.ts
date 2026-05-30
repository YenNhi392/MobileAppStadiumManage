import { http } from '../http'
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

function getMacs() {
  return getAuthSession().macs ?? ''
}

export const adminHoatDongService = {
  async getDanhSach(params?: { date?: string }): Promise<{
    items: HoatDongItem[]
    tongKhach: number
  }> {
    try {
      const res = await http.get<{ data: HoatDongItem[]; tongKhach: number }>(
        '/admin/hoatdong',
        { params: { ...params, macs: getMacs() } },
      )
      return { items: res.data.data ?? [], tongKhach: res.data.tongKhach ?? 0 }
    } catch {
      return { items: [], tongKhach: 0 }
    }
  },

  async choThueDungCu(maphieuthue: string): Promise<boolean> {
    try {
      await http.post(`/admin/hoatdong/${maphieuthue}/cho-thue-dungcu`)
      return true
    } catch {
      return false
    }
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
}
