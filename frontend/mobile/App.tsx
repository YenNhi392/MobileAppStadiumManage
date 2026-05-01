import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
// 1. Thêm import này
import { SafeAreaProvider } from 'react-native-safe-area-context'; 
import  AdminStack from './src/navigation/admin/AdminStack';
import AdminTabNavigator from './src/navigation/admin/AdminTabNavigator';

const App = () => {
  return (
    // 2. Bọc toàn bộ App trong SafeAreaProvider
    <SafeAreaProvider>
      <NavigationContainer>
        <AdminStack />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;