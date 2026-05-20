import React, { useState, useEffect } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'
import { profileService } from '../../services/customer/profile.service'

export function CustomerBookingConfirmScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { booking, setBooking, setCustomer, setEquipment } = useBooking()

  const handleRemoveEquipment = (idToRemove: string) => {
    const updatedEquipment = booking.equipment.filter(item => item.id !== idToRemove);
    setEquipment(updatedEquipment);
  }

  const [profileLoading, setProfileLoading] = useState(false)

  // Load profile thật khi màn hình mở
  useEffect(() => {
    if (booking.customerName) return // Đã có rồi không load lại
    const loadProfile = async () => {
      setProfileLoading(true)
      try {
        const profile = await profileService.getProfile()
        setCustomer(profile.hovaten, profile.sdt)
      } catch (e) {
        console.error('Lỗi load profile:', e)
      } finally {
        setProfileLoading(false)
      }
    }
    loadProfile()
  }, [])


  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ'

  const calculatedTotalHours = booking.slots.reduce((total, slot) => {
    if (!slot.time) return total;
    
    const [startTime, endTime] = slot.time.split('-').map(t => t.trim());
    
    // Tách giờ và phút an toàn
    const [startHStr, startMStr] = startTime.split(':');
    const [endHStr, endMStr] = endTime.split(':');
    
    const startH = parseInt(startHStr) || 0;
    const startM = parseInt(startMStr) || 0;
    const endH = parseInt(endHStr) || 0;
    const endM = parseInt(endMStr) || 0;
    
    const startInMinutes = startH * 60 + startM;
    const endInMinutes = endH * 60 + endM;
    
    const duration = (endInMinutes - startInMinutes) / 60;
    return total + duration;
  }, 0);

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THÔNG TIN THUÊ SÂN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Customer Information Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên khách hàng</Text>
            <View style={styles.readOnlyInput}>
              {profileLoading ? (
                <ActivityIndicator size="small" color="#59A2FF" />
              ) : (
                <Text style={styles.readOnlyTextBold}>{booking.customerName || 'Chưa tải...'}</Text>
              )}
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Số điện thoại</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyTextBold}>{booking.customerPhone || '---'}</Text>
            </View>
          </View>
          
        </View>

        {/* Field Information Section */}
        <View style={styles.sectionCard}>
          <View style={styles.fieldInfoContainer}>
            <View style={styles.fieldImagePlaceholder}>
              <Icon name="image" size={30} color="#A1A1AA" />
            </View>
            <View style={styles.fieldDetails}>
              <Text style={styles.fieldSubTitle}>Thông tin sân</Text>
              <Text style={styles.fieldName}>{booking.fieldName}</Text>
              <View style={styles.addressRow}>
                <Icon name="map-pin" size={14} color="#7A5955" />
                <Text style={styles.addressText}>{booking.fieldAddress}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Booking Information Section */}
        <View style={styles.sectionCard}>
          <View style={styles.bookingInfoHeader}>
            <Text style={styles.sectionTitle}>Thông tin lịch đặt</Text>
            <View style={styles.dateOverlay}>
              <Text style={styles.dateOverlayText}>{booking.date || 'Chưa chọn'}</Text>
            </View>
          </View>
          
          <View style={styles.slotList}>
            {booking.slots.length > 0 ? booking.slots.map((slot, idx) => (
              <View key={idx} style={styles.slotItem}>
                <View style={styles.slotItemLeft}>
                  <View style={styles.slotIndicator} />
                  <Text style={styles.slotText}>{slot.courtName} | {slot.time}</Text>
                </View>
                <Text style={styles.slotPrice}>{formatPrice(slot.price)}</Text>
              </View>
            )) : (
              <Text style={{ color: '#717783', fontFamily: 'Lexend', fontSize: 13 }}>Chưa chọn khung giờ</Text>
            )}
          </View>
          
          <View style={styles.bookingSummary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tổng giờ:</Text>
              <Text style={styles.summaryValue}>{calculatedTotalHours}h</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Tổng tiền:</Text>
              <Text style={styles.summaryTotalValue}>{formatPrice(booking.courtTotal)}</Text>
            </View>
          </View>
        </View>

        {/* Equipment Section */}
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.addEquipmentButton} onPress={() => navigation.navigate('CustomerEquipmentAdding' as never)}>
            <Icon name="plus-circle" size={18} color="#59A2FF" />
            <Text style={styles.addEquipmentText}>Thêm dụng cụ</Text>
          </TouchableOpacity>
          
          {booking.equipment.length > 0 ? (
            <>
              <View style={styles.equipmentList}>
                {booking.equipment.map(item => {
                  // Tính ngược lại số giờ để hiển thị cho khách xem
                  const soGio = item.price / item.dongiachothue;
                  const itemTotalPrice = item.price * item.quantity;
                  
                  return (
                    <View key={item.id} style={styles.equipmentItem}>
                      <View style={{ flex: 1, marginRight: 12 }}>
                        <View style={styles.equipmentItemLeft}>
                          <Icon name="package" size={16} color="#775652" />
                          <Text style={styles.equipmentText}>{item.name} x{item.quantity}</Text>
                        </View>
                        {/* Hiện chi tiết phép tính cho khách yên tâm */}
                        <Text style={{ fontFamily: 'Lexend', fontSize: 12, color: '#717783', marginLeft: 24, marginTop: 4 }}>
                          {formatPrice(item.dongiachothue)} × {soGio}h × {item.quantity} cái
                        </Text>
                      </View>
                      
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.equipmentPrice}>{formatPrice(itemTotalPrice)}</Text>
                        {/* Nút xóa dụng cụ */}
                        <TouchableOpacity 
                          onPress={() => handleRemoveEquipment(item.id)}
                          style={{ marginTop: 8, padding: 4 }}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Text style={{ color: '#E53E3E', fontFamily: 'Lexend', fontSize: 12 }}>Xóa</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
              
              {/* Dòng Tổng tiền dụng cụ */}
              <View style={[styles.summaryDivider, { marginTop: 12 }]} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalLabel}>Tổng tiền dụng cụ:</Text>
                <Text style={styles.summaryTotalValue}>{formatPrice(booking.equipmentTotal)}</Text>
              </View>
            </>
          ) : (
            <Text style={{ color: '#717783', fontFamily: 'Lexend', fontSize: 13, marginTop: 8 }}>Chưa chọn dụng cụ nào</Text>
          )}
        </View>

      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View style={styles.ctaTopRow}>
          <View>
            <Text style={styles.ctaTotalLabel}>TỔNG THANH TOÁN</Text>
            <Text style={styles.ctaTotalValue}>{formatPrice(booking.grandTotal)} VND</Text>
          </View>
          <Text style={styles.ctaVatText}>Đã bao gồm VAT & Dụng cụ</Text>
        </View>
        <TouchableOpacity style={styles.confirmButton} onPress={() => {
          navigation.navigate('CustomerTransaction' as never)
        }}>
          <Text style={styles.confirmButtonText}>XÁC NHẬN & THANH TOÁN</Text>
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
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#414752',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  readOnlyInput: {
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  readOnlyTextBold: {
    fontSize: 15,
    color: '#191C21',
    fontWeight: '700',
    fontFamily: 'Lexend',
  },
  editableInputContainer: {
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 100,
  },
  editableInput: {
    flex: 1,
    fontSize: 15,
    color: '#191C21',
    fontFamily: 'Lexend',
    textAlignVertical: 'top',
    paddingTop: 14,
    paddingBottom: 14,
  },
  fieldInfoContainer: {
    flexDirection: 'row',
  },
  fieldImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E0E2EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  fieldDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  fieldSubTitle: {
    fontSize: 13,
    color: '#414752',
    marginBottom: 4,
    fontFamily: 'Lexend',
  },
  fieldName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 6,
    fontFamily: 'Lexend',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: '#7A5955',
    marginLeft: 6,
    fontFamily: 'Lexend',
    lineHeight: 18,
  },
  bookingInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateOverlay: {
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  dateOverlayText: {
    color: '#59A2FF',
    fontWeight: '600',
    fontSize: 13,
    fontFamily: 'Lexend',
  },
  slotList: {
    marginBottom: 16,
  },
  slotItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  slotItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotIndicator: {
    width: 4,
    height: 16,
    backgroundColor: '#59A2FF',
    borderRadius: 2,
    marginRight: 8,
  },
  slotText: {
    fontSize: 14,
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  slotPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  bookingSummary: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'Lexend',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E0E2EA',
    marginVertical: 12,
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
    color: '#117500',
    fontFamily: 'Lexend',
  },
  addEquipmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#A1C9FF',
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#FAFCFF',
  },
  addEquipmentText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  equipmentList: {
    gap: 8,
  },
  equipmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F4F4F5',
    padding: 12,
    borderRadius: 12,
  },
  equipmentItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  equipmentText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  equipmentPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191C21',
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
  ctaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  ctaTotalLabel: {
    fontSize: 12,
    color: '#414752',
    marginBottom: 4,
    fontFamily: 'Lexend',
  },
  ctaTotalValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  ctaVatText: {
    fontSize: 12,
    color: '#414752',
    marginBottom: 4,
    fontFamily: 'Lexend',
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
})
