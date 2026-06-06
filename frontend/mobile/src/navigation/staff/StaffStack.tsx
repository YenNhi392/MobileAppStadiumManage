import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookingProvider } from '../../context/BookingContext';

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
import StaffTaoDonMoi from '../../screens/staff/StaffTaoDonMoi';
import { StaffBookingScreen } from '../../screens/staff/StaffBookingScreen';
import { StaffBookingConfirmScreen } from '../../screens/staff/StaffBookingConfirmScreen';
import { StaffEquipmentAddingScreen } from '../../screens/staff/StaffEquipmentAddingScreen';
import { StaffTransactionScreen } from '../../screens/staff/StaffTransactionScreen';
import { StaffTransactionSuccessScreen } from '../../screens/staff/StaffTransactionSuccessScreen';
import { StaffWaitingConfirmBookingDetailScreen } from '../../screens/staff/StaffWaitingConfirmBookingDetailScreen';
import StaffInvoiceList from '../../screens/staff/StaffInvoiceList';
import StaffDailyActivity from '../../screens/staff/StaffDailyActivity';
// Màn quản lý dùng chung với nhân viên (API tự scope theo cơ sở của tài khoản)
import CourtAdd from '../../screens/manager/CourtAdd';
import CourtChange from '../../screens/manager/CourtChange';
import EquipmentChange from '../../screens/manager/EquipmentChange';
import ReportPreviewScreen from '../../screens/common/ReportPreviewScreen';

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
  AddCourt: undefined;
  CourtChange: { courtId: string };
  EquipmentDetail: { equipmentId: string };
  EquipmentChange: { equipmentId: string };
  XacNhanChoThueDungCu: { invoiceId: string };
  XacNhanTraDungCu: { invoiceId: string };
  ThanhToanPhatSinh: { invoiceId: string };
  StaffTaoDonMoi: undefined;
  StaffBookingScreen: { phone?: string; customerName?: string; macs?: string };
  StaffBookingConfirm: undefined;
  StaffEquipmentAdding: undefined;
  StaffTransaction: undefined;
  StaffTransactionSuccess: undefined;
  StaffWaitingConfirmBookingDetail: { bookingId?: string } | undefined;
  StaffDailyActivity: undefined;
  ReportPreview: { macs: string; thang: number; nam: number; apiType: 'admin' | 'manager' };
};

const Stack = createNativeStackNavigator<StaffStackParamList>();

const StaffStack = () => {
  return (
    <BookingProvider>
    <Stack.Navigator
      initialRouteName="StaffMain"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>

      <Stack.Screen name="StaffMain" component={StaffTabNavigator} />
      <Stack.Screen name="InvoiceList" component={StaffInvoiceList}/>
      <Stack.Screen name="InvoiceDetail" component={StaffInvoiceDetail}/>
      <Stack.Screen name="CourtDetail" component={StaffCourtDetail}/>
      <Stack.Screen name="AddCourt" component={CourtAdd}/>
      <Stack.Screen name="CourtChange" component={CourtChange}/>
      <Stack.Screen name="EquipmentDetail" component={StaffEquipmentDetail}/>
      <Stack.Screen name="EquipmentChange" component={EquipmentChange}/>
      <Stack.Screen name="XacNhanChoThueDungCu" component={StaffXacNhanChoThueDungCu}/>
      <Stack.Screen name="XacNhanTraDungCu" component={StaffXacNhanTraDungCu}/>
      <Stack.Screen name="ThanhToanPhatSinh" component={StaffThanhToanPhatSinh}/>
      <Stack.Screen name="StaffTaoDonMoi" component={StaffTaoDonMoi}/>
      <Stack.Screen name="StaffBookingScreen" component={StaffBookingScreen}/>
      <Stack.Screen name="StaffBookingConfirm" component={StaffBookingConfirmScreen}/>
      <Stack.Screen name="StaffEquipmentAdding" component={StaffEquipmentAddingScreen}/>
      <Stack.Screen name="StaffTransaction" component={StaffTransactionScreen}/>
      <Stack.Screen name="StaffTransactionSuccess" component={StaffTransactionSuccessScreen}/>
      <Stack.Screen name="StaffWaitingConfirmBookingDetail" component={StaffWaitingConfirmBookingDetailScreen}/>
      <Stack.Screen name="StaffDailyActivity" component={StaffDailyActivity}/>
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen}/>
    </Stack.Navigator>
    </BookingProvider>
  );
};

export default StaffStack;
