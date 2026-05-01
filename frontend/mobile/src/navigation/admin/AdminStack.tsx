import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. Import bộ Tab Navigator (Nơi chứa Footer 5 nút: Doanh thu, Sân con...)
import AdminTabNavigator from './AdminTabNavigator';

// 2. Import các màn hình hiển thị TRÀN MÀN HÌNH (Không có Footer)
import InvoiceList from '../../screens/admin/InvoiceList';
import InvoiceDetail from '../../screens/admin/InvoiceDetail';
import CourtDetail from '../../screens/admin/CourtDetail';
import CourtChange from '../../screens/admin/CourtChange';
import CourtAdd from '../../screens/admin/CourtAdd';
import EquipmentAdd from '../../screens/admin/EquipmentAdd';
import AdminProfileScreen from '../../screens/admin/AdminProfileScreen';
import EquipmentDetail from '../../screens/admin/EquipmentDetail';
import EquipmentChange from '../../screens/admin/EquipmentChange';
import TempInvoiceDetail from '../../screens/admin/TempInvoiceDetail';
import ReturnDetail from '../../screens/admin/ReturnDetail';

/**
 * Định nghĩa danh sách các màn hình cho TypeScript
 * AdminMain: Đại diện cho cụm 5 màn hình có Footer
 * InvoiceList: Màn hình danh sách hóa đơn (Full screen)
 * InvoiceDetail: Màn hình chi tiết hóa đơn (Full screen)
 */
export type AdminStackParamList = {
  AdminMain: undefined;
  InvoiceList: undefined;
  InvoiceDetail: { invoiceId: string };
  CourtDetail: { courtId: string };
  CourtChange: { courtId: string };
  AddCourt: undefined;
  EquipmentAdd: undefined;
  EquipmentDetail: { equipmentId: string };
  EquipmentChange: { equipmentId: string };
  TempInvoiceDetail: { invoiceId: string };
  ReturnDetail: { returnId: string };
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

const AdminStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminMain" // Mặc định khi vào Admin sẽ hiện cụm có Footer trước
      screenOptions={{
        headerShown: false, // Ẩn header mặc định của thư viện để dùng Header Figma tự chế
        animation: 'slide_from_right', // Hiệu ứng chuyển trang mượt mà từ phải sang
      }}>
        
      <Stack.Screen name="AdminMain" component={AdminTabNavigator} />
      <Stack.Screen name="InvoiceList" component={InvoiceList}/>
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetail}/>
      <Stack.Screen name="CourtDetail" component={CourtDetail}/>
      <Stack.Screen name="CourtChange" component={CourtChange}/>
      <Stack.Screen name="AddCourt" component={CourtAdd}/>
      <Stack.Screen name="EquipmentAdd" component={EquipmentAdd}/>
      <Stack.Screen name="EquipmentDetail" component={EquipmentDetail}/>
      <Stack.Screen name="EquipmentChange" component={EquipmentChange}/>
      <Stack.Screen name="TempInvoiceDetail" component={TempInvoiceDetail}/>
      <Stack.Screen name="ReturnDetail" component={ReturnDetail}/>

    </Stack.Navigator>
  );
};

export default AdminStack;