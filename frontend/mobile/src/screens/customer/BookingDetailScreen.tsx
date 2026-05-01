import React from 'react'
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'

type BookingDetailRouteProp = RouteProp<CustomerHomeStackParamList, 'BookingDetail'>

export function BookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<BookingDetailRouteProp>()
  
  // You can use route.params.bookingId to fetch real data later
  const bookingId = route.params?.bookingId || '#161'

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
        <View style={styles.customerCard}>
          <View style={styles.customerAvatarBorder}>
            <Image 
              source={require('../../assets/icon/profile.png')} 
              style={styles.customerAvatarImage} 
            />
          </View>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>Nguyễn Văn An</Text>
            <Text style={styles.customerPhone}>090 123 4567</Text>
          </View>
        </View>

        {/* Booking Info Card */}
        <View style={styles.bookingCard}>
          {/* ID & Status */}
          <View style={styles.bookingHeader}>
            <View>
              <Text style={styles.bookingLabel}>MÃ LỊCH</Text>
              <Text style={styles.bookingIdValue}>{bookingId}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: '#8DFC71' }]}>
              <Text style={[styles.statusText, { color: '#2D5A24' }]}>Đã xác nhận</Text>
            </View>
          </View>

          <View style={styles.separator} />

          {/* Field Details */}
          <View style={styles.fieldSection}>
            <View style={styles.fieldInfo}>
              <Text style={styles.fieldName}>Pickleball Elite Club</Text>
              <View style={styles.addressRow}>
                <Icon name="map-pin" size={14} color="#C1C6D4" />
                <Text style={styles.addressText}>123 Đường Thể Thao, Quận 7, TP.HCM</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.actionButton}>
              <Icon name="map" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Time Details */}
          <View style={styles.timeSection}>
            <View style={styles.dateRow}>
              <Icon name="calendar" size={16} color="#414752" />
              <Text style={styles.dateText}>25/04/2026</Text>
            </View>
            
            <View style={styles.courtRow}>
              <View style={styles.courtTag}>
                <Text style={styles.courtTagText}>Sân 5</Text>
              </View>
              <View style={styles.timeDetail}>
                <Icon name="clock" size={14} color="#414752" />
                <Text style={styles.timeDetailText}>12:30 - 14:00 (1.5 giờ / sân)</Text>
              </View>
            </View>

            <View style={styles.courtRow}>
              <View style={styles.courtTag}>
                <Text style={styles.courtTagText}>Sân 7</Text>
              </View>
              <View style={styles.timeDetail}>
                <Icon name="clock" size={14} color="#414752" />
                <Text style={styles.timeDetailText}>12:30 - 14:00 (1.5 giờ / sân)</Text>
              </View>
            </View>
          </View>

          {/* Pricing Summary */}
          <View style={styles.pricingSection}>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Tổng thời gian (3 sân)</Text>
              <Text style={styles.pricingValue}>4h30p</Text>
            </View>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Giảm giá</Text>
              <Text style={styles.discountValue}>0đ</Text>
            </View>
            <View style={[styles.pricingRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalValue}>360.000đ</Text>
            </View>
          </View>

        </View>
      </ScrollView>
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
    padding: 20,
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
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  customerAvatarBorder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EBF4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  customerAvatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 4,
    fontFamily: 'Lexend',
  },
  customerPhone: {
    fontSize: 14,
    color: '#717783',
    fontFamily: 'Lexend',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookingLabel: {
    fontSize: 12,
    color: '#717783',
    fontWeight: '500',
    marginBottom: 4,
    fontFamily: 'Lexend',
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
    color: '#59A2FF',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 13,
    color: '#C1C6D4',
    marginLeft: 6,
    flex: 1,
    fontFamily: 'Lexend',
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#59A2FF',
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
    width: 65,
    alignItems: 'center',
  },
  courtTagText: {
    color: '#59A2FF',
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
    color: '#654752',
    fontFamily: 'Lexend',
  },
  pricingValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#654752',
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
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
})
