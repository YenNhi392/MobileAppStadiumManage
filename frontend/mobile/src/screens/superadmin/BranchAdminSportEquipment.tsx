import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { dungcuService, DungCuRecord } from '../../services/superadmin/dungcu.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const BranchAdminSportEquipment: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  interface EquipItem {
    id: string;
    name: string;
    status: string;
    color: string;
    bg: string;
    image: string;
    soluong: number;
  }
  const [equipmentList, setEquipmentList] = useState<EquipItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setLoading(true);
          const data = await dungcuService.getAll(branchId);
          if (!active) return;
          setEquipmentList(data.map((item: DungCuRecord) => {
            const statusLower = (item.trangthai ?? '').toLowerCase();
            const isMaintenance = statusLower.includes('bảo trì');
            return {
              id: item.madc,
              name: item.loaidungcu?.tenloaidc ?? item.madc,
              status: isMaintenance ? 'Bảo trì' : 'Có sẵn',
              color: isMaintenance ? '#BA1A1A' : '#4D9A53',
              bg: isMaintenance ? '#FFE1E1' : '#C6FFCA',
              image: item.hinhanh || 'https://placehold.co/80x80',
              soluong: item.soluong ?? 1,
            };
          }));
        } catch {
          // Keep empty
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [branchId])
  );

  // Tổng = cộng soluong (loại "gộp" 1 dòng có thể là nhiều cái)
  const totalCount = equipmentList.reduce((s, e) => s + (e.soluong ?? 1), 0);
  const availableCount = equipmentList
    .filter(e => e.status === 'Có sẵn')
    .reduce((s, e) => s + (e.soluong ?? 1), 0);

  const filteredList = equipmentList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === 'all'
      || (activeFilter === 'available' && item.status === 'Có sẵn')
      || (activeFilter === 'maintenance' && item.status === 'Bảo trì');
    return matchesSearch && matchesFilter;
  });

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <SuperAdminHeader title="QUẢN LÝ DỤNG CỤ" />

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Summary Row */}
        <View style={styles.summaryRow}>
          {/* Card Tổng dụng cụ */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>TỔNG DỤNG CỤ</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, styles.valueBlue]}>{totalCount}</Text>
              <View style={[styles.iconBg, styles.iconBgBlue]}>
                <Icon name="archive" size={18} color="#005CA9" />
              </View>
            </View>
          </View>

          {/* Card Có sẵn */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>CÓ SẴN</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, styles.valueGreen]}>{availableCount}</Text>
              <View style={[styles.iconBg, styles.iconBgGreen]}>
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
            <TouchableOpacity style={styles.filterBtn}>
              <Icon name="sliders" size={16} color="#005CA9" />
              <Text style={styles.filterText}>Lọc</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs (Chips) */}
        <View style={styles.tabsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity style={[styles.tab, activeFilter === 'all' && styles.activeTab]} onPress={() => setActiveFilter('all')}>
              <Text style={activeFilter === 'all' ? styles.activeTabText : styles.tabText}>Tất cả</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeFilter === 'available' && styles.activeTab]} onPress={() => setActiveFilter('available')}>
              <Text style={activeFilter === 'available' ? styles.activeTabText : styles.tabText}>Có sẵn</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeFilter === 'maintenance' && styles.activeTab]} onPress={() => setActiveFilter('maintenance')}>
              <Text style={activeFilter === 'maintenance' ? styles.activeTabText : styles.tabText}>Bảo trì</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Section Header & Nút Thêm */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('BranchEquipmentAdd', { branchId })}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addBtnText}>THÊM</Text>
          </TouchableOpacity>
        </View>

        {/* Equipment List */}
        <View style={styles.listContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={styles.loadingIndicator} />
          ) : filteredList.length === 0 ? (
            <Text style={styles.emptyText}>
              {search ? 'Không tìm thấy dụng cụ' : 'Chưa có dụng cụ nào'}
            </Text>
          ) : (
            filteredList.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemMainRow}>
                  <View style={styles.imageFrame}>
                    <Image source={{ uri: item.image }} style={styles.itemImg} />
                  </View>
                  <View style={styles.itemInfo}>
                    <View style={styles.nameIdRow}>
                      <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                      <View style={styles.idBadge}>
                        <Text style={styles.idText}>ID: {item.id}</Text>
                      </View>
                    </View>
                    <View style={[styles.statusRow, { backgroundColor: item.bg }]}>
                      <View style={[styles.statusDot, { backgroundColor: item.color }]} />
                      <Text style={[styles.statusText, { color: item.color }]}>{item.status}</Text>
                    </View>
                    <TouchableOpacity style={styles.detailBtn} onPress={() => navigation.navigate('BranchEquipmentDetail', { equipmentId: item.id })}>
                      <Text style={styles.detailText}>Chi tiết</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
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
  scrollArea: {
    flex: 1,
    backgroundColor: '#F9F9FC',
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
    borderColor: '#D1D5DB', // Viền xám đậm và rõ ràng hơn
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
  valueBlue: { color: '#005CA9' },
  valueGreen: { color: '#4D9A53' },
  iconBg: {
    padding: 8,
    borderRadius: 12,
  },
  iconBgBlue: { backgroundColor: '#E8F2FF' },
  iconBgGreen: { backgroundColor: '#C6FFCA' },
  loadingIndicator: { marginTop: 20 },
  emptyText: { textAlign: 'center', color: '#717783', marginTop: 20 },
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
    borderColor: '#D1D5DB', // Viền xám đậm và rõ ràng hơn
  },
  itemMainRow: {
    flexDirection: 'row',
    gap: 16,
  },
  imageFrame: {
    width: 80,
    height: 80,
    borderRadius: 16, // Exact 16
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
    fontSize: 18, // 18 600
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
    borderRadius: 20, // 20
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
    borderRadius: 12, // Exact 12
    paddingVertical: 6,
    alignItems: 'center',
  },
  detailText: {
    fontSize: 16, // Exact 16 700
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    color: '#1A1C1E',
  },
});

export default BranchAdminSportEquipment;