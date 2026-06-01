import React, { useState, useCallback } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { hoatDongService, HoatDongItem } from '../../services/superadmin/hoatdong.service';

const BranchAdminDailyActivity: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;

  const [activityList, setActivityList] = useState<HoatDongItem[]>([]);
  const [tongKhach, setTongKhach] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const today = new Date().toISOString().slice(0, 10);
    const { items, tongKhach } = await hoatDongService.getDanhSach({
      macs: branchId || undefined,
      date: today,
    });
    setActivityList(items);
    setTongKhach(tongKhach);
    setLoading(false);
  }, [branchId]);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const filtered = activityList.filter(
    (i) =>
      i.court.toLowerCase().includes(search.toLowerCase()) ||
      i.orderId.toLowerCase().includes(search.toLowerCase()),
  );

  const handleActivityPress = (item: HoatDongItem) => {
    const flowType =
      item.status === 'renting'
        ? 'RETURN_EQUIPMENT'
        : item.status === 'completed'
        ? 'COMPLETED'
        : item.hasEquipment
        ? 'CONFIRM_RENTAL'
        : 'CHECK_IN';
    navigation.navigate('AdminInvoiceDetail', {
      maphieuthue: item.orderId,
      flowType,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>HOẠT ĐỘNG TRONG NGÀY</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Summary Card: Tổng khách hàng */}
        <View style={styles.summaryContainer}>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>TỔNG ĐƠN HÔM NAY</Text>
            <Text style={styles.totalValue}>{tongKhach}</Text>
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
          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 20 }} />
          ) : filtered.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 20 }}>
              {search ? 'Không tìm thấy' : 'Hôm nay chưa có đơn nào'}
            </Text>
          ) : (
            filtered.map((item) => (
            <TouchableOpacity
              key={item.orderId}
              style={styles.activityCard}
              onPress={() => handleActivityPress(item)}
            >
              {/* Thumbnail Image */}
              <View style={styles.imageFrame}>
                <Image source={{ uri: item.image || 'https://placehold.co/80x80' }} style={styles.courtImg} />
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
            ))
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FC',
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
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
    borderColor: '#D1D5DB', // Chuẩn Flat Design xám rõ ràng giống AdminSportEquipment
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
});

export default BranchAdminDailyActivity;