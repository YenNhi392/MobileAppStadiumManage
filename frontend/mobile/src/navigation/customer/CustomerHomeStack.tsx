import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookingProvider } from '../../context/BookingContext';
import { CustomerHomeScreen } from '../../screens/customer/CustomerHomeScreen';
import { CustomerProfileScreen } from '../../screens/customer/CustomerProfileScreen';
import { CustomerHistoryScreen } from '../../screens/customer/CustomerHistoryScreen';
import { BookingDetailScreen } from '../../screens/customer/BookingDetailScreen';
import { CustomerBookingScreen } from '../../screens/customer/CustomerBookingScreen';
import { CustomerBookingConfirmScreen } from '../../screens/customer/CustomerBookingConfirmScreen';
import { CustomerTransactionScreen } from '../../screens/customer/CustomerTransactionScreen';
import { CustomerTransactionSuccessScreen } from '../../screens/customer/CustomerTransactionSuccessScreen';
import { CustomerWaitingConfirmBookingDetailScreen } from '../../screens/customer/CustomerWaitingConfirmBookingDetailScreen';
import { CustomerSearchScreen } from '../../screens/customer/CustomerSearchScreen';
import { CustomerSearchTuningScreen } from '../../screens/customer/CustomerSearchTuningScreen';
import { CustomerSearchResultScreen } from '../../screens/customer/CustomerSearchResultScreen';
import { CustomerEquipmentAddingScreen } from '../../screens/customer/CustomerEquipmentAddingScreen';
import { CustomerInformationEditingScreen } from '../../screens/customer/CustomerInformationEditingScreen';
import { CustomerHomeStackParamList } from './types';

const Stack = createNativeStackNavigator<CustomerHomeStackParamList>();

export function CustomerHomeStack() {
  return (
    <BookingProvider>
      <Stack.Navigator
        initialRouteName="CustomerHome"
        screenOptions={{ headerShown: false, animation: 'none' }}>
        <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
        <Stack.Screen name="CustomerProfile" component={CustomerProfileScreen} />
        <Stack.Screen name="CustomerHistory" component={CustomerHistoryScreen} />
        <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
        <Stack.Screen name="CustomerBooking" component={CustomerBookingScreen} />
        <Stack.Screen name="CustomerBookingConfirm" component={CustomerBookingConfirmScreen} />
        <Stack.Screen name="CustomerTransaction" component={CustomerTransactionScreen} />
        <Stack.Screen name="CustomerTransactionSuccess" component={CustomerTransactionSuccessScreen} />
        <Stack.Screen name="CustomerWaitingConfirmBookingDetail" component={CustomerWaitingConfirmBookingDetailScreen} />
        <Stack.Screen name="CustomerSearch" component={CustomerSearchScreen} />
        <Stack.Screen name="CustomerSearchTuning" component={CustomerSearchTuningScreen} />
        <Stack.Screen name="CustomerSearchResult" component={CustomerSearchResultScreen} />
        <Stack.Screen name="CustomerEquipmentAdding" component={CustomerEquipmentAddingScreen} />
        <Stack.Screen name="CustomerInformationEditing" component={CustomerInformationEditingScreen} />
      </Stack.Navigator>
    </BookingProvider>
  );
}
