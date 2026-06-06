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

// Format ngày từ ISO sang yyyy-mm-dd (nếu cần hiển thị sạch hơn trên UI)
const formatDateOnly = (isoString?: string) => {
  if (!isoString) return '';
  return isoString.split('T')[0];
}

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

  const handleRebook = () => {
    // Điều hướng về màn hình Chọn giờ của CÙNG 1 CƠ SỞ
    if (booking?.macs) {
       (navigation as any).navigate('CustomerBooking', { macs: booking.macs });
    } else {
       Alert.alert('Lỗi', 'Không tìm thấy dữ liệu cơ sở để đặt lại.');
    }
  }

  const statusInfo = booking ? (STATUS_MAP[booking.trangthai] || { bg: '#F4F4F5', textColor: '#414752', label: booking.trangthai }) : null
  const ct = booking?.ct_thuesan?.[0]
  const discountAmount = booking?.ct_thuesan?.reduce(
    (sum, slot) => sum + Number(slot.giamgia ?? 0),
    0,
  ) ?? 0
  const courtAmountBeforeDiscount = Number(booking?.tongtienthuesan ?? 0) + discountAmount
  
  // Logic hiển thị nút hủy (không cho hủy nếu đã qua ngày)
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
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#59A2FF" />
        </View>
      ) : !booking ? (
        <View style={styles.centerBox}>
          <Icon name="alert-circle" size={48} color="#C1C6D4" />
          <Text style={styles.errorText}>Không tìm thấy phiếu thuê</Text>
        </View>
      ) : (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

          {/* Booking Info Card */}
          <View style={styles.bookingCard}>
            {/* ID & Status */}
            <View style={styles.bookingHeader}>
              <View>
                <Text style={styles.bookingLabel}>MÃ PHIẾU THUÊ</Text>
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
                {/* Số điện thoại chủ sân */}
                <View style={[styles.addressRow, { marginTop: 6 }]}>
                  <Icon name="phone" size={14} color="#C1C6D4" />
                  <Text style={styles.addressText}>{booking.coso?.hotline || '0793287799'}</Text>
                </View>
              </View>
            </View>

            {/* Time Details - Vòng lặp qua MẢNG các sân */}
            <View style={styles.timeBox}>
              <View style={styles.dateRow}>
                <Icon name="calendar" size={16} color="#414752" />
                <Text style={styles.dateText}>{formatDateOnly(booking.ngaylap) || booking.ngaylap}</Text>
              </View>
              
              {/* Lặp qua tất cả các sân trong ct_thuesan */}
              {booking.ct_thuesan && booking.ct_thuesan.map((slot, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.courtRow, 
                    { 
                      marginTop: index > 0 ? 12 : 8,
                      flexDirection: 'row', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      width: '100%' 
                    }
                  ]}
                >
                  <View style={styles.courtTag}>
                    <Text style={styles.courtTagText}>{slot.san?.tensan || slot.masan}</Text>
                  </View>
                  <View style={[styles.timeDetail, { flexDirection: 'row', alignItems: 'center' }]}>
                    <Icon name="clock" size={14} color="#414752" />
                    <Text style={[styles.timeDetailText, { marginLeft: 6 }]}>
                      {slot.giobd?.slice(0, 5)} - {slot.giokt?.slice(0, 5)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Dụng cụ (Nếu có) */}
            {booking.ct_thuedungcu && booking.ct_thuedungcu.length > 0 && (
              <View style={styles.equipmentSection}>
                <Text style={styles.equipmentTitle}>Dụng cụ thuê</Text>
                
                {(() => {
                  const groupedEq = booking.ct_thuedungcu.reduce((acc: any, curr: any) => {
                    const name = curr.dungcu?.loaidungcu?.tenloaidc || curr.madc;
                    // Dùng Tên + Giá để làm chìa khóa gom nhóm
                    const key = `${name}_${curr.dongiachothue}`; 
                    
                    if (!acc[key]) {
                      acc[key] = { 
                        name: name,
                        count: 1, 
                        price: curr.dongiachothue // Đơn giá gốc
                      };
                    } else {
                      acc[key].count += 1;
                    }
                    return acc;
                  }, {});

                  // Chuyển Object thành Mảng để render
                  return Object.values(groupedEq).map((data: any, idx) => (
                    <View key={idx} style={styles.equipmentRow}>
                      <Text style={styles.equipmentName}>
                        {data.name} x{data.count}
                      </Text>
                      {/* Hiển thị đơn giá kèm /h như ý bạn */}
                      <Text style={styles.equipmentPrice}>
                        {formatPrice(data.price)}/h
                      </Text>
                    </View>
                  ));
                })()}
              </View>
            )}

            <View style={styles.separatorDashed} />

            {/* Pricing Details */}
            <View style={styles.pricingSection}>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Tiền thuê sân</Text>
                <Text style={styles.pricingValue}>{formatPrice(courtAmountBeforeDiscount)}</Text>
              </View>
              {discountAmount > 0 && (
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Chiết khấu hạng</Text>
                  <Text style={styles.discountValue}>-{formatPrice(discountAmount)}</Text>
                </View>
              )}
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
          </View>
          
          {/* Cụm Nút Hành Động (Đặt lại / Hủy) */}
          <View style={styles.actionSection}>
            {/* Nút Đặt Lại luôn hiện */}
            <TouchableOpacity
              style={styles.rebookBtn}
              onPress={handleRebook}
            >
              <Text style={styles.rebookBtnText}>ĐẶT LẠI SÂN NÀY</Text>
            </TouchableOpacity>

            {/* Nút Hủy chỉ hiện khi thỏa mãn điều kiện canCancel */}
            {canCancel && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancel}
                disabled={isCanceling}
              >
                {isCanceling ? (
                  <ActivityIndicator color="#93000A" />
                ) : (
                  <Text style={styles.cancelBtnText}>HỦY ĐẶT SÂN</Text>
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
  mainContainer: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#59A2FF', paddingVertical: 16, paddingHorizontal: 20 },
  backButton: { width: 40 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#FFF', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' },
  headerRightPlaceholder: { width: 40 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FA' },
  errorText: { color: '#717783', fontFamily: 'Lexend', marginTop: 12 },
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  bookingCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  bookingLabel: { fontSize: 12, fontFamily: 'Lexend', color: '#717783', marginBottom: 4 },
  bookingIdValue: { fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '600' },
  
  separator: { height: 1, backgroundColor: '#F0F2F5', marginVertical: 16 },
  separatorDashed: { height: 1, backgroundColor: '#FFF', borderColor: '#F0F2F5', borderWidth: 1, borderStyle: 'dashed', marginVertical: 16 },
  
  fieldSection: { marginBottom: 16 },
  fieldInfo: {},
  fieldName: { fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', color: '#005FAF', marginBottom: 8 },
  addressRow: { flexDirection: 'row', alignItems: 'center' },
  addressText: { fontSize: 13, fontFamily: 'Lexend', color: '#717783', marginLeft: 8, flex: 1 },
  
  // Chỉnh cái hộp Time detail cho có nền xám giống ảnh
  timeBox: { backgroundColor: '#F5F7FA', borderRadius: 12, padding: 16, marginTop: 16 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dateText: { fontSize: 15, fontFamily: 'Lexend', color: '#414752', marginLeft: 8 },
  courtRow: { flexDirection: 'row', alignItems: 'center' },
  courtTag: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#59A2FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginRight: 12 },
  courtTagText: { fontSize: 13, fontFamily: 'Lexend', color: '#005FAF' },
  timeDetail: { flexDirection: 'row', alignItems: 'center' },
  timeDetailText: { fontSize: 14, fontFamily: 'Lexend', color: '#414752', marginLeft: 6 },
  
  equipmentSection: { marginTop: 16 },
  equipmentTitle: { fontFamily: 'Lexend', fontWeight: '700', fontSize: 14, color: '#191C21', marginBottom: 8 },
  equipmentRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  equipmentName: { fontFamily: 'Lexend', fontSize: 13, color: '#414752' },
  equipmentPrice: { fontFamily: 'Lexend', fontSize: 13, color: '#414752' },

  pricingSection: { marginTop: 0 },
  pricingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  pricingLabel: { fontSize: 14, fontFamily: 'Lexend', color: '#414752' },
  pricingValue: { fontSize: 14, fontFamily: 'Lexend', color: '#191C21' },
  discountValue: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', color: '#117500' },
  totalRow: { marginTop: 12, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F2F5', marginBottom: 0 },
  totalLabel: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' },
  totalValue: { fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', color: '#005FAF' },

  // Nhóm Nút Hành Động
  actionSection: { marginTop: 24, gap: 12 },
  rebookBtn: { backgroundColor: '#005FAF', borderRadius: 12, paddingVertical: 14, alignItems: 'center', shadowColor: '#005FAF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  rebookBtnText: { color: '#FFF', fontFamily: 'Lexend', fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: '#FFD3CE', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  cancelBtnText: { color: '#93000A', fontFamily: 'Lexend', fontWeight: '700', fontSize: 15 },
})
