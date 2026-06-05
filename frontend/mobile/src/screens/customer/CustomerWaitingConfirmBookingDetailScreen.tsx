import React, { useState, useEffect } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  StatusBar,
  ActivityIndicator
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, CommonActions, useRoute } from '@react-navigation/native'
// 1. Nhập useBooking để lấy dữ liệu thật
import { useBooking } from '../../context/BookingContext'
import { bookingService } from '../../services/customer/booking.service'

const STATUS_MAP: Record<string, { bg: string; textColor: string; label: string }> = {
  'Đã xác nhận':    { bg: '#D1FAE5', textColor: '#065F46', label: 'Đã xác nhận' },
  'Đã hủy':         { bg: '#FFD3CE', textColor: '#93000A', label: 'Đã hủy' },
  'Hoàn thành':     { bg: '#DBEAFE', textColor: '#1E40AF', label: 'Hoàn thành' },
  'Đang thuê':      { bg: '#FFF3CD', textColor: '#856404', label: 'Đang thuê' },
}

export function CustomerWaitingConfirmBookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<any>()
  const routeBookingId = route.params?.bookingId
  
  // 2. Lấy data từ context
  const { booking } = useBooking()

  const [cancelModalVisible, setCancelModalVisible] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [successModalVisible, setSuccessModalVisible] = useState(false)
  const [countdown, setCountdown] = useState(10)

  const [loading, setLoading] = useState(false)
  const [dbBooking, setDbBooking] = useState<any>(null)

  const formatPrice = (p?: number) => p ? p.toLocaleString('vi-VN') + 'đ' : '0đ'

  useEffect(() => {
    const fetchDetail = async () => {
      if (!routeBookingId) return
      setLoading(true)
      try {
        const data = await bookingService.getDetail(routeBookingId)
        setDbBooking(data)
      } catch (err) {
        console.error('Lỗi tải chi tiết đặt lịch:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [routeBookingId])

  // Handle countdown logic for success modal
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>
    if (successModalVisible && countdown > 0) {
      timerId = setInterval(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
    } else if (successModalVisible && countdown <= 0) {
      handleReturnHome()
    }
    return () => clearInterval(timerId)
  }, [successModalVisible, countdown])

  const handleReturnHome = () => {
    setSuccessModalVisible(false)
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'CustomerHome' }],
      })
    )
  }

  const handleConfirmCancel = () => {
    setCancelModalVisible(false)
    setSuccessModalVisible(true)
    setCountdown(10) // Reset countdown
  }

  if (loading) {
    return (
      <View style={[styles.mainContainer, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    )
  }

  // Đảm bảo không bị crash nếu booking rỗng
  if (!booking && !dbBooking) return null;

  const displayData = dbBooking
    ? {
        customerName: dbBooking.khachhang?.hovaten || 'Khách hàng',
        customerPhone: dbBooking.khachhang?.sdt || '---',
        orderId: dbBooking.maphieuthue,
        fieldName: dbBooking.coso?.tencs || 'Cơ sở thể thao',
        fieldAddress: dbBooking.coso?.diachi || 'Đang cập nhật địa chỉ',
        date: dbBooking.ngaylap ? dbBooking.ngaylap.split('T')[0] : '',
        slots: (dbBooking.ct_thuesan || []).map((s: any) => ({
          courtName: s.san?.tensan || `Sân ${s.masan}`,
          time: `${String(s.giobd || '').slice(0, 5)} - ${String(s.giokt || '').slice(0, 5)}`,
        })),
        equipment: (dbBooking.ct_thuedungcu || []).reduce((acc: any[], curr: any) => {
          const name = curr.dungcu?.loaidungcu?.tenloaidc || curr.madc || 'Dụng cụ'
          const existing = acc.find(item => item.name === name)
          const qty = Number(curr.soluong ?? 1)
          const rowTotal = curr.dongiachothue * qty
          if (existing) {
            existing.quantity += qty
            existing.thanhtien += rowTotal
          } else {
            acc.push({
              name,
              quantity: qty,
              price: curr.dongiachothue,
              thanhtien: rowTotal
            })
          }
          return acc
        }, []),
        courtTotal: dbBooking.tongtienthuesan,
        equipmentTotal: dbBooking.tongtienthuedc,
        grandTotal: dbBooking.tongtienphieuthue,
        trangthai: dbBooking.trangthai,
      }
    : {
        customerName: booking.customerName || 'Khách hàng',
        customerPhone: booking.customerPhone || '---',
        orderId: booking.orderId || 'ĐANG TẠO',
        fieldName: booking.fieldName || 'Cơ sở thể thao',
        fieldAddress: booking.fieldAddress || 'Đang cập nhật địa chỉ',
        date: booking.date,
        slots: (booking.slots || []).map((s: any) => ({
          courtName: s.courtName || `Sân ${s.masan}`,
          time: s.time || `${s.giobd} - ${s.giokt}`,
        })),
        equipment: (booking.equipment || []).map((e: any) => ({
          name: e.name,
          quantity: e.quantity,
          thanhtien: e.price * e.quantity,
        })),
        courtTotal: booking.courtTotal,
        equipmentTotal: booking.equipmentTotal,
        grandTotal: booking.grandTotal,
        trangthai: 'Đã xác nhận',
      }

  const statusInfo = STATUS_MAP[displayData.trangthai] || { bg: '#FFDDB2', textColor: '#624000', label: displayData.trangthai }

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('CustomerHome' as never)}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT ĐẶT LỊCH</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Customer Info Card */}
        <View style={styles.sectionCard}>
          <View style={styles.customerHeader}>
            <View style={styles.avatarPlaceholder}>
              <Icon name="user" size={24} color="#A1A1AA" />
            </View>
            <View style={styles.customerDetails}>
              {/* Load Tên và SĐT thật */}
              <Text style={styles.customerName}>{displayData.customerName}</Text>
              <Text style={styles.customerPhone}>{displayData.customerPhone}</Text>
            </View>
          </View>
        </View>

        {/* Booking Info Card */}
        <View style={styles.sectionCard}>
          {/* Header Row */}
          <View style={styles.bookingHeaderRow}>
            <View style={styles.bookingIdBox}>
              <Text style={styles.bookingIdLabel}>MÃ LỊCH</Text>
              {/* Load mã đơn thật */}
              <Text style={styles.bookingIdValue}>#{displayData.orderId}</Text>
            </View>
            {/* ĐỔI TRẠNG THÁI: Thành Đã xác nhận & Ép màu Xanh lá bằng inline styles */}
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
              <Text style={[styles.statusBadgeText, { color: statusInfo.textColor }]}>{statusInfo.label}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Field Details */}
          <View style={styles.fieldDetailsContainer}>
            <Text style={styles.fieldTitle}>{displayData.fieldName}</Text>
            <View style={styles.addressRow}>
              <Icon name="map-pin" size={14} color="#C1C6D4" />
              <Text style={styles.addressText}>{displayData.fieldAddress}</Text>
            </View>
            <TouchableOpacity style={styles.callButton}>
              <Icon name="phone" size={18} color="#59A2FF" />
            </TouchableOpacity>
          </View>

          {/* Time Details */}
          <View style={styles.timeDetailsSection}>
            <View style={styles.timeRow}>
              <Icon name="calendar" size={16} color="#414752" />
              {/* Load ngày đặt sân */}
              <Text style={styles.timeText}>{displayData.date}</Text>
            </View>

            {/* Vòng lặp render các sân đã chọn từ data thật */}
            {displayData.slots && displayData.slots.map((slot: any, index: number) => (
              <View 
                key={index} 
                style={[
                  styles.slotDetailRow, 
                  { 
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: 12,
                    width: '100%' 
                  }
                ]}
              >
                <View style={styles.slotCourtBadge}>
                  <Text style={styles.slotCourtText}>{slot.courtName}</Text>
                </View>
                
                <View style={[styles.slotTimeBox, { flexDirection: 'row', alignItems: 'center' }]}>
                  <Icon name="clock" size={14} color="#414752" />
                  <Text style={[styles.slotTimeText, { marginLeft: 6 }]}>
                    {slot.time}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          
          {displayData.equipment && displayData.equipment.length > 0 && (
            <>
              <View style={styles.divider} />
              <View style={{ paddingVertical: 4, paddingHorizontal: 4 }}>
                <Text style={{ fontSize: 14, color: '#717783', fontWeight: '600', marginBottom: 12 }}>
                  Dụng cụ thuê
                </Text>
                
                {displayData.equipment.map((item: any, idx: number) => {
                  const itemTotal = item.thanhtien || (item.price * item.quantity);
                  
                  return (
                    <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text style={{ fontSize: 14, color: '#414752' }}>
                        {item.name} x{item.quantity}
                      </Text>
                      <Text style={{ fontSize: 14, color: '#414752', fontWeight: '600' }}>
                        {formatPrice(itemTotal)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </>
          )}

          {/* Pricing Summary */}
          <View style={styles.pricingSummarySection}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tiền thuê sân ({displayData.slots?.length || 0} sân)</Text>
              <Text style={styles.summaryValue}>{formatPrice(displayData.courtTotal)}</Text>
            </View>
            {displayData.equipmentTotal > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tiền dụng cụ</Text>
                <Text style={styles.summaryValue}>{formatPrice(displayData.equipmentTotal)}</Text>
              </View>
            )}
            <View style={[styles.summaryRow, { marginTop: 8 }]}>
              <Text style={styles.summaryTotalLabel}>Tổng thanh toán</Text>
              <Text style={styles.summaryTotalValue}>{formatPrice(displayData.grandTotal)}</Text>
            </View>
          </View>

        </View>

        {/* Payment Proof Card (Có thể ẩn nếu không cần thiết nữa) */}
        <View style={styles.sectionCard}>
          <View style={styles.proofHeader}>
            <Icon name="file-text" size={18} color="#59A2FF" />
            <Text style={styles.proofTitle}>Minh chứng thanh toán</Text>
          </View>
          <View style={styles.proofImagePlaceholder}>
            <Icon name="image" size={40} color="#A1C9FF" />
            <View style={styles.proofOverlayIcon}>
              <Icon name="eye" size={24} color="#FFFFFF" />
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Primary Action */}
      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => setCancelModalVisible(true)}
        >
          <Text style={styles.cancelButtonText}>HỦY ĐẶT LỊCH</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Modal for Cancel Reason */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={cancelModalVisible}
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bạn có thực sự muốn hủy không?</Text>
            <Text style={styles.modalSubtitle}>Vui lòng cho chúng tôi biết lý do (tùy chọn):</Text>
            
            <TextInput
              style={styles.reasonInput}
              placeholder="Nhập lý do hủy lịch..."
              placeholderTextColor="#A1A1AA"
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline
            />

            <View style={styles.modalActionRow}>
              <TouchableOpacity 
                style={styles.modalCancelBtn} 
                onPress={() => setCancelModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Giữ lại lịch</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmBtn} 
                onPress={handleConfirmCancel}
              >
                <Text style={styles.modalConfirmBtnText}>Xác nhận hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Modal for Success/Policy Info */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={successModalVisible}
        onRequestClose={handleReturnHome}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModalContent}>
            <Icon name="info" size={40} color="#59A2FF" style={{ marginBottom: 16 }} />
            <Text style={styles.policyText}>
              Sẽ được liên hệ sau ít nhất 24h. Nếu thời gian kể từ khi hủy lịch thuê sân đến lịch thuê sân nhiều hơn 3 ngày sẽ được hoàn lại 50% tiền thuê. Còn ít hơn 3 ngày thì quý khách sẽ không được hoàn tiền.
            </Text>
            
            <View style={styles.successModalActionRow}>
              <Text style={styles.timerHintText}>Tự động về trang chủ sau {countdown}s...</Text>
              <TouchableOpacity style={styles.returnHomeBtn} onPress={handleReturnHome}>
                <Text style={styles.returnHomeBtnText}>TRỞ VỀ HOME</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  customerDetails: {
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
  bookingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookingIdBox: {
    flexDirection: 'column',
  },
  bookingIdLabel: {
    fontSize: 12,
    color: '#717783',
    fontFamily: 'Lexend',
    marginBottom: 4,
  },
  bookingIdValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  statusBadge: {
    backgroundColor: '#FFDDB2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  statusBadgeText: {
    color: '#624000',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 16,
  },
  fieldDetailsContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  fieldTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#59A2FF',
    fontFamily: 'Lexend',
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 40,
  },
  addressText: {
    fontSize: 13,
    color: '#C1C6D4',
    fontFamily: 'Lexend',
    marginLeft: 6,
  },
  callButton: {
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: [{ translateY: -15 }],
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeDetailsSection: {
    backgroundColor: '#F2F3FB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeText: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
    marginLeft: 8,
    fontWeight: '500',
  },
  slotDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  slotCourtBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E2EA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
    flexShrink: 0,
    maxWidth: '50%',
  },
  slotCourtText: {
    color: '#59A2FF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Lexend',
    textAlign: 'center',
  },
  slotTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  slotTimeText: {
    color: '#414752',
    fontSize: 13,
    fontFamily: 'Lexend',
    marginLeft: 6,
  },
  pricingSummarySection: {
    paddingTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  summaryValue: {
    fontSize: 14,
    color: '#414752',
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  summaryValueGreen: {
    fontSize: 14,
    color: '#117500',
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  proofHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  proofTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    marginLeft: 8,
  },
  proofImagePlaceholder: {
    height: 140,
    backgroundColor: '#F2F3FB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E2EA',
    position: 'relative',
    overflow: 'hidden',
  },
  proofOverlayIcon: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.4)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomCta: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  cancelButton: {
    backgroundColor: '#FF4D4F',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Lexend',
  },
  
  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#717783',
    fontFamily: 'Lexend',
    marginBottom: 16,
    textAlign: 'center',
  },
  reasonInput: {
    width: '100%',
    height: 100,
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    padding: 16,
    textAlignVertical: 'top',
    fontFamily: 'Lexend',
    fontSize: 14,
    color: '#191C21',
    marginBottom: 24,
  },
  modalActionRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    color: '#414752',
    fontWeight: '600',
    fontSize: 15,
    fontFamily: 'Lexend',
  },
  modalConfirmBtn: {
    flex: 1,
    height: 48,
    backgroundColor: '#FF4D4F',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
    fontFamily: 'Lexend',
  },
  
  successModalContent: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  policyText: {
    fontSize: 15,
    color: '#191C21',
    fontFamily: 'Lexend',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  successModalActionRow: {
    width: '100%',
    alignItems: 'center',
  },
  timerHintText: {
    fontSize: 13,
    color: '#A1A1AA',
    fontFamily: 'Lexend',
    marginBottom: 12,
  },
  returnHomeBtn: {
    backgroundColor: '#005FAF',
    width: '100%',
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnHomeBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 20,
    fontFamily: 'Lexend',
  },
})
