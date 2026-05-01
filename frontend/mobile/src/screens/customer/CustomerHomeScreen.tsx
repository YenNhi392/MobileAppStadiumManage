import React from 'react'
import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'

export function CustomerHomeScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RENSTA</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Image
            source={require('../../assets/icon/SanbongCUS.png')}
            style={styles.heroImage}
          />
          <View style={styles.searchOverlay}>
            <TouchableOpacity style={styles.searchContainer} onPress={() => navigation.navigate('CustomerSearch' as never)}>
              <Icon name="search" size={20} color="#005CA9" style={styles.searchIcon} />
              <Text style={styles.searchPlaceholder}>Tìm kiếm sân vận động...</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recommended Fields Section */}
        <View style={styles.recommendedSection}>
          <Text style={styles.sectionTitle}>Lên kèo ngay thôi bạn ơi</Text>

          {/* Field Card 1 */}
          <View style={styles.fieldCard}>
            <Image
              source={require('../../assets/icon/SanbongCUS.png')}
              style={styles.cardImage}
            />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Sân bóng Chảo Lửa</Text>
              <View style={styles.locationContainer}>
                <Icon name="map-pin" size={14} color="#414752" />
                <Text style={styles.locationText}>2.5 km • Q. Tân Bình</Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.priceText}>350k /h</Text>
                <TouchableOpacity style={styles.bookButton} onPress={() => navigation.navigate('CustomerBooking' as never)}>
                  <Text style={styles.bookButtonText}>Đặt ngay</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Field Card 2 */}
          <View style={styles.fieldCard}>
            <Image
              source={require('../../assets/icon/SanbongCUS.png')}
              style={styles.cardImage}
            />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Sân Cầu Lông Kỳ Hòa</Text>
              <View style={styles.locationContainer}>
                <Icon name="map-pin" size={14} color="#414752" />
                <Text style={styles.locationText}>4.1 km • Q. 10</Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.priceText}>120k /h</Text>
                <TouchableOpacity style={styles.bookButton} onPress={() => navigation.navigate('CustomerBooking' as never)}>
                  <Text style={styles.bookButtonText}>Đặt ngay</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

        </View>
      </ScrollView>

      {/* Bottom Navigation Mockup */}
      <View style={[styles.bottomNav, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0 }]}>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="home" size={24} color="#489CFF" />
          <Text style={[styles.navText, styles.navTextActive]}>Trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerSearch' as never)}>
          <Icon name="compass" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Khám phá</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerHistory' as never)}>
          <Icon name="clock" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Lịch sử</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerProfile' as never)}>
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
    backgroundColor: '#59A2FF', // To ensure the top safe area matches the header color
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    paddingBottom: 80, // Space for bottom nav
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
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
  heroSection: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  searchOverlay: {
    position: 'absolute',
    top: '50%',
    left: 20,
    right: 20,
    transform: [{ translateY: -29 }], // center the search box vertically (50 height + 8 padding = 58/2 = 29)
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 99,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 99,
    paddingHorizontal: 16,
    height: 50,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#005CA9',
    fontFamily: 'Lexend',
  },
  recommendedSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 16,
    fontFamily: 'Lexend',
  },
  fieldCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    color: '#414752',
    marginLeft: 6,
    fontFamily: 'Lexend',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
  },
  priceText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  bookButton: {
    backgroundColor: '#005FAF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Lexend',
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

