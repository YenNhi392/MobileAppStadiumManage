import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator'; // Đảm bảo đúng đường dẫn
import { BookingProvider } from './src/utils/BookingContext'; // Nếu Khôi có dùng Context

const App = () => {
  return (
    <BookingProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </BookingProvider>
  );
};

export default App;