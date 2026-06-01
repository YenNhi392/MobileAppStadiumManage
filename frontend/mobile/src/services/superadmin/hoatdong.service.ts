import { http } from '../http'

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

export const hoatDongService = {
  async getDanhSach(params: { macs?: string; date?: string }): Promise<{
    items: HoatDongItem[]
    tongKhach: number
  }> {
    try {
      const res = await http.get<{ data: HoatDongItem[]; tongKhach: number }>(
        '/superadmin/hoatdong',
        { params },
      )
      return { items: res.data.data ?? [], tongKhach: res.data.tongKhach ?? 0 }
    } catch {
      return { items: [], tongKhach: 0 }
    }
  },

  async choThueDungCu(maphieuthue: string): Promise<boolean> {
    try {
      await http.post(`/superadmin/hoatdong/${maphieuthue}/cho-thue-dungcu`)
      return true
    } catch {
      return false
    }
  },

  async traDungCu(maphieuthue: string): Promise<boolean> {
    try {
      await http.post(`/superadmin/hoatdong/${maphieuthue}/tra-dungcu`)
      return true
    } catch {
      return false
    }
  },

  async thanhToanPhatSinh(maphieuthue: string, soTien: number): Promise<boolean> {
    try {
      await http.post(`/superadmin/hoatdong/${maphieuthue}/thanh-toan-phat-sinh`, {
        soTien,
      })
      return true
    } catch {
      return false
    }
  },
}
