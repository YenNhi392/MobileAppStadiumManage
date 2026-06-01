import { http } from '../http'
import { CreateFacilityPayload, FacilityCourt, SuperAdminFacility } from '../../types/superadmin'

interface CosoRecord {
  macs: string
  tencs: string
  hotline: string
  diachi: string
  trangthai?: string
  GioMC?: string | null
  GioDC?: string | null
  isOpenNow?: boolean
  operatingStatusLabel?: string
  hinhanh?: string
  image_url?: string
  anhdaidien?: string
  create_at?: string
  created_at?: string
}

interface GetCosoResponse {
  message: string
  data: CosoRecord[]
}
interface GetSportsResponse {
  message: string
  data: string[]
}

interface GetFacilitySportsResponse {
  message: string
  data: Array<{
    facilityId: string
    sports: string[]
  }>
}

interface GetFacilityCourtsResponse {
  message: string
  data: Array<{
    id: string
    name: string
    status: string
    note: string
    sportCode?: string
    sportName?: string
  }>
}

interface ParsedAddress {
  detailAddress: string
  wardName: string
  provinceName: string
}

const mapStatus = (
  input?: string,
): 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE' | 'UNKNOWN' => {
  if (!input) {
    return 'UNKNOWN'
  }

  const normalized = input.toLowerCase()
  if (
    normalized.includes('inactive') ||
    normalized.includes('ngung hoat dong') ||
    normalized.includes('ngưng hoạt động')
  ) {
    return 'INACTIVE'
  }
  if (
    normalized.includes('maintenance') ||
    normalized.includes('bao tri') ||
    normalized.includes('bảo trì')
  ) {
    return 'MAINTENANCE'
  }
  if (
    normalized === 'active' ||
    normalized.includes('hoat dong') ||
    normalized.includes('hoạt động')
  ) {
    return 'ACTIVE'
  }

  return 'UNKNOWN'
}

const mapStatusToDatabase = (
  input?: CreateFacilityPayload['status'],
): string => {
  if (input === 'MAINTENANCE') {
    return 'Bảo trì'
  }
  if (input === 'ACTIVE') {
    return 'Hoạt động'
  }
  if (input === 'INACTIVE') {
    return 'Ngưng hoạt động'
  }
  return 'Chưa rõ'
}

const parseAddress = (address?: string): ParsedAddress => {
  const parts = (address ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  if (parts.length >= 3) {
    return {
      detailAddress: parts.slice(0, -2).join(', '),
      wardName: parts[parts.length - 2],
      provinceName: parts[parts.length - 1],
    }
  }

  return {
    detailAddress: address?.trim() ?? '',
    wardName: '',
    provinceName: '',
  }
}

const toMinutes = (value?: string | null): number | null => {
  if (!value) {
    return null
  }

  const [hoursText, minutesText] = value.split(':')
  const hours = Number(hoursText)
  const minutes = Number(minutesText)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null
  }

  return hours * 60 + minutes
}

const getOperatingState = (
  status: SuperAdminFacility['status'],
  openTime?: string | null,
  closeTime?: string | null,
) => {
  if (status === 'MAINTENANCE') {
    return {
      isOpenNow: false,
      operatingStatusLabel: 'Bảo trì',
    }
  }

  if (status !== 'ACTIVE') {
    return {
      isOpenNow: false,
      operatingStatusLabel: 'Đóng cửa',
    }
  }

  const openMinutes = toMinutes(openTime)
  const closeMinutes = toMinutes(closeTime)
  if (openMinutes === null || closeMinutes === null) {
    return {
      isOpenNow: false,
      operatingStatusLabel: 'Đóng cửa',
    }
  }

  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const isOpenNow =
    openMinutes <= closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes <= closeMinutes
      : currentMinutes >= openMinutes || currentMinutes <= closeMinutes

  return {
    isOpenNow,
    operatingStatusLabel: isOpenNow ? 'Đang mở cửa' : 'Đóng cửa',
  }
}

const mapFacility = (item: CosoRecord): SuperAdminFacility => {
  const status = mapStatus(item.trangthai)
  const operatingState = getOperatingState(
    status,
    item.GioMC ?? undefined,
    item.GioDC ?? undefined,
  )
  const parsedAddress = parseAddress(item.diachi)

  return {
    id: item.macs,
    name: item.tencs,
    address: item.diachi,
    detailAddress: parsedAddress.detailAddress || undefined,
    wardName: parsedAddress.wardName || undefined,
    provinceName: parsedAddress.provinceName || undefined,
    hotline: item.hotline,
    status,
    imageUrl: item.hinhanh || item.image_url || item.anhdaidien,
    createdAt: item.create_at || item.created_at,
    openTime: item.GioMC ?? undefined,
    closeTime: item.GioDC ?? undefined,
    isOpenNow: item.isOpenNow ?? operatingState.isOpenNow,
    operatingStatusLabel:
      item.operatingStatusLabel ?? operatingState.operatingStatusLabel,
  }
}

