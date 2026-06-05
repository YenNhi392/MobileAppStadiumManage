import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused, CommonActions } from '@react-navigation/native';
import { useBooking } from '../../context/BookingContext';
import { bookingService } from '../../services/customer/booking.service';

export function CustomerTransactionScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { booking, setOrderId } = useBooking();

  const isFocused = useIsFocused();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ';

  const [hasUploaded, setHasUploaded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); //300 seconds

  useEffect(() => {
    // Nếu màn hình không được hiển thị (bị che hoặc đã chuyển đi) -> Bỏ qua không đếm nữa
    if (!isFocused) return;

    if (timeLeft <= 0) {
      Alert.alert(
        'Hết thời gian giữ chỗ',
        'Phiên giao dịch đã hết hạn. Vui lòng thực hiện đặt lại sân.',
        [
          {
            text: 'Về trang chủ',
            onPress: () => (navigation as any).navigate('CustomerHome'),
          },
        ],
        { cancelable: false }, 
      );
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, isFocused, navigation]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCopyAccount = () => {
    // Simulated clipboard copy
    Alert.alert('Thành công', 'Đã copy số tài khoản: 104272');
  };

  const handleUploadProof = () => {
    // Simulated image picker
    setHasUploaded(true);
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Booking Summary */}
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
            {booking.slots.map((slot, idx) => (
              <View key={idx} style={styles.slotItem}>
                <Text style={styles.slotText}>{slot.courtName}</Text>
                <Text style={styles.slotText}>{slot.time}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tổng đơn</Text>
            <Text style={styles.infoValueBold}>
              {formatPrice(booking.courtTotal)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dụng cụ</Text>
            <Text style={styles.infoValueBold}>
              {formatPrice(booking.equipmentTotal)}
            </Text>
          </View>

          <View style={[styles.infoRow, { marginTop: 12 }]}>
            <Text style={styles.totalLabel}>Cần thanh toán:</Text>
            <Text style={styles.totalValue}>
              {formatPrice(booking.grandTotal)} VND
            </Text>
          </View>
        </View>

        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <Icon
            name="alert-circle"
            size={20}
            color="#BA1A1A"
            style={styles.warningIcon}
          />
          <Text style={styles.warningText}>
            Vui lòng chuyển khoản {formatPrice(booking.grandTotal)} và tải ảnh
            để hoàn tất
          </Text>
        </View>

        {/* Bank Transfer Info */}
        <View style={styles.sectionCard}>
          <View style={styles.bankTransferContainerColumn}>
            <View style={styles.qrContainerLarge}>
              {/* Tự động render QR Code thật bằng API của VietQR */}
              <Image
                source={{
                  uri: `https://img.vietqr.io/image/VIB-104272-compact2.png?amount=${
                    booking.grandTotal
                  }&addInfo=${encodeURIComponent(
                    booking.customerPhone || 'ThanhToanSan',
                  )}&accountName=DO%20THU%20HUONG`,
                }}
                style={{ width: 270, height: 270, borderRadius: 8 }}
                resizeMode="contain"
              />
            </View>

            <View style={styles.bankDetailsContainerCentered}>
              <Text style={styles.timerText}>
                Giữ chỗ trong: {formatTime(timeLeft)}
              </Text>

              <View style={styles.bankInfoBox}>
                <View style={styles.bankInfoItemCentered}>
                  <Text style={styles.bankInfoLabel}>Chủ tài khoản</Text>
                  <Text style={styles.bankInfoValueBoldCentered}>
                    ĐỖ THU HƯƠNG
                  </Text>
                </View>

                <View style={styles.bankInfoItemCentered}>
                  <Text style={styles.bankInfoLabel}>Số tài khoản</Text>
                  <View style={styles.accountNumberRowCentered}>
                    <Text style={styles.bankInfoValueBoldCentered}>104272</Text>
                    <TouchableOpacity
                      onPress={handleCopyAccount}
                      style={styles.copyButton}
                    >
                      <Icon name="copy" size={16} color="#59A2FF" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.bankInfoItemCentered}>
                  <Text style={styles.bankInfoLabel}>Ngân hàng</Text>
                  <Text style={styles.bankInfoValueBoldCentered}>VIB</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Upload Proof Button */}
        {!hasUploaded ? (
          <TouchableOpacity style={styles.uploadButton} onPress={handleUploadProof}>
            <Icon name="upload-cloud" size={24} color="#414752" />
            <Text style={styles.uploadText}>Nhấn để tải ảnh thanh toán</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.uploadedContainer}>
            <View style={styles.uploadedImagePlaceholder}>
              <Icon name="check-circle" size={40} color="#59A2FF" />
              <Text style={styles.uploadedText}>Đã tải ảnh lên thành công!</Text>
            </View>
            <TouchableOpacity style={styles.reuploadButton} onPress={() => setHasUploaded(false)}>
              <Text style={styles.reuploadText}>Tải lại ảnh khác</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      {/* Sticky Bottom CTA */}
      {/* Sticky Bottom CTA */}
      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity 
          style={[styles.confirmButton, isSubmitting && { opacity: 0.7 }]}
          disabled={isSubmitting}
          onPress={async () => {
            try {
              setIsSubmitting(true)
              
              // Kiểm tra xem giỏ hàng có sân nào không 
              if (!booking.slots || booking.slots.length === 0) {
                Alert.alert('Lỗi', 'Không có thông tin đặt sân.')
                return
              }

              const result = await bookingService.createBooking({
                macs: booking.macs,
                ngaylap: booking.date,
                ghichu: booking.note,
                
                // Gửi mảng sân: Map toàn bộ sân trong giỏ hàng lên Backend
                slots: booking.slots.map((s: any) => ({
                  masan: s.masan || s.courtId,
                  giobd: s.giobd,
                  giokt: s.giokt,
                  thanhtien: s.price, // Tiền của riêng khung giờ sân này
                })),
                
                // Dụng cụ: Truyền thêm thanhtien đã được Frontend tính sẵn
                equipment: booking.equipment.map(e => ({
                  maloaidc: (e as any).maloaidc || '',
                  soluong: e.quantity,
                  dongiachothue: (e as any).dongiachothue || e.price,
                  thanhtien: e.price * e.quantity, // = (đơn giá * số giờ) * số lượng
                }))
              })

              setOrderId(result.maphieuthue)
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'CustomerTransactionSuccess' as never }],
                })
              )
            } catch (err: any) {
              Alert.alert('Thất bại', err?.response?.data?.message || err?.message || 'Không thể đặt sân. Vui lòng thử lại.')
            } finally {
              setIsSubmitting(false)
            }
          }}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmButtonText}>XÁC NHẬN ĐẶT</Text>
          )}
        </TouchableOpacity>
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
  warningBanner: {
    flexDirection: 'row',
    backgroundColor: '#FFEBEE', // Matches rgba(255, 211, 205, 1.00) feel
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  warningIcon: {
    marginTop: 2,
    marginRight: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#7A5955', // Match design
    fontFamily: 'Lexend',
    lineHeight: 20,
  },
  bankTransferContainer: {
    flexDirection: 'row',
  },
  qrContainer: {
    width: 120,
    marginRight: 16,
  },
  qrPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrText: {
    marginTop: 8,
    fontSize: 12,
    color: '#A1A1AA',
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  bankDetailsContainer: {
    flex: 1,
  },
  timerText: {
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#59A2FF',
    marginBottom: 16,
    textAlign: 'center',
  },
  bankInfoBox: {
    backgroundColor: '#F2F3FB',
    borderRadius: 16,
    padding: 16,
    width: '100%',
  },
  bankInfoItem: {
    marginBottom: 10,
  },
  bankInfoLabel: {
    fontSize: 13,
    fontFamily: 'Lexend',
    color: '#414752',
    marginBottom: 4,
  },

  bankInfoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  accountNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  copyButton: {
    marginLeft: 8,
    padding: 4,
  },
  uploadButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#A1A1AA',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  uploadText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '500',
    color: '#414752',
    fontFamily: 'Lexend',
  },
  uploadedContainer: {
    marginBottom: 20,
  },
  uploadedImagePlaceholder: {
    backgroundColor: '#EBF4FF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#59A2FF',
  },
  uploadedText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  reuploadButton: {
    marginTop: 12,
    alignItems: 'center',
  },
  reuploadText: {
    fontSize: 14,
    color: '#A1A1AA',
    textDecorationLine: 'underline',
    fontFamily: 'Lexend',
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
  confirmButton: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },

  bankTransferContainerColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  qrContainerLarge: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 12,
  },
  bankDetailsContainerCentered: {
    width: '100%',
    alignItems: 'center',
  },
  bankInfoItemCentered: {
    alignItems: 'center',
    marginBottom: 16,
  },
  bankInfoValueBoldCentered: {
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#191C21',
    textAlign: 'center',
  },
  accountNumberRowCentered: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
