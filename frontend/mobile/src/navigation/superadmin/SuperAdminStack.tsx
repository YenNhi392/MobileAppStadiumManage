import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import SuperAdminHomeScreen from '../../screens/superadmin/SuperAdminHomeScreen'
import { FacilityManagementScreen } from '../../screens/superadmin/FacilityManagementScreen'
import { FacilityFilterScreen } from '../../screens/superadmin/FacilityFilterScreen'
import { FacilityCreateScreen } from '../../screens/superadmin/FacilityCreateScreen'
import { FacilityDetailScreen } from '../../screens/superadmin/FacilityDetailScreen'
import { AdminAccountManagementScreen } from '../../screens/superadmin/AdminAccountManagementScreen'
import { AdminAccountCreateFormScreen } from '../../screens/superadmin/AdminAccountCreateFormScreen'
import { AdminAccountDetailScreen } from '../../screens/superadmin/AdminAccountDetailScreen'
import { SelfAccountEditScreen } from '../../screens/superadmin/SelfAccountEditScreen'
import { SuperAdminStackParamList } from './types'
import AdminVenueScreen from '../../screens/superadmin/AdminVenueScreen'
import AdminInvoiceList from '../../screens/superadmin/AdminInvoiceList'
import AdminInvoiceDetail from '../../screens/superadmin/AdminInvoiceDetail'
import AdminBranchManagement from '../../screens/superadmin/AdminBranchManagement'
import BranchFilter from '../../screens/superadmin/BranchFilter'
import AddBranch from '../../screens/superadmin/AddBranch'
import BranchDetail from '../../screens/superadmin/BranchDetail'
import BranchChange from '../../screens/superadmin/BranchChange'
import BranchCourtList from '../../screens/superadmin/BranchCourtList'
import BranchCourtDetail from '../../screens/superadmin/BranchCourtDetail'
import BranchCourtChange from '../../screens/superadmin/BranchCourtChange'
import BranchCourtAdd from '../../screens/superadmin/BranchCourtAdd'
import BranchAdminVenue from '../../screens/superadmin/BranchAdminVenue'
import BranchAdminDailyActivity from '../../screens/superadmin/BranchAdminDailyActivity'
import BranchAdminSportEquipment from '../../screens/superadmin/BranchAdminSportEquipment'
import BranchXacNhanChoThueDungCu from '../../screens/superadmin/BranchXacNhanChoThueDungCu'
import BranchXacNhanTraDungCu from '../../screens/superadmin/BranchXacNhanTraDungCu'
import BranchThanhToanPhatSinh from '../../screens/superadmin/BranchThanhToanPhatSinh'
import BranchEquipmentDetail from '../../screens/superadmin/BranchEquipmentDetail'
import BranchEquipmentChange from '../../screens/superadmin/BranchEquipmentChange'
import BranchEquipmentAdd from '../../screens/superadmin/BranchEquipmentAdd'
import AdminSportType from '../../screens/superadmin/AdminSportType'
import AdminSportTypeAdd from '../../screens/superadmin/AdminSportTypedAdd'
import AdminSportEquip from '../../screens/superadmin/AdminSportEquip'
import AdminSportEquipAdd from '../../screens/superadmin/AdminSportEquipAdd'
import AdminCustomerType from '../../screens/superadmin/AdminCustomerType'
import AdminCustomerTypeAdd from '../../screens/superadmin/AdminCustomerTypeAdd'
import ImportSlipList from '../../screens/superadmin/ImportSlipList'
import ImportSlipAdd from '../../screens/superadmin/ImportSlipAdd'
import ImportSlipDetail from '../../screens/superadmin/ImportSlipDetail'
import ReportPreviewScreen from '../../screens/common/ReportPreviewScreen'

const Stack = createNativeStackNavigator<SuperAdminStackParamList>()

export function SuperAdminStack() {
  return (
    <Stack.Navigator
      initialRouteName="SuperAdminHome"
      screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SuperAdminHome" component={SuperAdminHomeScreen} />
      <Stack.Screen name="SelfAccountEdit" component={SelfAccountEditScreen} />
      <Stack.Screen name="FacilityManagement" component={FacilityManagementScreen} />
      <Stack.Screen name="FacilityFilter" component={FacilityFilterScreen} />
      <Stack.Screen name="AdminAccountManagement" component={AdminAccountManagementScreen}/>
      <Stack.Screen name="AdminAccountCreate" component={AdminAccountCreateFormScreen} />
      <Stack.Screen name="AdminAccountDetail" component={AdminAccountDetailScreen} />
      <Stack.Screen name="FacilityCreate" component={FacilityCreateScreen} />
      <Stack.Screen name="FacilityDetail" component={FacilityDetailScreen} />
      <Stack.Screen name="AdminVenue" component={AdminVenueScreen} />
      <Stack.Screen name="AdminInvoiceList" component={AdminInvoiceList} />
      <Stack.Screen name="AdminInvoiceDetail" component={AdminInvoiceDetail} />
      <Stack.Screen name="AdminBranchManagement" component={AdminBranchManagement} />
      <Stack.Screen name="BranchFilter" component={BranchFilter} />
      <Stack.Screen name="AddBranch" component={AddBranch} />
      <Stack.Screen name="BranchDetail" component={BranchDetail} />
      <Stack.Screen name="BranchChange" component={BranchChange} />
      <Stack.Screen name="BranchCourtList" component={BranchCourtList} />
      <Stack.Screen name="BranchCourtDetail" component={BranchCourtDetail} />
      <Stack.Screen name="BranchCourtChange" component={BranchCourtChange} />
      <Stack.Screen name="BranchCourtAdd" component={BranchCourtAdd} />
      <Stack.Screen name="BranchAdminVenue" component={BranchAdminVenue} />
      <Stack.Screen name="BranchAdminDailyActivity" component={BranchAdminDailyActivity} />
      <Stack.Screen name="BranchAdminSportEquipment" component={BranchAdminSportEquipment} />
      <Stack.Screen name="BranchXacNhanChoThueDungCu" component={BranchXacNhanChoThueDungCu} />
      <Stack.Screen name="BranchXacNhanTraDungCu" component={BranchXacNhanTraDungCu} />
      <Stack.Screen name="BranchThanhToanPhatSinh" component={BranchThanhToanPhatSinh} />
      <Stack.Screen name="BranchEquipmentDetail" component={BranchEquipmentDetail} />
      <Stack.Screen name="BranchEquipmentChange" component={BranchEquipmentChange} />
      <Stack.Screen name="BranchEquipmentAdd" component={BranchEquipmentAdd} />
      <Stack.Screen name="AdminSportType" component={AdminSportType} />
      <Stack.Screen name="AdminSportTypeAdd" component={AdminSportTypeAdd} />
      <Stack.Screen name="AdminSportEquipment" component={AdminSportEquip} />
      <Stack.Screen name="AdminSportEquipmentAdd" component={AdminSportEquipAdd} />
      <Stack.Screen name="AdminCustomerType" component={AdminCustomerType} />
      <Stack.Screen name="AdminCustomerTypeAdd" component={AdminCustomerTypeAdd} />
      <Stack.Screen name="ImportSlips" component={ImportSlipList} />
      <Stack.Screen name="ImportSlipAdd" component={ImportSlipAdd} />
      <Stack.Screen name="ImportSlipDetail" component={ImportSlipDetail} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
    </Stack.Navigator>
  )
}
