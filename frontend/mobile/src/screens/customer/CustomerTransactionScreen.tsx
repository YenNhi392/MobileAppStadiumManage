import React, { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CommonActions, useIsFocused, useNavigation } from '@react-navigation/native'
import { bookingService } from '../../services/customer/booking.service'
import { useBooking } from '../../context/BookingContext'
import { PayQrCode } from '../../components/PayQrCode'

const ACTIVE_PAYMENT_STATUSES = ['PENDING', 'PROCESSING', 'UNDERPAID']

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
      return status || 'Chờ thanh toán'
  }
}

export function CustomerTransactionScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const isFocused = useIsFocused()
  const { booking, setBooking, setOrderId, setPayment } = useBooking()

  const [isInitializing, setIsInitializing] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [bookingStatus, setBookingStatus] = useState(booking.payment?.status ?? (booking.orderId ? 'Chưa thanh toán' : ''))
  const [timeLeft, setTimeLeft] = useState(0)

  const formatPrice = (value: number) => `${value.toLocaleString('vi-VN')}d`

  const secondsUntilExpire = useMemo(() => {
    if (!booking.payment?.expiresAt) return 0
    return Math.max(
      0,
      Math.floor((new Date(booking.payment.expiresAt).getTime() - Date.now()) / 1000),
    )
  }, [booking.payment?.expiresAt])

  useEffect(() => {
    setTimeLeft(secondsUntilExpire)
  }, [secondsUntilExpire])

  useEffect(() => {
    if (!isFocused || !booking.payment?.expiresAt) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [isFocused, booking.payment?.expiresAt])

  const navigateSuccess = (bookingId?: string | null) => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'CustomerTransactionSuccess' as never, params: { bookingId } as never }],
      }),
    )
  }

  const applyStatus = (status: {
    paymentRef?: string
    bookingId?: string | null
    bookingStatus: string
    payment: any
  }) => {
    if (status.bookingId) {
      setOrderId(status.bookingId)
    } else if (status.paymentRef) {
      setOrderId(status.paymentRef)
    }
    if (status.payment) {
      setPayment(status.payment)
    }
    setBookingStatus(status.bookingStatus)

    if (status.bookingStatus === 'Đã xác nhận' || status.payment?.status === 'PAID') {
      if (status.bookingId) {
        setOrderId(status.bookingId)
      }
      navigateSuccess(status.bookingId)
    }
  }

  const hydratePayment = async () => {
    if (booking.orderId) {
      const status = await bookingService.getPaymentStatus(booking.orderId, true)
      applyStatus(status)
      return
    }

    const created = await bookingService.createBooking({
      macs: booking.macs,
      ngaylap: booking.date,
      ghichu: booking.note,
      slots: booking.slots.map((slot: any) => ({
        masan: slot.masan || slot.courtId,
        giobd: slot.giobd,
        giokt: slot.giokt,
        thanhtien: slot.price,
      })),
      equipment: booking.equipment.map((item: any) => ({
        maloaidc: item.maloaidc || '',
        soluong: item.quantity,
        dongiachothue: item.dongiachothue || item.price,
        thanhtien: item.price * item.quantity,
      })),
    })

    const createdDiscountAmount = Number(created.tonggiamgia ?? 0)
    setOrderId(created.paymentRef || created.maphieuthue)
    setPayment(created.payment)
    setBooking(prev => ({
      ...prev,
      orderId: created.paymentRef || created.maphieuthue,
      payment: created.payment,
      courtTotal: Number(created.tongtienthuesan ?? prev.courtTotal) + createdDiscountAmount,
      equipmentTotal: Number(created.tongtienthuedc ?? prev.equipmentTotal),
      grandTotal: Number(created.tongtienphieuthue ?? created.payment?.amount ?? prev.grandTotal),
      discountAmount: createdDiscountAmount,
      discountRate: Number(created.tilegiamgia ?? 0),
      discountRankName: created.tenhangkhachhang ?? '',
    }))
    setBookingStatus(created.trangthai)
  }

  useEffect(() => {
    if (!isFocused) return
    let cancelled = false

    const run = async () => {
      if (!booking.slots?.length) {
        Alert.alert('Lỗi', 'Không có thông tin đặt sân.')
        navigation.goBack()
        return
      }

      setIsInitializing(true)
      try {
        await hydratePayment()
      } catch (error: any) {
        if (!cancelled) {
          Alert.alert(
            'Không thể tạo thanh toán',
            error?.response?.data?.message || error?.message || 'Vui lòng thử lại.',
          )
          navigation.goBack()
        }
      } finally {
        if (!cancelled) setIsInitializing(false)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [isFocused])

  useEffect(() => {
    if (!isFocused || !booking.orderId || !booking.payment) return
    if (!ACTIVE_PAYMENT_STATUSES.includes(booking.payment.status)) return

    const timer = setInterval(async () => {
      try {
        const status = await bookingService.getPaymentStatus(booking.orderId, true)
        applyStatus(status)
      } catch {}
    }, 5000)

    return () => clearInterval(timer)
  }, [isFocused, booking.orderId, booking.payment?.status])

  const handleRecreatePayment = async () => {
    if (!booking.orderId) return
    setIsRefreshing(true)
    try {
      const status = await bookingService.recreatePayment(booking.orderId)
      setOrderId(status.bookingId || booking.orderId)
      setPayment(status.payment)
      setBookingStatus(status.bookingStatus)
    } catch (error: any) {
      Alert.alert('Lỗi', error?.response?.data?.message || error?.message || 'Không thể tạo mã mới.')
    } finally {
      setIsRefreshing(false)
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0')
    const remain = (seconds % 60).toString().padStart(2, '0')
    return `${minutes}:${remain}`
  }

  const paymentExpired = !!booking.payment && !ACTIVE_PAYMENT_STATUSES.includes(booking.payment.status)
  const discountAmount = Number(booking.discountAmount ?? 0)
  const payableAmount = Number(booking.payment?.amount ?? booking.grandTotal ?? 0)
  const discountLabel = booking.discountRankName
    ? `Chiết khấu ${booking.discountRankName}${booking.discountRate ? ` (${booking.discountRate}%)` : ''}`
    : `Chiết khấu hạng${booking.discountRate ? ` (${booking.discountRate}%)` : ''}`

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Thông tin lịch đặt</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Khách hàng</Text>
            <Text style={styles.infoValueBold}>{booking.customerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Số điện thoại</Text>
            <Text style={styles.infoValueBold}>{booking.customerPhone}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoValueBold}>Ngày</Text>
            <Text style={styles.infoValueBold}>{booking.date}</Text>
          </View>

          <View style={styles.slotList}>
            {booking.slots.map((slot, index) => (
              <View key={index} style={styles.slotItem}>
                <Text style={styles.slotText}>{slot.courtName}</Text>
                <Text style={styles.slotText}>{slot.time}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tiền sân</Text>
            <Text style={styles.infoValueBold}>{formatPrice(booking.courtTotal)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dụng cụ</Text>
            <Text style={styles.infoValueBold}>{formatPrice(booking.equipmentTotal)}</Text>
          </View>
          {discountAmount > 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{discountLabel}</Text>
              <Text style={styles.discountValue}>-{formatPrice(discountAmount)}</Text>
            </View>
          )}
          <View style={[styles.infoRow, { marginTop: 12 }]}>
            <Text style={styles.totalLabel}>Cần thanh toán</Text>
            <Text style={styles.totalValue}>{formatPrice(payableAmount)}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.paymentHeaderRow}>
            <Text style={styles.sectionTitle}>Mã QR thanh toán</Text>
            <View
              style={[
                styles.statusBadge,
                paymentExpired ? styles.statusBadgeExpired : styles.statusBadgePending,
              ]}>
              <Text
                style={[
                  styles.statusBadgeText,
                  paymentExpired ? styles.statusTextExpired : styles.statusTextPending,
                ]}>
                {getPaymentStatusLabel(booking.payment?.status || bookingStatus)}
              </Text>
            </View>
          </View>

          {isInitializing ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#59A2FF" />
              <Text style={styles.loadingText}>Đang tạo mã thanh toán...</Text>
            </View>
          ) : booking.payment ? (
            <>
              <View style={styles.qrCard}>
                <PayQrCode value={booking.payment.qrCode} size={240} />
              </View>

              <Text style={styles.timerText}>
                {paymentExpired ? 'Mã thanh toán đã hết hạn hoặc đã đóng.' : `Giữ chỗ trong: ${formatTime(timeLeft)}`}
              </Text>
              <Text style={styles.pollingText}>Tự động cập nhật trạng thái mỗi 5 giây.</Text>

              <View style={styles.bankInfoBox}>
                <View style={styles.bankInfoItem}>
                  <Text style={styles.bankInfoLabel}>Chủ tài khoản</Text>
                  <Text style={styles.bankInfoValue}>CAO DANG KHOI</Text>
                </View>
                <View style={styles.bankInfoItem}>
                  <Text style={styles.bankInfoLabel}>Số tài khoản</Text>
                  <Text style={styles.bankInfoValue}>2042 5621</Text>
                </View>
                <View style={styles.bankInfoItem}>
                  <Text style={styles.bankInfoLabel}>Ngân hàng</Text>
                  <Text style={styles.bankInfoValue}>ACB</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.helperText}>Chưa tạo được mã thanh toán.</Text>
          )}
        </View>
      </ScrollView>

      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        {booking.payment && ACTIVE_PAYMENT_STATUSES.includes(booking.payment.status) ? (
          <View />
        ) : (
          <>
            <TouchableOpacity
              style={[styles.primaryButton, isRefreshing && { opacity: 0.7 }]}
              onPress={handleRecreatePayment}
              disabled={isRefreshing}>
              {isRefreshing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>TẠO MÃ MỚI</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() =>
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'CustomerHome' as never }],
                  }),
                )
              }>
              <Text style={styles.secondaryButtonText}>VỀ TRANG CHỦ</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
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
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 16,
    fontFamily: 'Lexend',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  infoValueBold: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 12,
  },
  slotList: {
    marginTop: 8,
    gap: 8,
  },
  slotItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F2F3FB',
    padding: 12,
    borderRadius: 8,
  },
  slotText: {
    fontSize: 14,
    color: '#191C21',
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  discountValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#117500',
    fontFamily: 'Lexend',
  },
  paymentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusBadgePending: {
    backgroundColor: '#FFF3CD',
  },
  statusBadgeExpired: {
    backgroundColor: '#FFE3E3',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Lexend',
  },
  statusTextPending: {
    color: '#8A5A00',
  },
  statusTextExpired: {
    color: '#B42318',
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  qrCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
  },
  timerText: {
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#59A2FF',
    marginTop: 16,
    textAlign: 'center',
  },
  pollingText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 13,
    color: '#717783',
    fontFamily: 'Lexend',
  },
  bankInfoBox: {
    backgroundColor: '#F2F3FB',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    gap: 12,
  },
  bankInfoItem: {
    gap: 4,
  },
  bankInfoLabel: {
    fontSize: 13,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  bankInfoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  helperText: {
    marginTop: 16,
    fontSize: 14,
    color: '#414752',
    lineHeight: 20,
    fontFamily: 'Lexend',
  },
  bottomCta: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Lexend',
  },
  secondaryButton: {
    backgroundColor: '#EAF2FF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#005FAF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Lexend',
  },
})
