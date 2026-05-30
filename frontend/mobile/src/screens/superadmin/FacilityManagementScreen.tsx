import React, { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useFocusEffect } from '@react-navigation/native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { facilityService } from '../../services/superadmin/facility.service'
import { FacilityStatus, SuperAdminFacility } from '../../types/superadmin'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'

const statusLabelMap: Record<FacilityStatus, string> = {
  ACTIVE: 'Hoạt động',
  MAINTENANCE: 'Bảo trì',
  INACTIVE: 'Ngưng hoạt động',
  UNKNOWN: 'Chưa rõ',
}

function getOperatingLabel(item: SuperAdminFacility) {
  return item.operatingStatusLabel ?? (item.isOpenNow ? 'Đang mở cửa' : 'Đóng cửa')
}

type FacilityFilterValue = 'ALL' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE'

const androidStatusBarInset =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0

type Props = NativeStackScreenProps<
  SuperAdminStackParamList,
  'FacilityManagement'
>

export function FacilityManagementScreen({ navigation, route }: Props) {
  const isSelectionMode = Boolean(route.params?.selectionMode)
  const [facilities, setFacilities] = useState<SuperAdminFacility[]>([])
  const [facilitySportsMap, setFacilitySportsMap] = useState<Record<string, string[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [searchText, setSearchText] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<FacilityFilterValue>('ALL')
  const [selectedProvinceName, setSelectedProvinceName] = useState<string>('')
  const [selectedWardName, setSelectedWardName] = useState<string>('')
  const [selectedSport, setSelectedSport] = useState<string>('')
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null)

  React.useEffect(() => {
    if (route.params?.selectedFacilityId) {
      setSelectedFacilityId(route.params.selectedFacilityId)
    }
  }, [route.params?.selectedFacilityId])

  React.useEffect(() => {
    if (route.params?.selectedFilter) {
      setSelectedFilter(route.params.selectedFilter)
    }
  }, [route.params?.selectedFilter])

  React.useEffect(() => {
    if (typeof route.params?.selectedProvinceName === 'string') {
      setSelectedProvinceName(route.params.selectedProvinceName)
    }
  }, [route.params?.selectedProvinceName])

  React.useEffect(() => {
    if (typeof route.params?.selectedWardName === 'string') {
      setSelectedWardName(route.params.selectedWardName)
    }
  }, [route.params?.selectedWardName])

  React.useEffect(() => {
    if (typeof route.params?.selectedSport === 'string') {
      setSelectedSport(route.params.selectedSport)
    }
  }, [route.params?.selectedSport])

  const fetchFacilities = React.useCallback(async () => {
    setIsLoading(true)
    const [data, sportsMap] = await Promise.all([
      facilityService.getFacilities(),
      facilityService.getFacilitySportsMap(),
    ])
    setFacilities(data)
    setFacilitySportsMap(sportsMap)
    setIsLoading(false)
  }, [])

  useFocusEffect(
    React.useCallback(() => {
      fetchFacilities()
    }, [fetchFacilities]),
  )

  const filteredFacilities = useMemo(() => {
    const keyword = searchText.trim().toLowerCase()
    return facilities.filter(item => {
      const matchStatus = selectedFilter === 'ALL' || item.status === selectedFilter
      const matchProvince =
        !selectedProvinceName ||
        item.provinceName?.toLowerCase() === selectedProvinceName.toLowerCase()
      const matchWard =
        !selectedWardName || item.wardName?.toLowerCase() === selectedWardName.toLowerCase()
      const sports = facilitySportsMap[item.id] ?? []
      const matchSport =
        !selectedSport ||
        sports.some(sport => sport.toLowerCase() === selectedSport.toLowerCase())
      if (!keyword) {
        return matchStatus && matchProvince && matchWard && matchSport
      }
      const matchKeyword =
        item.name.toLowerCase().includes(keyword) ||
        item.address.toLowerCase().includes(keyword)
      return matchStatus && matchKeyword && matchProvince && matchWard && matchSport
    })
  }, [
    facilities,
    facilitySportsMap,
    searchText,
    selectedFilter,
    selectedProvinceName,
    selectedWardName,
    selectedSport,
  ])

  const stats = useMemo(() => {
    const total = facilities.length
    const active = facilities.filter(item => item.status === 'ACTIVE').length
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const newInMonth = facilities.filter(item => {
      if (!item.createdAt) {
        return false
      }
      const createdDate = new Date(item.createdAt)
      if (Number.isNaN(createdDate.getTime())) {
        return false
      }
      return (
        createdDate.getMonth() === currentMonth &&
        createdDate.getFullYear() === currentYear
      )
    }).length
    return { total, active, newInMonth }
  }, [facilities])

  const handleDelete = (item: SuperAdminFacility) => {
    Alert.alert('Xóa cơ sở', `Bạn có chắc muốn xóa ${item.name}?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          const ok = await facilityService.deleteFacility(item.id)
          setFacilities(prev => prev.filter(f => f.id !== item.id))
          if (!ok) {
            Alert.alert('Thông báo', 'API xóa chưa sẵn sàng, đã xóa tạm trên UI.')
          }
        },
      },
    ])
  }

  const openFilterPicker = () => {
    navigation.navigate('FacilityFilter', {
      selectedFilter,
      selectedProvinceName,
      selectedWardName,
      selectedSport,
    })
  }

  const handleSelectFacility = (facilityId: string) => {
    if (!isSelectionMode) {
      return
    }
    setSelectedFacilityId(facilityId)
  }

  const handleConfirmSelection = () => {
    if (!isSelectionMode) {
      return
    }
    const selectedFacility = facilities.find(item => item.id === selectedFacilityId)
    if (!selectedFacility) {
      Alert.alert('Thông báo', 'Vui lòng chọn một cơ sở trước khi xác nhận.')
      return
    }
    navigation.navigate({
      name: 'AdminAccountCreate',
      params: {
        ...route.params?.draftAdminAccount,
        mode: route.params?.draftAdminAccount?.mode ?? 'create',
        accountId: route.params?.draftAdminAccount?.accountId,
        facilityId: selectedFacility.id,
        facilityName: selectedFacility.name,
      },
      merge: true,
    } as never)
  }

  const renderFacility = ({ item }: { item: SuperAdminFacility }) => (
    <Pressable
      style={[
        styles.facilityCard,
        isSelectionMode &&
          selectedFacilityId === item.id &&
          styles.facilityCardSelected,
      ]}
      onPress={() => handleSelectFacility(item.id)}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
      ) : (
        <View style={styles.thumbnail} />
      )}
      <View style={styles.facilityInfo}>
        <View style={styles.facilityTopRow}>
          <Text style={styles.facilityName}>{item.name}</Text>
          <View style={[styles.badge, getOperatingStyle(item)]}>
            <Text style={styles.badgeText}>{getOperatingLabel(item)}</Text>
          </View>
        </View>
        <Text style={styles.facilityAddress}>{item.address}</Text>
        <Text style={styles.facilityHotline}>Hotline: {item.hotline}</Text>
        <Text style={styles.facilityMeta}>
          Trạng thái cơ sở: {statusLabelMap[item.status]}
        </Text>
        <Text style={styles.facilityMeta}>
          Giờ hoạt động: {item.openTime?.slice(0, 5) ?? '--:--'} -{' '}
          {item.closeTime?.slice(0, 5) ?? '--:--'}
        </Text>
        <View style={styles.actionRow}>
          <Pressable
            style={styles.viewButton}
            onPress={() => {
              if (isSelectionMode) {
                handleSelectFacility(item.id)
                return
              }
              navigation.navigate('FacilityDetail', { facilityId: item.id })
            }}>
            <Text style={styles.viewButtonText}>
              {isSelectionMode ? 'Chọn' : 'Chi tiết'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}>
            <Text style={styles.deleteButtonText}>Xóa</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => (isSelectionMode ? navigation.goBack() : navigation.navigate('SuperAdminHome'))}>
          <Image
            source={require('../../assets/icon/arrow.png')}
            style={styles.backIcon}
            resizeMode="contain"
          />
        </Pressable>
        <Text style={styles.headerTitle}>
          {isSelectionMode ? 'CHỌN CƠ SỞ' : 'QUẢN LÝ CƠ SỞ'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        {!isSelectionMode ? (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>TỔNG SỐ CƠ SỞ</Text>
              <Text style={styles.summaryValue}>{stats.total}</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.smallStatCard}>
                <View style={styles.statTopRow}>
                  <Image
                    source={require('../../assets/icon/activeFacilities.png')}
                    style={styles.statIconLarge}
                    resizeMode="contain"
                  />
                  <Text style={styles.smallStatValue}>{stats.active}</Text>
                </View>
                <View style={styles.statBody}>
                  <Text style={styles.smallStatLabel}>ĐANG HOẠT ĐỘNG</Text>
                </View>
              </View>
              <View style={styles.smallStatCard}>
                <View style={styles.statTopRow}>
                  <Image
                    source={require('../../assets/icon/newFacilities.png')}
                    style={styles.statIconLarge}
                    resizeMode="contain"
                  />
                  <Text style={styles.smallStatValue}>{stats.newInMonth}</Text>
                </View>
                <View style={styles.statBody}>
                  <Text style={styles.smallStatLabel}>MỚI TRONG THÁNG</Text>
                </View>
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Tìm theo tên hoặc địa chỉ..."
            placeholderTextColor="#6b7280"
            style={styles.searchInput}
          />
          <View style={styles.searchDivider} />
          <Pressable style={styles.filterButton} onPress={openFilterPicker}>
            <Image
              source={require('../../assets/icon/filter.png')}
              style={styles.filterIcon}
              resizeMode="contain"
            />
            <Text style={styles.filterButtonText}>Lọc</Text>
          </Pressable>
        </View>

        {!isSelectionMode ? (
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Danh sách</Text>
            <Pressable
              style={styles.addButton}
              onPress={() => navigation.navigate('FacilityCreate')}>
              <Text style={styles.addButtonText}>+ Thêm</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading ? (
          <ActivityIndicator color="#59A2FF" style={styles.loading} />
        ) : (
          <FlatList
            data={filteredFacilities}
            keyExtractor={item => item.id}
            renderItem={renderFacility}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            decelerationRate="normal"
          />
        )}

      </View>

      {isSelectionMode ? (
        <View style={styles.bottomConfirmBar}>
          <Pressable style={styles.confirmButton} onPress={handleConfirmSelection}>
            <Text style={styles.confirmButtonText}>XÁC NHẬN</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#efeff4' },
  header: {
    backgroundColor: '#59A2FF',
    paddingHorizontal: 20,
    paddingTop: 12 + androidStatusBarInset,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700' },
  backButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { width: 22, height: 22, tintColor: '#fff' },
  headerSpacer: { width: 28 },
  content: { flex: 1, padding: 16 },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#59A2FF',
  },
  summaryLabel: { color: '#6b7c63', fontSize: 12, fontWeight: '700' },
  summaryValue: { color: '#1a1c1e', fontSize: 24, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  smallStatCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    height: 140,
    justifyContent: 'flex-start',
  },
  smallStatLabel: {
    color: '#6f7f6d',
    fontSize: 16,
    marginTop: 0,
    fontWeight: '400',
    lineHeight: 24,
    flexShrink: 1,
  },
  statIconLarge: {
    width: 50,
    height: 50,
  },
  statTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statBody: {
    marginTop: 12,
  },
  smallStatValue: {
    color: '#1a1c1e',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 34,
    marginTop: 0,
    marginLeft: 20,
  },
  searchBar: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dbe3ee',
  },
  searchIcon: {
    color: '#64748b',
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#1a1c1e',
    paddingVertical: 4,
  },
  searchDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#dbe3ee',
    marginHorizontal: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingVertical: 4,
    gap: 6,
  },
  filterIcon: {
    width: 16,
    height: 16,
  },
  filterButtonText: {
    color: '#59A2FF',
    fontSize: 20,
    fontWeight: '700',
  },
  addButton: {
    backgroundColor: '#59A2FF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonText: { color: '#fff', fontWeight: '700' },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listTitle: { fontSize: 30, fontWeight: '700', color: '#1a1c1e' },
  loading: { marginTop: 24 },
  listContent: { paddingBottom: 24, gap: 12 },
  facilityCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
  },
  facilityCardSelected: {
    borderWidth: 1.5,
    borderColor: '#59A2FF',
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#d7e3f5',
  },
  facilityInfo: { flex: 1 },
  facilityTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  facilityName: { flex: 1, fontSize: 22, fontWeight: '600', color: '#1a1c1e' },
  facilityAddress: { color: '#6b7c63', marginTop: 4, fontSize: 17 },
  facilityHotline: { color: '#6b7280', marginTop: 2, fontSize: 14 },
  facilityMeta: { color: '#6b7280', marginTop: 2, fontSize: 13 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeOpen: { backgroundColor: '#dcfce7' },
  badgeMaintenance: { backgroundColor: '#ffedd5' },
  badgeClosed: { backgroundColor: '#fee2e2' },
  badgeText: { fontSize: 10, fontWeight: '600', color: '#1a1c1e' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  viewButton: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: '#f3f3f6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  viewButtonText: { color: '#1a1c1e', fontSize: 14 },
  deleteButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ef4444',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteButtonText: { color: '#ef4444', fontSize: 12, fontWeight: '600' },
  bottomConfirmBar: {
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  confirmButton: {
    width: '100%',
    height: 42,
    borderRadius: 999,
    backgroundColor: '#468f39',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 20,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
})

function getOperatingStyle(item: SuperAdminFacility) {
  if (item.operatingStatusLabel === 'Bảo trì') {
    return styles.badgeMaintenance
  }
  return item.isOpenNow ? styles.badgeOpen : styles.badgeClosed
}
