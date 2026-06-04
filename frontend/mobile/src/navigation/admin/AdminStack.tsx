import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. Import bộ Tab Navigator (Nơi chứa Footer 5 nút: Doanh thu, Sân con...)
import AdminTabNavigator from './AdminTabNavigator';

// 2. Import các màn hình hiển thị TRÀN MÀN HÌNH (Không có Footer)
import InvoiceDetail from '../../screens/admin/InvoiceDetail';
import CourtDetail from '../../screens/admin/CourtDetail';
import CourtChange from '../../screens/admin/CourtChange';
import CourtAdd from '../../screens/admin/CourtAdd';
import EquipmentAdd from '../../screens/admin/EquipmentAdd';
import AdminProfileScreen from '../../screens/admin/AdminProfileScreen';
import EquipmentDetail from '../../screens/admin/EquipmentDetail';
import EquipmentChange from '../../screens/admin/EquipmentChange';
import XacNhanChoThueDungCu from '../../screens/admin/XacNhanChoThueDungCu';
import XacNhanTraDungCu from '../../screens/admin/XacNhanTraDungCu';
import ThanhToanPhatSinh from '../../screens/admin/ThanhToanPhatSinh';
import AdminInvoiceList from '../../screens/admin/AdminInvoiceList';
import ImportSlipAdd from '../../screens/admin/ImportSlipAdd';
import ImportSlipDetail from '../../screens/admin/ImportSlipDetail';
import ReturnSlipDetail from '../../screens/admin/ReturnSlipDetail';

/**
 * Định nghĩa danh sách các màn hình cho TypeScript
 */
export type AdminStackParamList = {
  AdminMain: undefined;
  InvoiceList: undefined;
  InvoiceDetail: { 
    invoiceId: string; 
    flowType?: 'CONFIRM_RENTAL' | 'CHECK_IN' | 'RETURN_EQUIPMENT' | 'COMPLETED';
    hasEquipment?: boolean;
    hasExtraFee?: boolean;
    returnToActivityOnBack?: boolean;
  };
  CourtDetail: { courtId: string };
  CourtChange: { courtId: string };
  AddCourt: undefined;
  EquipmentAdd: undefined;
  EquipmentDetail: { equipmentId: string };
  EquipmentChange: { equipmentId: string };
  XacNhanChoThueDungCu: { invoiceId: string };
  XacNhanTraDungCu: { invoiceId: string };
  ImportSlipAdd: undefined;
  ImportSlipDetail: { maphieunhap: string };
  ReturnSlipDetail: { maphieutradc: string };
  ThanhToanPhatSinh: {
    invoiceId: string;
    tongPhatSinh?: number;
    phatSinhItems?: { label: string; value: number }[];
    customerName?: string;
    customerPhone?: string;
  };
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

const AdminStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminMain"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
        
      <Stack.Screen name="AdminMain" component={AdminTabNavigator} />
      <Stack.Screen name="InvoiceList" component={AdminInvoiceList}/>
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetail}/>
      <Stack.Screen name="CourtDetail" component={CourtDetail}/>
      <Stack.Screen name="CourtChange" component={CourtChange}/>
      <Stack.Screen name="AddCourt" component={CourtAdd}/>
      <Stack.Screen name="EquipmentAdd" component={EquipmentAdd}/>
      <Stack.Screen name="EquipmentDetail" component={EquipmentDetail}/>
      <Stack.Screen name="EquipmentChange" component={EquipmentChange}/>
      <Stack.Screen name="XacNhanChoThueDungCu" component={XacNhanChoThueDungCu}/>
      <Stack.Screen name="XacNhanTraDungCu" component={XacNhanTraDungCu}/>
      <Stack.Screen name="ImportSlipAdd" component={ImportSlipAdd}/>
      <Stack.Screen name="ImportSlipDetail" component={ImportSlipDetail}/>
      <Stack.Screen name="ReturnSlipDetail" component={ReturnSlipDetail}/>
      <Stack.Screen name="ThanhToanPhatSinh" component={ThanhToanPhatSinh}/>

    </Stack.Navigator>
  );
};

export default AdminStack;
