import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

// Import các màn hình nhân viên
import StaffVenue from '../../screens/staff/StaffVenue';
import StaffCourt from '../../screens/staff/StaffCourt';
import StaffDailyActivity from '../../screens/staff/StaffDailyActivity';
import StaffSportEquipment from '../../screens/staff/StaffSportEquipment';
import StaffProfileScreen from '../../screens/staff/StaffProfileScreen';

export type StaffTabParamList = {
  Venue: undefined;
  Court: undefined;
  Activity: undefined;
  Equipment: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<StaffTabParamList>();

const StaffTabNavigator = () => {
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
          else if (route.name === 'Profile') iconName = 'user';

          return <Icon name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="Venue" 
        component={StaffVenue} 
        options={{ tabBarLabel: 'Doanh thu' }} 
      />
      <Tab.Screen 
        name="Court" 
        component={StaffCourt} 
        options={{ tabBarLabel: 'Sân con' }} 
      />
      <Tab.Screen 
        name="Activity" 
        component={StaffDailyActivity} 
        options={{ tabBarLabel: 'Hoạt động' }} 
      />
      <Tab.Screen 
        name="Equipment" 
        component={StaffSportEquipment} 
        options={{ tabBarLabel: 'Dụng cụ' }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={StaffProfileScreen} 
        options={{ tabBarLabel: 'Tài khoản' }} 
      />
    </Tab.Navigator>
  );
};

export default StaffTabNavigator;
