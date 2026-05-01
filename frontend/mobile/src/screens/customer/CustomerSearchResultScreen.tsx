import React, { useState, useMemo } from 'react'
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, Image, Platform, StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'

const RESULTS_DATA = [
  {
    id: '1', name: 'Sân Bóng Chảo Lửa', rating: 4.8,
    location: 'Quận Tân Bình • Cách 2.5km',
    courts: ['Sân 5', 'Sân 7'], price: '150.000đ',
    availability: '2 Sân trống • 21:00 - 22:00',
    image: require('../../assets/icon/SanbongCUS.png'),
  },
  {
    id: '2', name: 'Khu Thể Thao K34', rating: 4.9,
    location: 'Quận Gò Vấp • Cách 4.1km',
    courts: ['Sân 7', 'Sân 11'], price: '200.000đ',
    availability: '2 Sân trống • 21:00 - 22:00',
    image: require('../../assets/icon/SanbongCUS.png'),
  },
]

const RECOMMEND_DATA = [
  {
    id: 'r1', name: 'Pickleball Elite Club', rating: 4.7,
    location: 'Quận 7 • Cách 5.2km',
    courts: ['Sân 3', 'Sân 5'], price: '180.000đ',
    availability: '3 Sân trống • 19:00 - 21:00',
    image: require('../../assets/icon/SanbongCUS.png'),
  },
  {
    id: 'r2', name: 'Sân Cầu Lông Kỳ Hòa', rating: 4.6,
    location: 'Quận 10 • Cách 3.8km',
    courts: ['Sân 1', 'Sân 2'], price: '120.000đ',
    availability: '1 Sân trống • 20:00 - 22:00',
    image: require('../../assets/icon/SanbongCUS.png'),
  },
]

export function CustomerSearchResultScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return RESULTS_DATA
    const q = searchQuery.toLowerCase()
    return RESULTS_DATA.filter(f => f.name.toLowerCase().includes(q) || f.location.toLowerCase().includes(q))
  }, [searchQuery])

  const hasResults = filteredResults.length > 0

  const renderCard = (field: typeof RESULTS_DATA[0]) => (
    <View key={field.id} style={s.fieldCard}>
      <Image source={field.image} style={s.cardImage} />
      <View style={s.cardContent}>
        <View style={s.titleRow}>
          <Text style={s.cardTitle} numberOfLines={1}>{field.name}</Text>
          <View style={s.ratingBox}>
            <Icon name="star" size={14} color="#FFB94D" />
            <Text style={s.ratingText}>{field.rating}</Text>
          </View>
        </View>
        <View style={s.locationRow}>
          <Icon name="map-pin" size={14} color="#717783" />
          <Text style={s.locationText}>{field.location}</Text>
        </View>
        <View style={s.courtsRow}>
          {field.courts.map((c, i) => (
            <View key={i} style={s.courtBadge}><Text style={s.courtBadgeText}>{c}</Text></View>
          ))}
        </View>
        <View style={s.cardFooter}>
          <View style={s.priceRow}>
            <Text style={s.priceValue}>{field.price}</Text>
            <Text style={s.priceLabel}> / h</Text>
          </View>
          <TouchableOpacity style={s.bookBtn} onPress={() => navigation.navigate('CustomerBooking' as never)}>
            <Text style={s.bookBtnText}>Đặt ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
      {/* Availability Bar */}
      <View style={s.availBar}>
        <View style={s.availContent}>
          <Text style={s.availText}>{field.availability}</Text>
        </View>
        <Icon name="chevron-right" size={16} color="#0D6832" />
      </View>
    </View>
  )

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>TÌM KIẾM SÂN</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search & Filter */}
      <View style={s.searchSection}>
        <View style={s.searchInputBox}>
          <TextInput style={s.searchInput} placeholder="Tìm tên sân, khu vực..."
            placeholderTextColor="#6B7280" value={searchQuery} onChangeText={setSearchQuery} />
          <TouchableOpacity style={s.searchIconBtn}>
            <Icon name="search" size={20} color="#717783" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={s.filterBtn} onPress={() => navigation.navigate('CustomerSearchTuning' as never)}>
          <Icon name="sliders" size={20} color="#414752" />
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
        {hasResults ? (
          <>
            {filteredResults.map(renderCard)}
          </>
        ) : (
          <>
            {/* No Results Message */}
            <View style={s.emptyBox}>
              <Icon name="search" size={48} color="#C1C6D4" />
              <Text style={s.emptyTitle}>Không tìm thấy sân nào trùng khớp</Text>
              <Text style={s.emptySub}>Thử thay đổi tiêu chí tìm kiếm hoặc xem các sân gợi ý bên dưới</Text>
            </View>

            {/* Recommended Fields */}
            <Text style={s.recommendTitle}>Sân gợi ý cho bạn</Text>
            {RECOMMEND_DATA.map(renderCard)}
          </>
        )}
      </ScrollView>

      {/* Bottom Nav */}
      <View style={[s.bottomNav, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0 }]}>
        <TouchableOpacity style={s.navItem} onPress={() => navigation.navigate('CustomerHome' as never)}>
          <Icon name="home" size={24} color="#A1A1AA" /><Text style={s.navText}>Trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.navItem} onPress={() => navigation.navigate('CustomerSearch' as never)}>
          <Icon name="compass" size={24} color="#489CFF" /><Text style={[s.navText, s.navActive]}>Khám phá</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.navItem} onPress={() => navigation.navigate('CustomerHistory' as never)}>
          <Icon name="clock" size={24} color="#A1A1AA" /><Text style={s.navText}>Lịch sử</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.navItem} onPress={() => navigation.navigate('CustomerProfile' as never)}>
          <Icon name="user" size={24} color="#A1A1AA" /><Text style={s.navText}>Cá nhân</Text>
        </TouchableOpacity>
      </View>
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
