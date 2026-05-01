import React, { useState } from 'react';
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
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import EquipmentAdd from './EquipmentAdd';

const AdminSportEquipment: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation();

  // Dữ liệu mẫu danh sách dụng cụ bám sát thiết kế mới của bạn
  const equipmentList = [
    { id: 'SN-8821', name: 'Wilson Soccer Ball', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
    { id: 'SN-4402', name: 'Babolat Pure Drive', status: 'Bảo trì', color: '#BA1A1A', bg: '#FFE1E1' },
    { id: 'SN-1092', name: 'Spalding TF-1000', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
    { id: 'SN-7712', name: 'Dumbbell Set 15kg', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN LÝ DỤNG CỤ</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Summary Row: Chia đôi Tổng dụng cụ và Có sẵn */}
        <View style={styles.summaryRow}>
          {/* Card Tổng dụng cụ */}
          <View style={[styles.summaryCard, { borderLeftColor: '#59A2FF' }]}>
            <Text style={styles.summaryLabel}>TỔNG DỤNG CỤ</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#005CA9' }]}>128</Text>
              <View style={[styles.iconBg, { backgroundColor: '#E8F2FF' }]}>
                <Icon name="archive" size={18} color="#59A2FF" />
              </View>
            </View>
          </View>

          {/* Card Có sẵn */}
          <View style={[styles.summaryCard, { borderLeftColor: '#75FF7F' }]}>
            <Text style={styles.summaryLabel}>CÓ SẴN</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#4D9A53' }]}>42</Text>
              <View style={[styles.iconBg, { backgroundColor: '#C6FFCA' }]}>
                <Icon name="clock" size={18} color="#4D9A53" />
              </View>
            </View>
          </View>
        </View>

        {/* 3. Search Bar & Lọc */}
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

        {/* 4. Filter Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tab, styles.activeTab]}>
            <Text style={styles.activeTabText}>Tất cả</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab}>
            <Text style={styles.tabText}>Có sẵn</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab}>
            <Text style={styles.tabText}>Bảo trì</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Section Header & Nút Thêm */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => (navigation as any).navigate('EquipmentAdd')}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* 6. Equipment List */}
        <View style={styles.listContainer}>
          {equipmentList.map((item) => (
            <View key={item.id} style={[styles.itemCard, { borderLeftColor: item.color }]}>
              <View style={styles.itemMainRow}>
                {/* Khung ảnh dụng cụ */}
                <View style={styles.imageFrame}>
                  <Image source={{ uri: 'https://placehold.co/80x80' }} style={styles.itemImg} />
                </View>

                {/* Thông tin bên phải */}
                <View style={styles.itemInfo}>
                  <View style={styles.nameIdRow}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={styles.idBadge}>
                      <Text style={styles.idText}>ID: {item.id}</Text>
                    </View>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: item.bg }]}>
                    <View style={[styles.statusDot, { backgroundColor: item.color }]} />
                    <Text style={[styles.statusText, { color: item.color }]}>{item.status}</Text>
                  </View>

                  <TouchableOpacity style={styles.detailBtn} onPress={() => (navigation as any).navigate('EquipmentDetail')}>
                    <Text style={styles.detailText}>Chi tiết</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Styles tinh chỉnh bo góc shadow ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

  // Summary Cards
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24, // Bo góc 24 chuẩn thiết kế
    borderLeftWidth: 5,
    ...Platform.select({
      ios: {
      },
      android: { }, 
    }),
  } as ViewStyle,
  summaryLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '800', color: '#191C21', marginBottom: 4 } as TextStyle,
  valueIconRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryValue: { fontSize: 32, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
  iconBg: { padding: 8, borderRadius: 12 },

  // Search Bar
  searchRow: { marginBottom: 20 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  } as ViewStyle,
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#6B7280' } as TextStyle,
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: '#F1F5F9' },
  filterText: { color: '#005CA9', fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,

  // Tabs
  tabsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  tab: { flex: 1, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 9999, backgroundColor: 'white', borderWidth: 1, borderColor: '#E8F2FF' } as ViewStyle,
  activeTab: { backgroundColor: '#59A2FF', borderColor: '#59A2FF' },
  tabText: { color: '#1A1C1E', fontSize: 16, fontFamily: 'Lexend' } as TextStyle,
  activeTabText: { color: 'white', fontSize: 18, fontWeight: '700' } as TextStyle,

  // List Header
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#1A1C1E' } as TextStyle,
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#59A2FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 } as ViewStyle,
  addBtnText: { color: 'white', fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', marginLeft: 4 } as TextStyle,

  // List Items
  listContainer: { gap: 16 },
  itemCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 24, // Bo góc đồng bộ 24
    borderLeftWidth: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  } as ViewStyle,
  itemMainRow: { flexDirection: 'row', gap: 16 },
  imageFrame: { width: 80, height: 80, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F1F5F9' } as ViewStyle,
  itemImg: { width: '100%', height: '100%', resizeMode: 'cover' } as ImageStyle,
  itemInfo: { flex: 1 },
  nameIdRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  itemName: { flex: 1, fontSize: 18, fontFamily: 'Lexend', color: '#1A1C1E', fontWeight: '700' } as TextStyle,
  idBadge: { backgroundColor: '#EEEEF0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  idText: { fontSize: 10, fontFamily: 'Plus Jakarta Sans', color: '#3C4B35' } as TextStyle,
  statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 20, marginBottom: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,
  detailBtn: { backgroundColor: '#F3F3F6', borderRadius: 12, paddingVertical: 6, alignItems: 'center' } as ViewStyle,
  detailText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#4d4e4f' } as TextStyle,
});

export default AdminSportEquipment;