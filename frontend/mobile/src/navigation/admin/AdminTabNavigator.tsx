import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

// Import 5 màn hình Admin của bạn
import AdminVenue from '../../screens/admin/AdminVenue';
import AdminCourt from '../../screens/admin/AdminCourt';
import AdminDailyActivity from '../../screens/admin/AdminDailyActivity';
import AdminSportEquipment from '../../screens/admin/AdminSportEquipment';
import ImportSlipList from '../../screens/admin/ImportSlipList';
import ReturnSlipList from '../../screens/admin/ReturnSlipList';
import AdminProfileScreen from '../../screens/admin/AdminProfileScreen';

export type AdminTabParamList = {
  Venue: undefined;
  Court: undefined;
  Activity: undefined;
  Equipment: undefined;
  ImportSlip: undefined;
  ReturnSlip: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<AdminTabParamList>();

const AdminTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Activity"
      screenOptions={({ route }) => ({
        headerShown: false, // Ẩn header mặc định
        tabBarActiveTintColor: '#59A2FF', // Màu khi đang chọn
        tabBarInactiveTintColor: '#717783', // Màu khi không chọn
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 90 : 70,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          paddingTop: 10,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F4F4F5',
          elevation: 10, // Đổ bóng cho Android
          shadowColor: '#000', // Đổ bóng cho iOS
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.05,
        },
        tabBarLabelStyle: {
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 11,
          fontWeight: '500',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: string = 'home';
          if (route.name === 'Venue') iconName = 'trending-up';
          else if (route.name === 'Court') iconName = 'layout';
          else if (route.name === 'Activity') iconName = 'calendar';
          else if (route.name === 'Equipment') iconName = 'box';
          else if (route.name === 'ImportSlip') iconName = 'download';
          else if (route.name === 'ReturnSlip') iconName = 'rotate-ccw';
          else if (route.name === 'Profile') iconName = 'user';

          return <Icon name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="Venue" 
        component={AdminVenue} 
        options={{ tabBarLabel: 'Doanh thu' }} 
      />
      <Tab.Screen 
        name="Court" 
        component={AdminCourt} 
        options={{ tabBarLabel: 'Sân con' }} 
      />
      <Tab.Screen 
        name="Activity" 
        component={AdminDailyActivity} 
        options={{ tabBarLabel: 'Hoạt động' }} 
      />
      <Tab.Screen
        name="Equipment"
        component={AdminSportEquipment}
        options={{ tabBarLabel: 'Dụng cụ' }}
      />
      <Tab.Screen
        name="ImportSlip"
        component={ImportSlipList}
        options={{ tabBarLabel: 'Phiếu nhập' }}
      />
      <Tab.Screen
        name="ReturnSlip"
        component={ReturnSlipList}
        options={{ tabBarLabel: 'Phiếu trả' }}
      />
      <Tab.Screen
        name="Profile"
        component={AdminProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default AdminTabNavigator;