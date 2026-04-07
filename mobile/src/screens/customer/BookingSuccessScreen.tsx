import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// IMPORT ĐỂ CLEAR GIỎ HÀNG SAU KHI THÀNH CÔNG
import { useBooking } from '../../utils/BookingContext';

const BookingSuccessScreen = () => {
  const navigation = useNavigation<any>();
  const { clearCart } = useBooking();

  const handleBackToHome = () => {
    // 1. Xóa sạch dữ liệu trong giỏ hàng để lần sau đặt mới
    clearCart();
    // 2. Quay về màn hình chính (Tab Home)
    navigation.navigate('MainTabs'); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        
        {/* Icon thành công với vòng tròn xanh */}
        <View style={styles.iconWrapper}>
          <Icon name="check" size={60} color="#FFF" />
        </View>

        <Text style={styles.title}>Đặt sân thành công!</Text>
        
        <Text style={styles.description}>
          Mã đặt sân của bạn đã được gửi đến chủ sân. Bạn có thể theo dõi trạng thái đơn hàng trong phần "Lịch sử".
        </Text>

        {/* Thông tin thêm (Trang trí) */}
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Icon name="info" size={16} color="#2196F3" />
            <Text style={styles.infoText}>Chủ sân sẽ phản hồi trong vòng 15 phút.</Text>
          </View>
        </View>

        {/* Nút quay lại */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleBackToHome}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Quay lại Trang chủ</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.outlineButton}
          onPress={() => navigation.navigate('History')} // Giả định Khôi có tab History
        >
          <Text style={styles.outlineButtonText}>Xem lịch sử đặt sân</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  iconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    // Đổ bóng cho Icon
    elevation: 5,
    shadowColor: '#4CAF50',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 15,
    borderRadius: 12,
    width: '100%',
    marginBottom: 40,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    marginLeft: 8,
    color: '#2196F3',
    fontSize: 13,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#2196F3',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEE',
  },
  outlineButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default BookingSuccessScreen;