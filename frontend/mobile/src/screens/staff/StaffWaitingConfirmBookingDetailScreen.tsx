import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'
import { managerDoanhThuService } from '../../services/manager/doanhthu.service'

const STATUS_MAP: Record<string, { bg: string; textColor: string; label: string }> = {
  'Đã xác nhận': { bg: '#D1FAE5', textColor: '#065F46', label: 'Đã xác nhận' },
  'Chưa thanh toán': { bg: '#FFF3CD', textColor: '#856404', label: 'Chưa thanh toán' },
  'Đã hủy': { bg: '#FFD3CE', textColor: '#93000A', label: 'Đã hủy' },
  'Đang thuê': { bg: '#DBEAFE', textColor: '#1E40AF', label: 'Đang thuê' },
  'Đã thanh toán': { bg: '#D1FAE5', textColor: '#065F46', label: 'Đã thanh toán' },
}

function getPaymentStatusLabel(status?: string) {
  switch (status) {
    case 'PAID':
      return 'Đã thanh toán'
    case 'PENDING':
    case 'PROCESSING':
    case 'UNDERPAID':
      return 'Chờ thanh toán'
    case 'CANCELLED':
      return 'Đã hủy'
    case 'EXPIRED':
      return 'Hết hạn thanh toán'
    case 'FAILED':
      return 'Thanh toán thất bại'
    default:
      return status || '---'
  }
}

export function StaffWaitingConfirmBookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<any>()
  const { booking } = useBooking()
  const bookingId = route.params?.bookingId || booking.orderId

  const [loading, setLoading] = useState(false)
  const [dbBooking, setDbBooking] = useState<any>(null)

  const formatPrice = (value?: number) =>
    value ? `${value.toLocaleString('vi-VN')}đ` : '0đ'

  useEffect(() => {
    const fetchDetail = async () => {
      if (!bookingId) return
      setLoading(true)
      try {
        const data = await managerDoanhThuService.getHoaDonDetail(bookingId)
        setDbBooking(data)
      } catch (error) {
        console.error('Lỗi tải chi tiết hóa đơn phía nhân viên:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [bookingId])

  const displayData = dbBooking
    ? {
        orderId: dbBooking.maphieuthue,
        customerName: dbBooking.khachhang?.hovaten || booking.customerName,
        customerPhone: dbBooking.khachhang?.sdt || booking.customerPhone,
        fieldName: dbBooking.coso?.tencs || booking.fieldName,
        fieldAddress: dbBooking.coso?.diachi || booking.fieldAddress,
        date: dbBooking.ngaylap ? String(dbBooking.ngaylap).split('T')[0] : booking.date,
        slots: (dbBooking.ct_thuesan || []).map((slot: any) => ({
          courtName: slot.san?.tensan || `Sân ${slot.masan}`,
          time: `${String(slot.giobd || '').slice(0, 5)} - ${String(slot.giokt || '').slice(0, 5)}`,
        })),
        courtTotal: dbBooking.tongtienthuesan,
        equipmentTotal: dbBooking.tongtienthuedc,
        grandTotal: dbBooking.tongtienphieuthue,
        trangthai: dbBooking.trangthai,
        paymentStatus: dbBooking.payments?.[0]?.status || booking.payment?.status || '---',
      }
    : {
        orderId: booking.orderId,
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        fieldName: booking.fieldName,
        fieldAddress: booking.fieldAddress,
        date: booking.date,
        slots: booking.slots.map((slot) => ({
          courtName: slot.courtName,
          time: slot.time,
        })),
        courtTotal: booking.courtTotal,
        equipmentTotal: booking.equipmentTotal,
        grandTotal: booking.grandTotal,
        trangthai: booking.payment?.status === 'PAID' ? 'Đã xác nhận' : 'Chưa thanh toán',
        paymentStatus: booking.payment?.status || '---',
      }

  const statusInfo =
    STATUS_MAP[displayData.trangthai] || { bg: '#FFDDB2', textColor: '#624000', label: displayData.trangthai }

  if (loading) {
    return (
      <View style={[styles.mainContainer, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    )
  }

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT ĐẶT LỊCH</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionCard}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.bookingIdLabel}>Mã lịch</Text>
              <Text style={styles.bookingIdValue}>#{displayData.orderId || '---'}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
              <Text style={[styles.statusBadgeText, { color: statusInfo.textColor }]}>{statusInfo.label}</Text>
            </View>
          </View>

          <View style={styles.divider} />
          <Text style={styles.customerName}>{displayData.customerName || 'Khách hàng'}</Text>
          <Text style={styles.customerPhone}>{displayData.customerPhone || '---'}</Text>
          <Text style={styles.fieldName}>{displayData.fieldName || 'Cơ sở thể thao'}</Text>
          <Text style={styles.fieldAddress}>{displayData.fieldAddress || '---'}</Text>
          <Text style={styles.dateText}>Ngày thuê: {displayData.date || '---'}</Text>

          <View style={styles.slotList}>
            {displayData.slots.map((slot: any, index: number) => (
              <View key={index} style={styles.slotItem}>
                <Text style={styles.slotText}>{slot.courtName}</Text>
                <Text style={styles.slotText}>{slot.time}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />
          <View style={styles.lineRow}>
            <Text style={styles.lineLabel}>Tiền sân</Text>
            <Text style={styles.lineValue}>{formatPrice(displayData.courtTotal)}</Text>
          </View>
          <View style={styles.lineRow}>
            <Text style={styles.lineLabel}>Dụng cụ</Text>
            <Text style={styles.lineValue}>{formatPrice(displayData.equipmentTotal)}</Text>
          </View>
          <View style={styles.lineRow}>
            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
            <Text style={styles.totalValue}>{formatPrice(displayData.grandTotal)}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.paymentHeader}>
            <Icon name="credit-card" size={18} color="#59A2FF" />
            <Text style={styles.paymentTitle}>Thanh toán</Text>
          </View>
          <Text style={styles.paymentText}>Trạng thái thanh toán: {getPaymentStatusLabel(displayData.paymentStatus)}</Text>
        </View>
      </ScrollView>

      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity style={styles.backCta} onPress={() => navigation.goBack()}>
          <Text style={styles.backCtaText}>QUAY LẠI</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#59A2FF' },
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
  },
  headerRightPlaceholder: { width: 40 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bookingIdLabel: { fontSize: 12, color: '#717783', fontFamily: 'Lexend' },
  bookingIdValue: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  statusBadgeText: { fontSize: 13, fontWeight: '600', fontFamily: 'Lexend' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 16 },
  customerName: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  customerPhone: { fontSize: 14, color: '#717783', fontFamily: 'Lexend', marginTop: 4 },
  fieldName: { fontSize: 16, fontWeight: '700', color: '#59A2FF', fontFamily: 'Lexend', marginTop: 16 },
  fieldAddress: { fontSize: 13, color: '#414752', fontFamily: 'Lexend', marginTop: 6 },
  dateText: { fontSize: 14, color: '#414752', fontFamily: 'Lexend', marginTop: 12 },
  slotList: { gap: 8, marginTop: 16 },
  slotItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F2F3FB',
    padding: 12,
    borderRadius: 8,
  },
  slotText: { fontSize: 14, color: '#191C21', fontFamily: 'Lexend' },
  lineRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  lineLabel: { fontSize: 14, color: '#414752', fontFamily: 'Lexend' },
  lineValue: { fontSize: 14, color: '#191C21', fontFamily: 'Lexend', fontWeight: '600' },
  totalLabel: { fontSize: 15, color: '#191C21', fontFamily: 'Lexend', fontWeight: '700' },
  totalValue: { fontSize: 18, color: '#59A2FF', fontFamily: 'Lexend', fontWeight: '700' },
  paymentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  paymentTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  paymentText: { fontSize: 14, color: '#191C21', fontFamily: 'Lexend', fontWeight: '600' },
  paymentHint: { fontSize: 13, color: '#717783', lineHeight: 20, fontFamily: 'Lexend', marginTop: 8 },
  bottomCta: { backgroundColor: '#FFFFFF', paddingTop: 16, paddingHorizontal: 20 },
  backCta: { backgroundColor: '#005FAF', borderRadius: 16, height: 54, alignItems: 'center', justifyContent: 'center' },
  backCtaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', fontFamily: 'Lexend' },
})
