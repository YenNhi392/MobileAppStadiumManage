import { http } from '../http'

export interface LoaiTheThao {
  maloaithethao: string
  tenloaithethao: string
  ghichu?: string | null
}

export interface LoaiDungCu {
  maloaidc: string
  tenloaidc: string
  soluonghienco?: number | null
  maloaithethao?: string | null
  phanbiet?: boolean | null // true = phân biệt từng cái (tách), false = gộp số lượng
  loaithethao?: { tenloaithethao: string } | null
}

export const loaiTheThaoService = {
  async getAll(): Promise<LoaiTheThao[]> {
    try {
      const res = await http.get<{ data: LoaiTheThao[] }>('/superadmin/loaithethao')
      return res.data.data ?? []
    } catch {
      return []
    }
  },
  async create(payload: { tenloaithethao: string; ghichu?: string }): Promise<boolean> {
    try {
      await http.post('/superadmin/loaithethao', payload)
      return true
    } catch {
      return false
    }
  },
  async update(
    id: string,
    payload: { tenloaithethao?: string; ghichu?: string },
  ): Promise<boolean> {
    try {
      await http.put(`/superadmin/loaithethao/${id}`, payload)
      return true
    } catch {
      return false
    }
  },
  async remove(id: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/loaithethao/${id}`)
      return true
    } catch {
      return false
    }
  },
}

export const loaiDungCuService = {
  async getAll(): Promise<LoaiDungCu[]> {
    try {
      const res = await http.get<{ data: LoaiDungCu[] }>('/superadmin/loaidungcu')
      return res.data.data ?? []
    } catch {
      return []
    }
  },
  async create(payload: {
    tenloaidc: string
    soluonghienco?: number
    tenloaithethao?: string
    maloaithethao?: string
    phanbiet?: boolean
  }): Promise<boolean> {
    try {
      await http.post('/superadmin/loaidungcu', payload)
      return true
    } catch {
      return false
    }
  },
  async update(
    id: string,
    payload: { tenloaidc?: string; soluonghienco?: number; maloaithethao?: string },
  ): Promise<boolean> {
    try {
      await http.put(`/superadmin/loaidungcu/${id}`, payload)
      return true
    } catch {
      return false
    }
  },
  async remove(id: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/loaidungcu/${id}`)
      return true
    } catch {
      return false
    }
  },
}
