import { http } from '../http'
import { getAuthSession } from '../auth-session'

export interface BaoCaoItem {
  mabaocao: string
  macs: string
  thang: number
  nam: number
  tong_doanh_thu: number
  tong_chi_phi: number
  ngaylap: string
  matk: string
  linkbaocao: string | null
  coso?: { tencs?: string } | null
}

export interface BaoCaoPreview {
  tenCoSo: string
  thang: number
  nam: number
  tongDoanhThu: number
  tongChiPhi: number
  loiNhuan: number
  phieuThue: any[]
  phieuNhap: any[]
}

function getMacs() {
  return getAuthSession().macs ?? ''
}

/**
 * Service báo cáo doanh thu dùng chung cho admin và superadmin.
 * @param apiPrefix - '/admin/doanhthu' hoặc '/superadmin/doanhthu'
 */
function createBaoCaoService(apiPrefix: string) {
  return {
    async getAll(macs?: string): Promise<BaoCaoItem[]> {
      try {
        const res = await http.get<{ data: BaoCaoItem[] }>(`${apiPrefix}/baocao`, {
          params: { macs },
        })
        return res.data.data ?? []
      } catch {
        return []
      }
    },

    async preview(macs: string, thang: number, nam: number): Promise<BaoCaoPreview | null> {
      try {
        const res = await http.get<{ data: BaoCaoPreview }>(`${apiPrefix}/baocao/preview`, {
          params: { macs, thang, nam },
        })
        return res.data.data ?? null
      } catch {
        return null
      }
    },

    async lapBaoCao(macs: string, thang: number, nam: number): Promise<BaoCaoItem | null> {
      try {
        const res = await http.post<{ data: BaoCaoItem }>(`${apiPrefix}/baocao/lap`, {
          macs,
          thang,
          nam,
        })
        return res.data.data ?? null
      } catch (e: any) {
        const msg = e?.response?.data?.message ?? e?.message ?? 'Lỗi khi lập báo cáo'
        throw new Error(msg)
      }
    },

    async xoaBaoCao(mabaocao: string): Promise<boolean> {
      try {
        await http.delete(`${apiPrefix}/baocao/${mabaocao}`)
        return true
      } catch {
        return false
      }
    },
  }
}

// Service cho Admin/Staff (dùng macs của chính mình)
export const adminBaoCaoService = createBaoCaoService('/admin/doanhthu')

// Service cho SuperAdmin (có thể chọn cơ sở)
export const superadminBaoCaoService = createBaoCaoService('/superadmin/doanhthu')
