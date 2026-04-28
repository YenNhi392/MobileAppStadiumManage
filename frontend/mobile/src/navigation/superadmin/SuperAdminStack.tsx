import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { SuperAdminHomeScreen } from '../../screens/superadmin/SuperAdminHomeScreen'
import { FacilityManagementScreen } from '../../screens/superadmin/FacilityManagementScreen'
import { FacilityFilterScreen } from '../../screens/superadmin/FacilityFilterScreen'
import { FacilityCreateScreen } from '../../screens/superadmin/FacilityCreateScreen'
import { FacilityDetailScreen } from '../../screens/superadmin/FacilityDetailScreen'
import { AdminAccountManagementScreen } from '../../screens/superadmin/AdminAccountManagementScreen'
import { AdminAccountCreateFormScreen } from '../../screens/superadmin/AdminAccountCreateFormScreen'
import { AdminAccountDetailScreen } from '../../screens/superadmin/AdminAccountDetailScreen'
import { SelfAccountEditScreen } from '../../screens/superadmin/SelfAccountEditScreen'
import { SuperAdminStackParamList } from './types'

const Stack = createNativeStackNavigator<SuperAdminStackParamList>()

export function SuperAdminStack() {
  return (
    <Stack.Navigator
      initialRouteName="AdminHome"
      screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminHome" component={SuperAdminHomeScreen} />
      <Stack.Screen name="SelfAccountEdit" component={SelfAccountEditScreen} />
      <Stack.Screen name="FacilityManagement" component={FacilityManagementScreen} />
      <Stack.Screen name="FacilityFilter" component={FacilityFilterScreen} />
      <Stack.Screen
        name="AdminAccountManagement"
        component={AdminAccountManagementScreen}
      />
      <Stack.Screen name="AdminAccountCreate" component={AdminAccountCreateFormScreen} />
      <Stack.Screen name="AdminAccountDetail" component={AdminAccountDetailScreen} />
      <Stack.Screen name="FacilityCreate" component={FacilityCreateScreen} />
      <Stack.Screen name="FacilityDetail" component={FacilityDetailScreen} />
    </Stack.Navigator>
  )
}
