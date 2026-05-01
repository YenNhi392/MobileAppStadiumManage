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
import { MOCK_BOOKINGS } from '../../data/mockBookings'

type BookingDetailRouteProp = RouteProp<CustomerHomeStackParamList, 'BookingDetail'>

export function BookingDetailScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const route = useRoute<BookingDetailRouteProp>()
  
  const bookingId = route.params?.bookingId || '#123456'
  
  // Find the booking in mock data
  const booking = MOCK_BOOKINGS.find(b => b.id === bookingId) || MOCK_BOOKINGS[0]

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
            <Text style={styles.customerName}>{booking.customerName}</Text>
            <Text style={styles.customerPhone}>{booking.customerPhone}</Text>
          </View>
        </View>

        {/* Booking Info Card */}
        <View style={styles.bookingCard}>
          {/* ID & Status */}
          <View style={styles.bookingHeader}>
            <View>
              <Text style={styles.bookingLabel}>MÃ LỊCH</Text>
              <Text style={styles.bookingIdValue}>{booking.id}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: booking.statusColor }]}>
              <Text style={[styles.statusText, { color: booking.statusTextColor }]}>{booking.statusText}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          {/* Field Details */}
          <View style={styles.fieldSection}>
            <View style={styles.fieldInfo}>
              <Text style={styles.fieldName}>{booking.stadiumName}</Text>
              <View style={styles.addressRow}>
                <Icon name="map-pin" size={14} color="#C1C6D4" />
                <Text style={styles.addressText}>{booking.address}</Text>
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
              <Text style={styles.dateText}>{booking.date}</Text>
            </View>
            
            <View style={styles.courtRow}>
              <View style={styles.courtTag}>
                <Text style={styles.courtTagText}>{booking.courtName}</Text>
              </View>
              <View style={styles.timeDetail}>
                <Icon name="clock" size={14} color="#414752" />
                <Text style={styles.timeDetailText}>{booking.timeRange} ({booking.duration} / sân)</Text>
              </View>
            </View>
          </View>

          {/* Pricing Details */}
          <View style={styles.pricingSection}>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Tiền sân ({booking.duration})</Text>
              <Text style={styles.pricingValue}>{booking.totalPrice}</Text>
            </View>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Giảm giá</Text>
              <Text style={styles.discountValue}>-0đ</Text>
            </View>
            
            <View style={[styles.pricingRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>TỔNG CỘNG</Text>
              <Text style={styles.totalValue}>{booking.totalPrice}</Text>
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
    width: 65,
    alignItems: 'center',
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
