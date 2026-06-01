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
import { adminDungCuService, DungCuRecord } from '../../services/admin/dungcu.service';

const AdminSportEquipment: React.FC = () => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Sẵn sàng' | 'Bảo trì'>('all');
  const [equipmentList, setEquipmentList] = useState<DungCuRecord[]>([]);
  const navigation = useNavigation<any>();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminDungCuService.getAll();
      setEquipmentList(data);
    } catch (e) {
      console.error('Lỗi khi tải dụng cụ:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const getStatusStyle = (status: string) => {
    if (status === 'Sẵn sàng' || status === 'Có sẵn') return { color: '#4D9A53', bg: '#C6FFCA' };
    if (status === 'Đang thuê') return { color: '#856404', bg: '#FFF3CD' };
    if (status === 'Bảo trì') return { color: '#BA1A1A', bg: '#FFE1E1' };
    return { color: '#94A3B8', bg: '#F1F5F9' };
  };

  // Local filter + search
  const filteredList = equipmentList.filter((item) => {
    const matchSearch =
      (item.loaidungcu?.tenloaidc || '').toLowerCase().includes(search.toLowerCase()) ||
      item.madc.toLowerCase().includes(search.toLowerCase());
    if (filter === 'all') return matchSearch;
    if (filter === 'Sẵn sàng') return matchSearch && (item.trangthai === 'Sẵn sàng' || item.trangthai === 'Có sẵn');
    return matchSearch && item.trangthai === filter;
  });

  const coSan = equipmentList.filter(i => i.trangthai === 'Sẵn sàng' || i.trangthai === 'Có sẵn').length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN LÝ DỤNG CỤ</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Summary Row */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>TỔNG DỤNG CỤ</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#005CA9' }]}>{equipmentList.length}</Text>
              <View style={[styles.iconBg, { backgroundColor: '#E8F2FF' }]}>
                <Icon name="archive" size={18} color="#005CA9" />
              </View>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>CÓ SẴN</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#4D9A53' }]}>{coSan}</Text>
              <View style={[styles.iconBg, { backgroundColor: '#C6FFCA' }]}>
                <Icon name="clock" size={18} color="#4D9A53" />
              </View>
            </View>
          </View>
        </View>

        {/* Search Bar & Lọc */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm dụng cụ..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity style={styles.filterBtn} onPress={fetchData}>
              <Icon name="refresh-cw" size={16} color="#005CA9" />
              <Text style={styles.filterText}>Tải lại</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(['all', 'Sẵn sàng', 'Bảo trì'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.tab, filter === f && styles.activeTab]}
                onPress={() => setFilter(f)}
              >
                <Text style={filter === f ? styles.activeTabText : styles.tabText}>
                  {f === 'all' ? 'Tất cả' : f === 'Sẵn sàng' ? 'Có sẵn' : 'Bảo trì'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Section Header & Nút Thêm */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('EquipmentAdd')}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addBtnText}>THÊM</Text>
          </TouchableOpacity>
        </View>

        {/* Equipment List */}
        {loading ? (
          <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
        ) : filteredList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="inbox" size={48} color="#C1C6D4" />
            <Text style={styles.emptyText}>Chưa có dụng cụ nào</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {filteredList.map((item) => {
              const statusStyle = getStatusStyle(item.trangthai);
              return (
                <View key={item.madc} style={styles.itemCard}>
                  <View style={styles.itemMainRow}>
                    <View style={styles.imageFrame}>
                      <Image source={{ uri: item.hinhanh || 'https://placehold.co/80x80' }} style={styles.itemImg} />
                    </View>

                    <View style={styles.itemInfo}>
                      <View style={styles.nameIdRow}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.loaidungcu?.tenloaidc || 'Dụng cụ'}
                        </Text>
                        <View style={styles.idBadge}>
                          <Text style={styles.idText}>ID: {item.madc}</Text>
                        </View>
                      </View>

                      <View style={[styles.statusRow, { backgroundColor: statusStyle.bg }]}>
                        <View style={[styles.statusDot, { backgroundColor: statusStyle.color }]} />
                        <Text style={[styles.statusText, { color: statusStyle.color }]}>{item.trangthai}</Text>
                      </View>

                      <TouchableOpacity
                        style={styles.detailBtn}
                        onPress={() => navigation.navigate('EquipmentDetail', { equipmentId: item.madc })}
                      >
                        <Text style={styles.detailText}>Chi tiết</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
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
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    color: '#191C21',
    marginBottom: 4,
  },
  valueIconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 32,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
  iconBg: {
    padding: 8,
    borderRadius: 12,
  },
  searchRow: {
    marginBottom: 20,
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
  tabsRow: {
    marginBottom: 24,
  },
  tab: {
    height: 44,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 9999,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E8F2FF',
    marginRight: 10,
  },
  activeTab: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
  },
  tabText: {
    color: '#1A1C1E',
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '400',
  },
  activeTabText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
    color: '#1A1C1E',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#005FAF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addBtnText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  listContainer: {
    gap: 16,
  },
  itemCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  itemMainRow: {
    flexDirection: 'row',
    gap: 16,
  },
  imageFrame: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  itemImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  nameIdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  itemName: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Lexend',
    color: '#1A1C1E',
    fontWeight: '600',
    marginRight: 8,
  },
  idBadge: {
    backgroundColor: '#EEEEF0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  idText: {
    fontSize: 10,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#3C4B35',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  detailBtn: {
    backgroundColor: '#F3F3F6',
    borderRadius: 12,
    paddingVertical: 6,
    alignItems: 'center',
  },
  detailText: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    color: '#1A1C1E',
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

export default AdminSportEquipment;