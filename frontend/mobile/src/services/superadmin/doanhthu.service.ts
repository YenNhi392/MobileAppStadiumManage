import { http } from '../http'

export interface DoanhThuTongQuan {
  doanhThu: number
  chiPhi: number
  loiNhuan: number
  soHoaDon: number
  bieuDoTheoNgay: { ngay: string; tong: number }[]
  bieuDoTheoThang?: { thang: number; tong: number }[]
}

export interface HoaDonItem {
  maphieuthue: string
  ngaylap: string
  tongtienphieuthue: number
  trangthai: string
  macs: string
  coso?: { tencs?: string; diachi?: string } | null
}

export const doanhThuService = {
  async getTongQuan(params: {
    macs?: string
    month?: number
    year?: number
  }): Promise<DoanhThuTongQuan> {
    try {
      const res = await http.get<{ data: DoanhThuTongQuan }>(
        '/superadmin/doanhthu',
        { params },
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
    macs?: string
    month?: number
    year?: number
    search?: string
  }): Promise<HoaDonItem[]> {
    try {
      const res = await http.get<{ data: HoaDonItem[] }>(
        '/superadmin/doanhthu/hoadon',
        { params },
      )
      return res.data.data ?? []
    } catch {
      return []
    }
  },

  async getHoaDonDetail(maphieuthue: string): Promise<any | null> {
    try {
      const res = await http.get<{ data: any }>(
        `/superadmin/doanhthu/hoadon/${maphieuthue}`,
      )
      return res.data.data ?? null
    } catch {
      return null
    }
  },
}
