import React from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  View,
} from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { facilityService } from '../../services/superadmin/facility.service'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { FacilityCourt, FacilityStatus, SuperAdminFacility } from '../../types/superadmin'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'FacilityDetail'>
const androidStatusBarInset =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0
const statusLabelMap: Record<FacilityStatus, string> = {
  ACTIVE: 'Hoạt động',
  MAINTENANCE: 'Bảo trì',
  INACTIVE: 'Ngưng hoạt động',
  UNKNOWN: 'Chưa rõ',
}

function getOperatingLabel(item: SuperAdminFacility) {
  return item.operatingStatusLabel ?? (item.isOpenNow ? 'Đang mở cửa' : 'Đóng cửa')
}

export function FacilityDetailScreen({ route, navigation }: Props) {
  const { facilityId } = route.params
  const [isLoading, setIsLoading] = React.useState(true)
  const [facility, setFacility] = React.useState<SuperAdminFacility | null>(null)
  const [courts, setCourts] = React.useState<FacilityCourt[]>([])

  React.useEffect(() => {
    const bootstrap = async () => {
      setIsLoading(true)
      const [detail, courtList] = await Promise.all([
        facilityService.getFacilityDetail(facilityId),
        facilityService.getCourtsByFacilityId(facilityId),
      ])
      if (!detail) {
        Alert.alert('Thông báo', 'Không tìm thấy cơ sở.')
        navigation.goBack()
        return
      }
      setFacility(detail)
      setCourts(courtList)
      setIsLoading(false)
    }

    bootstrap()
  }, [facilityId, navigation])

  const handleBack = React.useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    navigation.navigate('FacilityManagement')
  }, [navigation])

  const onDelete = React.useCallback(() => {
    if (!facility) {
      return
    }

    Alert.alert('Xóa cơ sở', `Bạn có chắc muốn xóa ${facility.name}?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          const ok = await facilityService.deleteFacility(facility.id)
          if (!ok) {
            Alert.alert('Thông báo', 'API xóa chưa sẵn sàng, tạm thời chưa xóa trên BE.')
          }
          handleBack()
        },
      },
    ])
  }, [facility, handleBack])

  const onEdit = React.useCallback(() => {
    if (!facility) {
      return
    }
    navigation.navigate('FacilityCreate', {
      mode: 'edit',
      facilityId: facility.id,
      name: facility.name,
      address: facility.address,
      detailAddress: facility.detailAddress,
      wardName: facility.wardName,
      provinceName: facility.provinceName,
      hotline: facility.hotline,
      imageUrl: facility.imageUrl,
      openTime: facility.openTime,
      closeTime: facility.closeTime,
    })
  }, [facility, navigation])

  if (isLoading || !facility) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator color="#59A2FF" />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          hitSlop={12}
          style={styles.backButton}>
          <Image
            source={require('../../assets/icon/arrow.png')}
            style={styles.backIcon}
          />
        </Pressable>
        <Text style={styles.title}>CHI TIẾT CƠ SỞ</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        decelerationRate="normal"
      >
        <ImageBackground
          source={
            facility.imageUrl
              ? { uri: facility.imageUrl }
              : require('../../assets/icon/picture.png')
          }
          resizeMode="cover"
          style={styles.hero}>
          <View style={styles.overlay}>
            <View style={[styles.statusBadge, getOperatingStyle(facility)]}>
              <Text style={styles.statusBadgeText}>{getOperatingLabel(facility)}</Text>
            </View>
            <Text style={styles.facilityName}>{facility.name}</Text>
            <Text style={styles.facilityInfo}>{facility.address}</Text>
            <Text style={styles.facilityInfo}>Số điện thoại {facility.hotline}</Text>
            <Text style={styles.facilityInfo}>
              Giờ hoạt động: {facility.openTime?.slice(0, 5) ?? '--:--'} -{' '}
              {facility.closeTime?.slice(0, 5) ?? '--:--'}
            </Text>
          </View>
        </ImageBackground>

        <Pressable style={styles.editBtn} onPress={onEdit}>
          <Text style={styles.editBtnText}>+ Chỉnh sửa thông tin</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Sân hiện có</Text>

        {courts.map(court => (
          <View key={court.id} style={styles.courtCard}>
            <View style={styles.courtLeft}>
              <Image
                source={require('../../assets/icon/picture.png')}
                style={styles.courtImage}
              />
            </View>

            <View style={styles.courtInfo}>
              <Text style={styles.courtType} numberOfLines={1}>
                {(court.sportName || court.sportCode || 'Môn khác').toUpperCase()}
              </Text>
              <Text style={styles.courtName}>{court.name}</Text>
              <Text style={styles.courtMeta}>{court.status}</Text>
            </View>
          </View>
        ))}
        {courts.length === 0 ? (
          <Text style={styles.emptyCourtsText}>Chưa có sân nào thuộc cơ sở này.</Text>
        ) : null}

      </ScrollView>

      <View style={styles.deleteBar}>
        <Pressable style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteText} numberOfLines={1} allowFontScaling={false}>
            XÓA CƠ SỞ
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12 + androidStatusBarInset,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#dbe3ee',
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 18,
    height: 18,
    tintColor: '#ffffff',
  },
  title: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  placeholder: { width: 32 },
  scroll: { flex: 1 },
  content: {
    paddingBottom: 96,
  },
  hero: { height: 315, justifyContent: 'flex-end' },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 15,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusBadgeOpen: { backgroundColor: '#dcfce7' },
  statusBadgeMaintenance: { backgroundColor: '#ffedd5' },
  statusBadgeClosed: { backgroundColor: '#fee2e2' },
  statusBadgeText: { color: '#1f2937', fontWeight: '800', fontSize: 9 },
  facilityName: { color: '#1f2937', fontSize: 38, fontWeight: '800', lineHeight: 42 },
  facilityInfo: { color: '#4b5563', fontSize: 15, lineHeight: 20, fontWeight: '600', marginTop: 6 },
  editBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#5c9ef2',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
  },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 10 },
  sectionTitle: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    color: '#1f2937',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  courtCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f1f1',
    borderRadius: 36,
    marginHorizontal: 16,
    marginBottom: 9,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 100,
  },
  courtLeft: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  courtImage: {
    width: 64,
    height: 64,
    borderRadius: 26,
    backgroundColor: '#e5e7eb',
  },
  courtInfo: { flex: 1, paddingTop: 2 },
  courtType: {
    color: '#002346',
    fontSize: 8,
    lineHeight: 12,
    fontWeight: '800',
    backgroundColor: '#64a9ff',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 2,
    marginBottom: 3,
    maxWidth: 136,
  },
  courtName: { color: '#1f2937', fontSize: 15, lineHeight: 21, fontWeight: '700' },
  courtMeta: { color: '#5a5c5c', fontSize: 10, lineHeight: 14, fontWeight: '500' },
  deleteBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  deleteBtn: {
    width: '100%',
    height: 35,
    backgroundColor: '#eb4b68',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  deleteText: {
    color: '#fff',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyCourtsText: {
    marginHorizontal: 16,
    marginBottom: 12,
    color: '#64748b',
    fontSize: 11,
  },
})

function getOperatingStyle(item: SuperAdminFacility) {
  if (item.operatingStatusLabel === 'Bảo trì') {
    return styles.statusBadgeMaintenance
  }
  return item.isOpenNow ? styles.statusBadgeOpen : styles.statusBadgeClosed
}
