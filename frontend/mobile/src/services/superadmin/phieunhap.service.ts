import { http } from '../http'

export interface ChiTietPhieuNhapInput {
  maloaidc: string
  soluong: number
  dongianhap: number
  dongiachothue?: number
  sotienthechan?: number
}

export interface PhieuNhapHeader {
  maphieunhap: string
  ngaynhap: string | null
  tongtiennhap: number | null
  macs: string | null
  coso?: { macs: string; tencs: string; diachi?: string } | null
}

export interface ChiTietPhieuNhapRecord {
  maphieunhap: string
  maloaidc: string
  soluong: number
  dongianhap: number
  dongiachothue: number
  sotienthechan: number
  thanhtien: number
  loaidungcu?: {
    maloaidc: string
    tenloaidc: string
    maloaithethao?: string | null
    loaithethao?: { tenloaithethao: string } | null
  }
}

export interface PhieuNhapDetail extends PhieuNhapHeader {
  chitiet: ChiTietPhieuNhapRecord[]
}

export interface CreatePhieuNhapPayload {
  macs: string
  ngaynhap?: string
  chitiet: ChiTietPhieuNhapInput[]
}

export const phieuNhapService = {
  async getAll(filters?: {
    macs?: string
    fromDate?: string
    toDate?: string
  }): Promise<PhieuNhapHeader[]> {
    try {
      const res = await http.get<{ data: PhieuNhapHeader[] }>(
        '/superadmin/phieunhap',
        { params: filters },
      )
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  async getById(maphieunhap: string): Promise<PhieuNhapDetail | null> {
    try {
      const res = await http.get<{ data: PhieuNhapDetail }>(
        `/superadmin/phieunhap/${maphieunhap}`,
      )
      return res.data.data ?? null
    } catch {
      return null
    }
  },

  async create(
    payload: CreatePhieuNhapPayload,
  ): Promise<{ data: PhieuNhapDetail | null; error?: string }> {
    try {
      const res = await http.post<{ data: PhieuNhapDetail }>(
        '/superadmin/phieunhap',
        payload,
      )
      return { data: res.data.data ?? null }
    } catch (err: any) {
      return {
        data: null,
        error: err?.response?.data?.message ?? 'Không thể tạo phiếu nhập.',
      }
    }
  },

  async remove(maphieunhap: string): Promise<{ ok: boolean; error?: string }> {
    try {
      await http.delete(`/superadmin/phieunhap/${maphieunhap}`)
      return { ok: true }
    } catch (err: any) {
      return {
        ok: false,
        error: err?.response?.data?.message ?? 'Không thể xóa phiếu nhập.',
      }
    }
  },
}
