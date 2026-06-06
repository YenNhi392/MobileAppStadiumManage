import { http } from '../http'
import { getAuthSession } from '../auth-session'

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
  ngaynhap?: string
  chitiet: ChiTietPhieuNhapInput[]
}

function getMacs() {
  return getAuthSession().macs ?? ''
}

/**
 * Phiếu nhập của quản lý — luôn gắn với cơ sở của tài khoản (macs từ session),
 * không cho chọn cơ sở.
 */
export const managerPhieuNhapService = {
  async getAll(filters?: { fromDate?: string; toDate?: string }): Promise<PhieuNhapHeader[]> {
    try {
      const res = await http.get<{ data: PhieuNhapHeader[] }>('/manager/phieunhap', {
        params: { ...filters, macs: getMacs() },
      })
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  async getById(maphieunhap: string): Promise<PhieuNhapDetail | null> {
    try {
      const res = await http.get<{ data: PhieuNhapDetail }>(
        `/manager/phieunhap/${maphieunhap}`,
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
      const res = await http.post<{ data: PhieuNhapDetail }>('/manager/phieunhap', {
        ...payload,
        macs: getMacs(),
      })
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
      await http.delete(`/manager/phieunhap/${maphieunhap}`)
      return { ok: true }
    } catch (err: any) {
      return {
        ok: false,
        error: err?.response?.data?.message ?? 'Không thể xóa phiếu nhập.',
      }
    }
  },
}
