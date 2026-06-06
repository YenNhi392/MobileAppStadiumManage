import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface DoanhThuTongQuan {
  doanhThu: number
  chiPhi: number
  loiNhuan: number
  soHoaDon: number
  bieuDoTheoNgay: { ngay: string; tong: number }[]
}

export interface HoaDonItem {
  maphieuthue: string
  ngaylap: string
  tongtienphieuthue: number
  trangthai: string
  macs: string
  coso?: { tencs?: string; diachi?: string } | null
}

function getMacs() {
  return getAuthSession().macs ?? ''
}

export const managerDoanhThuService = {
  async getTongQuan(params: {
    month?: number
    year?: number
  }): Promise<DoanhThuTongQuan> {
    try {
      const res = await http.get<{ data: DoanhThuTongQuan }>(
        '/manager/doanhthu',
        { params: { ...params, macs: getMacs() } },
      )
      return (
        res.data.data ?? {
          doanhThu: 0,
          chiPhi: 0,
          loiNhuan: 0,
          soHoaDon: 0,
          bieuDoTheoNgay: [],
        }
      )
    } catch {
      return { doanhThu: 0, chiPhi: 0, loiNhuan: 0, soHoaDon: 0, bieuDoTheoNgay: [] }
    }
  },

  async getHoaDon(params: {
    month?: number
    year?: number
    search?: string
  }): Promise<HoaDonItem[]> {
    try {
      const res = await http.get<{ data: HoaDonItem[] }>(
        '/manager/doanhthu/hoadon',
        { params: { ...params, macs: getMacs() } },
      )
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  async getHoaDonDetail(maphieuthue: string): Promise<any | null> {
    try {
      const res = await http.get<{ data: any }>(
        `/manager/doanhthu/hoadon/${maphieuthue}`,
      )
      return res.data.data ?? null
    } catch {
      return null
    }
  },
}
