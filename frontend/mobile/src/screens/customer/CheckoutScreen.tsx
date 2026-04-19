import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  Alert,
  TextInput
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// IMPORT HỆ THỐNG CỦA KHÔI
import { useBooking } from '../../utils/BookingContext';
import { formatPrice } from '../../utils/mock-data';
import { mockUser } from '../../utils/mock-data';

const CheckoutScreen = () => {
  const navigation = useNavigation<any>();
  const { bookingItems, equipmentItems, getGrandTotal, clearCart } = useBooking();
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'momo' | 'vnpay'>('cod');

  const handleConfirmOrder = () => {
    Alert.alert(
      "Xác nhận đặt sân",
      "Đơn hàng của bạn sẽ được gửi đến chủ sân để phê duyệt.",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý", 
          onPress: () => {
            // Giả lập gửi API thành công
            console.log("Đặt sân thành công!");
            navigation.navigate('BookingSuccess');
            // Chờ người dùng xem trang thành công xong mới clear giỏ hàng (tùy chọn)
            // clearCart(); 
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* 1. Thông tin người đặt (Lấy từ mockUser v0) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin liên hệ</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Icon name="user" size={16} color="#666" />
              <Text style={styles.infoText}>{mockUser.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="phone" size={16} color="#666" />
              <Text style={styles.infoText}>{mockUser.phone}</Text>
            </View>
          </View>
        </View>

        {/* 2. Tóm tắt đơn hàng */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chi tiết đơn hàng</Text>
          <View style={styles.orderCard}>
            {bookingItems.map((item, idx) => (
              <View key={idx} style={styles.orderItem}>
                <Text style={styles.orderItemName}>{item.field.name} x {item.timeSlots.length}h</Text>
                <Text style={styles.orderItemPrice}>{formatPrice(item.field.pricePerHour * item.timeSlots.length)}</Text>
              </View>
            ))}
            {equipmentItems.map((item, idx) => (
              <View key={idx} style={styles.orderItem}>
                <Text style={styles.orderItemName}>{item.equipment.name} x {item.quantity}</Text>
                <Text style={styles.orderItemPrice}>{formatPrice(item.equipment.pricePerHour * item.quantity)}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalValue}>{formatPrice(getGrandTotal())}</Text>
            </View>
          </View>
        </View>

        {/* 3. Phương thức thanh toán */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          <TouchableOpacity 
            style={[styles.payMethod, paymentMethod === 'cod' && styles.payMethodActive]}
            onPress={() => setPaymentMethod('cod')}
          >
            <Icon name="dollar-sign" size={20} color={paymentMethod === 'cod' ? '#2196F3' : '#666'} />
            <Text style={[styles.payText, paymentMethod === 'cod' && styles.payTextActive]}>Thanh toán tại sân (Tiền mặt)</Text>
            <Icon name={paymentMethod === 'cod' ? "check-circle" : "circle"} size={20} color={paymentMethod === 'cod' ? '#2196F3' : '#CCC'} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.payMethod, paymentMethod === 'momo' && styles.payMethodActive]}
            onPress={() => setPaymentMethod('momo')}
          >
            <Icon name="smartphone" size={20} color={paymentMethod === 'momo' ? '#2196F3' : '#666'} />
            <Text style={[styles.payText, paymentMethod === 'momo' && styles.payTextActive]}>Ví MoMo</Text>
            <Icon name={paymentMethod === 'momo' ? "check-circle" : "circle"} size={20} color={paymentMethod === 'momo' ? '#2196F3' : '#CCC'} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Footer Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmOrder}>
          <Text style={styles.confirmBtnText}>Xác nhận đặt lịch</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  content: { padding: 20 },
  section: { marginBottom: 25 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: '#333' },
  infoCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, elevation: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoText: { marginLeft: 10, color: '#444', fontSize: 14 },
  orderCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, elevation: 1 },
  orderItem: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderItemName: { color: '#666', fontSize: 14 },
  orderItemPrice: { fontWeight: '500', color: '#333' },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: 'bold' },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: '#2196F3' },
  payMethod: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#EEE' },
  payMethodActive: { borderColor: '#2196F3', backgroundColor: '#F0F7FF' },
  payText: { flex: 1, marginLeft: 12, color: '#666', fontSize: 14 },
  payTextActive: { color: '#2196F3', fontWeight: 'bold' },
  footer: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE' },
  confirmBtn: { backgroundColor: '#2196F3', padding: 16, borderRadius: 15, alignItems: 'center' },
  confirmBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default CheckoutScreen;