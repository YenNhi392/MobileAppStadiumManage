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
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native'; // 1. Import hook điều hướng

const InvoiceList: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>(); // 2. Khởi tạo navigation

  // Dữ liệu mẫu danh sách hóa đơn
  const invoiceData = [
    { id: 'INV-2024-001', name: 'Metro Sports Complex', date: '12/10/2024', amount: '260.000 VND' },
    { id: 'INV-2024-002', name: 'City FC Academy', date: '14/10/2024', amount: '450.000 VND' },
    { id: 'INV-2024-003', name: 'Elite Basketball League', date: '1/10/2024', amount: '340.000 VND' },
    { id: 'INV-2024-004', name: 'Community Pool Co.', date: '28/09/2024', amount: '600.000 VND' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="chevron-left" size={28} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>DANH SÁCH HÓA ĐƠN</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Search Section */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={18} color="#E2E2E5" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm hóa đơn..."
              placeholderTextColor="#949597"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* 3. Invoice List Items */}
        <View style={styles.listContainer}>
          {invoiceData.map((item) => (
            <View key={item.id} style={styles.invoiceCard}>
              <View style={styles.leftAccent} />

              {/* CẬP NHẬT: Thêm action điều hướng sang trang Chi tiết */}
              <TouchableOpacity 
                style={styles.detailBadge}
                onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: item.id })}
                activeOpacity={0.6}
              >
                <Text style={styles.detailBadgeText}>Chi tiết</Text>
              </TouchableOpacity>

              <View style={styles.cardMainRow}>
                <View style={styles.iconCircle}>
                  <Icon name="file-text" size={20} color="#39354b" />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.invoiceId}>{item.id}</Text>
                  <Text style={styles.companyName}>{item.name}</Text>
                  <Text style={styles.dateText}>{item.date}</Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <Text style={styles.amountText}>{item.amount}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 4 },
    }),
  } as ViewStyle,
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '900' } as TextStyle,
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
  searchRow: { marginBottom: 24 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  } as ViewStyle,
  searchIcon: { marginRight: 12, color: '#3f3f40' },
  searchInput: { flex: 1, fontSize: 16, fontFamily: 'Plus Jakarta Sans', color: '#898e97' } as TextStyle,
  listContainer: { gap: 16 },
  invoiceCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05 },
      android: { elevation: 2 },
    }),
  } as ViewStyle,
  leftAccent: { width: 4, height: '200%', position: 'absolute', left: 0, top: 0, backgroundColor: '#59A2FF' },
  detailBadge: {
    backgroundColor: 'rgba(89, 162, 255, 0.20)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    alignSelf: 'flex-start',
    marginBottom: 16,
  } as ViewStyle,
  detailBadgeText: { color: '#59A2FF', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,
  cardMainRow: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  iconCircle: { width: 48, height: 48, backgroundColor: '#F3F3F6', borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1, gap: 4 },
  invoiceId: { color: '#636a7c', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase' } as TextStyle,
  companyName: { color: '#1A1C1E', fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,
  dateText: { color: '#3C4B35', fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '400' } as TextStyle,
  amountRow: { marginTop: 12, alignSelf: 'stretch' },
  amountText: { color: '#1A1C1E', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
});

export default InvoiceList;