import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  StatusBar,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { facilityService } from '../../services/superadmin/facility.service';

const { width } = Dimensions.get('window');

// --- Interfaces ---
interface Branch {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'MAINTENANCE';
  image: string;
}

interface StatCardProps {
  label: string;
  value: string | number;
  iconName: string; // Tên icon linh hoạt
  iconColor: string;
  topBorderColor: string;
  valueColor?: string;
}

// --- Sub-Components ---

/**
 * Thẻ thống kê (3 khung ở trên)
 * Đã sửa: Icon không màu nền, nhận iconName động
 */
const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  value, 
  iconName,
  iconColor, 
  topBorderColor, 
  valueColor = 'black' 
}) => (
  <View style={[styles.statCard, { borderTopColor: topBorderColor }]}>
    <Icon 
      name={iconName} 
      size={20} 
      color={iconColor} 
      style={styles.statIcon} 
    />
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color: valueColor }]}>{value}</Text>
  </View>
);

/**
 * Thẻ hiển thị từng cơ sở
 * Đã sửa: Status Badge ôm khít nội dung (Hug content)
 */
const BranchItem: React.FC<{ item: Branch; onDelete: (id: string) => void }> = ({ item, onDelete }) => {
  const navigation = useNavigation<any>();
  const isAvailable = item.status === 'ACTIVE';
  
  return (
    <View style={styles.branchCard}>
      <Image source={{ uri: item.image }} style={styles.branchImage} />
      
      <View style={styles.branchInfo}>
        <View style={styles.branchHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.branchName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.locationRow}>
              <Icon name="map-pin" size={12} color="#106E00" />
              <Text style={styles.locationText}>{item.location}</Text>
            </View>
          </View>
          
          <View style={[
            styles.statusBadge, 
            { backgroundColor: isAvailable ? 'rgba(16, 110, 0, 0.1)' : '#FFD3CE' }
          ]}>
            <Text style={[styles.statusText, { color: isAvailable ? '#106E00' : '#7A5955' }]}>
              {isAvailable ? 'Hoạt động' : 'Bảo trì'}
            </Text>
          </View>
        </View>

        <View style={styles.branchActions}>
          <TouchableOpacity style={styles.viewBtn} onPress={() => navigation.navigate('BranchDetail', { branchId: item.id })}>
            <Text style={styles.viewBtnText}>Chi tiết</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
            <Icon name="trash-2" size={16} color="#BA1A1A" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// --- Main Component ---

const AdminBranchManagement: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await facilityService.getFacilities();
      setBranches(data.map(f => ({
        id: f.id,
        name: f.name,
        location: f.address || '',
        status: f.status === 'MAINTENANCE' ? 'MAINTENANCE' as const : 'ACTIVE' as const,
        image: f.imageUrl || 'https://placehold.co/80x80',
      })));
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const handleDelete = (id: string) => {
    const branch = branches.find(b => b.id === id);
    Alert.alert('Xác nhận xóa', `Bạn có chắc muốn xóa "${branch?.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa', style: 'destructive',
        onPress: async () => {
          const ok = await facilityService.deleteFacility(id);
          if (ok) fetchData();
          else Alert.alert('Lỗi', 'Không thể xóa cơ sở.');
        },
      },
    ]);
  };

  const filteredBranches = branches.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.location.toLowerCase().includes(search.toLowerCase())
  );

  const totalCount = branches.length;
  const activeCount = branches.filter(b => b.status === 'ACTIVE').length;
  const maintenanceCount = branches.filter(b => b.status === 'MAINTENANCE').length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>QUẢN LÝ CƠ SỞ</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Stats Section */}
        <View style={styles.statsContainer}>
          <StatCard 
            label="TỔNG SỐ" 
            value={totalCount} 
            iconName="database"
            iconColor="#005FAF" 
            topBorderColor="#59A2FF" 
            valueColor="#005FAF" 
          />
          <StatCard 
            label="HOẠT ĐỘNG" 
            value={activeCount} 
            iconName="activity"
            iconColor="#33FF41" 
            topBorderColor="#7CFA85" 
          />
          <StatCard 
            label="BẢO TRÌ" 
            value={maintenanceCount} 
            iconName="tool"
            iconColor="#BA1A1A" 
            topBorderColor="#BA1A1A" 
          />
        </View>

        {/* 3. Search & Filter */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Icon name="search" size={18} color="#6B7C63" />
            <TextInput 
              style={styles.searchInput}
              placeholder="Tìm kiếm cơ sở..."
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity style={styles.filterBtn} onPress={() => navigation.navigate('BranchFilter')}>
              <Icon name="sliders" size={14} color="#59A2FF" />
              <Text style={styles.filterText}>Lọc</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Danh sách</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddBranch')}>
            <Icon name="plus" size={16} color="white" />
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Branch List */}
        <View style={styles.listContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 20 }} />
          ) : filteredBranches.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 20 }}>
              {search ? 'Không tìm thấy cơ sở' : 'Chưa có cơ sở nào'}
            </Text>
          ) : (
            filteredBranches.map(item => (
              <BranchItem key={item.id} item={item} onDelete={handleDelete} />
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
    backgroundColor: '#59A2FF',
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 4 },
    }),
  },
  backBtn: { padding: 8 },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
    backgroundColor: '#F9F9FC',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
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
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  statIcon: {
    marginBottom: 6,
    // Không để backgroundColor ở đây để icon trong suốt nền
  },
  statLabel: {
    fontSize: 9,
    fontFamily: 'Lexend',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
  // Search
  searchSection: { marginBottom: 24 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#F4F4F5',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 1,
    borderLeftColor: '#F4F4F5',
    paddingLeft: 12,
    gap: 4,
  },
  filterText: {
    color: '#59A2FF',
    fontWeight: '700',
    fontSize: 14,
  },
  // List Header
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
    color: '#1A1C1E',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#59A2FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  addBtnText: { color: 'white', fontWeight: '600', fontSize: 14 },
  // List Container
  listContainer: { gap: 16 },
  branchCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 16,
    gap: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  branchImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  branchInfo: { flex: 1, justifyContent: 'space-between' },
  branchHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  branchName: {
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '500',
    color: '#1A1C1E',
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { fontSize: 13, color: '#6B7C63', fontFamily: 'Plus Jakarta Sans' },
  statusBadge: { 
    alignSelf: 'flex-start', // Quyết định Hug content
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  branchActions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  viewBtn: {
    flex: 1,
    backgroundColor: '#F3F3F6',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  viewBtnText: { fontSize: 12, color: '#1A1C1E', fontWeight: '500' },
  deleteBtn: { padding: 4 },
  viewAllWrapper: { marginTop: 24, alignItems: 'center' },
  viewAllText: { color: '#59A2FF', fontWeight: '700', fontSize: 14 },
});

export default AdminBranchManagement;