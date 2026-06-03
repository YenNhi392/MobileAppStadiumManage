import React, { useMemo, useState } from 'react'
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'
import { EquipmentItem } from '../../navigation/customer/types'

const HERO_IMAGE = 'https://www.figma.com/api/mcp/asset/710bc130-a982-4c0c-a1a3-0ff4aff3c347'

// --- MOCK DATA ---
const SPORTS = [
  { id: 'pickleball', name: 'Pickleball', icon: 'circle', color: '#005FAF' },
  { id: 'football', name: 'Bóng Đá', icon: 'target' },
  { id: 'tennis', name: 'Tennis', icon: 'wind' },
]

const SPORT_COLORS: Record<string, string> = {
  pickleball: '#005FAF',
  football: '#16A34A',
  tennis: '#7C3AED'
}

const FULL_DAY_SLOTS = Array.from({ length: 24 }, (_, hour) => `${hour.toString().padStart(2, '0')}:00`)

const EQUIPMENT_DATA = [
  {
    id: 'e1',
    sportId: 'pickleball',
    name: 'Vợt Pickleball (Loại A)',
    basePrice: 20000,
    unit: 'giờ',
    icon: 'activity',
    slots: [
      { id: 's1_1', time: '00:00', price: 20000, status: 'available' },
      { id: 's1_2', time: '01:00', price: 150000, status: 'available' },
      { id: 's1_3', time: '02:00', price: 150000, status: 'available' },
      { id: 's1_4', time: '03:00', price: 150000, status: 'available' },
      { id: 's1_5', time: '04:00', price: 150000, status: 'available' },
      { id: 's1_6', time: '05:00', price: 150000, status: 'available' },
      { id: 's1_7', time: '06:00', price: 150000, status: 'available' },
      { id: 's1_8', time: '07:00', price: 150000, status: 'available' },
      { id: 's1_9', time: '08:00', price: 150000, status: 'available' },
    ]
  },
  {
    id: 'e2',
    sportId: 'pickleball',
    name: 'Bóng tennis (Combo 3)',
    basePrice: 15000,
    unit: 'giờ',
    icon: 'loader',
    slots: [
      { id: 's2_1', time: '09:00', price: 15000, status: 'available' },
      { id: 's2_2', time: '10:00', price: 15000, status: 'available' },
      { id: 's2_3', time: '11:00', price: 15000, status: 'available' },
      { id: 's2_4', time: '12:00', price: 15000, status: 'available' },
      { id: 's2_5', time: '13:00', price: 15000, status: 'available' },
      { id: 's2_6', time: '14:00', price: 15000, status: 'available' },
    ]
  },
  {
    id: 'e3',
    sportId: 'football',
    name: 'Áo tập Bib (Bộ 10)',
    basePrice: 50000,
    unit: 'giờ',
    icon: 'user',
    slots: [
      { id: 's3_1', time: '17:00', price: 50000, status: 'available' },
      { id: 's3_2', time: '18:00', price: 50000, status: 'available' },
      { id: 's3_3', time: '19:00', price: 50000, status: 'available' },
    ]
  },
  {
    id: 'e5',
    sportId: 'pickleball',
    name: 'Vợt Pickleball (Loại A)',
    basePrice: 20000,
    unit: 'giờ',
    icon: 'activity',
    slots: [
      { id: 's5_1', time: '06:00', price: 20000, status: 'available' },
      { id: 's5_2', time: '07:00', price: 20000, status: 'available' },
      { id: 's5_3', time: '08:00', price: 20000, status: 'available' },
    ]
  },
  {
    id: 'e6',
    sportId: 'football',
    name: 'Bóng đá size 5',
    basePrice: 30000,
    unit: 'giờ',
    icon: 'target',
    slots: [
      { id: 's6_1', time: '16:00', price: 30000, status: 'available' },
      { id: 's6_2', time: '17:00', price: 30000, status: 'available' },
      { id: 's6_3', time: '18:00', price: 30000, status: 'available' },
    ]
  },
  {
    id: 'e9',
    sportId: 'tennis',
    name: 'Vợt Tennis',
    basePrice: 35000,
    unit: 'giờ',
    icon: 'zap',
    slots: [
      { id: 's9_1', time: '06:00', price: 35000, status: 'available' },
      { id: 's9_2', time: '07:00', price: 35000, status: 'available' },
      { id: 's9_3', time: '08:00', price: 35000, status: 'available' },
    ]
  },
  {
    id: 'e10',
    sportId: 'tennis',
    name: 'Bóng Tennis (Ống 4)',
    basePrice: 18000,
    unit: 'giờ',
    icon: 'circle',
    slots: [
      { id: 's10_1', time: '09:00', price: 18000, status: 'available' },
      { id: 's10_2', time: '10:00', price: 18000, status: 'available' },
      { id: 's10_3', time: '11:00', price: 18000, status: 'available' },
    ]
  },
  {
    id: 'e4',
    sportId: 'pickleball',
    name: 'Găng tay',
    basePrice: 10000,
    unit: 'giờ',
    icon: 'shield',
    slots: [
      { id: 's4_1', time: '10:00', price: 10000, status: 'available' },
      { id: 's4_2', time: '11:00', price: 10000, status: 'available' },
    ]
  }
]

