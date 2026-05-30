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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { adminHoatDongService, HoatDongItem } from '../../services/admin/hoatdong.service';

const AdminDailyActivity: React.FC = () => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [tongKhach, setTongKhach] = useState(0);
  const [activityList, setActivityList] = useState<HoatDongItem[]>([]);
  const navigation = useNavigation<any>();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminHoatDongService.getDanhSach();
      setActivityList(result.items);
      setTongKhach(result.tongKhach);
    } catch (e) {
      console.error('Lỗi khi tải hoạt động:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handleActivityPress = (item: HoatDongItem) => {
    if (item.status === 'pending_checkin') {
      navigation.navigate('InvoiceDetail', {
        invoiceId: item.orderId,
        flowType: item.hasEquipment ? 'CONFIRM_RENTAL' : 'CHECK_IN',
      });
    } else if (item.status === 'renting') {
      navigation.navigate('InvoiceDetail', {
        invoiceId: item.orderId,
        flowType: 'RETURN_EQUIPMENT',
      });
    } else if (item.status === 'completed') {
      navigation.navigate('InvoiceDetail', {
        invoiceId: item.orderId,
        flowType: 'COMPLETED',
        hasEquipment: item.hasEquipment,
      });
    }
  };

  // Filter bằng search text
  const filtered = activityList.filter(
    (item) =>
      item.court.toLowerCase().includes(search.toLowerCase()) ||
      item.orderId.toLowerCase().includes(search.toLowerCase()),
  );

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
            <TouchableOpacity style={styles.filterBtn} onPress={fetchData}>
              <Icon name="refresh-cw" size={16} color="#005CA9" />
              <Text style={styles.filterText}>Tải lại</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách đặt sân hôm nay</Text>
        </View>

        {/* Loading Indicator */}
        {loading ? (
          <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="inbox" size={48} color="#C1C6D4" />
            <Text style={styles.emptyText}>Không có hoạt động nào hôm nay</Text>
          </View>
        ) : (
          /* Activity List */
          <View style={styles.listContainer}>
            {filtered.map((item, index) => (
              <TouchableOpacity
                key={`${item.orderId}-${index}`}
                style={styles.activityCard}
                onPress={() => handleActivityPress(item)}
              >
                {/* Thumbnail Image */}
                <View style={styles.imageFrame}>
                  <Image
                    source={{ uri: item.image || 'https://placehold.co/80x80' }}
                    style={styles.courtImg}
                  />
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
                    {/* Status badge */}
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            item.status === 'completed'
                              ? '#C6FFCA'
                              : item.status === 'renting'
                              ? '#FFF3CD'
                              : '#E8F2FF',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          {
                            color:
                              item.status === 'completed'
                                ? '#33663D'
                                : item.status === 'renting'
                                ? '#856404'
                                : '#005CA9',
                          },
                        ]}
                      >
                        {item.status === 'completed'
                          ? 'Hoàn thành'
                          : item.status === 'renting'
                          ? 'Đang thuê'
                          : 'Chờ check-in'}
                      </Text>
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
        )}

      </ScrollView>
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
    borderRadius: 30,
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
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  imageFrame: {
    width: 80,
    height: 80,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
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
    fontSize: 16,
    fontFamily: 'Lexend',
    color: '#1A1C1E',
    fontWeight: '600',
    marginBottom: 2,
  },
  orderIdText: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    color: '#94A3B8',
    fontWeight: '500',
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: 'rgba(89, 162, 255, 0.1)',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#59A2FF',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F4F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#94A3B8',
  },
});

export default AdminDailyActivity;