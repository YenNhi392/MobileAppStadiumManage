import React from 'react'
import {
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Text,
  View,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { RootStackParamList } from '../../navigation/types'
import { http } from '../../services/http'
import { setAuthSession } from '../../services/auth-session'

export function SuperAdminHomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<SuperAdminStackParamList>>()
  const [accountName, setAccountName] = React.useState('Tài khoản')
  const topInset = Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0
  const profileImageUrl: string | undefined = undefined
  const profileSource = profileImageUrl
    ? { uri: profileImageUrl }
    : require('../../assets/icon/profile.png')

  React.useEffect(() => {
    let isMounted = true

    const loadMe = async () => {
      try {
        const response = await http.get('/auth/me')
        const profile = response?.data?.profile
        const fullName =
          String(profile?.hovaten ?? profile?.fullName ?? '').trim() || 'Tài khoản'
        if (isMounted) {
          setAccountName(fullName)
        }
      } catch {
        if (isMounted) {
          setAccountName('Tài khoản')
        }
      }
    }

    loadMe()

    return () => {
      isMounted = false
    }
  }, [])

  const handleLogout = React.useCallback(() => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          setAuthSession({})
          const rootNavigation = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()
          if (rootNavigation) {
            rootNavigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          }
        },
      },
    ])
  }, [navigation])

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.brandBar}>
        <Text style={[styles.brandText, { marginTop: topInset }]}>RENTSTA</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Image source={profileSource} style={styles.avatarImage} />
        </View>
        <Text style={styles.name}>{accountName}</Text>
        <View style={styles.roleRow}>
          <View style={styles.statusDot} />
          <Text style={styles.role}>ACTIVE</Text>
        </View>
        <Pressable
          style={styles.editProfileButton}
          onPress={() => navigation.navigate('SelfAccountEdit')}>
          <Text style={styles.editProfileButtonText}>Chỉnh sửa thông tin</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Quản lý hệ thống</Text>

      <Pressable
        style={styles.menuItem}
        onPress={() => navigation.navigate('FacilityManagement')}>
        <View style={styles.menuLeft}>
          <View style={styles.menuIconCircle}>
            <Image
              source={require('../../assets/icon/managefacilities.png')}
              style={styles.menuIcon}
            />
          </View>
          <Text style={styles.menuText}>Quản lý cơ sở</Text>
        </View>
        <Text style={styles.chevron}>{'>'}</Text>
      </Pressable>

      <Pressable
        style={styles.menuItem}
        onPress={() => navigation.navigate('AdminAccountManagement')}>
        <View style={styles.menuLeft}>
          <View style={styles.menuIconCircle}>
            <Image
              source={require('../../assets/icon/manageaccout.png')}
              style={styles.menuIcon}
            />
          </View>
          <Text style={styles.menuText}>Quản lý tài khoản</Text>
        </View>
        <Text style={styles.chevron}>{'>'}</Text>
      </Pressable>

      <View style={styles.flexSpacer} />
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Image source={require('../../assets/icon/LOGOUT.png')} style={styles.logoutIcon} />
        <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
      </Pressable>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#efeff4',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 24,
  },
  brandBar: {
    backgroundColor: '#59A2FF',
    borderRadius: 0,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: -16,
    marginBottom: 12,
  },
  brandText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 30,
  },
  profileCard: {
    marginTop: 20,
    backgroundColor: '#dbe7f8',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#b7d2f2',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#59A2FF',
    borderWidth: 2,
    borderColor: '#59A2FF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  name: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  roleRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#2e7d32',
  },
  role: {
    fontSize: 12,
    color: '#2e7d32',
    fontWeight: '600',
  },
  editProfileButton: {
    marginTop: 8,
    backgroundColor: '#59A2FF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  editProfileButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
    color: '#1f2937',
    fontSize: 16,
    fontWeight: '700',
  },
  menuItem: {
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  menuText: {
    color: '#59A2FF',
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  chevron: {
    color: '#59A2FF',
    fontSize: 18,
    lineHeight: 18,
    fontWeight: '800',
    marginLeft: 8,
  },
  flexSpacer: { flex: 1 },
  logoutBtn: {
    backgroundColor: '#ff5058',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    flexDirection: 'row',
    gap: 6,
  },
  logoutIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    tintColor: '#3d0d0f',
  },
  logoutText: {
    color: '#3d0d0f',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
})
