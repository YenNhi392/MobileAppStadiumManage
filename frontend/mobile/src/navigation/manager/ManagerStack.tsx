import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookingProvider } from '../../context/BookingContext';

// 1. Import bộ Tab Navigator (Nơi chứa Footer 5 nút: Doanh thu, Sân con...)
import ManagerTabNavigator from './ManagerTabNavigator';

// Luồng tạo lịch thuê sân mới (dùng chung màn với staff)
import StaffTaoDonMoi from '../../screens/staff/StaffTaoDonMoi';
import { StaffBookingScreen } from '../../screens/staff/StaffBookingScreen';
import { StaffBookingConfirmScreen } from '../../screens/staff/StaffBookingConfirmScreen';
import { StaffEquipmentAddingScreen } from '../../screens/staff/StaffEquipmentAddingScreen';
import { StaffTransactionScreen } from '../../screens/staff/StaffTransactionScreen';
import { StaffTransactionSuccessScreen } from '../../screens/staff/StaffTransactionSuccessScreen';
import { StaffWaitingConfirmBookingDetailScreen } from '../../screens/staff/StaffWaitingConfirmBookingDetailScreen';

// 2. Import các màn hình hiển thị TRÀN MÀN HÌNH (Không có Footer)
import InvoiceDetail from '../../screens/manager/InvoiceDetail';
import CourtDetail from '../../screens/manager/CourtDetail';
import CourtChange from '../../screens/manager/CourtChange';
import CourtAdd from '../../screens/manager/CourtAdd';
import EquipmentAdd from '../../screens/manager/EquipmentAdd';
import ManagerProfileScreen from '../../screens/manager/ManagerProfileScreen';
import EquipmentDetail from '../../screens/manager/EquipmentDetail';
import EquipmentChange from '../../screens/manager/EquipmentChange';
import XacNhanChoThueDungCu from '../../screens/manager/XacNhanChoThueDungCu';
import XacNhanTraDungCu from '../../screens/manager/XacNhanTraDungCu';
import ThanhToanPhatSinh from '../../screens/manager/ThanhToanPhatSinh';
import ManagerInvoiceList from '../../screens/manager/ManagerInvoiceList';
import ImportSlipAdd from '../../screens/manager/ImportSlipAdd';
import ImportSlipDetail from '../../screens/manager/ImportSlipDetail';
import ReturnSlipDetail from '../../screens/manager/ReturnSlipDetail';
import ReportPreviewScreen from '../../screens/common/ReportPreviewScreen';

/**
 * Định nghĩa danh sách các màn hình cho TypeScript
 */
export type ManagerStackParamList = {
  ManagerMain: undefined;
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
  CourtAdd: undefined;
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
  ReportPreview: { macs: string; thang: number; nam: number; apiType: 'admin' | 'manager' };
  // Luồng tạo lịch thuê sân mới
  StaffTaoDonMoi: undefined;
  StaffBookingScreen: { phone?: string; customerName?: string; macs?: string };
  StaffBookingConfirm: undefined;
  StaffEquipmentAdding: undefined;
  StaffTransaction: undefined;
  StaffTransactionSuccess: undefined;
  StaffWaitingConfirmBookingDetail: { bookingId?: string } | undefined;
};

const Stack = createNativeStackNavigator<ManagerStackParamList>();

const ManagerStack = () => {
  return (
    <BookingProvider>
    <Stack.Navigator
      initialRouteName="ManagerMain"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>

      <Stack.Screen name="ManagerMain" component={ManagerTabNavigator} />
      <Stack.Screen name="InvoiceList" component={ManagerInvoiceList}/>
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetail}/>
      <Stack.Screen name="CourtDetail" component={CourtDetail}/>
      <Stack.Screen name="CourtChange" component={CourtChange}/>
      <Stack.Screen name="CourtAdd" component={CourtAdd}/>
      <Stack.Screen name="EquipmentAdd" component={EquipmentAdd}/>
      <Stack.Screen name="EquipmentDetail" component={EquipmentDetail}/>
      <Stack.Screen name="EquipmentChange" component={EquipmentChange}/>
      <Stack.Screen name="XacNhanChoThueDungCu" component={XacNhanChoThueDungCu}/>
      <Stack.Screen name="XacNhanTraDungCu" component={XacNhanTraDungCu}/>
      <Stack.Screen name="ImportSlipAdd" component={ImportSlipAdd}/>
      <Stack.Screen name="ImportSlipDetail" component={ImportSlipDetail}/>
      <Stack.Screen name="ReturnSlipDetail" component={ReturnSlipDetail}/>
      <Stack.Screen name="ThanhToanPhatSinh" component={ThanhToanPhatSinh}/>
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen}/>

      {/* Luồng tạo lịch thuê sân mới (quản lý có thể tạo đơn hộ khách) */}
      <Stack.Screen name="StaffTaoDonMoi" component={StaffTaoDonMoi}/>
      <Stack.Screen name="StaffBookingScreen" component={StaffBookingScreen}/>
      <Stack.Screen name="StaffBookingConfirm" component={StaffBookingConfirmScreen}/>
      <Stack.Screen name="StaffEquipmentAdding" component={StaffEquipmentAddingScreen}/>
      <Stack.Screen name="StaffTransaction" component={StaffTransactionScreen}/>
      <Stack.Screen name="StaffTransactionSuccess" component={StaffTransactionSuccessScreen}/>
      <Stack.Screen name="StaffWaitingConfirmBookingDetail" component={StaffWaitingConfirmBookingDetailScreen}/>

    </Stack.Navigator>
    </BookingProvider>
  );
};

export default ManagerStack;
