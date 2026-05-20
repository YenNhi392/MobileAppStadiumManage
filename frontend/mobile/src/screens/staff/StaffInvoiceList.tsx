import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Platform,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Mock data cho danh sách hóa đơn
const MOCK_INVOICES = [
  { id: 'INV-2024-001', date: '14/05/2024', amount: '450.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-002', date: '12/05/2024', amount: '250.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-003', date: '11/05/2024', amount: '2.400.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-004', date: '10/05/2024', amount: '180.000 VND', status: 'pending', statusText: 'Chờ xác nhận', statusColor: '#FFF3CD', statusTextColor: '#856404' },
  { id: 'INV-2024-005', date: '09/05/2024', amount: '600.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-006', date: '08/05/2024', amount: '320.000 VND', status: 'cancelled', statusText: 'Đã hủy', statusColor: '#F8D7DA', statusTextColor: '#721C24' },
  { id: 'INV-2024-007', date: '07/05/2024', amount: '150.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-008', date: '06/05/2024', amount: '500.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
  { id: 'INV-2024-009', date: '05/05/2024', amount: '275.000 VND', status: 'pending', statusText: 'Chờ xác nhận', statusColor: '#FFF3CD', statusTextColor: '#856404' },
  { id: 'INV-2024-010', date: '04/05/2024', amount: '890.000 VND', status: 'completed', statusText: 'Hoàn thành', statusColor: '#D4EDDA', statusTextColor: '#155724' },
];

const StaffInvoiceList: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tất cả');

  const filters = ['Tất cả', 'Hoàn thành', 'Chờ xác nhận', 'Đã hủy'];

  const filteredInvoices = MOCK_INVOICES.filter(inv => {
    const matchSearch = inv.id.toLowerCase().includes(search.toLowerCase());
    if (activeFilter === 'Tất cả') return matchSearch;
    return matchSearch && inv.statusText === activeFilter;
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
        <View style={styles.invoiceList}>
          {filteredInvoices.map(invoice => (
            <TouchableOpacity
              key={invoice.id}
              style={styles.invoiceCard}
              onPress={() =>
                navigation.navigate('InvoiceDetail', {
                  invoiceId: invoice.id,
                  flowType: 'COMPLETED',
                  hasEquipment: true,
                  hasExtraFee: false,
                })
              }
            >
              {/* Left: Icon + Info */}
              <View style={styles.invoiceLeft}>
                <View style={styles.invoiceIconBg}>
                  <Icon name="file-text" size={22} color="#59A2FF" />
                </View>
                <View style={styles.invoiceInfo}>
                  <Text style={styles.invoiceId}>{invoice.id}</Text>
                  <Text style={styles.invoiceDate}>{invoice.date}</Text>
                </View>
              </View>

              {/* Right: Amount + Status */}
              <View style={styles.invoiceRight}>
                <Text style={styles.invoiceAmount}>{invoice.amount}</Text>
                <View style={[styles.statusBadge, { backgroundColor: invoice.statusColor }]}>
                  <Text style={[styles.statusText, { color: invoice.statusTextColor }]}>
                    {invoice.statusText}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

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

export default StaffInvoiceList;
