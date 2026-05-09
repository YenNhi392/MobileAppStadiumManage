export type SuperAdminStackParamList = {
  SuperAdminHome: undefined
  SelfAccountEdit: undefined
  FacilityManagement:
    | undefined
    | {
        selectionMode?: boolean
        selectedFacilityId?: string
        selectedFilter?: 'ALL' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE'
        selectedProvinceName?: string
        selectedWardName?: string
        selectedSport?: string
        draftAdminAccount?: {
          mode?: 'create' | 'edit'
          accountId?: string
          fullName?: string
          username?: string
          phone?: string
          password?: string
          confirmPassword?: string
          facilityName?: string
        }
      }
  FacilityFilter:
    | undefined
    | {
        selectedFilter?: 'ALL' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE'
        selectedProvinceName?: string
        selectedWardName?: string
        selectedSport?: string
      }
  AdminAccountManagement: undefined
  AdminAccountCreate:
    | undefined
    | {
        mode?: 'create' | 'edit'
        accountId?: string
        fullName?: string
        username?: string
        phone?: string
        password?: string
        confirmPassword?: string
        facilityId?: string
        facilityName?: string
      }
  AdminAccountDetail: {
    accountId: string
  }
  FacilityCreate:
    | undefined
    | {
        mode?: 'create' | 'edit'
        facilityId?: string
        name?: string
        address?: string
        detailAddress?: string
        wardName?: string
        provinceName?: string
        hotline?: string
        imageUrl?: string
        openTime?: string
        closeTime?: string
      }
  FacilityDetail: {
    facilityId: string
  }
}
