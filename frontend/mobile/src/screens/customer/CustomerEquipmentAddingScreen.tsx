import React, { useState, useMemo } from 'react'
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'

const EQUIPMENT = [
  { id: '1', name: 'Vợt\nPickleball', price: 20000, unit: 'giờ', icon: 'activity' },
  { id: '2', name: 'Bóng tennis\n(Combo 3)', price: 15000, unit: 'giờ', icon: 'target' },
  { id: '3', name: 'Nước suối\n500ml', price: 10000, unit: 'chai', icon: 'droplet' },
  { id: '4', name: 'Khăn\nthể thao', price: 5000, unit: 'cái', icon: 'wind' },
  { id: '5', name: 'Giày\nthể thao', price: 30000, unit: 'giờ', icon: 'box' },
]

export function CustomerEquipmentAddingScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { booking, setEquipment } = useBooking()
  const [searchQuery, setSearchQuery] = useState('')
  // Pre-populate quantities from existing booking equipment
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const q: Record<string, number> = {}
    booking.equipment.forEach(e => { q[e.id] = e.quantity })
    return q
  })

  const filteredEquipment = useMemo(() => {
    if (!searchQuery.trim()) return EQUIPMENT
    const q = searchQuery.toLowerCase()
    return EQUIPMENT.filter(e => e.name.toLowerCase().includes(q))
  }, [searchQuery])

  const increment = (id: string) => {
    setQuantities(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }
  const decrement = (id: string) => {
    setQuantities(prev => {
      const val = (prev[id] || 0) - 1
      if (val <= 0) { const n = { ...prev }; delete n[id]; return n }
      return { ...prev, [id]: val }
    })
  }

  const selectedCount = Object.values(quantities).reduce((a, b) => a + b, 0)
  const totalPrice = EQUIPMENT.reduce((sum, e) => sum + (quantities[e.id] || 0) * e.price, 0)

  const handleAdd = () => {
    const selectedItems = EQUIPMENT
      .filter(e => (quantities[e.id] || 0) > 0)
      .map(e => ({
        id: e.id,
        name: e.name.replace('\n', ' '),
        price: e.price,
        unit: e.unit,
        quantity: quantities[e.id],
      }))
    setEquipment(selectedItems)
    navigation.goBack()
  }

  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ'

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>DỤNG CỤ CHO BẠN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
        {/* Search Bar */}
        <View style={s.searchBar}>
          <View style={s.searchInputBox}>
            <TextInput style={s.searchInput} placeholder="Tìm dụng cụ..."
              placeholderTextColor="#6B7280" value={searchQuery} onChangeText={setSearchQuery} />
            <Icon name="search" size={20} color="#717783" />
          </View>
        </View>

        {/* Promo Card */}
        <View style={s.promoCard}>
          <View style={s.promoOverlay}>
            <Text style={s.promoTag}>ƯU ĐÃI TUẦN NÀY</Text>
            <Text style={s.promoTitle}>Giảm 20% khi thuê trọn bộ</Text>
          </View>
        </View>

        {/* Equipment Grid */}
        <Text style={s.sectionTitle}>Dụng cụ</Text>
        <View style={s.grid}>
          {filteredEquipment.map(item => {
            const qty = quantities[item.id] || 0
            const isSelected = qty > 0
            return (
              <View key={item.id} style={[s.eqCard, isSelected && s.eqCardSelected]}>
                {/* Icon */}
                <View style={[s.eqIconBox, isSelected && s.eqIconBoxSelected]}>
                  <Icon name={item.icon} size={28} color={isSelected ? '#59A2FF' : '#717783'} />
                </View>
                {/* Info */}
                <View style={s.eqInfo}>
                  <Text style={s.eqName}>{item.name}</Text>
                  <Text style={[s.eqPrice, isSelected && s.eqPriceSelected]}>
                    {formatPrice(item.price)} / {item.unit}
                  </Text>
                </View>
                {/* Counter */}
                <View style={[s.counterBox, isSelected && s.counterBoxSelected]}>
                  <TouchableOpacity style={s.counterBtn} onPress={() => decrement(item.id)}>
                    <Icon name="minus" size={16} color={qty > 0 ? '#59A2FF' : '#C1C6D4'} />
                  </TouchableOpacity>
                  <Text style={[s.counterText, isSelected && s.counterTextSelected]}>{qty}</Text>
                  <TouchableOpacity style={[s.counterBtnPlus]} onPress={() => increment(item.id)}>
                    <Icon name="plus" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </View>
            )
          })}
        </View>
      </ScrollView>

      {/* Bottom Sticky Bar */}
      <View style={[s.bottomBar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View style={s.bottomBarInner}>
          <View style={s.bottomInfo}>
            <Text style={s.bottomCount}>{selectedCount} món đã chọn</Text>
            <Text style={s.bottomPrice}>{formatPrice(totalPrice)}</Text>
          </View>
          <TouchableOpacity style={s.addBtn} onPress={handleAdd}>
            <Text style={s.addBtnText}>Thêm dụng cụ</Text>
          </TouchableOpacity>
        </View>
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
  bodyContent: { padding: 16, paddingBottom: 120 },
  // Search
  searchBar: { marginBottom: 16 },
  searchInputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, height: 48, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  searchInput: { flex: 1, fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
  // Promo
  promoCard: { backgroundColor: '#59A2FF', borderRadius: 16, height: 120, marginBottom: 20, overflow: 'hidden', justifyContent: 'flex-end' },
  promoOverlay: { padding: 16 },
  promoTag: { fontSize: 11, fontWeight: '700', color: '#FFF', letterSpacing: 1, marginBottom: 4 },
  promoTitle: { fontSize: 18, fontWeight: '700', color: '#FFF', fontFamily: 'Lexend' },
  // Section
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginBottom: 12 },
  // Grid
  grid: { gap: 12 },
  eqCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 },
  eqCardSelected: { backgroundColor: '#EFF6FF', borderWidth: 1.5, borderColor: '#59A2FF' },
  eqIconBox: { width: 56, height: 56, borderRadius: 14, backgroundColor: '#F2F3FB', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  eqIconBoxSelected: { backgroundColor: '#FFF' },
  eqInfo: { flex: 1 },
  eqName: { fontSize: 14, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginBottom: 4, lineHeight: 18 },
  eqPrice: { fontSize: 13, color: '#717783', fontFamily: 'Lexend' },
  eqPriceSelected: { color: '#005FAF' },
  // Counter
  counterBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F3FB', borderRadius: 10, overflow: 'hidden' },
  counterBoxSelected: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E2EA' },
  counterBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  counterBtnPlus: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: '#59A2FF', borderRadius: 8 },
  counterText: { width: 28, textAlign: 'center', fontSize: 15, fontWeight: '600', color: '#717783', fontFamily: 'Lexend' },
  counterTextSelected: { color: '#191C21' },
  // Bottom Bar
  bottomBar: { backgroundColor: '#FFF', paddingTop: 12, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0', elevation: 8 },
  bottomBarInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E0E2EA', padding: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  bottomInfo: { flex: 1 },
  bottomCount: { fontSize: 13, color: '#414752', fontFamily: 'Lexend', marginBottom: 2 },
  bottomPrice: { fontSize: 17, fontWeight: '700', color: '#005FAF', fontFamily: 'Lexend' },
  addBtn: { backgroundColor: '#005FAF', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 99 },
  addBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700', fontFamily: 'Lexend' },
})
