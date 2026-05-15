import React, { useState, useEffect } from 'react'
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'
import { EquipmentItem } from '../../navigation/customer/types'
import { dungcuService, DungCuItem } from '../../services/customer/dungcu.service'

export function CustomerEquipmentAddingScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { booking, setEquipment } = useBooking()

  const [dungcuList, setDungcuList] = useState<DungCuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  // { maloaidc: quantity }
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  // Tính tổng số giờ thuê sân từ các slot đã chọn
  const soGio = booking.slots.reduce((sum, slot: any) => {
    if (slot.giobd && slot.giokt) {
      const [hBd, mBd] = slot.giobd.split(':').map(Number)
      const [hKt, mKt] = slot.giokt.split(':').map(Number)
      return sum + ((hKt * 60 + mKt) - (hBd * 60 + mBd)) / 60
    }
    return sum + 1
  }, 0) || 1

  useEffect(() => {
    const loadDungCu = async () => {
      if (!booking.macs) { setIsLoading(false); return }
      try {
        const data = await dungcuService.getDungCuByCoSo(booking.macs)
        setDungcuList(data)
        // Khởi tạo từ equipment đã có trong context
        const initQty: Record<string, number> = {}
        booking.equipment.forEach(e => {
          if ((e as any).maloaidc) initQty[(e as any).maloaidc] = e.quantity
        })
        setQuantities(initQty)
      } catch (err) {
        console.error('Lỗi tải dụng cụ:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadDungCu()
  }, [booking.macs])

  const handleChange = (maloaidc: string, delta: number, max: number) => {
    setQuantities(prev => {
      const cur = prev[maloaidc] || 0
      const next = Math.min(max, Math.max(0, cur + delta))
      if (next === 0) {
        const { [maloaidc]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [maloaidc]: next }
    })
  }

  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ'

  const totalEquipmentCost = dungcuList.reduce((sum, dc) => {
    const qty = quantities[dc.maloaidc] || 0
    return sum + (dc.dongiachothue * qty * soGio)
  }, 0)

  const totalSelected = Object.values(quantities).reduce((s, v) => s + v, 0)

  const filteredList = dungcuList.filter(dc =>
    dc.tenloaidc.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAdd = () => {
    const result: EquipmentItem[] = []
    for (const dc of dungcuList) {
      const qty = quantities[dc.maloaidc] || 0
      if (qty > 0) {
        result.push({
          id: `${dc.maloaidc}_${Date.now()}`,
          name: dc.tenloaidc,
          equipmentId: dc.maloaidc,
          sportId: '',
          sportName: dc.tenloaithethao,
          slotIds: [],
          // Tiền = đơn giá × số giờ thuê sân (tính cho 1 cái, số lượng lưu ở quantity)
          price: dc.dongiachothue * soGio,
          unit: 'giờ',
          quantity: qty,
          // Extra fields for booking API
          maloaidc: dc.maloaidc,
          dongiachothue: dc.dongiachothue,
        } as any)
      }
    }
    setEquipment(result)
    navigation.goBack()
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
        {/* Search */}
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

        {/* Info banner giờ */}
        <View style={{ backgroundColor: '#EBF4FF', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center' }}>
          <Icon name="info" size={16} color="#59A2FF" />
          <Text style={{ fontFamily: 'Lexend', fontSize: 13, color: '#414752', marginLeft: 8 }}>
            Giá tính theo giờ thuê sân ({soGio}h)
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
        ) : filteredList.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Icon name="package" size={40} color="#C1C6D4" />
            <Text style={{ fontFamily: 'Lexend', color: '#717783', marginTop: 12, fontSize: 14 }}>
              {!booking.macs ? 'Chưa chọn cơ sở' : 'Không có dụng cụ khả dụng'}
            </Text>
          </View>
        ) : (
          filteredList.map(dc => {
            const qty = quantities[dc.maloaidc] || 0
            const tongTien = dc.dongiachothue * qty * soGio
            return (
              <View key={dc.maloaidc} style={[s.equipCard, qty > 0 && s.equipCardSelected]}>
                <View style={s.equipInfo}>
                  <Text style={s.equipName}>{dc.tenloaidc}</Text>
                  <Text style={s.equipSport}>{dc.tenloaithethao}</Text>
                  <Text style={s.equipPrice}>{formatPrice(dc.dongiachothue)}/h · Còn {dc.soLuongSanSang} cái</Text>
                  {qty > 0 && (
                    <Text style={{ fontFamily: 'Lexend', fontSize: 12, color: '#59A2FF', marginTop: 4 }}>
                      = {formatPrice(tongTien)} ({qty} cái × {soGio}h)
                    </Text>
                  )}
                </View>
                <View style={s.qtyControl}>
                  <TouchableOpacity
                    style={[s.qtyBtn, qty === 0 && s.qtyBtnDisabled]}
                    onPress={() => handleChange(dc.maloaidc, -1, dc.soLuongSanSang)}
                    disabled={qty === 0}
                  >
                    <Icon name="minus" size={16} color={qty === 0 ? '#C1C6D4' : '#005FAF'} />
                  </TouchableOpacity>
                  <Text style={s.qtyText}>{qty}</Text>
                  <TouchableOpacity
                    style={[s.qtyBtn, qty >= dc.soLuongSanSang && s.qtyBtnDisabled]}
                    onPress={() => handleChange(dc.maloaidc, +1, dc.soLuongSanSang)}
                    disabled={qty >= dc.soLuongSanSang}
                  >
                    <Icon name="plus" size={16} color={qty >= dc.soLuongSanSang ? '#C1C6D4' : '#005FAF'} />
                  </TouchableOpacity>
                </View>
              </View>
            )
          })
        )}
      </ScrollView>

      {/* Bottom Sticky */}
      <View style={[s.bottomSticky, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={s.bottomCard}>
          <View style={s.bottomInfo}>
            <Text style={s.bottomCountText}>{totalSelected} dụng cụ đã chọn</Text>
            <Text style={s.bottomPriceText}>{formatPrice(totalEquipmentCost)}</Text>
          </View>
          <TouchableOpacity
            style={[s.addBtn, totalSelected === 0 && s.addBtnDisabled]}
            onPress={handleAdd}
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
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFF', fontFamily: 'Lexend', textTransform: 'uppercase' },
  body: { flex: 1, backgroundColor: '#F9F9FF' },
  bodyContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 140, gap: 12 },

  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 16, height: 52, borderWidth: 1, borderColor: 'rgba(193,198,212,0.3)', elevation: 2 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#111827', fontFamily: 'Lexend' },

  equipCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(193,198,212,0.2)', elevation: 2 },
  equipCardSelected: { borderColor: '#59A2FF', backgroundColor: '#F0F7FF' },
  equipInfo: { flex: 1, marginRight: 12 },
  equipName: { fontSize: 15, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  equipSport: { fontSize: 12, color: '#717783', fontFamily: 'Lexend', marginTop: 2 },
  equipPrice: { fontSize: 13, color: '#59A2FF', fontFamily: 'Lexend', marginTop: 4 },

  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EBF4FF', alignItems: 'center', justifyContent: 'center' },
  qtyBtnDisabled: { backgroundColor: '#F4F4F5' },
  qtyText: { fontSize: 18, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', minWidth: 24, textAlign: 'center' },

  bottomSticky: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.9)', padding: 16 },
  bottomCard: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 10 },
  bottomInfo: { flex: 1 },
  bottomCountText: { color: '#414752', fontSize: 12, fontWeight: '500', fontFamily: 'Lexend' },
  bottomPriceText: { color: '#005FAF', fontSize: 20, fontWeight: '800', fontFamily: 'Lexend', marginTop: 2 },
  addBtn: { backgroundColor: '#005FAF', borderRadius: 16, paddingHorizontal: 24, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  addBtnDisabled: { backgroundColor: '#A1A1AA' },
  addBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600', fontFamily: 'Lexend' },
})

