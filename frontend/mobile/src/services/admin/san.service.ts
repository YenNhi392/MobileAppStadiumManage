import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface SanRecord {
  masan: string
  tensan: string
  macs?: string | null
  maloaithethao?: string | null
  tenloaithethao?: string | null
  trangthai?: string | null
  hinhanh?: string | null
  dongiathuesan?: number | null
  khunggio?: KhungGio[]
}

export interface KhungGio {
  makhunggio?: string
  masan?: string
  giobatdau: string
  gioketthuc: string
  giathue: number
}

export interface SanThongKe {
  tongSo: number
  hoatDong: number
  baoTri: number
}

export interface CreateSanPayload {
  tensan: string
  macs: string
  tenloaithethao?: string
  maloaithethao?: string
  trangthai?: string
  hinhanh?: string
  dongiathuesan?: number
  danhSachKhungGio?: KhungGio[]
}

/** Helper: trả macs của admin đang đăng nhập */
function getMacs() {
  return getAuthSession().macs ?? ''
}

export const adminSanService = {
  async getAll(filters?: {
    status?: string
    search?: string
  }): Promise<SanRecord[]> {
    const response = await http.get<{ message: string; data: SanRecord[] }>(
      '/admin/san',
      { params: { ...filters, macs: getMacs() } },
    )
    return response.data.data ?? []
  },

  async getThongKe(): Promise<SanThongKe> {
    const response = await http.get<{ message: string; data: SanThongKe }>(
      '/admin/san/thong-ke',
      { params: { macs: getMacs() } },
    )
    return response.data.data
  },

  async getById(masan: string): Promise<SanRecord | null> {
    try {
      const response = await http.get<{ message: string; data: SanRecord }>(
        `/admin/san/${masan}`,
      )
      return response.data.data ?? null
    } catch {
      return null
    }
  },

  async create(payload: CreateSanPayload): Promise<boolean> {
    try {
      await http.post('/admin/san', { ...payload, macs: payload.macs || getMacs() })
      return true
    } catch {
      return false
    }
  },

  async update(
    masan: string,
    sanData: Partial<CreateSanPayload>,
    danhSachKhungGio?: KhungGio[],
  ): Promise<boolean> {
    try {
      await http.put(`/admin/san/${masan}`, {
        ...sanData,
        ...(danhSachKhungGio !== undefined ? { danhSachKhungGio } : {}),
      })
      return true
    } catch {
      return false
    }
  },

  async remove(masan: string): Promise<boolean> {
    try {
      await http.delete(`/admin/san/${masan}`)
      return true
    } catch {
      return false
    }
  },
}
