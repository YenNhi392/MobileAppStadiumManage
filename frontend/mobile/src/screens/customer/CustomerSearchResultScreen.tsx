import React, { useState, useEffect, useMemo } from 'react'
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, Image, Platform, StatusBar, ActivityIndicator
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useRoute } from '@react-navigation/native'
import { coSoService, CoSoItem } from '../../services/customer/coso.service'

export function CustomerSearchResultScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<any>()

  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<CoSoItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const filterParams = route.params ? route.params : {}

  useEffect(() => {
    const fetchSearchResults = async () => {
      setIsLoading(true);
      try {
        // BỎ QUA API SEARCH ĐANG LỖI CỦA BACKEND
        // Gọi API lấy toàn bộ danh sách sân an toàn
        const data = await coSoService.layDanhSachCoSo();
        
        // BỌC THÉP CHỐNG CRASH: Chỉ nhận mảng, nếu backend trả về text báo lỗi thì gán thành mảng rỗng
        setResults(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Lỗi tải sân:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSearchResults();
  }, [JSON.stringify(route.params)]);

  const filteredResults = useMemo(() => {
    // A
    const dataWithMockSports = results.map(f => {
      const mockSports: string[] = [];
      const nameLower = f.tencs ? f.tencs.toLowerCase() : '';

      // Tự bắt từ khóa trong tên sân để gán môn thể thao phù hợp
      if (nameLower.includes('huy chuong') || nameLower.includes('bóng đá') || nameLower.includes('chối kho')) {
        mockSports.push('Bóng đá');
      }
      if (nameLower.includes('thiên long') || nameLower.includes('chối kho')) {
        mockSports.push('Cầu lông');
      }
      if (nameLower.includes('huy chuong') || nameLower.includes('thiên long')) {
        mockSports.push('Pickleball');
      }
      if (nameLower.includes('huy chuong')) {
        mockSports.push('Tennis');
      }
      if (nameLower.includes('chối kho') || nameLower.includes('thiên long')) {
        mockSports.push('Bong chuyen', 'Bóng rổ');
      }

      return {
        ...f,
        loaithethao: mockSports // Ghi đè trường này để bộ lọc chạy
      };
    });
    // A
    // khi merge loaithethao lên rồi thì xóa đoạn A trên rồi đổi finalData = result; là chạy được
    let finalData = dataWithMockSports;

    // 1. Lọc theo Tỉnh / Thành phố
    if (filterParams.city) {
      finalData = finalData.filter(f => 
        f.diachi && f.diachi.includes(filterParams.city)
      );
    }

    // 2. Lọc theo Quận / Huyện
    if (filterParams.district) {
      finalData = finalData.filter(f => 
        f.diachi && f.diachi.includes(filterParams.district)
      );
    }

    // 3. Lọc theo Môn thể thao (Bây giờ đã chạy cực chuẩn vì có data giả lập ở trên)
    if (filterParams.sports && filterParams.sports.length > 0) {
      finalData = finalData.filter(f => 
        filterParams.sports.some((sp: string) => f.loaithethao.includes(sp))
      );
    }

    // 4. Lọc theo thanh tìm kiếm cục bộ trên giao diện này
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      finalData = finalData.filter(f => 
        (f.tencs && f.tencs.toLowerCase().includes(q)) || 
        (f.diachi && f.diachi.toLowerCase().includes(q))
      );
    }

    return finalData;
  }, [searchQuery, results, filterParams])

  const hasResults = filteredResults.length > 0

  const formatPrice = (p?: number | null) => {
    if (p === null || p === undefined) return 'Đang cập nhật';
    return p.toLocaleString('vi-VN') + 'đ';
  }

  const renderCard = (field: CoSoItem) => (
    <View key={field.macs} style={s.fieldCard}>
      <Image 
        source={field.hinhanh ? { uri: field.hinhanh } : require('../../assets/icon/SanbongCUS.png')} 
        style={s.cardImage} 
      />
      <View style={s.cardContent}>
        <View style={s.titleRow}>
          <Text style={s.cardTitle} numberOfLines={1}>{field.tencs ? field.tencs : 'Sân chưa có tên'}</Text>
          <View style={s.ratingBox}>
            <Icon name="star" size={14} color="#FFB94D" />
            <Text style={s.ratingText}>5.0</Text>
          </View>
        </View>
        <View style={s.locationRow}>
          <Icon name="map-pin" size={14} color="#717783" />
          <Text style={s.locationText} numberOfLines={2}>
            {field.diachi ? field.diachi : ''}
          </Text>
        </View>

        <View style={s.cardFooter}>
          <View style={s.priceRow}>
            <Text style={s.priceValue}>{formatPrice(field.giaThapNhat)}</Text>
            {(field.giaThapNhat !== null && field.giaThapNhat !== undefined) ? (
              <Text style={s.priceLabel}> / h</Text>
            ) : null}
          </View>
          <TouchableOpacity 
            style={s.bookBtn} 
            onPress={() => (navigation as any).navigate('CustomerBooking', { macs: field.macs })} 
          >
            <Text style={s.bookBtnText}>Đặt ngay</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.availBar}>
        <View style={s.availContent}>
          <Text style={s.availText}>
            {(filterParams.timeFrom && filterParams.timeTo) 
              ? `Còn sân trống khung ${filterParams.timeFrom} - ${filterParams.timeTo}` 
              : 'Đang mở cửa hoạt động'}
          </Text>
        </View>
        <Icon name="chevron-right" size={16} color="#0D6832" />
      </View>
    </View>
  )

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>KẾT QUẢ TÌM KIẾM</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={s.searchSection}>
        <View style={s.searchInputBox}>
          <TextInput style={s.searchInput} placeholder="Tìm tên sân trong kết quả..."
            placeholderTextColor="#6B7280" value={searchQuery} onChangeText={setSearchQuery} />
          <TouchableOpacity style={s.searchIconBtn}>
            <Icon name="search" size={20} color="#717783" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={s.filterBtn} onPress={() => navigation.navigate('CustomerSearchTuning' as never)}>
          <Icon name="sliders" size={20} color="#59A2FF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
        {isLoading ? (
          <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
        ) : hasResults ? (
          <>
            {((filterParams.city) || (filterParams.sports && filterParams.sports.length > 0)) ? (
              <Text style={{ fontFamily: 'Lexend', fontSize: 13, color: '#717783', marginBottom: 12, paddingHorizontal: 4 }}>
                Kết quả cho: {filterParams.city ? filterParams.city : 'Mọi khu vực'} {(filterParams.sports && filterParams.sports.length > 0) ? `• ${filterParams.sports.join(', ')}` : ''}
              </Text>
            ) : null}
            {filteredResults.map(renderCard)}
          </>
        ) : (
          <View style={s.emptyBox}>
            <Icon name="search" size={48} color="#C1C6D4" />
            <Text style={s.emptyTitle}>Không tìm thấy sân nào</Text>
            <Text style={s.emptySub}>Không có sân nào phù hợp với tiêu chí lọc của bạn. Thử mở rộng khu vực hoặc đổi môn thể thao nhé!</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#59A2FF' },
  header: { backgroundColor: '#59A2FF', height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFF', fontFamily: 'Plus Jakarta Sans', textAlign: 'center', textTransform: 'uppercase' },
  body: { flex: 1, backgroundColor: '#F5F7FA' },
  bodyContent: { padding: 16, paddingBottom: 100 },
  searchSection: { backgroundColor: '#F5F7FA', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, gap: 12 },
  searchInputBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, height: 48, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  searchInput: { flex: 1, fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
  searchIconBtn: { padding: 4 },
  filterBtn: { width: 48, height: 48, backgroundColor: '#FFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  // Card
  fieldCard: { backgroundColor: '#FFF', borderRadius: 16, marginBottom: 16, overflow: 'hidden', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  cardImage: { width: '100%', height: 160, resizeMode: 'cover' },
  cardContent: { padding: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', flex: 1, marginRight: 8 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '600', color: '#191C21', fontFamily: 'Lexend' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationText: { fontSize: 13, color: '#717783', fontFamily: 'Lexend', marginLeft: 6 },
  courtsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  courtBadge: { backgroundColor: '#ECEDF6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  courtBadgeText: { fontSize: 12, color: '#414752', fontWeight: '500', fontFamily: 'Lexend' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline' },
  priceValue: { fontSize: 15, fontWeight: '700', color: '#005FAF', fontFamily: 'Lexend' },
  priceLabel: { fontSize: 13, color: '#717783', fontFamily: 'Lexend' },
  bookBtn: { backgroundColor: '#005FAF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  bookBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600', fontFamily: 'Lexend' },
  // Availability Bar
  availBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#E8F8EF', paddingHorizontal: 14, paddingVertical: 10 },
  availContent: { flexDirection: 'row', alignItems: 'center' },
  availText: { fontSize: 13, fontWeight: '600', color: '#0D6832', fontFamily: 'Lexend' },
  // Empty
  emptyBox: { alignItems: 'center', paddingTop: 40, paddingBottom: 32 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginTop: 16, textAlign: 'center' },
  emptySub: { fontSize: 14, color: '#717783', fontFamily: 'Lexend', marginTop: 8, textAlign: 'center', paddingHorizontal: 20 },
  recommendTitle: { fontSize: 17, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginBottom: 16 },
  // Nav
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, backgroundColor: '#FFF', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  navItem: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  navText: { fontSize: 12, color: '#A1A1AA', marginTop: 4, fontWeight: '500', fontFamily: 'Lexend' },
  navActive: { color: '#489CFF', fontWeight: '700' },
})
