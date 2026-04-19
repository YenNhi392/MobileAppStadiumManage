import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// 1. IMPORT CÁC NAVIGATOR CHÍNH
import LoginScreen from '../screens/auth/LoginScreen';
import MainTabNavigator from '../navigation/MainTabNavigator'; 

// 2. IMPORT CÁC MÀN HÌNH CHI TIẾT (CUSTOMER)
import FacilityDetailScreen from '../screens/customer/FacilityDetailScreen';
import BookingScreen from '../screens/customer/BookingScreen';
import CartScreen from '../screens/customer/CartScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import BookingSuccessScreen from '../screens/customer/BookingSuccessScreen';
// KHÔI NHỚ THÊM 2 DÒNG NÀY ĐỂ BẤM ĐƯỢC TỪ PROFILE
import HistoryScreen from '../screens/customer/HistoryScreen';
import NotificationScreen from '../screens/customer/NotificationScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// 3. CHỖ CHỜ CHO STAFF & ADMIN (Khi nào làm chỉ cần bỏ comment)
// import StaffTabNavigator from './StaffTabNavigator'; 
// import AdminTabNavigator from './AdminTabNavigator';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        headerStyle: { backgroundColor: '#FFF' },
        headerTitleStyle: { fontWeight: 'bold' },
        headerTintColor: '#333',
        headerBackTitle: 'Back',
      }}
    >
      {/* --- NHÓM 1: AUTH --- */}
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />

      {/* --- NHÓM 2: CÁC BỘ TABS (ROLE-BASED) --- */}
      {/* Customer Tabs */}
      <Stack.Screen 
        name="Home" 
        component={MainTabNavigator} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabNavigator} 
        options={{ headerShown: false }} 
      />
      {/* Chừa chỗ cho Staff & Admin Tabs sau này */}
      {/* <Stack.Screen name="StaffHome" component={StaffTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="AdminHome" component={AdminTabNavigator} options={{ headerShown: false }} /> 
      */}

      {/* --- NHÓM 3: CÁC MÀN HÌNH CHI TIẾT (CUSTOMER) --- */}
      {/* Khai báo History ở đây thì nút bấm ở Profile mới chạy được */}
      <Stack.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ title: 'Lịch sử đặt sân' }} 
      />

      <Stack.Screen 
        name="Notification" 
        component={NotificationScreen} 
        options={{ title: 'Thông báo' }} 
      />

      <Stack.Screen 
        name="FacilityDetail" 
        component={FacilityDetailScreen} 
        options={{ title: 'Thông tin sân' }} 
      />
      
      <Stack.Screen 
        name="Booking" 
        component={BookingScreen} 
        options={{ title: 'Chọn khung giờ' }} 
      />

      <Stack.Screen 
        name="Cart" 
        component={CartScreen} 
        options={{ title: 'Giỏ hàng' }} 
      />

      <Stack.Screen 
        name="Checkout" 
        component={CheckoutScreen} 
        options={{ title: 'Thanh toán' }} 
      />

      <Stack.Screen 
        name="BookingSuccess" 
        component={BookingSuccessScreen} 
        options={{ headerShown: false }} 
      />

    </Stack.Navigator>
  );
};

export default AppNavigator;