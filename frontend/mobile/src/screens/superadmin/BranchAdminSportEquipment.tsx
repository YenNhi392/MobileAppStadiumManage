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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const BranchAdminSportEquipment: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>();

  const equipmentList = [
    { id: 'SN-8821', name: 'Wilson Soccer Ball', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
    { id: 'SN-4402', name: 'Babolat Pure Drive', status: 'Bảo trì', color: '#BA1A1A', bg: '#FFE1E1' },
    { id: 'SN-1092', name: 'Spalding TF-1000', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
    { id: 'SN-7712', name: 'Dumbbell Set 15kg', status: 'Có sẵn', color: '#4D9A53', bg: '#C6FFCA' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN LÝ DỤNG CỤ</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Summary Row */}
        <View style={styles.summaryRow}>
          {/* Card Tổng dụng cụ */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>TỔNG DỤNG CỤ</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#005CA9' }]}>128</Text>
              <View style={[styles.iconBg, { backgroundColor: '#E8F2FF' }]}>
                <Icon name="archive" size={18} color="#005CA9" />
              </View>
            </View>
          </View>

          {/* Card Có sẵn */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>CÓ SẴN</Text>
            <View style={styles.valueIconRow}>
              <Text style={[styles.summaryValue, { color: '#4D9A53' }]}>42</Text>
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
            <TouchableOpacity style={styles.filterBtn}>
              <Icon name="sliders" size={16} color="#005CA9" />
              <Text style={styles.filterText}>Lọc</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs (Chips) */}
        <View style={styles.tabsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity style={[styles.tab, styles.activeTab]}>
              <Text style={styles.activeTabText}>Tất cả</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab}>
              <Text style={styles.tabText}>Có sẵn</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab}>
              <Text style={styles.tabText}>Bảo trì</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Section Header & Nút Thêm */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('BranchEquipmentAdd')}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addBtnText}>THÊM</Text>
          </TouchableOpacity>
        </View>

        {/* Equipment List */}
        <View style={styles.listContainer}>
          {equipmentList.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemMainRow}>
                {/* Khung ảnh dụng cụ */}
                <View style={styles.imageFrame}>
                  <Image source={{ uri: 'https://placehold.co/80x80' }} style={styles.itemImg} />
                </View>

                {/* Thông tin bên phải */}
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

                  <TouchableOpacity style={styles.detailBtn} onPress={() => navigation.navigate('BranchEquipmentDetail')}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FC', // Từ Figma (249, 249, 252)
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF', // 89, 162, 255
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