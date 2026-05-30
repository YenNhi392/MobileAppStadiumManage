import { http } from '../http'

export interface KhachHang {
  makh: string
  hovaten: string
  cccd?: string | null
  sdt?: string | null
  diachi?: string | null
  mahtv?: string | null
  tongchitieu?: number | null
}

export interface CreateKhachHangPayload {
  makh: string
  hovaten: string
  cccd?: string
  sdt?: string
  diachi?: string
  mahtv?: string
}

export interface UpdateKhachHangPayload {
  hovaten?: string
  cccd?: string
  sdt?: string
  diachi?: string
  mahtv?: string
}

export const khachHangService = {
  async getAll(): Promise<KhachHang[]> {
    const response = await http.get<KhachHang[]>('/superadmin/khachhang')
    return response.data ?? []
  },

  async getById(makh: string): Promise<KhachHang | null> {
    const response = await http.get<KhachHang>(`/superadmin/khachhang/${makh}`)
    return response.data ?? null
  },

  async create(payload: CreateKhachHangPayload): Promise<boolean> {
    try {
      await http.post('/superadmin/khachhang', payload)
      return true
    } catch {
      return false
    }
  },

  async update(makh: string, payload: UpdateKhachHangPayload): Promise<boolean> {
    try {
      await http.put(`/superadmin/khachhang/${makh}`, payload)
      return true
    } catch {
      return false
    }
  },

  async remove(makh: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/khachhang/${makh}`)
      return true
    } catch {
      return false
    }
  },

  async tichLuy(makh: string, soTienChiThem: number) {
    const response = await http.post(`/superadmin/khachhang/${makh}/tich-luy`, { soTienChiThem })
    return response.data
  },
}
