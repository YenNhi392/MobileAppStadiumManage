import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { SuperAdminStack } from './superadmin/SuperAdminStack'
import LoginScreen from '../screens/general/LoginScreen'
import RegisterScreen from '../screens/general/RegisterScreen'
import ForgotPasswordScreen from '../screens/general/ForgotPasswordScreen'
import AdminStack from './admin/AdminStack'
import StaffStack from './staff/StaffStack'
import { CustomerHomeStack } from './customer/CustomerHomeStack'
import StaffHomeScreen from '../screens/staff/StaffHomeScreen'
import { RootStackParamList } from './types'

const Stack = createNativeStackNavigator<RootStackParamList>()

export function RootNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="MainApp" component={SuperAdminStack} />
        <Stack.Screen name="AdminProfile" component={AdminStack} />
        <Stack.Screen name="StaffProfile" component={StaffStack} />
        <Stack.Screen name="CustomerHome" component={CustomerHomeStack} />
        <Stack.Screen name="StaffHome" component={StaffHomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
