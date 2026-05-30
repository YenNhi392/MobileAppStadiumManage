import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import { doanhThuService, HoaDonItem } from '../../services/superadmin/doanhthu.service';

interface Invoice {
  id: string;
  code: string;
  facilityName: string;
  date: string;
  amount: string;
}

const fmtVND = (n: number) => `${Number(n || 0).toLocaleString('vi-VN')} VND`;

const AdminInvoiceList = ({ navigation }: any) => {
  const [search, setSearch] = useState('');
  const [data, setData] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const rows = await doanhThuService.getHoaDon({});
    setData(
      rows.map((hd: HoaDonItem) => ({
        id: hd.maphieuthue,
        code: hd.maphieuthue,
        facilityName: hd.coso?.tencs || hd.macs || 'Cơ sở',
        date: String(hd.ngaylap ?? '').slice(0, 10),
        amount: fmtVND(hd.tongtienphieuthue),
      })),
    );
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const filtered = data.filter(
    (i) =>
      i.code.toLowerCase().includes(search.toLowerCase()) ||
      i.facilityName.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({ item }: { item: Invoice }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      activeOpacity={0.7}
      onPress={() => (navigation as any).navigate('AdminInvoiceDetail', { maphieuthue: item.id })}
    >
      {/* Thanh màu xanh bên trái theo thiết kế */}
      <View style={styles.leftAccent} />
      
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.detailBadge}>
            <Text style={styles.detailText}>Chi tiết</Text>
          </View>
        </View>

        <View style={styles.mainInfoRow}>
          <View style={styles.iconBox}>
            <Icon name="receipt" size={22} color="#3C4B35" />
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.invoiceCode}>{item.code}</Text>
            <Text style={styles.facilityName} numberOfLines={1}>{item.facilityName}</Text>
            <Text style={styles.dateText}>{item.date}</Text>
          </View>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.amountText}>{item.amount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation?.goBack()}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DANH SÁCH HÓA ĐƠN</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 30 }} />
          ) : (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 30 }}>
              Không có hóa đơn
            </Text>
          )
        }
        ListHeaderComponent={
          <View style={styles.searchSection}>
            <View style={styles.searchContainer}>
              <Icon name="search" size={20} color="#E2E2E5" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm hóa đơn"
                placeholderTextColor="#6B7280"
                value={search}
                onChangeText={setSearch}
              />
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10
  },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: '700' },
  iconButton: { padding: 8 },
  searchSection: { padding: 20 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#1A1C1E' },
  listContent: { paddingBottom: 40 },
  cardContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 20,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  leftAccent: { width: 4, backgroundColor: '#59A2FF' },
  cardContent: { flex: 1, padding: 16 },
  cardHeader: { alignItems: 'flex-start', marginBottom: 12 },
  detailBadge: {
    backgroundColor: 'rgba(89, 162, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  detailText: { color: '#59A2FF', fontSize: 11, fontWeight: '700' },
  mainInfoRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#F3F3F6',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: { flex: 1 },
  invoiceCode: { color: '#6B7C63', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  facilityName: { color: '#1A1C1E', fontSize: 17, fontWeight: '600', marginVertical: 2 },
  dateText: { color: '#3C4B35', fontSize: 13 },
  priceRow: { marginTop: 10 },
  amountText: { color: '#1A1C1E', fontSize: 22, fontWeight: '700' },
});

export default AdminInvoiceList;