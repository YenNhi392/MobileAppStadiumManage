import { http } from '../http'

export interface DungCuRecord {
  madc: string
  dongiachothue: number
  soluong?: number
  trangthai: string
  hinhanh: string | null
  maloaidc: string
  macs: string
  loaidungcu?: {
    maloaidc: string
    tenloaidc: string
    maloaithethao: string
    phanbiet?: boolean
    loaithethao?: {
      tenloaithethao: string
    }
  }
}

export const dungcuService = {
  /** Lấy danh sách dụng cụ, hỗ trợ filter theo macs */
  async getAll(macs?: string): Promise<DungCuRecord[]> {
    const response = await http.get<{ message: string; data: DungCuRecord[] }>(
      '/superadmin/dungcu',
      { params: macs ? { macs } : undefined },
    )
    return response.data.data ?? []
  },

  /** Lấy chi tiết 1 dụng cụ */
  async getById(madc: string): Promise<DungCuRecord | null> {
    try {
      const response = await http.get<{ message: string; data: DungCuRecord }>(
        `/superadmin/dungcu/${madc}`,
      )
      return response.data.data ?? null
    } catch {
      return null
    }
  },

  /** Thêm dụng cụ mới (truyền tenloaidc để backend tự tạo loại theo tên) */
  async create(payload: {
    madc?: string
    maloaidc?: string
    tenloaidc?: string
    tenloaithethao?: string
    macs: string
    dongiachothue?: number
    trangthai?: string
    hinhanh?: string
  }): Promise<boolean> {
    try {
      await http.post('/superadmin/dungcu', payload)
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
      await http.put(`/superadmin/dungcu/${madc}`, payload)
      return true
    } catch {
      return false
    }
  },

  /** Xóa dụng cụ */
  async remove(madc: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/dungcu/${madc}`)
      return true
    } catch {
      return false
    }
  },
}
    