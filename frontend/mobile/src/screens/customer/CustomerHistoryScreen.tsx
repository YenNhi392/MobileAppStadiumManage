import React, { useState, useCallback } from 'react'
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  ActivityIndicator,
  RefreshControl
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'
import { bookingService, BookingHistoryItem } from '../../services/customer/booking.service'

type NavigationProp = NativeStackNavigationProp<CustomerHomeStackParamList, 'CustomerHistory'>

// Map trạng thái DB → màu badge hiển thị
const STATUS_MAP: Record<string, { bg: string; textColor: string; label: string }> = {
  'Đã xác nhận':    { bg: '#D1FAE5', textColor: '#065F46', label: 'Đã xác nhận' },
  'Đã hủy':         { bg: '#FFD3CE', textColor: '#93000A', label: 'Đã hủy' },
  'Hoàn thành':     { bg: '#DBEAFE', textColor: '#1E40AF', label: 'Hoàn thành' },
}

export function CustomerHistoryScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<NavigationProp>()

  const [bookings, setBookings] = useState<BookingHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchHistory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true)
    else setIsLoading(true)
    try {
      const data = await bookingService.getHistory()
      setBookings(data)
    } catch (err) {
      console.error('Lỗi lấy lịch sử đặt sân:', err)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  // Tự động reload khi tab được focus
  useFocusEffect(useCallback(() => { fetchHistory() }, [fetchHistory]))

  const filteredBookings = bookings.filter(b =>
    b.maphieuthue.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.coso?.tencs || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>LỊCH ĐÃ ĐẶT</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => fetchHistory(true)} tintColor="#59A2FF" />
        }
      >
        
        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={20} color="#717783" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm mã đặt sân, tên cơ sở..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Booking List */}
        <View style={styles.bookingList}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
          ) : filteredBookings.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 60 }}>
              <Icon name="calendar" size={48} color="#C1C6D4" />
              <Text style={{ color: '#717783', fontFamily: 'Lexend', fontSize: 15, marginTop: 16 }}>
                Chưa có lịch đặt nào
              </Text>
            </View>
          ) : (
            filteredBookings.map((booking) => {
              const statusInfo = STATUS_MAP[booking.trangthai] || { bg: '#F4F4F5', textColor: '#414752', label: booking.trangthai }
              const ct = booking.ct_thuesan?.[0]
              const tenSan = ct?.san?.tensan || '---'
              const timeRange = ct ? `${ct.giobd?.slice(0, 5)} - ${ct.giokt?.slice(0, 5)}` : ''
              return (
                <TouchableOpacity
                  key={booking.maphieuthue}
                  style={styles.bookingCard}
                  onPress={() => navigation.navigate('BookingDetail', { bookingId: booking.maphieuthue })}
                >
                  <View style={styles.cardHeader}>
                    <Text style={styles.bookingId}>{booking.maphieuthue}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
                      <Text style={[styles.statusText, { color: statusInfo.textColor }]}>
                        {statusInfo.label}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.stadiumName}>{booking.coso?.tencs || '---'}</Text>
                  <Text style={{ fontSize: 13, color: '#717783', fontFamily: 'Lexend', marginBottom: 8 }}>
                    {tenSan}
                  </Text>
                  
                  <View style={styles.infoRow}>
                    <Icon name="map-pin" size={14} color="#717783" />
                    <Text style={styles.infoText}>{booking.coso?.diachi || '---'}</Text>
                  </View>
                  
                  <View style={styles.cardFooter}>
                    <View style={styles.dateTimeContainer}>
                      <Icon name="calendar" size={14} color="#414752" />
                      <Text style={styles.dateTimeText}>{booking.ngaylap} • {timeRange}</Text>
                    </View>
                    <View style={styles.actionButton}>
                      <Icon name="chevron-right" size={20} color="#005FAF" />
                    </View>
                  </View>
                </TouchableOpacity>
              )
            })
          )}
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
          <Text style={styles.navText}>Khám phá</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="clock" size={24} color="#489CFF" />
          <Text style={[styles.navText, styles.navTextActive]}>Lịch sử</Text>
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
    fontFamily: 'Lexend',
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
