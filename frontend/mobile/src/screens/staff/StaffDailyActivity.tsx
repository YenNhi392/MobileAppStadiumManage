import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Image,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const StaffDailyActivity: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>();

  // Data with flow state
  const [activityList, setActivityList] = useState([
    { id: 1, court: 'Tên sân con 1', orderId: '#11111', time: '12:00 - 13:00', date: '25/05/2026', hasEquipment: false, status: 'pending_checkin' },
    { id: 2, court: 'Tên sân con 2', orderId: '#22222', time: '3:00 - 6:00', date: '25/05/2026', hasEquipment: true, status: 'pending_checkin' },
    { id: 3, court: 'Tên sân con 3', orderId: '#33333', time: '02:00 - 17:00', date: '25/05/2026', hasEquipment: true, status: 'renting' },
    { id: 4, court: 'Tên sân con 4', orderId: '#44444', time: '08:00 - 09:00', date: '25/05/2026', hasEquipment: false, status: 'completed' },
  ]);

  const handleActivityPress = (item: any) => {
    if (item.status === 'pending_checkin') {
      navigation.navigate('InvoiceDetail', { 
        invoiceId: item.orderId, 
        flowType: item.hasEquipment ? 'CONFIRM_RENTAL' : 'CHECK_IN' 
      });
    } else if (item.status === 'renting') {
      navigation.navigate('InvoiceDetail', { 
        invoiceId: item.orderId, 
        flowType: 'RETURN_EQUIPMENT' 
      });
    } else if (item.status === 'completed') {
      navigation.navigate('InvoiceDetail', { 
        invoiceId: item.orderId, 
        flowType: 'COMPLETED',
        hasEquipment: item.hasEquipment 
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>HOẠT ĐỘNG TRONG NGÀY</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Summary Card: Tổng khách hàng */}
        <View style={styles.summaryContainer}>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>TỔNG KHÁCH HÀNG</Text>
            <Text style={styles.totalValue}>100</Text>
          </View>
        </View>

        {/* Search Bar & Filter */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm..."
              placeholderTextColor="#6B7280"
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity style={styles.filterBtn}>
              <Icon name="sliders" size={16} color="#005CA9" />
              <Text style={styles.filterText}>Lọc</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách đặt sân hôm nay</Text>
        </View>

        {/* Activity List */}
        <View style={styles.listContainer}>
          {activityList.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.activityCard}
              onPress={() => handleActivityPress(item)}
            >
              {/* Thumbnail Image */}
              <View style={styles.imageFrame}>
                <Image source={{ uri: 'https://placehold.co/80x80' }} style={styles.courtImg} />
              </View>

              {/* Info Column */}
              <View style={styles.infoContainer}>
                <Text style={styles.courtName}>{item.court}</Text>
                <Text style={styles.orderIdText}>Mã đơn: {item.orderId}</Text>

                {/* Badges Row */}
                <View style={styles.badgesRow}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.time}</Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.date}</Text>
                  </View>
                </View>
              </View>

              {/* Action Button */}
              <View style={styles.actionBtn}>
                <Icon name="chevron-right" size={16} color="#717783" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('StaffTaoDonMoi')}
        activeOpacity={0.8}
      >
        <Icon name="plus" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FC',
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase'
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  summaryContainer: {
    marginBottom: 24,
  },
  totalCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    color: '#33663D',
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 36,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
  },
  searchRow: {
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 30, // Node 30
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1.5,
    borderColor: '#C1C6D4',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    color: '#6B7280',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#F1F5F9',
  },
  filterText: {
    color: '#005CA9',
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  sectionHeader: {
    marginBottom: 16,
    paddingLeft: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
  },
  listContainer: {
    gap: 16,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20, // Exact 20 from Figma
    borderWidth: 1,
    borderColor: '#D1D5DB', // Chuẩn Flat Design xám rõ ràng giống StaffSportEquipment
  },
  imageFrame: {
    width: 80,
    height: 80,
    backgroundColor: '#F1F5F9', // Exact
    borderRadius: 12, // Exact
    overflow: 'hidden',
    marginRight: 16,
  },
  courtImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  infoContainer: {
    flex: 1,
  },
  courtName: {
    fontSize: 16, // Exact 16
    fontFamily: 'Lexend',
    color: '#1A1C1E',
    fontWeight: '600', // Đậm một chút để nổi bật
    marginBottom: 2,
  },
  orderIdText: {
    fontSize: 12, // Exact 12
    fontFamily: 'Plus Jakarta Sans',
    color: '#94A3B8',
    fontWeight: '500', // Exact 500
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: 'rgba(89, 162, 255, 0.1)', // Light blue background
    borderRadius: 9999, // Pill shape
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#59A2FF',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F4F5', // Exact
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#005FAF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#005FAF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
      android: { elevation: 8 },
    }),
  },
});

export default StaffDailyActivity;
