import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { coSoService, CoSoItem } from '../../services/customer/coso.service';

export function CustomerSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [searchQuery, setSearchQuery] = useState('');
  const [fields, setFields] = useState<CoSoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch dữ liệu TỪ DATABASE khi màn hình vừa load
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await coSoService.layDanhSachCoSo();
        setFields(data);
      } catch (error) {
        console.error('Lỗi khi tải danh sách sân:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Lọc sân theo thanh tìm kiếm (Tên sân hoặc Tỉnh/Thành)
  const filteredFields = useMemo(() => {
    if (!searchQuery.trim()) return fields;
    const lower = searchQuery.toLowerCase();
    return fields.filter(
      f =>
        f.tencs.toLowerCase().includes(lower) ||
        f.diachi.toLowerCase().includes(lower) ||
        (f.tinh && f.tinh.toLowerCase().includes(lower)),
    );
  }, [searchQuery, fields]);

  const formatPrice = (p?: number | null) => {
    // Sửa lại để lỡ giá = 0 thì nó vẫn hiện 0đ chứ không báo lỗi
    if (p === null || p === undefined) return 'Đang cập nhật';
    return p.toLocaleString('vi-VN') + 'đ';
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>TÌM KIẾM SÂN</Text>
      </View>

      {/* Search & Filter Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchInputContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm tên sân, khu vực..."
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity style={styles.searchIconBtn}>
            <Icon name="search" size={20} color="#717783" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => navigation.navigate('CustomerSearchTuning' as never)}
        >
          <Icon name="sliders" size={20} color="#414752" />
        </TouchableOpacity>
      </View>

      {/* Fields List */}
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#59A2FF"
            style={{ marginTop: 40 }}
          />
        ) : filteredFields.length > 0 ? (
          filteredFields.map((field, index) => (
            <View key={field.macs || index.toString()} style={styles.fieldCard}>
              {/* Card Image */}
              <Image
                source={
                  field.hinhanh
                    ? { uri: field.hinhanh }
                    : require('../../assets/icon/SanbongCUS.png')
                }
                style={styles.cardImage}
              />

              {/* Card Content */}
              <View style={styles.cardContent}>
                {/* Title */}
                <View style={styles.titleRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {field.tencs}
                  </Text>
                  {/* Có thể thêm sao đánh giá sau nếu DB có */}
                </View>

                {/* Location */}
                <View style={styles.locationRow}>
                  <Icon name="map-pin" size={14} color="#717783" />
                  <Text style={styles.locationText} numberOfLines={2}>
                    {field.diachi}
                    {field.tinh ? `, ${field.tinh}` : ''}
                  </Text>
                </View>

                {/* Giờ mở cửa */}
                <View style={[styles.locationRow, { marginTop: 4 }]}>
                  <Icon name="clock" size={14} color="#717783" />
                  <Text style={[styles.locationText, { color: '#005FAF' }]}>
                    {field.GioMC} - {field.GioDC}
                  </Text>
                </View>

                {/* Price and Book Button */}
                <View style={styles.cardFooter}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceValue}>{formatPrice(field.giaThapNhat)}</Text>
                    {/* KHÔNG DÙNG &&, PHẢI DÙNG TERNARY ? : NULL */}
                    {(field.giaThapNhat !== null && field.giaThapNhat !== undefined) ? (
                      <Text style={styles.priceLabel}> / h</Text>
                    ) : null}
                  </View>
                  <TouchableOpacity 
                    style={styles.bookButton}
                    onPress={() => {
                        (navigation as any).navigate('CustomerBooking', { macs: field.macs })
                    }}
                  >
                    <Text style={styles.bookButtonText}>Đặt ngay</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="search" size={48} color="#C1C6D4" />
            <Text style={styles.emptyTitle}>Không tìm thấy sân</Text>
            <Text style={styles.emptySubtitle}>
              Thử tìm kiếm với từ khóa khác
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View
        style={[
          styles.bottomNav,
          {
            paddingBottom:
              Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0,
          },
        ]}
      >
        {/* ... (Giữ nguyên các nút Trang chủ, Lịch sử của bạn) ... */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('CustomerHome' as never)}
        >
          <Icon name="home" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="compass" size={24} color="#489CFF" />
          <Text style={[styles.navText, styles.navTextActive]}>Khám phá</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('CustomerHistory' as never)}
        >
          <Icon name="clock" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Lịch sử</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('CustomerProfile' as never)}
        >
          <Icon name="user" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Cá nhân</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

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
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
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
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  searchSection: {
    backgroundColor: '#F5F7FA',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  searchIconBtn: {
    padding: 4,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  fieldCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    flex: 1,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    color: '#717783',
    fontFamily: 'Lexend',
    marginLeft: 6,
  },
  courtsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  courtBadge: {
    backgroundColor: '#ECEDF6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  courtBadgeText: {
    fontSize: 12,
    color: '#414752',
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceLabel: {
    fontSize: 13,
    color: '#717783',
    fontFamily: 'Lexend',
  },
  priceValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#005FAF',
    fontFamily: 'Lexend',
  },
  bookButton: {
    backgroundColor: '#005FAF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#717783',
    fontFamily: 'Lexend',
    marginTop: 8,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navText: {
    fontSize: 12,
    color: '#A1A1AA',
    marginTop: 4,
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  navTextActive: {
    color: '#489CFF',
    fontWeight: '700',
  },
});
