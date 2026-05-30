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
  StatusBar,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { sanService, SanRecord } from '../../services/superadmin/san.service';

const { width } = Dimensions.get('window');

// --- Interfaces ---
interface CourtData {
  id: string;
  name: string;
  type: string;
  size: string;
  status: 'ACTIVE' | 'MAINTENANCE';
  image: string;
}

// Định nghĩa Props cho CourtItem để nhận hàm onPress
interface CourtItemProps {
  item: CourtData;
  onPress: () => void;
}

// --- Sub-Components ---

const StatCard = ({ label, value, iconColor, borderColor, valueColor }: any) => (
  <View style={[styles.statCard, { borderTopColor: borderColor }]}>
    <Icon name="activity" size={18} color={iconColor} style={styles.statIcon} />
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color: valueColor || 'black' }]}>{value}</Text>
  </View>
);

/**
 * Thẻ hiển thị Sân con - ĐÃ SỬA: Nhận onPress từ props
 */
const CourtItem: React.FC<CourtItemProps> = ({ item, onPress }) => {
  const isMaintenance = item.status === 'MAINTENANCE';
  
  return (
    <TouchableOpacity 
      style={styles.courtCard} 
      activeOpacity={0.7} 
      onPress={onPress} // Gán sự kiện bấm tại đây
    >
      <Image source={{ uri: item.image }} style={styles.courtImage} />
      
      <View style={styles.courtInfo}>
        <Text style={styles.courtName}>{item.name}</Text>
        <Text style={styles.courtDetail}>{`${item.type} • ${item.size}`}</Text>
        
        <View style={[
          styles.statusBadge, 
          { backgroundColor: isMaintenance ? '#FFD6D6' : '#C6FFCA' }
        ]}>
          <View style={[styles.statusDot, { backgroundColor: isMaintenance ? '#BA1A1A' : '#4D9A53' }]} />
          <Text style={[styles.statusText, { color: isMaintenance ? '#BA1A1A' : '#4D9A53' }]}>
            {isMaintenance ? 'Bảo trì' : 'Hoạt động'}
          </Text>
        </View>
      </View>

      <View style={styles.arrowCircle}>
        <Icon name="chevron-right" size={16} color="#A1A1AA" />
      </View>
    </TouchableOpacity>
  );
};

// --- Main Component ---

const BranchCourtList: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [courts, setCourts] = useState<CourtData[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setLoading(true);
          const data = await sanService.getAll(branchId ? { macs: branchId } : undefined);
          if (!active) return;
          setCourts(data.map((item: SanRecord) => {
            const tt = (item.trangthai ?? '').toLowerCase();
            const isMaintenance = tt.includes('bảo trì') || tt.includes('tạm');
            return {
              id: item.masan,
              name: item.tensan,
              type: item.tenloaithethao ?? 'Chung',
              size: item.dongiathuesan
                ? `${Number(item.dongiathuesan).toLocaleString()}đ`
                : '',
              status: isMaintenance ? 'MAINTENANCE' as const : 'ACTIVE' as const,
              image: item.hinhanh || 'https://placehold.co/80x80',
            };
          }));
        } catch {
          // Keep empty list on error
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [branchId])
  );

  const filteredCourts = courts.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === 'All'
      || (activeFilter === 'Active' && item.status === 'ACTIVE')
      || (activeFilter === 'Maintenance' && item.status === 'MAINTENANCE');
    return matchesSearch && matchesFilter;
  });

  const totalCount = courts.length;
  const activeCount = courts.filter(c => c.status === 'ACTIVE').length;
  const maintenanceCount = courts.filter(c => c.status === 'MAINTENANCE').length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>QUẢN LÝ SÂN CON</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Stats Section */}
        <View style={styles.statsContainer}>
          <StatCard label="TỔNG SỐ" value={String(totalCount)} iconColor="#005FAF" borderColor="#59A2FF" valueColor="#005FAF" />
          <StatCard label="HOẠT ĐỘNG" value={String(activeCount)} iconColor="#33FF41" borderColor="#7CFA85" />
          <StatCard label="BẢO TRÌ" value={String(maintenanceCount)} iconColor="#BA1A1A" borderColor="#BA1A1A" />
        </View>

        {/* 3. Search & Filter Section */}
        <View style={styles.filterSection}>
          <View style={styles.searchBar}>
            <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Tìm kiếm sân..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          <View style={styles.chipRow}>
            {['All', 'Active', 'Maintenance'].map((filter) => (
              <TouchableOpacity 
                key={filter}
                style={[styles.chip, activeFilter === filter && styles.chipActive]} 
                onPress={() => setActiveFilter(filter)}
              >
                <Text style={[styles.chipText, activeFilter === filter && styles.chipTextActive]}>
                  {filter === 'All' ? 'Tất cả' : filter === 'Active' ? 'Đang hoạt động' : 'Bảo trì'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 4. List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Danh sách</Text>
          <TouchableOpacity 
            style={styles.addBtn} 
            activeOpacity={0.8} 
            onPress={() => navigation.navigate('BranchCourtAdd')}
          >
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Court List */}
        <View style={styles.listContainer} >
          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 20 }} />
          ) : filteredCourts.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 20 }}>
              {search || activeFilter !== 'All' ? 'Không tìm thấy sân phù hợp' : 'Chưa có sân nào'}
            </Text>
          ) : (
            filteredCourts.map(item => (
              <CourtItem 
                key={item.id} 
                item={item} 
                onPress={() => navigation.navigate('BranchCourtDetail', { courtId: item.id })} 
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ... (Phần styles giữ nguyên như của bạn)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F5' },
  header: {
    paddingTop: 50,
    height: 110,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
      android: { elevation: 4 },
    }),
  },
  backBtn: { padding: 8 },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' },
  scrollBody: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 32 },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    borderTopWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  statIcon: { marginBottom: 4 },
  statLabel: { fontSize: 10, fontFamily: 'Lexend', color: 'black', textTransform: 'uppercase' },
  statValue: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '400' },
  filterSection: { gap: 16, marginBottom: 32 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 16,
    height: 56,
    elevation: 4,
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  searchIcon: { marginRight: 12 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Lexend', color: '#1A1C1E' },
  chipRow: { flexDirection: 'row', gap: 10 },
  chip: {
    paddingHorizontal: 16,
    height: 42,
    borderRadius: 9999,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  chipActive: { backgroundColor: '#59A2FF', borderColor: '#59A2FF' },
  chipText: { fontSize: 15, fontFamily: 'Lexend', color: 'black' },
  chipTextActive: { color: 'white', fontWeight: '600' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 12 },
  listTitle: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '600', color: '#1A1C1E' },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#005FAF', paddingHorizontal: 16, height: 32, borderRadius: 12, gap: 6 },
  addBtnText: { color: 'white', fontWeight: '500', fontSize: 14 },
  listContainer: { gap: 16 },
  courtCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  courtImage: { width: 80, height: 80, borderRadius: 12, marginRight: 16 },
  courtInfo: { flex: 1, gap: 4 },
  courtName: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '400', color: 'black' },
  courtDetail: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '500', color: '#94A3B8' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9999, alignSelf: 'flex-start', marginTop: 8, gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontFamily: 'Lexend', fontWeight: '700' },
  arrowCircle: { width: 32, height: 32, backgroundColor: '#F8FAFC', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' },
});

export default BranchCourtList;