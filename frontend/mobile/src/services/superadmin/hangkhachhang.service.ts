import { http } from '../http'

export interface HangKhachHang {
  mahtv: string
  tenhtv: string
  tilegiamgia?: number | null
  dk_chitieu?: number | null
}

export interface CreateHangPayload {
  mahtv?: string
  tenhtv: string
  tilegiamgia?: number
  dk_chitieu?: number
}

export interface UpdateHangPayload {
  tenhtv?: string
  tilegiamgia?: number
  dk_chitieu?: number
}

export const hangKhachHangService = {
  async getAll(): Promise<HangKhachHang[]> {
    const response = await http.get<HangKhachHang[]>('/superadmin/hangkhachhang')
    return response.data ?? []
  },

  async getById(mahtv: string): Promise<HangKhachHang | null> {
    const response = await http.get<HangKhachHang>(`/superadmin/hangkhachhang/${mahtv}`)
    return response.data ?? null
  },

  async create(payload: CreateHangPayload): Promise<boolean> {
    try {
      await http.post('/superadmin/hangkhachhang', payload)
      return true
    } catch {
      return false
    }
  },

  async update(mahtv: string, payload: UpdateHangPayload): Promise<boolean> {
    try {
      await http.put(`/superadmin/hangkhachhang/${mahtv}`, payload)
      return true
    } catch {
      return false
    }
  },

  async remove(mahtv: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/hangkhachhang/${mahtv}`)
      return true
    } catch {
      return false
    }
  },
}
