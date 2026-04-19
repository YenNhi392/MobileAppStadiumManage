import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  StatusBar
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { facilities, formatPrice } from '../../utils/mock-data';


const MOCK_MY_BOOKINGS = [
  {
    id: 'b-1',
    facilityId: 'facility-1',
    fieldName: 'Sân A1',
    date: '2026-04-08',
    startTime: '18:00',
    endTime: '19:00',
    totalPrice: 300000,
    status: 'Confirmed'
  },
  {
    id: 'b-2',
    facilityId: 'facility-2',
    fieldName: 'Sân Mini 2',
    date: '2026-04-10',
    startTime: '20:00',
    endTime: '21:00',
    totalPrice: 280000,
    status: 'Pending'
  }
];

const BookingListScreen = () => {
  const renderItem = ({ item }: any) => {
    const facility = facilities.find(f => f.id === item.facilityId);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.facilityInfo}>
            <Text style={styles.facilityName}>{facility?.name}</Text>
            <Text style={styles.fieldName}>{item.fieldName}</Text>
          </View>
          <View style={[
            styles.statusBadge, 
            { backgroundColor: item.status === 'Confirmed' ? '#E8F5E9' : '#FFF3E0' }
          ]}>
            <Text style={[
              styles.statusText, 
              { color: item.status === 'Confirmed' ? '#4CAF50' : '#FF9800' }
            ]}>
              {item.status === 'Confirmed' ? 'Đã xác nhận' : 'Chờ duyệt'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardBody}>
          <View style={styles.detailRow}>
            <Icon name="calendar" size={16} color="#666" />
            <Text style={styles.detailText}>{item.date}</Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="clock" size={16} color="#666" />
            <Text style={styles.detailText}>{item.startTime} - {item.endTime}</Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="credit-card" size={16} color="#666" />
            <Text style={styles.priceText}>{formatPrice(item.totalPrice)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lịch đặt của tôi</Text>
      </View>

      <FlatList
        data={MOCK_MY_BOOKINGS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="calendar" size={60} color="#DDD" />
            <Text style={styles.emptyText}>Bạn chưa có lịch đặt nào</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EEE' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
  list: { padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  facilityInfo: { flex: 1 },
  facilityName: { fontSize: 16, fontWeight: 'bold' },
  fieldName: { fontSize: 14, color: '#666' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },
  cardBody: { gap: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { fontSize: 14, color: '#444' },
  priceText: { fontSize: 15, fontWeight: 'bold', color: '#E91E63' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 10, color: '#999', fontSize: 16 }
});

export default BookingListScreen;