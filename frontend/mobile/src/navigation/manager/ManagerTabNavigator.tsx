import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

// Import các màn hình quản lý
import ManagerVenue from '../../screens/manager/ManagerVenue';
import ManagerCourt from '../../screens/manager/ManagerCourt';
import ManagerDailyActivity from '../../screens/manager/ManagerDailyActivity';
import ManagerSportEquipment from '../../screens/manager/ManagerSportEquipment';
import ImportSlipList from '../../screens/manager/ImportSlipList';
import ReturnSlipList from '../../screens/manager/ReturnSlipList';
import ManagerProfileScreen from '../../screens/manager/ManagerProfileScreen';

export type ManagerTabParamList = {
  Venue: undefined;
  Court: undefined;
  Activity: undefined;
  Equipment: undefined;
  ImportSlip: undefined;
  ReturnSlip: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<ManagerTabParamList>();

const ManagerTabNavigator = () => {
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
        component={ManagerVenue} 
        options={{ tabBarLabel: 'Doanh thu' }} 
      />
      <Tab.Screen 
        name="Court" 
        component={ManagerCourt} 
        options={{ tabBarLabel: 'Sân con' }} 
      />
      <Tab.Screen 
        name="Activity" 
        component={ManagerDailyActivity} 
        options={{ tabBarLabel: 'Hoạt động' }} 
      />
      <Tab.Screen
        name="Equipment"
        component={ManagerSportEquipment}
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
        component={ManagerProfileScreen}
        options={{ tabBarLabel: 'Tài khoản' }}
      />
    </Tab.Navigator>
  );
};

export default ManagerTabNavigator;
