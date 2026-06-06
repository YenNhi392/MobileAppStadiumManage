import { http } from '../http'
import { ManagedAccount } from '../../types/admin'

interface AdminAccountRecord {
  userid: string
  hovaten: string
  role: 'admin' | 'staff' | 'superadmin' | 'Admin' | 'Staff' | 'SuperAdmin'
  email?: string | null
  sdt?: string | null
  macs?: string | null
  hinhanh?: string | null
}

interface AdminManagementResponse {
  stats: {
    superadminCount: number
    adminCount: number
    staffCount: number
  }
  items: AdminAccountRecord[]
}

interface CreateAdminAccountPayload {
  username: string
  password: string
  hovaten: string
  sdt: string
  macs: string
  role: 'admin' | 'staff'
  email?: string
  hinhanh?: string
}

interface UpdateAdminAccountPayload {
  hovaten?: string
  sdt?: string
  macs?: string
  hinhanh?: string
}

interface AdminAccountDetailResponse {
  userid: string
  hovaten: string
  username?: string | null
  role: 'admin' | 'staff' | 'superadmin' | 'Admin' | 'Staff' | 'SuperAdmin'
  email?: string | null
  sdt?: string | null
  macs?: string | null
  tencs?: string | null
  hinhanh?: string | null
  cccd?: string | null
  diachi?: string | null
}

const mapManagedAccount = (item: AdminAccountRecord): ManagedAccount => ({
  id: item.userid,
  fullName: item.hovaten,
  role: item.role,
  email: item.email ?? undefined,
  phone: item.sdt ?? undefined,
  facilityId: item.macs ?? undefined,
  imageUrl: item.hinhanh ?? undefined,
})

export const adminAccountService = {
  async getManagementOverview(search?: string) {
    const response = await http.get<AdminManagementResponse>('/admin/adminaccounts', {
      params: search?.trim() ? { search: search.trim() } : undefined,
    })

    return {
      stats: {
        superadminCount: response.data.stats?.superadminCount ?? 0,
        adminCount: response.data.stats?.adminCount ?? 0,
        staffCount: response.data.stats?.staffCount ?? 0,
      },
      items: (response.data.items ?? []).map(mapManagedAccount),
    }
  },

  async createAdminAccount(payload: CreateAdminAccountPayload) {
    const response = await http.post('/admin/adminaccounts', payload)
    return response.data
  },

  async getAccountDetail(
    userId: string,
  ): Promise<ManagedAccount & { username?: string; citizenId?: string; address?: string }> {
    const response = await http.get<AdminAccountDetailResponse>(`/admin/adminaccounts/${userId}`)
    const item = response.data
    return {
      id: item.userid,
      fullName: item.hovaten,
      username: item.username ?? undefined,
      role: item.role,
      email: item.email ?? undefined,
      phone: item.sdt ?? undefined,
      facilityId: item.macs ?? undefined,
      facilityName: item.tencs ?? undefined,
      imageUrl: item.hinhanh ?? undefined,
      citizenId: item.cccd ?? undefined,
      address: item.diachi ?? undefined,
    }
  },

  async deleteAccount(userId: string) {
    await http.delete(`/admin/adminaccounts/${userId}`)
  },

  async updateAccount(userId: string, payload: UpdateAdminAccountPayload) {
    const response = await http.patch(`/admin/adminaccounts/${userId}`, payload)
    return response.data
  },
}
