import React, { useEffect, useState, useCallback } from 'react'
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'
import { profileService, UserProfile } from '../../services/customer/profile.service'
import { setAuthSession } from '../../services/auth-session'

type NavigationProp = NativeStackNavigationProp<CustomerHomeStackParamList, 'CustomerProfile'>

export function CustomerProfileScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<NavigationProp>()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true)
      const data = await profileService.getProfile()
      setProfile(data)
    } catch (error: any) {
      console.error('Lỗi tải thông tin profile:', error)
      if (error?.response) {
        console.error('Response status:', error.response.status)
        console.error('Response data:', error.response.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // Reload mỗi lần màn hình được focus (sau khi chỉnh sửa xong)
  useFocusEffect(
    useCallback(() => {
      void fetchProfile()
    }, [fetchProfile]),
  )

  const handleLogout = () => {
    setAuthSession({})
    navigation.reset({
      index: 0,
      // @ts-ignore
      routes: [{ name: 'Login' }],
    })
  }

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>tài khoản của bạn</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Main Content Container */}
        <View style={styles.contentPadding}>
          
          {/* Account Header Card */}
          <View style={styles.accountCard}>
            <View style={styles.avatarBorder}>
              <View style={styles.avatarWrapper}>
                {profile?.hinhanh ? (
                  <Image source={{ uri: profile.hinhanh }} style={styles.avatarImage} />
                ) : (
                  <Image source={require('../../assets/icon/profile.png')} style={styles.avatarImage} />
                )}
              </View>
            </View>
            {loading ? (
              <ActivityIndicator size="small" color="#59A2FF" style={{ marginVertical: 8 }} />
            ) : (
              <>
                <Text style={styles.userName}>{profile?.username ?? '---'}</Text>
                <Text style={styles.userRole}>Khách hàng</Text>
                <Text style={styles.userEmail}>{profile?.email ?? ''}</Text>
              </>
            )}
          </View>

          {/* System Settings Section */}
          <View style={styles.systemSection}>
            <Text style={styles.sectionTitle}>Hệ thống</Text>
            <View style={styles.systemCard}>
              <TouchableOpacity style={styles.systemItem}>
                <View style={styles.systemItemLeft}>
                  <Icon name="info" size={20} color="#775652" />
                  <Text style={styles.systemItemText}>Thông tin phiên bản</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#717783" />
              </TouchableOpacity>
              <View style={styles.divider} />

              <TouchableOpacity style={styles.systemItem}>
                <View style={styles.systemItemLeft}>
                  <Icon name="shield" size={20} color="#775652" />
                  <Text style={styles.systemItemText}>Điều khoản & chính sách</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#717783" />
              </TouchableOpacity>
              <View style={styles.divider} />

              <TouchableOpacity style={styles.systemItem}>
                <View style={styles.systemItemLeft}>
                  <Icon name="star" size={20} color="#775652" />
                  <Text style={styles.systemItemText}>Ứng dụng có gì mới</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#717783" />
              </TouchableOpacity>
              <View style={styles.divider} />

              <TouchableOpacity style={styles.systemItem}>
                <View style={styles.systemItemLeft}>
                  <Icon name="globe" size={20} color="#775652" />
                  <Text style={styles.systemItemText}>Ngôn ngữ</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#717783" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Edit Info Button */}
          <TouchableOpacity style={styles.editInfoButton} onPress={() => navigation.navigate('CustomerInformationEditing')}>
            <View style={styles.btnIconWrap}>
              <Icon name="edit-2" size={14} color="#FFFFFF" />
            </View>
            <Text style={styles.editInfoButtonText}>SỬA THÔNG TIN</Text>
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <View style={styles.btnIconWrap}>
              <Icon name="log-out" size={14} color="#FFFFFF" />
            </View>
            <Text style={styles.logoutButtonText}>ĐĂNG XUẤT</Text>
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
          <Text style={styles.navText}>Khám phá</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('CustomerHistory')}>
          <Icon name="clock" size={24} color="#A1A1AA" />
          <Text style={styles.navText}>Lịch sử</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="user" size={24} color="#489CFF" />
          <Text style={[styles.navText, styles.navTextActive]}>Cá nhân</Text>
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
  contentPadding: {
    paddingHorizontal: 20,
    paddingTop: 24,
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
    textTransform: 'uppercase',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarBorder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E0E2EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarWrapper: {
    width: 82,
    height: 82,
    borderRadius: 41,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#191C21',
    marginBottom: 6,
    fontFamily: 'Lexend',
  },
  userRole: {
    fontSize: 16,
    color: '#775652',
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  userEmail: {
    fontSize: 13,
    color: '#A1A1AA',
    fontWeight: '400',
    fontFamily: 'Lexend',
    marginTop: 4,
  },
  systemSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 12,
    fontFamily: 'Lexend',
  },
  systemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  systemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  systemItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  systemItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#191C21',
    marginLeft: 12,
    fontFamily: 'Lexend',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 48,
  },
  btnIconWrap: {
    position: 'absolute',
    left: 14,
  },
  editInfoButton: {
    backgroundColor: '#005FAF',
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    marginBottom: 8,
    shadowColor: '#005FAF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  editInfoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Lexend',
    textTransform: 'uppercase',
  },
  logoutButton: {
    backgroundColor: '#E53935',
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Lexend',
    textTransform: 'uppercase',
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
