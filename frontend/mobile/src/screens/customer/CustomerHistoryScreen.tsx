import React from 'react'
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'

type NavigationProp = NativeStackNavigationProp<CustomerHomeStackParamList, 'CustomerHistory'>

export function CustomerHistoryScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<NavigationProp>()

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>LỊCH ĐÃ ĐẶT</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={20} color="#717783" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm mã đặt sân, tên sân..."
              placeholderTextColor="#6B7280"
            />
          </View>
        </View>

        {/* Booking List */}
        <View style={styles.bookingList}>
          
          {/* Confirmed Booking Card */}
          <TouchableOpacity style={styles.bookingCard} onPress={() => navigation.navigate('BookingDetail', { bookingId: '#123456' })}>
            <View style={styles.cardHeader}>
              <Text style={styles.bookingId}>#123456</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#8DFC71' }]}>
                <Text style={[styles.statusText, { color: '#2D5A24' }]}>Đã xác nhận</Text>
              </View>
            </View>
            <Text style={styles.stadiumName}>Sân Pickleball Thụy Khuê</Text>
            
            <View style={styles.infoRow}>
              <Icon name="map-pin" size={14} color="#717783" />
              <Text style={styles.infoText}>20 Thụy Khuê, Tây Hồ, Hà Nội</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <View style={styles.dateTimeContainer}>
                <Icon name="calendar" size={14} color="#414752" />
                <Text style={styles.dateTimeText}>25/04/2026 • 18:00 - 20:00</Text>
              </View>
              <View style={styles.actionButton}>
                <Icon name="chevron-right" size={20} color="#005FAF" />
              </View>
            </View>
          </TouchableOpacity>

          {/* Pending Booking Card */}
          <TouchableOpacity style={styles.bookingCard} onPress={() => navigation.navigate('BookingDetail', { bookingId: '#123489' })}>
            <View style={styles.cardHeader}>
              <Text style={styles.bookingId}>#123489</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#D99200' }]}>
                <Text style={[styles.statusText, { color: '#4E3200' }]}>Chờ xác nhận</Text>
              </View>
            </View>
            <Text style={styles.stadiumName}>Cụm sân Tennis Bách Khoa</Text>
            
            <View style={styles.infoRow}>
              <Icon name="map-pin" size={14} color="#717783" />
              <Text style={styles.infoText}>42 Tạ Quang Bửu, Hai Bà Trưng</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <View style={styles.dateTimeContainer}>
                <Icon name="calendar" size={14} color="#414752" />
                <Text style={styles.dateTimeText}>27/04/2026 • 06:00 - 08:00</Text>
              </View>
              <View style={styles.actionButton}>
                <Icon name="chevron-right" size={20} color="#005FAF" />
              </View>
            </View>
          </TouchableOpacity>

          {/* Cancelled Booking Card */}
          <TouchableOpacity style={styles.bookingCard} onPress={() => navigation.navigate('BookingDetail', { bookingId: '#123412' })}>
            <View style={styles.cardHeader}>
              <Text style={styles.bookingId}>#123412</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#FFD3CE' }]}>
                <Text style={[styles.statusText, { color: '#93000A' }]}>Đã huỷ</Text>
              </View>
            </View>
            <Text style={styles.stadiumName}>Sân Cầu lông Mỹ Đình</Text>
            
            <View style={styles.infoRow}>
              <Icon name="map-pin" size={14} color="#717783" />
              <Text style={styles.infoText}>Lê Đức Thọ, Nam Từ Liêm, Hà Nội</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <View style={styles.dateTimeContainer}>
                <Icon name="calendar" size={14} color="#414752" />
                <Text style={styles.dateTimeText}>20/04/2026 • 19:00 - 21:00</Text>
              </View>
              <View style={styles.actionButton}>
                <Icon name="chevron-right" size={20} color="#005FAF" />
              </View>
            </View>
          </TouchableOpacity>

          {/* Confirmed Booking Card 2 */}
          <TouchableOpacity style={styles.bookingCard} onPress={() => navigation.navigate('BookingDetail', { bookingId: '#123501' })}>
            <View style={styles.cardHeader}>
              <Text style={styles.bookingId}>#123501</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#8DFC71' }]}>
                <Text style={[styles.statusText, { color: '#2D5A24' }]}>Đã xác nhận</Text>
              </View>
            </View>
            <Text style={styles.stadiumName}>Sân Bóng Đá Thượng Đình</Text>
            
            <View style={styles.infoRow}>
              <Icon name="map-pin" size={14} color="#717783" />
              <Text style={styles.infoText}>129 Nguyễn Trãi, Thanh Xuân</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <View style={styles.dateTimeContainer}>
                <Icon name="calendar" size={14} color="#414752" />
                <Text style={styles.dateTimeText}>30/04/2026 • 17:00 - 19:00</Text>
              </View>
              <View style={styles.actionButton}>
                <Icon name="chevron-right" size={20} color="#005FAF" />
              </View>
            </View>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0 }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerHome')}>
          <Icon name="home" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerSearch')}>
          <Icon name="compass" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Explore</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="clock" size={24} color="#489CFF" />
          <Text style={[styles.navText, styles.navTextActive]}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerProfile')}>
          <Icon name="user" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Cá nhân</Text>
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
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 99,
    paddingHorizontal: 16,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  bookingList: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  bookingCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingId: {
    fontSize: 16,
    fontWeight: '700',
    color: '#59A2FF',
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
  stadiumName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#717783',
    marginLeft: 6,
    fontFamily: 'Lexend',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F3FB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dateTimeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#414752',
    marginLeft: 6,
    fontFamily: 'Lexend',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navText: {
    fontSize: 12,
    color: '#A1A1AA',
    marginTop: 4,
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  navTextActive: {
    color: '#489CFF',
    fontWeight: '700',
  },
})
