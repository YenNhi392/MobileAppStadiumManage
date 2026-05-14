import React, { useState, useEffect } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'
import { bookingService, BookingDetail } from '../../services/customer/booking.service'

type BookingDetailRouteProp = RouteProp<CustomerHomeStackParamList, 'BookingDetail'>

const STATUS_MAP: Record<string, { bg: string; textColor: string; label: string }> = {
  'Đã xác nhận':    { bg: '#D1FAE5', textColor: '#065F46', label: 'Đã xác nhận' },
  'Đã hủy':         { bg: '#FFD3CE', textColor: '#93000A', label: 'Đã hủy' },
  'Hoàn thành':     { bg: '#DBEAFE', textColor: '#1E40AF', label: 'Hoàn thành' },
}

const formatPrice = (p: number) => p?.toLocaleString('vi-VN') + 'đ'

export function BookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<BookingDetailRouteProp>()
  
  const bookingId = route.params?.bookingId
  const [booking, setBooking] = useState<BookingDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCanceling, setIsCanceling] = useState(false)

  useEffect(() => {
    const loadDetail = async () => {
      try {
        const data = await bookingService.getDetail(bookingId)
        setBooking(data)
      } catch (err) {
        console.error('Lỗi tải chi tiết phiếu thuê:', err)
        Alert.alert('Lỗi', 'Không thể tải thông tin đặt sân.')
      } finally {
        setIsLoading(false)
      }
    }
    if (bookingId) loadDetail()
  }, [bookingId])

  const handleCancel = () => {
    Alert.alert(
      'Hủy đặt sân',
      'Bạn có chắc muốn hủy lịch đặt này không?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy đặt',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsCanceling(true)
              await bookingService.cancelBooking(bookingId)
              Alert.alert('Thành công', 'Đã hủy lịch đặt sân.', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ])
            } catch (err: any) {
              Alert.alert('Thất bại', err?.response?.data?.message || 'Không thể hủy. Vui lòng thử lại.')
            } finally {
              setIsCanceling(false)
            }
          }
        }
      ]
    )
  }

  const statusInfo = booking ? (STATUS_MAP[booking.trangthai] || { bg: '#F4F4F5', textColor: '#414752', label: booking.trangthai }) : null
  const ct = booking?.ct_thuesan?.[0]
  const canCancel = booking && booking.trangthai !== 'Đã hủy' && booking.trangthai !== 'Hoàn thành'
    && booking.ngaylap >= new Date().toISOString().slice(0, 10)

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT ĐẶT LỊCH</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FA' }}>
          <ActivityIndicator size="large" color="#59A2FF" />
        </View>
      ) : !booking ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FA' }}>
          <Icon name="alert-circle" size={48} color="#C1C6D4" />
          <Text style={{ color: '#717783', fontFamily: 'Lexend', marginTop: 12 }}>Không tìm thấy phiếu thuê</Text>
        </View>
      ) : (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

          {/* Booking Info Card */}
          <View style={styles.bookingCard}>
            {/* ID & Status */}
            <View style={styles.bookingHeader}>
              <View>
                <Text style={styles.bookingLabel}>MÃ LỊCH</Text>
                <Text style={styles.bookingIdValue}>{booking.maphieuthue}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusInfo!.bg }]}>
                <Text style={[styles.statusText, { color: statusInfo!.textColor }]}>{statusInfo!.label}</Text>
              </View>
            </View>

            <View style={styles.separator} />

            {/* Field Details */}
            <View style={styles.fieldSection}>
              <View style={styles.fieldInfo}>
                <Text style={styles.fieldName}>{booking.coso?.tencs || '---'}</Text>
                <View style={styles.addressRow}>
                  <Icon name="map-pin" size={14} color="#C1C6D4" />
                  <Text style={styles.addressText}>{booking.coso?.diachi || '---'}</Text>
                </View>
                {booking.coso?.hotline && (
                  <View style={[styles.addressRow, { marginTop: 4 }]}>
                    <Icon name="phone" size={14} color="#C1C6D4" />
                    <Text style={styles.addressText}>{booking.coso.hotline}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Time Details */}
            {ct && (
              <View style={styles.timeSection}>
                <View style={styles.dateRow}>
                  <Icon name="calendar" size={16} color="#414752" />
                  <Text style={styles.dateText}>{booking.ngaylap}</Text>
                </View>
                
                <View style={styles.courtRow}>
                  <View style={styles.courtTag}>
                    <Text style={styles.courtTagText}>{ct.san?.tensan || ct.masan}</Text>
                  </View>
                  <View style={styles.timeDetail}>
                    <Icon name="clock" size={14} color="#414752" />
                    <Text style={styles.timeDetailText}>
                      {ct.giobd?.slice(0, 5)} - {ct.giokt?.slice(0, 5)}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Dụng cụ */}
            {booking.ct_thuedungcu?.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text style={{ fontFamily: 'Lexend', fontWeight: '700', fontSize: 14, color: '#191C21', marginBottom: 8 }}>
                  Dụng cụ thuê
                </Text>
                {booking.ct_thuedungcu.map((dc, idx) => (
                  <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{ fontFamily: 'Lexend', fontSize: 13, color: '#414752' }}>
                      {dc.dungcu?.loaidungcu?.tenloaidc || dc.madc}
                    </Text>
                    <Text style={{ fontFamily: 'Lexend', fontSize: 13, color: '#414752' }}>
                      {formatPrice(dc.dongiachothue)}/h
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Pricing Details */}
            <View style={styles.pricingSection}>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Tiền thuê sân</Text>
                <Text style={styles.pricingValue}>{formatPrice(booking.tongtienthuesan)}</Text>
              </View>
              {booking.tongtienthuedc > 0 && (
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Tiền thuê dụng cụ</Text>
                  <Text style={styles.pricingValue}>{formatPrice(booking.tongtienthuedc)}</Text>
                </View>
              )}
              
              <View style={[styles.pricingRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>TỔNG CỘNG</Text>
                <Text style={styles.totalValue}>{formatPrice(booking.tongtienphieuthue)}</Text>
              </View>
            </View>

            {/* Nút Hủy */}
            {canCancel && (
              <TouchableOpacity
                style={{ marginTop: 16, backgroundColor: '#FFD3CE', borderRadius: 12, paddingVertical: 14, alignItems: 'center' }}
                onPress={handleCancel}
                disabled={isCanceling}
              >
                {isCanceling ? (
                  <ActivityIndicator color="#93000A" />
                ) : (
                  <Text style={{ color: '#93000A', fontFamily: 'Lexend', fontWeight: '700', fontSize: 15 }}>
                    HỦY ĐẶT SÂN
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>

        </ScrollView>
      )}
    </View>
  )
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
    paddingBottom: 40,
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    fontFamily: 'Lexend',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  customerAvatarBorder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#EBF4FF',
    padding: 2,
    marginRight: 12,
  },
  customerAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  customerInfo: {
    justifyContent: 'center',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 14,
    color: '#717783',
    fontFamily: 'Lexend',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookingLabel: {
    fontSize: 12,
    color: '#717783',
    fontFamily: 'Lexend',
    marginBottom: 4,
  },
  bookingIdValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 16,
  },
  fieldSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  fieldInfo: {
    flex: 1,
    paddingRight: 16,
  },
  fieldName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#005FAF',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 13,
    color: '#717783',
    marginLeft: 6,
    flex: 1,
    fontFamily: 'Lexend',
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#005FAF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#005FAF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  timeSection: {
    backgroundColor: '#F2F3FB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#414752',
    marginLeft: 8,
    fontFamily: 'Lexend',
  },
  courtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  courtTag: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBF4FF',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 1,
  },
  courtTagText: {
    color: '#005FAF',
    fontWeight: '600',
    fontSize: 13,
    fontFamily: 'Lexend',
  },
  timeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  timeDetailText: {
    fontSize: 13,
    color: '#414752',
    marginLeft: 6,
    fontFamily: 'Lexend',
  },
  pricingSection: {
    paddingTop: 8,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pricingLabel: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  pricingValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#414752',
    fontFamily: 'Lexend',
  },
  discountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#117500',
    fontFamily: 'Lexend',
  },
  totalRow: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#005FAF',
    fontFamily: 'Lexend',
  },
})
