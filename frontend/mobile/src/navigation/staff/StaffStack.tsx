import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. Import bộ Tab Navigator (Nơi chứa Footer 5 nút: Doanh thu, Sân con...)
import StaffTabNavigator from './StaffTabNavigator';

// 2. Import các màn hình hiển thị TRÀN MÀN HÌNH (Không có Footer)
import StaffInvoiceDetail from '../../screens/staff/StaffInvoiceDetail';
import StaffCourtDetail from '../../screens/staff/StaffCourtDetail';
import StaffProfileScreen from '../../screens/staff/StaffProfileScreen';
import StaffEquipmentDetail from '../../screens/staff/StaffEquipmentDetail';
import StaffXacNhanChoThueDungCu from '../../screens/staff/StaffXacNhanChoThueDungCu';
import StaffXacNhanTraDungCu from '../../screens/staff/StaffXacNhanTraDungCu';
import StaffThanhToanPhatSinh from '../../screens/staff/StaffThanhToanPhatSinh';

/**
 * Định nghĩa danh sách các màn hình cho TypeScript
 */
export type StaffStackParamList = {
  StaffMain: undefined;
  InvoiceList: undefined;
  InvoiceDetail: { 
    invoiceId: string; 
    flowType?: 'CONFIRM_RENTAL' | 'CHECK_IN' | 'RETURN_EQUIPMENT' | 'COMPLETED';
    hasEquipment?: boolean;
    hasExtraFee?: boolean;
  };
  CourtDetail: { courtId: string };
  EquipmentDetail: { equipmentId: string };
  XacNhanChoThueDungCu: { invoiceId: string };
  XacNhanTraDungCu: { invoiceId: string };
  ThanhToanPhatSinh: { invoiceId: string };
};

const Stack = createNativeStackNavigator<StaffStackParamList>();

const StaffStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="StaffMain"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
        
      <Stack.Screen name="StaffMain" component={StaffTabNavigator} />
      <Stack.Screen name="InvoiceDetail" component={StaffInvoiceDetail}/>
      <Stack.Screen name="CourtDetail" component={StaffCourtDetail}/>
      <Stack.Screen name="EquipmentDetail" component={StaffEquipmentDetail}/>
      <Stack.Screen name="XacNhanChoThueDungCu" component={StaffXacNhanChoThueDungCu}/>
      <Stack.Screen name="XacNhanTraDungCu" component={StaffXacNhanTraDungCu}/>
      <Stack.Screen name="ThanhToanPhatSinh" component={StaffThanhToanPhatSinh}/>

    </Stack.Navigator>
  );
};

export default StaffStack;