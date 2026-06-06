import React from 'react'
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  FlatList,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { adminAccountService } from '../../services/admin/adminaccount.service'
import { ManagedAccount } from '../../types/admin'
import { AdminStackParamList } from '../../navigation/admin/types'
import { AdminHeader } from '../../components/AdminHeader'
import { getRoleDisplayName } from '../../utils/roleLabels'

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminAccountManagement'>


export function AdminAccountManagementScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const [searchText, setSearchText] = React.useState('')
  const [accounts, setAccounts] = React.useState<ManagedAccount[]>([])
  const [stats, setStats] = React.useState({ superadminCount: 0, adminCount: 0, staffCount: 0 })
  const [isLoading, setIsLoading] = React.useState(true)

  const fetchAccounts = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await adminAccountService.getManagementOverview(searchText)
      setAccounts(data.items)
      setStats(data.stats)
    } finally {
      setIsLoading(false)
    }
  }, [searchText])

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAccounts()
    })

    return unsubscribe
  }, [navigation, fetchAccounts])

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAccounts()
    }, 250)

    return () => clearTimeout(timeoutId)
  }, [fetchAccounts])

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    navigation.navigate('AdminHome')
  }

  return (
    <View style={styles.container}>
      <AdminHeader title="QUẢN LÝ TÀI KHOẢN" />

      <FlatList
        data={accounts}
        keyExtractor={item => item.id}
        decelerationRate="normal"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.content}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Image source={require('../../assets/icon/manageaccout.png')} style={styles.statIcon} />
            <Text style={styles.statLabel}>ADMIN</Text>
            <Text style={styles.statValue}>{stats.superadminCount}</Text>
          </View>
          <View style={styles.statCard}>
            <Image
              source={require('../../assets/icon/managefacilities.png')}
              style={styles.statIcon}
            />
            <Text style={styles.statLabel}>QUẢN LÝ</Text>
            <Text style={styles.statValue}>{stats.adminCount}</Text>
          </View>
          <View style={styles.statCard}>
            <Image
              source={require('../../assets/icon/profile.png')}
              style={styles.statIcon}
            />
            <Text style={styles.statLabel}>NHÂN VIÊN</Text>
            <Text style={styles.statValue}>{stats.staffCount}</Text>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
            placeholder="Tìm kiếm..."
            placeholderTextColor="#8a8f99"
          />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Danh sách</Text>
          <Pressable
            style={styles.addButton}
            onPress={() => navigation.navigate('AdminAccountCreate')}>
            <Text style={styles.addButtonText}>+ Thêm</Text>
          </Pressable>
        </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.staffCard}>
            <View style={styles.staffTopRow}>
              <Image source={require('../../assets/icon/profile.png')} style={styles.staffAvatar} />
              <View style={styles.staffInfo}>
                <Text style={styles.staffName}>{item.fullName}</Text>
                <View
                  style={[
                    styles.roleTag,
                    item.role === 'SuperAdmin' ? styles.roleTagActive : styles.roleTagIdle,
                  ]}>
                  <Text
                    style={[
                      styles.roleTagText,
                      item.role === 'SuperAdmin'
                        ? styles.roleTagTextActive
                        : styles.roleTagTextIdle,
                    ]}>
                    {getRoleDisplayName(item.role)}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.actionRow}>
              <Pressable
                style={styles.viewButton}
                onPress={() => navigation.navigate('AdminAccountDetail', { accountId: item.id })}>
                <Text style={styles.viewButtonText}>Chi tiết</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color="#59A2FF" style={styles.loading} />
          ) : (
            <Text style={styles.emptyText}>Không có tài khoản phù hợp.</Text>
          )
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f1f6' },
  header: {
    minHeight: 64,
    backgroundColor: '#59A2FF',
    borderBottomWidth: 1,
    borderBottomColor: '#f4f4f5',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  backButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  backIcon: { width: 16, height: 16, tintColor: '#fff' },
  headerTitle: { flex: 1, color: '#fff', fontSize: 20, fontWeight: '700' },
  content: { paddingHorizontal: 20, paddingTop: 18, gap: 14 },
  listContent: { paddingBottom: 30 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderLeftWidth: 4,
    borderLeftColor: '#59A2FF',
    borderRadius: 24,
    padding: 16,
  },
  statIcon: { width: 20, height: 20, tintColor: '#59A2FF', resizeMode: 'contain' },
  statLabel: { marginTop: 8, color: '#002e55', fontSize: 12, fontWeight: '700' },
  statValue: { marginTop: 2, color: '#1a1c1e', fontSize: 34, fontWeight: '600' },
  searchBar: {
    backgroundColor: '#fff',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#dbe3ee',
  },
  searchIcon: { color: '#64748b', fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, color: '#1a1c1e', paddingVertical: 4 },
  listHeader: { marginTop: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listTitle: { color: '#1a1c1e', fontSize: 30, fontWeight: '700' },
  addButton: { backgroundColor: '#59A2FF', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 4 },
  addButtonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  staffCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginHorizontal: 20, marginTop: 14 },
  staffTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  staffAvatar: { width: 56, height: 56, borderRadius: 16 },
  staffInfo: { flex: 1 },
  staffName: { color: '#1a1c1e', fontSize: 22, fontWeight: '600' },
  roleTag: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, marginTop: 2 },
  roleTagIdle: { backgroundColor: '#e8e8ea' },
  roleTagActive: { backgroundColor: 'rgba(57,255,20,0.2)' },
  roleTagText: { fontSize: 10, fontWeight: '600' },
  roleTagTextIdle: { color: '#3c4b35' },
  roleTagTextActive: { color: '#106e00' },
  actionRow: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#fafafa', alignItems: 'flex-end', paddingTop: 2 },
  viewButton: { backgroundColor: '#f3f3f6', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 8 },
  viewButtonText: { color: '#1a1c1e', fontSize: 14, fontWeight: '400' },
  loading: { marginTop: 24 },
  emptyText: { marginTop: 24, textAlign: 'center', color: '#64748b', fontSize: 14 },
})

