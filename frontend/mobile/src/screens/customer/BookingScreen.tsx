import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  Alert,
  Platform,
  FlatList
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

import { useBooking } from '../../utils/BookingContext';
import { generateTimeSlots, getNextDays, formatPrice } from '../../utils/mock-data';
import { TimeSlot, Field } from '../../utils/types';

const BookingScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { addBookingItem } = useBooking();


  const { field }: { field: Field } = route.params;


  const days = useMemo(() => getNextDays(7), []);
  const [selectedDate, setSelectedDate] = useState(days[0]);

  const slots = useMemo(() => generateTimeSlots(field.id, selectedDate), [field.id, selectedDate]);

  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);

  const toggleSlot = (slot: TimeSlot) => {
    if (slot.status === 'booked') return; // Không cho chọn sân đã đặt

    const isSelected = selectedSlots.find(s => s.id === slot.id);
    if (isSelected) {
      setSelectedSlots(selectedSlots.filter(s => s.id !== slot.id));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  const handleAddToCart = () => {
    if (selectedSlots.length === 0) {
      Alert.alert("Lưu ý", "Vui lòng chọn ít nhất một khung giờ để đặt sân.");
      return;
    }

    // Gửi dữ liệu vào Context (Bộ não)
    addBookingItem(field, selectedSlots, selectedDate);
    
    // Chuyển sang giỏ hàng
    navigation.navigate('Cart');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="chevron-left" size={28} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Chọn khung giờ</Text>
          <Text style={styles.headerSubtitle}>{field.name}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 2. Thanh chọn ngày (Horizontal) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn ngày đá</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayList}>
            {days.map((date) => {
              const isSelected = selectedDate === date;
              const dateObj = new Date(date);
              const dayName = dateObj.toLocaleDateString('vi-VN', { weekday: 'short' });
              const dayNum = dateObj.getDate();

              return (
                <TouchableOpacity 
                  key={date} 
                  style={[styles.dayCard, isSelected && styles.selectedDayCard]}
                  onPress={() => {
                    setSelectedDate(date);
                    setSelectedSlots([]); // Reset slots khi đổi ngày
                  }}
                >
                  <Text style={[styles.dayName, isSelected && styles.selectedDayText]}>{dayName}</Text>
                  <Text style={[styles.dayNum, isSelected && styles.selectedDayText]}>{dayNum}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 3. Grid chọn khung giờ */}
        <View style={styles.section}>
          <View style={styles.slotHeader}>
            <Text style={styles.sectionTitle}>Khung giờ trống</Text>
            <Text style={styles.priceInfo}>{formatPrice(field.pricePerHour)}/giờ</Text>
          </View>

          <View style={styles.slotGrid}>
            {slots.map((slot) => {
              const isSelected = selectedSlots.find(s => s.id === slot.id);
              const isBooked = slot.status === 'booked';
              const isPending = slot.status === 'pending';

              return (
                <TouchableOpacity 
                  key={slot.id}
                  disabled={isBooked || isPending}
                  style={[
                    styles.slotItem,
                    isSelected && styles.selectedSlot,
                    isBooked && styles.bookedSlot,
                    isPending && styles.pendingSlot
                  ]}
                  onPress={() => toggleSlot(slot)}
                >
                  <Text style={[
                    styles.slotText,
                    (isSelected || isBooked || isPending) && { color: '#FFF' }
                  ]}>
                    {slot.startTime} - {slot.endTime}
                  </Text>
                  <Text style={[
                    styles.statusText,
                    (isSelected || isBooked || isPending) && { color: 'rgba(255,255,255,0.8)' }
                  ]}>
                    {isBooked ? 'Đã đặt' : isPending ? 'Chờ duyệt' : isSelected ? 'Đang chọn' : 'Còn trống'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* 4. Bottom Action Bar */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Tổng cộng ({selectedSlots.length} giờ)</Text>
          <Text style={styles.totalValue}>{formatPrice(field.pricePerHour * selectedSlots.length)}</Text>
        </View>
        <TouchableOpacity style={styles.orderBtn} onPress={handleAddToCart}>
          <Text style={styles.orderBtnText}>Đặt ngay</Text>
          <Icon name="arrow-right" size={18} color="#FFF" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  backBtn: { padding: 4 },
  headerTitleContainer: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  headerSubtitle: { fontSize: 12, color: '#2196F3', fontWeight: '500' },
  section: { marginTop: 20, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
  dayList: { paddingRight: 20 },
  dayCard: { width: 65, height: 80, backgroundColor: '#F5F5F5', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 12, borderWidth: 1, borderColor: '#EEE' },
  selectedDayCard: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  dayName: { fontSize: 12, color: '#666', marginBottom: 4, textTransform: 'uppercase' },
  dayNum: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  selectedDayText: { color: '#FFF' },
  slotHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  priceInfo: { color: '#2196F3', fontWeight: 'bold' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  slotItem: { width: '48%', backgroundColor: '#FFF', borderRadius: 12, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: '#F0F0F0', elevation: 1 },
  selectedSlot: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  bookedSlot: { backgroundColor: '#FF5252', borderColor: '#FF5252' },
  pendingSlot: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  slotText: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  statusText: { fontSize: 11, color: '#999', marginTop: 4 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', padding: 20, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#EEE', paddingBottom: Platform.OS === 'ios' ? 35 : 20 },
  totalContainer: { flex: 1 },
  totalLabel: { fontSize: 12, color: '#666' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
  orderBtn: { backgroundColor: '#2196F3', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, paddingVertical: 14, borderRadius: 15, elevation: 3 },
  orderBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default BookingScreen;