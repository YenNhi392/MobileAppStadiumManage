import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  SafeAreaView, StatusBar, Platform, Alert 
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useBooking } from '../../utils/BookingContext'; 
import { formatPrice } from '../../utils/mock-data';

const CartScreen = ({ navigation }: any) => {
  // Lấy toàn bộ hàm và dữ liệu y hệt v0
  const { 
    bookingItems, 
    equipmentItems, 
    removeBookingItem, 
    removeEquipmentItem,
    getGrandTotal,
    getBookingTotal,
    getEquipmentTotal,
    getTotalHours,
    selectedFacility
  } = useBooking();

  const isEmpty = bookingItems.length === 0 && equipmentItems.length === 0;

  if (isEmpty) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Icon name="arrow-left" size={24} color="#000" /></TouchableOpacity>
          <Text style={styles.headerTitle}>Giỏ hàng</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.empty}>
          <Icon name="shopping-bag" size={80} color="#EEE" />
          <Text style={styles.emptyTitle}>Giỏ hàng trống</Text>
          <Text style={styles.emptySub}>Bạn chưa chọn sân nào. Hãy tìm và đặt ngay!</Text>
          <TouchableOpacity style={styles.btnSearch} onPress={() => navigation.navigate('Home')}>
            <Text style={{color:'#FFF', fontWeight:'bold'}}>Tìm sân bóng</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Icon name="arrow-left" size={24} color="#000" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ hàng</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Địa điểm sân */}
        {selectedFacility && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Icon name="map-pin" size={20} color="#2196F3" />
              <View style={{marginLeft: 10}}>
                <Text style={{fontWeight:'bold'}}>{selectedFacility.name}</Text>
                <Text style={{fontSize:12, color:'#666'}}>{selectedFacility.address}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Danh sách sân đã đặt */}
        {bookingItems.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sân đã đặt</Text>
            {bookingItems.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <View style={{flex:1}}>
                  <Text style={{fontWeight:'bold'}}>{item.field.name}</Text>
                  <Text style={{fontSize:12, color:'#666'}}>{item.date}</Text>
                  <View style={styles.slotList}>
                    {item.timeSlots.map(slot => (
                      <View key={slot.id} style={styles.badge}><Text style={styles.badgeText}>{slot.startTime}</Text></View>
                    ))}
                  </View>
                </View>
                <TouchableOpacity onPress={() => removeBookingItem(item.field.id, item.date)}>
                  <Icon name="trash-2" size={18} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Tổng kết tiền y hệt v0 */}
        <View style={styles.card}>
           <Text style={styles.cardTitle}>Tóm tắt</Text>
           <View style={styles.summaryRow}><Text>Tiền sân ({getTotalHours()} giờ)</Text><Text>{formatPrice(getBookingTotal())}</Text></View>
           <View style={styles.summaryRow}><Text>Tiền dụng cụ</Text><Text>{formatPrice(getEquipmentTotal())}</Text></View>
           <View style={styles.divider} />
           <View style={styles.summaryRow}><Text style={{fontWeight:'bold'}}>Tổng cộng</Text><Text style={{fontWeight:'bold', color:'#2196F3'}}>{formatPrice(getGrandTotal())}</Text></View>
        </View>
        <View style={{height: 100}} />
      </ScrollView>

      {/* Thanh Bottom cố định */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={{fontSize:12, color:'#666'}}>Tổng thanh toán</Text>
          <Text style={{fontSize:20, fontWeight:'bold', color:'#2196F3'}}>{formatPrice(getGrandTotal())}</Text>
        </View>
        <TouchableOpacity style={styles.btnPay} onPress={() => navigation.navigate('Checkout')}>
          <Text style={{color:'#FFF', fontWeight:'bold', fontSize:16}}>Thanh toán</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  content: { padding: 16 },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 15, elevation: 1 },
  cardTitle: { fontWeight: 'bold', marginBottom: 10, color: '#333' },
  row: { flexDirection: 'row', alignItems: 'center' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  slotList: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 5 },
  badge: { backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { fontSize: 10, color: '#2196F3' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 10 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 20 },
  emptySub: { textAlign: 'center', color: '#999', marginTop: 10 },
  btnSearch: { backgroundColor: '#2196F3', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 10, marginTop: 20 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#EEE' },
  btnPay: { backgroundColor: '#2196F3', paddingHorizontal: 35, paddingVertical: 14, borderRadius: 12 }
});

export default CartScreen;