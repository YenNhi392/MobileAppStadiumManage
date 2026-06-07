import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import AdminHomeScreen from '../../screens/admin/AdminHomeScreen'
import { FacilityManagementScreen } from '../../screens/admin/FacilityManagementScreen'
import { FacilityFilterScreen } from '../../screens/admin/FacilityFilterScreen'
import { FacilityCreateScreen } from '../../screens/admin/FacilityCreateScreen'
import { FacilityDetailScreen } from '../../screens/admin/FacilityDetailScreen'
import { AdminAccountManagementScreen } from '../../screens/admin/AdminAccountManagementScreen'
import { AdminAccountCreateFormScreen } from '../../screens/admin/AdminAccountCreateFormScreen'
import { AdminAccountDetailScreen } from '../../screens/admin/AdminAccountDetailScreen'
import { SelfAccountEditScreen } from '../../screens/admin/SelfAccountEditScreen'
import { AdminStackParamList } from './types'
import ManagerVenueScreen from '../../screens/admin/ManagerVenueScreen'
import ManagerInvoiceList from '../../screens/admin/ManagerInvoiceList'
import AdminInvoiceDetail from '../../screens/admin/AdminInvoiceDetail'
import AdminBranchManagement from '../../screens/admin/AdminBranchManagement'
import BranchFilter from '../../screens/admin/BranchFilter'
import AddBranch from '../../screens/admin/AddBranch'
import BranchDetail from '../../screens/admin/BranchDetail'
import BranchChange from '../../screens/admin/BranchChange'
import BranchCourtList from '../../screens/admin/BranchCourtList'
import BranchCourtDetail from '../../screens/admin/BranchCourtDetail'
import BranchCourtChange from '../../screens/admin/BranchCourtChange'
import BranchCourtAdd from '../../screens/admin/BranchCourtAdd'
import BranchManagerVenue from '../../screens/admin/BranchManagerVenue'
import BranchManagerDailyActivity from '../../screens/admin/BranchManagerDailyActivity'
import BranchManagerSportEquipment from '../../screens/admin/BranchManagerSportEquipment'
import BranchXacNhanChoThueDungCu from '../../screens/admin/BranchXacNhanChoThueDungCu'
import BranchXacNhanTraDungCu from '../../screens/admin/BranchXacNhanTraDungCu'
import BranchThanhToanPhatSinh from '../../screens/admin/BranchThanhToanPhatSinh'
import BranchEquipmentDetail from '../../screens/admin/BranchEquipmentDetail'
import BranchEquipmentChange from '../../screens/admin/BranchEquipmentChange'
import BranchEquipmentAdd from '../../screens/admin/BranchEquipmentAdd'
import AdminSportType from '../../screens/admin/AdminSportType'
import AdminSportTypeAdd from '../../screens/admin/AdminSportTypedAdd'
import AdminCustomerTypeEdit from '../../screens/admin/AdminCustomerTypeEdit';
import AdminSportEquip from '../../screens/admin/AdminSportEquip'
import AdminSportEquipAdd from '../../screens/admin/AdminSportEquipAdd'
import AdminCustomerType from '../../screens/admin/AdminCustomerType'
import AdminCustomerTypeAdd from '../../screens/admin/AdminCustomerTypeAdd'
import ImportSlipList from '../../screens/admin/ImportSlipList'
import ImportSlipAdd from '../../screens/admin/ImportSlipAdd'
import ImportSlipDetail from '../../screens/admin/ImportSlipDetail'
import ReportPreviewScreen from '../../screens/common/ReportPreviewScreen'
import AdminSystemParamsScreen from '../../screens/admin/AdminSystemParamsScreen'

const Stack = createNativeStackNavigator<AdminStackParamList>()

export function AdminStack() {
  return (
    <Stack.Navigator
      initialRouteName="AdminHome"
      screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="SelfAccountEdit" component={SelfAccountEditScreen} />
      <Stack.Screen name="FacilityManagement" component={FacilityManagementScreen} />
      <Stack.Screen name="FacilityFilter" component={FacilityFilterScreen} />
      <Stack.Screen name="AdminAccountManagement" component={AdminAccountManagementScreen}/>
      <Stack.Screen name="AdminAccountCreate" component={AdminAccountCreateFormScreen} />
      <Stack.Screen name="AdminAccountDetail" component={AdminAccountDetailScreen} />
      <Stack.Screen name="FacilityCreate" component={FacilityCreateScreen} />
      <Stack.Screen name="FacilityDetail" component={FacilityDetailScreen} />
      <Stack.Screen name="ManagerVenue" component={ManagerVenueScreen} />
      <Stack.Screen name="ManagerInvoiceList" component={ManagerInvoiceList} />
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
      <Stack.Screen name="BranchManagerVenue" component={BranchManagerVenue} />
      <Stack.Screen name="BranchManagerDailyActivity" component={BranchManagerDailyActivity} />
      <Stack.Screen name="BranchManagerSportEquipment" component={BranchManagerSportEquipment} />
      <Stack.Screen name="BranchXacNhanChoThueDungCu" component={BranchXacNhanChoThueDungCu} />
      <Stack.Screen name="BranchXacNhanTraDungCu" component={BranchXacNhanTraDungCu} />
      <Stack.Screen name="BranchThanhToanPhatSinh" component={BranchThanhToanPhatSinh} />
      <Stack.Screen name="BranchEquipmentDetail" component={BranchEquipmentDetail} />
      <Stack.Screen name="BranchEquipmentChange" component={BranchEquipmentChange} />
      <Stack.Screen name="BranchEquipmentAdd" component={BranchEquipmentAdd} />
      <Stack.Screen name="AdminSportType" component={AdminSportType} />
      <Stack.Screen name="AdminSportTypeAdd" component={AdminSportTypeAdd} />
      <Stack.Screen name="ManagerSportEquipment" component={AdminSportEquip} />
      <Stack.Screen name="ManagerSportEquipmentAdd" component={AdminSportEquipAdd} />
      <Stack.Screen name="AdminCustomerType" component={AdminCustomerType} />
      <Stack.Screen name="AdminCustomerTypeAdd" component={AdminCustomerTypeAdd} />
      <Stack.Screen name="AdminCustomerTypeEdit" component={AdminCustomerTypeEdit}/>
      <Stack.Screen name="ImportSlips" component={ImportSlipList} />
      <Stack.Screen name="ImportSlipAdd" component={ImportSlipAdd} />
      <Stack.Screen name="ImportSlipDetail" component={ImportSlipDetail} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
      <Stack.Screen name="AdminSystemParams" component={AdminSystemParamsScreen} />
    </Stack.Navigator>
  )
}
