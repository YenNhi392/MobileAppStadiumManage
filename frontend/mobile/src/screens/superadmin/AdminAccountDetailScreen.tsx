import React from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { adminAccountService } from '../../services/superadmin/adminaccount.service'
import { ManagedAccount } from '../../types/superadmin'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'AdminAccountDetail'>
const androidStatusBarInset =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0

export function AdminAccountDetailScreen({ route, navigation }: Props) {
  const { accountId } = route.params
  const [isLoading, setIsLoading] = React.useState(true)
  const [account, setAccount] = React.useState<
    (ManagedAccount & { username?: string; citizenId?: string; address?: string }) | null
  >(null)

  const fetchDetail = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const detail = await adminAccountService.getAccountDetail(accountId)
      setAccount(detail)
    } catch {
      Alert.alert('Thông báo', 'Không thể tải thông tin tài khoản.')
      navigation.goBack()
    } finally {
      setIsLoading(false)
    }
  }, [accountId, navigation])

  React.useEffect(() => {
    fetchDetail()
  }, [fetchDetail])

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    navigation.navigate('AdminAccountManagement')
  }

  const handleDelete = React.useCallback(() => {
    Alert.alert('Xóa tài khoản', 'Bạn có chắc muốn xóa tài khoản này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminAccountService.deleteAccount(accountId)
            Alert.alert('Thành công', 'Đã xóa tài khoản.', [
              { text: 'OK', onPress: () => navigation.navigate('AdminAccountManagement') },
            ])
          } catch {
            Alert.alert('Thông báo', 'Xóa tài khoản thất bại.')
          }
        },
      },
    ])
  }, [accountId, navigation])

  const detailRows = [
    {
      key: 'fullName',
      icon: 'user',
      label: 'FULL NAME',
      value: account?.fullName || '--',
    },
    {
      key: 'phone',
      icon: 'phone',
      label: 'PHONE NUMBER',
      value: account?.phone || '--',
    },
    {
      key: 'email',
      icon: 'mail',
      label: 'EMAIL ADDRESS',
      value: account?.email || '--',
    },
  ]

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={handleBack} hitSlop={12}>
          <Image source={require('../../assets/icon/arrow.png')} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.headerTitle}>THÔNG TIN TÀI KHOẢN</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color="#59A2FF" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} decelerationRate="normal">
          <View style={styles.profileWrap}>
            {account?.imageUrl ? (
              <Image source={{ uri: account.imageUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar} />
            )}
            <View style={styles.onlineDot}>
              <Icon name="star" size={10} color="#117500" />
            </View>
            <Text style={styles.name}>{account?.fullName || `Tài khoản #${accountId}`}</Text>
            <View style={styles.roleChip}>
              <Icon name="star" size={11} color="#117500" />
              <Text style={styles.roleChipText}>{account?.role || 'ROLE'}</Text>
            </View>
          </View>

          <View style={styles.section}>
            {detailRows.map(item => (
              <View
                key={item.key}
                style={[styles.infoCard, item.multiline ? styles.infoCardTall : null]}>
                <View style={styles.infoIconWrap}>
                  <Icon name={item.icon} size={16} color="#0A84FF" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.value} numberOfLines={item.multiline ? 2 : 1}>
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <View style={styles.bottomActionBar}>
        <Pressable
          style={styles.primaryButton}
          onPress={() =>
            navigation.navigate('AdminAccountCreate', {
              mode: 'edit',
              accountId,
              fullName: account?.fullName,
              username: account?.username,
              phone: account?.phone,
              facilityId: account?.facilityId,
            })
          }>
          <Text style={styles.primaryButtonText}>SỬA THÔNG TIN</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handleDelete}>
          <Text style={styles.secondaryButtonText}>XÓA TÀI KHOẢN</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f8' },
  header: {
    minHeight: 64 + androidStatusBarInset,
    backgroundColor: '#59A2FF',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingLeft: 20,
    paddingRight: 16,
    paddingTop: androidStatusBarInset,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 32,
    height: 40,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { width: 16, height: 16, tintColor: '#fff' },
  headerTitle: {
    width: 281,
    color: '#fff',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 130, gap: 32 },
  profileWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    borderColor: '#ffffff',
    backgroundColor: '#e5e7eb',
  },
  onlineDot: {
    position: 'absolute',
    top: 78,
    left: '50%',
    marginLeft: 30,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#39ff14',
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 16,
    textAlign: 'center',
    color: '#1a1c1e',
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
  },
  roleChip: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8dfc71',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  roleChipText: {
    color: '#117500',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  section: { gap: 15 },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    minHeight: 84,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
  infoCardTall: { minHeight: 108, alignItems: 'flex-start' },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eeeef0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: { marginLeft: 16, flex: 1 },
  label: {
    color: '#3c4b35',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  value: {
    marginTop: 4,
    color: '#1a1c1e',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  bottomActionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
    zIndex: 20,
    elevation: 20,
  },
  primaryButton: {
    height: 34,
    borderRadius: 999,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  secondaryButton: {
    height: 34,
    borderRadius: 999,
    backgroundColor: 'rgba(200,31,65,0.84)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
})