let mockFacilities: SuperAdminFacility[] = [
  {
    id: 'CS001',
    name: 'Elite Soccer Arena',
    address: 'Downtown District',
    hotline: '19001234',
    status: 'ACTIVE',
  },
  {
    id: 'CS002',
    name: 'Hoops Hub Central',
    address: 'North Side',
    hotline: '19001235',
    status: 'MAINTENANCE',
  },
  {
    id: 'CS003',
    name: 'Grand Slam Courts',
    address: 'The Valley',
    hotline: '19001236',
    status: 'ACTIVE',
  },
]

export const facilityService = {
  async getFacilities(): Promise<SuperAdminFacility[]> {
    try {
      const response = await http.get<GetCosoResponse>('/superadmin/coso')
      return (response.data.data || []).map(mapFacility)
    } catch {
      return mockFacilities
    }
  },

  async getSports(): Promise<string[]> {
    try {
      const response = await http.get<GetSportsResponse>('/superadmin/coso/sports')
      return (response.data.data || []).map(item => String(item).trim()).filter(Boolean)
    } catch {
      return []
    }
  },

  async getFacilitySportsMap(): Promise<Record<string, string[]>> {
    try {
      const response = await http.get<GetFacilitySportsResponse>('/superadmin/coso/facility-sports')
      const rows = response.data.data || []
      return rows.reduce<Record<string, string[]>>((acc, item) => {
        const facilityId = String(item.facilityId || '').trim()
        if (!facilityId) {
          return acc
        }
        acc[facilityId] = (item.sports || []).map(s => String(s).trim()).filter(Boolean)
        return acc
      }, {})
    } catch {
      return {}
    }
  },

  async getCourtsByFacilityId(facilityId: string): Promise<FacilityCourt[]> {
    try {
      const response = await http.get<GetFacilityCourtsResponse>(`/superadmin/coso/${facilityId}/courts`)
      return (response.data.data || []).map(item => ({
        id: String(item.id || '').trim(),
        name: String(item.name || 'Sân'),
        status: String(item.status || 'Chưa rõ'),
        note: String(item.note || 'Không có mô tả'),
        sportCode: item.sportCode ? String(item.sportCode) : undefined,
        sportName: item.sportName ? String(item.sportName) : undefined,
      }))
    } catch {
      return []
    }
  },

  async createFacility(payload: CreateFacilityPayload): Promise<boolean> {
    try {
      await http.post('/superadmin/coso', {
        tencs: payload.name,
        hotline: payload.hotline,
        diachi: payload.address,
        trangthai: mapStatusToDatabase(payload.status),
        hinhanh: payload.imageUrl ?? null,
        GioMC: payload.openTime ?? null,
        GioDC: payload.closeTime ?? null,
      })
      return true
    } catch {
      return false
    }
  },

  async getFacilityDetail(id: string): Promise<SuperAdminFacility | null> {
    try {
      const response = await http.get<{ message: string; data: CosoRecord }>(
        `/superadmin/coso/${id}`,
      )
      return response.data.data ? mapFacility(response.data.data) : null
    } catch {
      const list = await this.getFacilities()
      return list.find(item => item.id === id) ?? null
    }
  },

  async updateFacility(
    id: string,
    payload: Partial<Omit<CreateFacilityPayload, 'id'>>,
  ): Promise<boolean> {
    try {
      const body: Record<string, any> = {}
      if (payload.name !== undefined) body.tencs = payload.name
      if (payload.hotline !== undefined) body.hotline = payload.hotline
      if (payload.address !== undefined) body.diachi = payload.address
      if (payload.status !== undefined) body.trangthai = mapStatusToDatabase(payload.status)
      if (payload.imageUrl !== undefined) body.hinhanh = payload.imageUrl
      if (payload.openTime !== undefined) body.GioMC = payload.openTime
      if (payload.closeTime !== undefined) body.GioDC = payload.closeTime

      await http.put(`/superadmin/coso/${id}`, body)
      return true
    } catch {
      return false
    }
  },

  async deleteFacility(id: string): Promise<boolean> {
    try {
      await http.delete(`/superadmin/coso/${id}`)
      mockFacilities = mockFacilities.filter(item => item.id !== id)
      return true
    } catch {
      // Keep UI behavior usable when backend delete is unavailable.
      const exists = mockFacilities.some(item => item.id === id)
      mockFacilities = mockFacilities.filter(item => item.id !== id)
      return exists
    }
  },
}
