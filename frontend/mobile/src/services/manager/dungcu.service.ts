import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface DungCuRecord {
  madc: string
  dongiachothue: number
  sotienthechan?: number
  trangthai: string
  hinhanh: string | null
  maloaidc: string
  macs: string
  loaidungcu?: {
    maloaidc: string
    tenloaidc: string
    maloaithethao: string
    loaithethao?: {
      tenloaithethao: string
    }
  }
}

function getMacs() {
  return getAuthSession().macs ?? ''
}

export const managerDungCuService = {
  /** Lấy danh sách dụng cụ theo cơ sở quản lý */
  async getAll(): Promise<DungCuRecord[]> {
    const response = await http.get<{ message: string; data: DungCuRecord[] }>(
      '/manager/dungcu',
      { params: { macs: getMacs() } },
    )
    return response.data.data ?? []
  },

  /** Lấy chi tiết 1 dụng cụ */
  async getById(madc: string): Promise<DungCuRecord | null> {
    try {
      const response = await http.get<{ message: string; data: DungCuRecord }>(
        `/manager/dungcu/${madc}`,
      )
      return response.data.data ?? null
    } catch {
      return null
    }
  },

  /** Thêm dụng cụ mới */
  async create(payload: {
    madc?: string
    maloaidc?: string
    tenloaidc?: string
    tenloaithethao?: string
    dongiachothue?: number
    trangthai?: string
    hinhanh?: string
  }): Promise<boolean> {
    try {
      await http.post('/manager/dungcu', { ...payload, macs: getMacs() })
      return true
    } catch {
      return false
    }
  },

  /** Cập nhật dụng cụ */
  async update(
    madc: string,
    payload: { dongiachothue?: number; trangthai?: string; hinhanh?: string },
  ): Promise<boolean> {
    try {
      await http.put(`/manager/dungcu/${madc}`, payload)
      return true
    } catch {
      return false
    }
  },

  /** Xóa dụng cụ */
  async remove(madc: string): Promise<boolean> {
    try {
      await http.delete(`/manager/dungcu/${madc}`)
      return true
    } catch {
      return false
    }
  },
}
