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
  StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, CommonActions } from '@react-navigation/native'

export function CustomerWaitingConfirmBookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()

  const [cancelModalVisible, setCancelModalVisible] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [successModalVisible, setSuccessModalVisible] = useState(false)
  const [countdown, setCountdown] = useState(10)

  // Handle countdown logic for success modal
  useEffect(() => {
    let timerId: NodeJS.Timeout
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
    // Logic to submit cancellation reason to backend would go here
    setCancelModalVisible(false)
    setSuccessModalVisible(true)
    setCountdown(10) // Reset countdown
  }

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

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Customer Info Card */}
        <View style={styles.sectionCard}>
          <View style={styles.customerHeader}>
            <View style={styles.avatarPlaceholder}>
              <Icon name="user" size={24} color="#A1A1AA" />
            </View>
            <View style={styles.customerDetails}>
              <Text style={styles.customerName}>Nguyễn Văn An</Text>
              <Text style={styles.customerPhone}>090 123 4567</Text>
            </View>
          </View>
        </View>

        {/* Booking Info Card */}
        <View style={styles.sectionCard}>
          {/* Header Row */}
          <View style={styles.bookingHeaderRow}>
            <View style={styles.bookingIdBox}>
              <Text style={styles.bookingIdLabel}>MÃ LỊCH</Text>
              <Text style={styles.bookingIdValue}>#161</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>Chờ chủ sân xác nhận</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Field Details */}
          <View style={styles.fieldDetailsContainer}>
            <Text style={styles.fieldTitle}>Pickleball Elite Club</Text>
            <View style={styles.addressRow}>
              <Icon name="map-pin" size={14} color="#C1C6D4" />
              <Text style={styles.addressText}>123 Đường Thể Thao, Quận 7, TP.HCM</Text>
            </View>
            <TouchableOpacity style={styles.callButton}>
              <Icon name="phone" size={18} color="#59A2FF" />
            </TouchableOpacity>
          </View>

          {/* Time Details */}
          <View style={styles.timeDetailsSection}>
            <View style={styles.timeRow}>
              <Icon name="calendar" size={16} color="#414752" />
              <Text style={styles.timeText}>25/04/2026</Text>
            </View>

            <View style={styles.slotDetailRow}>
              <View style={styles.slotCourtBadge}>
                <Text style={styles.slotCourtText}>Sân 5</Text>
              </View>
              <View style={styles.slotTimeBox}>
                <Icon name="clock" size={14} color="#414752" />
                <Text style={styles.slotTimeText}>12:30 - 14:00 (1.5 giờ / sân)</Text>
              </View>
            </View>

            <View style={styles.slotDetailRow}>
              <View style={styles.slotCourtBadge}>
                <Text style={styles.slotCourtText}>Sân 7</Text>
              </View>
              <View style={styles.slotTimeBox}>
                <Icon name="clock" size={14} color="#414752" />
                <Text style={styles.slotTimeText}>12:30 - 14:00 (1.5 giờ / sân)</Text>
              </View>
            </View>
          </View>

          {/* Pricing Summary */}
          <View style={styles.pricingSummarySection}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng thời gian (3 sân)</Text>
              <Text style={styles.summaryValue}>4h30p</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Giảm giá</Text>
              <Text style={styles.summaryValueGreen}>0đ</Text>
            </View>
            <View style={[styles.summaryRow, { marginTop: 8 }]}>
              <Text style={styles.summaryTotalLabel}>Tổng thanh toán</Text>
              <Text style={styles.summaryTotalValue}>360.000đ</Text>
            </View>
          </View>

        </View>

        {/* Payment Proof Card */}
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
    marginBottom: 8,
  },
  slotCourtBadge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E2EA',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 12,
    width: 60,
    alignItems: 'center',
  },
  slotCourtText: {
    color: '#59A2FF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  slotTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderRadius: 99,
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
    fontWeight: '700',
    fontSize: 15,
    fontFamily: 'Lexend',
  },
})
