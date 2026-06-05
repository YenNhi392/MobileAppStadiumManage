import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDoanhThuService, HoaDonItem } from '../../services/admin/doanhthu.service';
import { getAuthSession } from '../../services/auth-session';

const formatVND = (n: number | null | undefined) => `${Number(n ?? 0).toLocaleString('vi-VN')} VND`;
const formatDate = (s: string | null | undefined) =>
  s ? new Date(s).toLocaleDateString('vi-VN') : '—';

/** Map trạng thái phiếu thuê -> nhãn/màu + nhóm lọc */
const statusInfo = (trangthai?: string) => {
  const t = (trangthai ?? '').toLowerCase();
  if (t.includes('hủy'))
    return { text: trangthai || 'Đã hủy', color: '#F8D7DA', textColor: '#721C24', cat: 'Đã hủy' };
  if (t.includes('hoàn thành') || (t.includes('thanh toán') && !t.includes('chưa')))
    return { text: trangthai || 'Hoàn thành', color: '#D4EDDA', textColor: '#155724', cat: 'Hoàn thành' };
  return { text: trangthai || 'Chờ xác nhận', color: '#FFF3CD', textColor: '#856404', cat: 'Chờ xác nhận' };
};

const AdminInvoiceList: React.FC = () => {
  const navigation = useNavigation<any>();
  const session = getAuthSession();
  const isStaff = session?.role === 'staff';
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tất cả');
  const [list, setList] = useState<HoaDonItem[]>([]);
  const [loading, setLoading] = useState(true);

  const filters = ['Tất cả', 'Hoàn thành', 'Chờ xác nhận', 'Đã hủy'];

  const fetchData = useCallback(async () => {
    setLoading(true);
    const data = await adminDoanhThuService.getHoaDon({});
    setList(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const filteredInvoices = list.filter(inv => {
    const matchSearch = (inv.maphieuthue ?? '').toLowerCase().includes(search.toLowerCase());
    if (activeFilter === 'Tất cả') return matchSearch;
    return matchSearch && statusInfo(inv.trangthai).cat === activeFilter;
  });

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DANH SÁCH HÓA ĐƠN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm mã hóa đơn..."
              placeholderTextColor="#6B7280"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map(filter => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterTab,
                activeFilter === filter && styles.filterTabActive,
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  activeFilter === filter && styles.filterTabTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            Tổng: <Text style={styles.summaryCount}>{filteredInvoices.length}</Text> hóa đơn
          </Text>
        </View>

        {/* Invoice List */}
        {loading ? (
          <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
        ) : filteredInvoices.length === 0 ? (
          <Text style={styles.emptyText}>Không có hóa đơn nào.</Text>
        ) : (
          <View style={styles.invoiceList}>
            {filteredInvoices.map(invoice => {
              const s = statusInfo(invoice.trangthai);
              return (
                <TouchableOpacity
                  key={invoice.maphieuthue}
                  style={styles.invoiceCard}
                  // 1. KHÓA TƯƠNG TÁC NẾU LÀ STAFF
                  disabled={isStaff} 
                  // 2. TẮT HIỆU ỨNG MỜ KHI BẤM NẾU LÀ STAFF (để họ không có cảm giác đây là nút bấm)
                  activeOpacity={isStaff ? 1 : 0.2} 
                  onPress={() =>
                    navigation.navigate('InvoiceDetail', {
                      invoiceId: invoice.maphieuthue,
                      flowType: 'COMPLETED',
                    })
                  }
                >
                  {/* Left: Icon + Info */}
                  <View style={styles.invoiceLeft}>
                    <View style={styles.invoiceIconBg}>
                      <Icon name="file-text" size={22} color="#59A2FF" />
                    </View>
                    <View style={styles.invoiceInfo}>
                      <Text style={styles.invoiceId}>{invoice.maphieuthue}</Text>
                      <Text style={styles.invoiceDate}>{formatDate(invoice.ngaylap)}</Text>
                    </View>
                  </View>

                  {/* Right: Amount + Status */}
                  <View style={styles.invoiceRight}>
                    <Text style={styles.invoiceAmount}>{formatVND(invoice.tongtienphieuthue)}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: s.color }]}>
                      <Text style={[styles.statusText, { color: s.textColor }]}>{s.text}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#59A2FF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans-Bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 99,
    paddingHorizontal: 16,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  filterRow: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E2EA',
  },
  filterTabActive: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#414752',
    fontFamily: 'Lexend',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  summaryRow: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    color: '#717783',
    fontFamily: 'Lexend',
  },
  summaryCount: {
    fontWeight: '700',
    color: '#191C21',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#717783',
    fontSize: 14,
    fontFamily: 'Lexend',
  },
  invoiceList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  invoiceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  invoiceIconBg: {
    width: 48,
    height: 48,
    backgroundColor: '#EBF4FF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceId: {
    fontSize: 15,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 4,
  },
  invoiceDate: {
    fontSize: 12,
    fontFamily: 'Lexend',
    color: '#717783',
  },
  invoiceRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  invoiceAmount: {
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#191C21',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
});

export default AdminInvoiceList;