export function StaffEquipmentAddingScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { booking, setEquipment } = useBooking()

  const [selectedSportId, setSelectedSportId] = useState(SPORTS[0].id)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const selectedSlotsByEquipment = useMemo(() => {
    return booking.equipment.reduce<Record<string, string[]>>((acc, item) => {
      if (!item.equipmentId || !item.slotIds?.length) return acc
      const nextSlots = new Set([...(acc[item.equipmentId] || []), ...item.slotIds])
      return { ...acc, [item.equipmentId]: Array.from(nextSlots) }
    }, {})
  }, [booking.equipment])
  
  // Store selected slots: { equipmentId: [slotId1, slotId2] }
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string[]>>(() => selectedSlotsByEquipment)

  const filteredEquipment = useMemo(() => {
    return EQUIPMENT_DATA.filter(e => {
      const matchSport = e.sportId === selectedSportId
      const matchSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchSport && matchSearch
    })
  }, [selectedSportId, searchQuery])

  const getDisplaySlots = (item: typeof EQUIPMENT_DATA[number]) => {
    return FULL_DAY_SLOTS.map((time) => {
      const existingSlot = item.slots.find(slot => slot.time === time)
      return existingSlot || {
        id: `${item.id}_${time}`,
        time,
        price: item.basePrice,
        status: 'available'
      }
    })
  }

  const getSportName = (sportId: string) => {
    return SPORTS.find(sport => sport.id === sportId)?.name || 'Dụng cụ'
  }

  const handleSelectSlot = (eqId: string, slotId: string) => {
    setSelectedSlots(prev => {
      const current = prev[eqId] || []
      if (current.includes(slotId)) {
        const next = current.filter(id => id !== slotId)
        const newState = { ...prev, [eqId]: next }
        if (next.length === 0) delete newState[eqId]
        return newState
      } else {
        return { ...prev, [eqId]: [...current, slotId] }
      }
    })
  }

  const selectedEquipmentEntries = Object.entries(selectedSlots)
    .filter(([, slots]) => slots.length > 0)
  const totalSelectedItems = selectedEquipmentEntries.length
  const hasSelectionChanged = useMemo(() => {
    const allEqIds = new Set([
      ...Object.keys(selectedSlotsByEquipment),
      ...Object.keys(selectedSlots)
    ])

    return Array.from(allEqIds).some(eqId => {
      const initialSlots = [...(selectedSlotsByEquipment[eqId] || [])].sort()
      const currentSlots = [...(selectedSlots[eqId] || [])].sort()
      return initialSlots.length !== currentSlots.length ||
        initialSlots.some((slotId, index) => slotId !== currentSlots[index])
    })
  }, [selectedSlots, selectedSlotsByEquipment])

  const totalPrice = Object.entries(selectedSlots).reduce((acc, [eqId, slots]) => {
    const eq = EQUIPMENT_DATA.find(e => e.id === eqId)
    if (!eq) return acc
    const slotsTotal = slots.reduce((sAcc, sId) => {
      const slot = getDisplaySlots(eq).find(s => s.id === sId)
      return sAcc + (slot?.price || 0)
    }, 0)
    return acc + slotsTotal
  }, 0)

  const handleAdd = () => {
    const result: EquipmentItem[] = []
    selectedEquipmentEntries.forEach(([eqId, slots]) => {
      const eq = EQUIPMENT_DATA.find(e => e.id === eqId)
      if (eq) {
        const selectedDisplaySlots = slots
          .map(sId => getDisplaySlots(eq).find(s => s.id === sId))
          .filter((slot): slot is ReturnType<typeof getDisplaySlots>[number] => Boolean(slot))
        const slotsTotal = selectedDisplaySlots.reduce((sum, slot) => sum + slot.price, 0)

        result.push({
          id: `${eq.id}_${Date.now()}_${result.length}`,
          name: eq.name,
          equipmentId: eq.id,
          sportId: eq.sportId,
          sportName: getSportName(eq.sportId),
          slotIds: slots,
          price: slotsTotal || eq.basePrice,
          dongiachothue: eq.basePrice,
          unit: eq.unit,
          quantity: 1
        })
      }
    })
    setEquipment([
      ...booking.equipment.filter(item => !item.equipmentId),
      ...result
    ])
    navigation.goBack()
  }

  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ'

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id))
  }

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
        <View style={s.searchBox}>
          <Icon name="search" size={18} color="#717783" />
          <TextInput
            style={s.searchInput}
            placeholder="Tìm dụng cụ..."
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ImageBackground
          source={{ uri: HERO_IMAGE }}
          style={s.heroCard}
          imageStyle={s.heroImage}
        >
          <View style={s.heroOverlay} />
          <Text style={s.heroTitle}>CHỌN DỤNG CỤ CHO RIÊNG BẠN</Text>
        </ImageBackground>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.sportList}
        >
          {SPORTS.map(sport => {
            const isActive = selectedSportId === sport.id
            return (
              <TouchableOpacity
                key={sport.id}
                style={[s.sportButton, isActive && s.sportButtonActive]}
                onPress={() => setSelectedSportId(sport.id)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    s.sportIconBox,
                    { backgroundColor: SPORT_COLORS[sport.id] || '#005FAF' },
                    isActive && s.sportIconBoxActive
                  ]}
                >
                  <Icon name={sport.icon} size={26} color="#FFF" />
                </View>
                <Text style={[s.sportButtonText, isActive && s.sportButtonTextActive]}>
                  {sport.name}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>

        <Text style={s.sectionTitle}>Dụng cụ</Text>

        {filteredEquipment.map((item) => {
          const isExpanded = expandedId === item.id
          return (
            <View key={item.id} style={[s.equipmentCardContainer, isExpanded && s.equipmentCardActive]}>
              <TouchableOpacity
                style={s.equipmentHeader}
                onPress={() => toggleExpand(item.id)}
                activeOpacity={0.85}
              >
                <View style={s.eqIconBox}>
                  <Icon name={item.icon} size={20} color="#717783" />
                </View>
                <View style={s.eqInfo}>
                  <Text style={s.eqName}>{item.name}</Text>
                  <Text style={s.eqPrice}>{formatPrice(item.basePrice)} / {item.unit}</Text>
                </View>
                <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#717783" />
              </TouchableOpacity>

              {isExpanded && (
                <View style={s.scheduleSection}>
                  <Text style={s.scheduleTitle}>Khung giờ</Text>

                  <View style={s.filterTabs}>
                    <View style={[s.filterTab, s.filterTabActive]}>
                      <Text style={[s.filterTabText, s.filterTabTextActive]}>Đang chọn</Text>
                    </View>
                    <View style={s.filterTab}>
                      <Text style={s.filterTabText}>Đang trống</Text>
                    </View>
                    <View style={[s.filterTab, s.filterTabBooked]}>
                      <Text style={s.filterTabText}>Đã được đặt</Text>
                    </View>
                  </View>

                  <View style={s.slotsGrid}>
                    {getDisplaySlots(item).map((slot) => {
                      const itemSelectedSlots = selectedSlots[item.id] || []
                      const isSelected = itemSelectedSlots.includes(slot.id)
                      const isBooked = slot.status === 'booked'
                      return (
                        <TouchableOpacity
                          key={slot.id}
                          style={[
                            s.slotItem,
                            isSelected && s.slotSelected,
                            isBooked && s.slotBooked
                          ]}
                          onPress={() => !isBooked && handleSelectSlot(item.id, slot.id)}
                          disabled={isBooked}
                          activeOpacity={0.85}
                        >
                          <Text style={[s.slotTime, isSelected && s.textWhite, isBooked && s.textBooked]}>{slot.time}</Text>
                          <Text style={[s.slotPrice, isSelected && s.textWhite, isBooked && s.textBooked]}>{formatPrice(slot.price)}</Text>
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </View>
              )}
            </View>
          )
        })}
      </ScrollView>

      {/* Bottom Sticky Bar */}
      <View style={[s.bottomSticky, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={s.bottomCard}>
          <View style={s.bottomInfo}>
            <Text style={s.bottomCountText}>{totalSelectedItems} dụng cụ đã chọn</Text>
            <Text style={s.bottomPriceText}>{formatPrice(totalPrice)}</Text>
          </View>
          <TouchableOpacity
            style={[s.addBtn, !hasSelectionChanged && s.addBtnDisabled]}
            onPress={handleAdd}
            disabled={!hasSelectionChanged}
            activeOpacity={0.9}
          >
            <Text style={s.addBtnText}>THÊM DỤNG CỤ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#59A2FF' },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#59A2FF' },
  backBtn: { width: 32, height: 32, justifyContent: 'center' },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase'
  },
  body: { flex: 1, backgroundColor: '#F9F9FF' },
  bodyContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140, gap: 16 },

  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, height: 52, borderWidth: 1, borderColor: 'rgba(193,198,212,0.3)', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#111827', fontFamily: 'Lexend' },

  heroCard: { height: 69, borderRadius: 16, overflow: 'hidden', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 4 },
  heroImage: { borderRadius: 16 },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,95,175,0.55)' },
  heroTitle: { color: '#FFF', fontSize: 19, fontWeight: '700', fontFamily: 'Lexend', paddingHorizontal: 16, lineHeight: 28 },

  sportList: { gap: 12, paddingRight: 8 },
  sportButton: { width: 92, minHeight: 104, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: '#E0E2EA', backgroundColor: '#FFF', paddingHorizontal: 10, paddingVertical: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  sportButtonActive: { backgroundColor: '#EEF5FF', borderColor: '#59A2FF' },
  sportIconBox: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  sportIconBoxActive: { shadowColor: '#005FAF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 6, elevation: 4 },
  sportButtonText: { fontSize: 12, fontWeight: '700', color: '#414752', fontFamily: 'Lexend', textAlign: 'center', lineHeight: 16 },
  sportButtonTextActive: { color: '#005FAF' },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  equipmentCardContainer: { backgroundColor: '#FFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(193,198,212,0.2)', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  equipmentCardActive: { borderColor: '#59A2FF' },
  equipmentHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  eqIconBox: { width: 64, height: 64, borderRadius: 12, backgroundColor: '#F2F3FB', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  eqInfo: { flex: 1 },
  eqName: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginBottom: 4 },
  eqPrice: { fontSize: 12, color: '#717783', fontFamily: 'Lexend', fontWeight: '500' },

  scheduleSection: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4, borderTopWidth: 1, borderTopColor: 'rgba(193,198,212,0.2)' },
  scheduleTitle: { fontSize: 14, fontWeight: '700', color: '#111827', fontFamily: 'Lexend', marginBottom: 12 },

  filterTabs: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 4 },
  filterTab: { backgroundColor: '#FFF', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#C1C6D4', alignItems: 'center', justifyContent: 'center' },
  filterTabActive: { backgroundColor: '#59A2FF', borderColor: '#59A2FF' },
  filterTabBooked: { backgroundColor: '#FFD3CE' },
  filterTabText: { fontSize: 12, fontWeight: '500', color: '#414752', fontFamily: 'Lexend' },
  filterTabTextActive: { color: '#FFF' },

  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  slotItem: { width: '31%', minHeight: 68, backgroundColor: '#FFF', borderRadius: 12, paddingVertical: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E0E2EA', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1, marginBottom: 12 },
  slotSelected: { backgroundColor: '#59A2FF', borderColor: '#59A2FF', shadowColor: '#59A2FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  slotBooked: { backgroundColor: '#FFD3CE', borderColor: '#FFD3CE' },
  slotTime: { fontSize: 16, fontWeight: '700', color: '#191C21', marginBottom: 4, fontFamily: 'Lexend', lineHeight: 22 },
  slotPrice: { fontSize: 12, color: '#59A2FF', fontFamily: 'Lexend', fontWeight: '500', lineHeight: 16 },
  textWhite: { color: '#FFF' },
  textBooked: { color: '#414752' },

  bottomSticky: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.8)', padding: 16 },
  bottomCard: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 24, padding: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 10 },
  bottomInfo: { flex: 1 },
  bottomCountText: { color: '#414752', fontSize: 12, fontWeight: '500', fontFamily: 'Lexend' },
  bottomPriceText: { color: '#005FAF', fontSize: 20, fontWeight: '800', fontFamily: 'Lexend', marginTop: 2, lineHeight: 28 },
  addBtn: { backgroundColor: '#005FAF', borderRadius: 16, paddingHorizontal: 32, paddingVertical: 14, minWidth: 200, alignItems: 'center', justifyContent: 'center' },
  addBtnDisabled: { backgroundColor: '#A1A1AA' },
  addBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600', fontFamily: 'Lexend', lineHeight: 24 },
})

