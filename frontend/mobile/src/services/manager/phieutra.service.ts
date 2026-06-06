import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface PhieuTraHeader {
  maphieutradc: string
  ngaylap: string | null
  tongtienphatsinh: number | null
  maphieuthue: string | null
}

export interface CtPhieuTraRecord {
  maphieutradc: string
  madc: string
  tienphatsinh: number | null
  ghichuhuhong: string | null
  anhhuhong: string | null
  tendungcu?: string
}

export interface PhieuThueLienQuan {
  maphieuthue: string
  makh: string
  ngaylap: string | null
  macs: string | null
  tongtienphieuthue: number | null
  tongtienthuedc: number | null
  trangthai: string | null
  anhcccdmattruoc: string | null
  anhcccdmatsau: string | null
  coso?: { tencs?: string; diachi?: string } | null
  ct_thuesan?: Array<{
    masan: string
    giobd: string
    giokt: string
    san?: { tensan?: string; loaithethao?: { tenloaithethao?: string } }
  }>
}

export interface PhieuTraDetail extends PhieuTraHeader {
  chitiet: CtPhieuTraRecord[]
  khachhang?: { hovaten: string; sdt: string; cccd: string | null } | null
  phieuthue?: PhieuThueLienQuan | null
}

function getMacs() {
  return getAuthSession().macs ?? ''
}

/**
 * Phiếu trả dụng cụ của quản lý — chỉ xem (read-only).
 * Lọc theo cơ sở của tài khoản (macs từ session).
 */
export const managerPhieuTraService = {
  async getAll(): Promise<PhieuTraHeader[]> {
    try {
      const res = await http.get<{ data: PhieuTraHeader[] }>('/manager/phieutra', {
        params: { macs: getMacs() },
      })
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  async getById(maphieutradc: string): Promise<PhieuTraDetail | null> {
    try {
      const res = await http.get<{ data: PhieuTraDetail }>(`/manager/phieutra/${maphieutradc}`)
      return res.data.data ?? null
    } catch {
      return null
    }
  },
}
