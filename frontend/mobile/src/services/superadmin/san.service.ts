import { http } from '../http'

export interface KhungGio {
  makhunggio?: string
  masan?: string
  giobatdau: string // 'HH:mm' hoặc 'HH:mm:ss'
  gioketthuc: string
  giathue: number
}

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

export const sanService = {
  /** Lấy danh sách sân, hỗ trợ filter theo macs, status, search */
  async getAll(filters?: {
    macs?: string
    status?: string
    search?: string
  }): Promise<SanRecord[]> {
    const response = await http.get<{ message: string; data: SanRecord[] }>(
      '/superadmin/san',
      { params: filters },
    )
    return response.data.data ?? []
  },

  /** Lấy thống kê sân theo cơ sở */
  async getThongKe(macs?: string): Promise<SanThongKe> {
    const response = await http.get<{ message: string; data: SanThongKe }>(
      '/superadmin/san/thong-ke',
      { params: macs ? { macs } : undefined },
    )
    return response.data.data
  },

  /** Lấy chi tiết 1 sân (kèm khung giờ) */
  async getById(masan: string): Promise<SanRecord | null> {
    try {
      const response = await http.get<{ message: string; data: SanRecord }>(
        `/superadmin/san/${masan}`,
      )
      return response.data.data ?? null
    } catch {
      return null
    }
  },

  /** Thêm sân mới (backend tự sinh masan; gửi kèm khung giờ nếu có) */
  async create(payload: CreateSanPayload): Promise<boolean> {
    try {
      await http.post('/superadmin/san', payload)
      return true
    } catch {
      return false
    }
  },

  /** Cập nhật sân (kèm khung giờ tùy chọn) */
  async update(
    masan: string,
    sanData: Partial<CreateSanPayload>,
    danhSachKhungGio?: KhungGio[],
  ): Promise<boolean> {
    try {
      await http.put(`/superadmin/san/${masan}`, {
        ...sanData,
        ...(danhSachKhungGio !== undefined ? { danhSachKhungGio } : {}),
      })
      return true
    } catch {
      return false
    }
  },

  /** Xóa sân */
  async remove(masan: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/san/${masan}`)
      return true
    } catch {
      return false
    }
  },
}
