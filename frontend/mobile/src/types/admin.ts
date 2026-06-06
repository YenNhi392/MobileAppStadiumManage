export type FacilityStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE' | 'UNKNOWN'

export interface AdminFacility {
  id: string
  name: string
  address: string
  detailAddress?: string
  wardName?: string
  provinceName?: string
  hotline: string
  status: FacilityStatus
  imageUrl?: string
  createdAt?: string
  openTime?: string
  closeTime?: string
  isOpenNow?: boolean
  operatingStatusLabel?: string
}

export interface FacilityCourt {
  id: string
  name: string
  status: string
  note: string
  sportCode?: string
  sportName?: string
}

export interface CreateFacilityPayload {
  id?: string
  name: string
  address: string
  detailAddress?: string
  wardName?: string
  provinceName?: string
  hotline: string
  status?: FacilityStatus
  imageUrl?: string
  openTime?: string
  closeTime?: string
}

export interface ManagedAccount {
  id: string
  fullName: string
  role: 'admin' | 'staff' | 'superadmin' | 'Admin' | 'Staff' | 'SuperAdmin'
  email?: string
  phone?: string
  facilityId?: string
  facilityName?: string
  imageUrl?: string
}
