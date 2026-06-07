export type AdminStackParamList = {
  AdminHome: undefined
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
          role?: 'admin' | 'staff'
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
        email?: string
        phone?: string
        password?: string
        confirmPassword?: string
        role?: 'admin' | 'staff'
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
  ManagerVenue: undefined
  ManagerInvoiceList: undefined
  AdminInvoiceDetail: undefined | {
    invoiceId: string
  }
  AdminBranchManagement: undefined
  BranchFilter: undefined
  AddBranch: undefined
  BranchDetail: undefined | {
    branchId: string
  }
  BranchChange: undefined | {
    branchId: string
  }
  BranchCourtList: undefined | {
    branchId: string
  }
  BranchCourtDetail: undefined | {
    branchId: string
    courtId: string
  }
  BranchCourtChange: undefined | {
    branchId: string
    courtId: string
  }
  BranchCourtAdd: undefined | {
    branchId: string
  }
  BranchManagerVenue: undefined
  BranchManagerDailyActivity: undefined
  BranchManagerSportEquipment: undefined
  BranchXacNhanChoThueDungCu: undefined
  BranchXacNhanTraDungCu: undefined
  BranchThanhToanPhatSinh: undefined
  BranchEquipmentDetail: undefined | {
    equipmentId: string
  } 
  BranchEquipmentChange: undefined | {
    equipmentId: string
  }
  BranchEquipmentAdd: undefined | {
    branchId: string
  }
  AdminSportType: undefined
  AdminSportTypeAdd: undefined
  ManagerSportEquipment: undefined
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
  ManagerVenue: undefined
  ManagerInvoiceList: undefined
  AdminInvoiceDetail: undefined | {
    invoiceId: string
  }
  AdminBranchManagement: undefined
  BranchFilter: undefined
  AddBranch: undefined
  BranchDetail: undefined | {
    branchId: string
  }
  BranchChange: undefined | {
    branchId: string
  }
  BranchCourtList: undefined | {
    branchId: string
  }
  BranchCourtDetail: undefined | {
    branchId: string
    courtId: string
  }
  BranchCourtChange: undefined | {
    branchId: string
    courtId: string
  }
  BranchCourtAdd: undefined | {
    branchId: string
  }
  BranchManagerVenue: undefined
  BranchManagerDailyActivity: undefined
  BranchManagerSportEquipment: undefined
  BranchXacNhanChoThueDungCu: undefined
  BranchXacNhanTraDungCu: undefined
  BranchThanhToanPhatSinh: undefined
  BranchEquipmentDetail: undefined | {
    equipmentId: string
  } 
  BranchEquipmentChange: undefined | {
    equipmentId: string
  }
  BranchEquipmentAdd: undefined | {
    branchId: string
  }
  AdminSportType: undefined
  AdminSportTypeAdd: undefined
  ManagerSportEquipment: undefined
  ManagerSportEquipmentAdd: undefined
  AdminCustomerType: undefined
  AdminCustomerTypeAdd: undefined
  AdminCustomerTypeEdit: undefined
  ImportSlips: undefined
  ImportSlipAdd: undefined
  ImportSlipDetail: { maphieunhap: string }
  ReportPreview: { macs: string; thang: number; nam: number; apiType: 'admin' | 'manager' }
  AdminSystemParams: undefined
}
