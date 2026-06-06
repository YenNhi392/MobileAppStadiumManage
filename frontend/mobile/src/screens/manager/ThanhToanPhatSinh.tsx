import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native'
import {
  ExtraFeePayment,
  managerHoatDongService,
} from '../../services/manager/hoatdong.service'
import { PayQrCode } from '../../components/PayQrCode'

const ACTIVE_PAYMENT_STATUSES = ['PENDING', 'PROCESSING', 'UNDERPAID']

const fmtVND = (value: number) => `${Number(value || 0).toLocaleString('vi-VN')} đ`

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

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')
  const remain = (seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remain}`
}

const ThanhToanPhatSinh: React.FC = () => {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const isFocused = useIsFocused()
  const { invoiceId, tongPhatSinh, phatSinhItems = [], customerName, customerPhone } = route.params || {}

  const [submitting, setSubmitting] = useState(false)
  const [isInitializingPayment, setIsInitializingPayment] = useState(false)
  const [isRefreshingPayment, setIsRefreshingPayment] = useState(false)
  const [payment, setPayment] = useState<ExtraFeePayment | null>(null)
  const [paymentStatus, setPaymentStatus] = useState('Chờ thanh toán')
  const [timeLeft, setTimeLeft] = useState(0)
  const handledPaidRef = useRef(false)

  const costItems: { label: string; value: number }[] = phatSinhItems
  const totalCost =
    typeof tongPhatSinh === 'number'
      ? tongPhatSinh
      : costItems.reduce((sum, item) => sum + Number(item.value || 0), 0)

  const secondsUntilExpire = useMemo(() => {
    if (!payment?.expiresAt) return 0
    return Math.max(
      0,
      Math.floor((new Date(payment.expiresAt).getTime() - Date.now()) / 1000),
    )
  }, [payment?.expiresAt])

  useEffect(() => {
    setTimeLeft(secondsUntilExpire)
  }, [secondsUntilExpire])

  useEffect(() => {
    if (!isFocused || !payment?.expiresAt) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [isFocused, payment?.expiresAt])

  const finishSuccess = () => {
    if (handledPaidRef.current) return
    handledPaidRef.current = true
    Alert.alert('Thành công', 'Đã thanh toán phát sinh thành công!', [
      {
        text: 'OK',
        onPress: () =>
          navigation.navigate('InvoiceDetail', {
            invoiceId,
            flowType: 'COMPLETED',
            hasEquipment: true,
            hasExtraFee: true,
            returnToActivityOnBack: true,
          }),
      },
    ])
  }

  const applyPaymentStatus = (status: { bookingStatus: string; payment: ExtraFeePayment | null }) => {
    setPaymentStatus(status.bookingStatus)
    if (status.payment) {
      setPayment(status.payment)
    }
    if (status.payment?.status === 'PAID') {
      finishSuccess()
    }
  }

  useEffect(() => {
    if (!isFocused || !invoiceId || totalCost <= 0) return
    let cancelled = false

    const run = async () => {
      setIsInitializingPayment(true)
      try {
        const status = await managerHoatDongService.taoThanhToanPhatSinh(invoiceId, totalCost)
        if (!cancelled) applyPaymentStatus(status)
      } catch (error: any) {
        if (!cancelled) {
          Alert.alert(
            'Không thể tạo thanh toán',
            error?.response?.data?.message || error?.message || 'Vui lòng thử lại.',
          )
        }
      } finally {
        if (!cancelled) setIsInitializingPayment(false)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [isFocused, invoiceId, totalCost])

  useEffect(() => {
    if (!isFocused || !invoiceId || !payment) return
    if (!ACTIVE_PAYMENT_STATUSES.includes(payment.status)) return

    const timer = setInterval(async () => {
      try {
        const status = await managerHoatDongService.getTrangThaiThanhToanPhatSinh(invoiceId, true)
        applyPaymentStatus(status)
      } catch {}
    }, 5000)

    return () => clearInterval(timer)
  }, [isFocused, invoiceId, payment?.status])

  const handleRecreatePayment = async () => {
    if (!invoiceId || totalCost <= 0) return
    setIsRefreshingPayment(true)
    try {
      const status = await managerHoatDongService.taoLaiThanhToanPhatSinh(invoiceId, totalCost)
      handledPaidRef.current = false
      applyPaymentStatus(status)
    } catch (error: any) {
      Alert.alert('Lỗi', error?.response?.data?.message || error?.message || 'Không thể tạo mã mới.')
    } finally {
      setIsRefreshingPayment(false)
    }
  }

  const handleConfirmPayment = async () => {
    if (!invoiceId) {
      Alert.alert('Lỗi', 'Thiếu mã phiếu thuê.')
      return
    }

    setSubmitting(true)
    try {
      const success = await managerHoatDongService.thanhToanPhatSinh(invoiceId, totalCost)
      if (!success) {
        Alert.alert('Lỗi', 'Không thể thanh toán phát sinh.')
        return
      }
      finishSuccess()
    } catch {
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi thanh toán.')
    } finally {
      setSubmitting(false)
    }
  }

  const paymentClosed = !!payment && !ACTIVE_PAYMENT_STATUSES.includes(payment.status)
  const paymentPaid = payment?.status === 'PAID'

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN PHÁT SINH</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>THÔNG TIN KHÁCH HÀNG</Text>
          <View style={styles.personCard}>
            <View style={styles.personAvatar}>
              <Icon name="user" size={22} color="#59A2FF" />
            </View>
            <View>
              <Text style={styles.personName}>{customerName || 'Khách hàng'}</Text>
              <Text style={styles.personSub}>{customerPhone || '---'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionWrapper}>
          <Text style={styles.costTitle}>Chi phí phát sinh</Text>
          <View style={styles.costCard}>
            {costItems.length === 0 ? (
              <View style={styles.costRow}>
                <Text style={styles.costLabel}>Không có khoản phát sinh</Text>
                <Text style={styles.costAmount}>0 đ</Text>
              </View>
            ) : (
              costItems.map((item, index) => (
                <View key={index} style={styles.costRow}>
                  <Text style={styles.costLabel}>{item.label}</Text>
                  <Text style={styles.costAmount}>{fmtVND(item.value)}</Text>
                </View>
              ))
            )}
            <View style={styles.costDivider} />
            <View style={styles.costRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalAmount}>{fmtVND(totalCost)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>THANH TOÁN QUA QR</Text>
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeaderRow}>
              <Text style={styles.paymentTitle}>Mã QR thanh toán</Text>
              <View
                style={[
                  styles.statusBadge,
                  paymentPaid
                    ? styles.statusBadgePaid
                    : paymentClosed
                    ? styles.statusBadgeClosed
                    : styles.statusBadgePending,
                ]}>
                <Text
                  style={[
                    styles.statusBadgeText,
                    paymentPaid
                      ? styles.statusTextPaid
                      : paymentClosed
                      ? styles.statusTextClosed
                      : styles.statusTextPending,
                  ]}>
                  {getPaymentStatusLabel(payment?.status || paymentStatus)}
                </Text>
              </View>
            </View>

            {isInitializingPayment ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#59A2FF" />
                <Text style={styles.loadingText}>Đang tạo mã thanh toán...</Text>
              </View>
            ) : payment ? (
              <>
                <View style={styles.qrCard}>
                  <PayQrCode value={payment.qrCode} size={220} />
                </View>
                <Text style={styles.timerText}>
                  {paymentClosed
                    ? 'Mã thanh toán đã hết hạn hoặc đã đóng.'
                    : `Thời gian còn lại: ${formatTime(timeLeft)}`}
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
              <Text style={styles.noteText}>
                Chưa tạo được mã thanh toán phát sinh. Bạn vẫn có thể xác nhận nếu khách đã thanh toán trực tiếp tại quầy.
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBtnContainer}>
        {paymentClosed && !paymentPaid ? (
          <TouchableOpacity
            style={[styles.secondaryBtn, isRefreshingPayment && { opacity: 0.6 }]}
            activeOpacity={0.8}
            onPress={handleRecreatePayment}
            disabled={isRefreshingPayment}>
            {isRefreshingPayment ? (
              <ActivityIndicator color="#005FAF" />
            ) : (
              <Text style={styles.secondaryBtnText}>TẠO MÃ THANH TOÁN MỚI</Text>
            )}
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={[styles.confirmBtn, submitting && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleConfirmPayment}
          disabled={submitting || paymentPaid}>
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.confirmBtnText}>XÁC NHẬN ĐÃ THU TẠI QUẦY</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 120 },
  sectionWrapper: { marginBottom: 24 },
  sectionLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#717783', marginBottom: 12, letterSpacing: 1 },
  personCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB', gap: 12 },
  personAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E0E2EA', justifyContent: 'center', alignItems: 'center' },
  personName: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21' },
  personSub: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783', marginTop: 2 },
  costTitle: { fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21', marginBottom: 16 },
  costCard: { gap: 12 },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  costLabel: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752', flex: 1, paddingRight: 12 },
  costAmount: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#191C21' },
  costDivider: { height: 1, backgroundColor: '#E0E2EA', marginVertical: 4 },
  totalLabel: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21' },
  totalAmount: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#59A2FF' },
  paymentCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#D1D5DB' },
  paymentHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 },
  paymentTitle: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21', flex: 1 },
  statusBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  statusBadgePending: { backgroundColor: '#FFF3CD' },
  statusBadgeClosed: { backgroundColor: '#FFE3E3' },
  statusBadgePaid: { backgroundColor: '#DFF7E8' },
  statusBadgeText: { fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  statusTextPending: { color: '#8A5A00' },
  statusTextClosed: { color: '#B42318' },
  statusTextPaid: { color: '#067647' },
  loadingBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 24, gap: 12 },
  loadingText: { fontSize: 14, color: '#414752', fontFamily: 'Plus Jakarta Sans' },
  qrCard: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#E0E2EA' },
  timerText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#59A2FF', marginTop: 16, textAlign: 'center' },
  pollingText: { marginTop: 8, textAlign: 'center', fontSize: 13, color: '#717783', fontFamily: 'Plus Jakarta Sans' },
  bankInfoBox: { backgroundColor: '#F2F3FB', borderRadius: 16, padding: 16, marginTop: 16, gap: 12 },
  bankInfoItem: { gap: 4 },
  bankInfoLabel: { fontSize: 13, color: '#414752', fontFamily: 'Plus Jakarta Sans' },
  bankInfoValue: { fontSize: 15, fontWeight: '700', color: '#191C21', fontFamily: 'Plus Jakarta Sans' },
  noteText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#414752', lineHeight: 22 },
  bottomBtnContainer: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 32 : 20, paddingTop: 12, backgroundColor: 'white', gap: 12 },
  confirmBtn: { backgroundColor: '#005FAF', borderRadius: 9999, minHeight: 56, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  confirmBtnText: { color: 'white', fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase', textAlign: 'center' },
  secondaryBtn: { backgroundColor: '#EAF2FF', borderRadius: 9999, minHeight: 52, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  secondaryBtnText: { color: '#005FAF', fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textAlign: 'center' },
})

export default ThanhToanPhatSinh
