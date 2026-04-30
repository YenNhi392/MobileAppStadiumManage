import React from 'react'
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { facilityService } from '../../services/superadmin/facility.service'
import { VnProvince, VnWard, vnAddressService } from '../../services/vn-address.service'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'FacilityCreate'>
type DropdownOption = {
  key: string
  label: string
  onPress: () => void
}

const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, '0')
  const minute = index % 2 === 0 ? '00' : '30'
  return `${hour}:${minute}`
})

export function FacilityCreateScreen({ navigation, route }: Props) {
  const isEditMode = route.params?.mode === 'edit'
  const facilityId = route.params?.facilityId
  const [name, setName] = React.useState(route.params?.name ?? '')
  const [detailAddress, setDetailAddress] = React.useState(route.params?.detailAddress ?? '')
  const [hotline, setHotline] = React.useState(route.params?.hotline ?? '')
  const [imageUrl, setImageUrl] = React.useState(route.params?.imageUrl ?? '')
  const [openTime, setOpenTime] = React.useState(route.params?.openTime?.slice(0, 5) ?? '')
  const [closeTime, setCloseTime] = React.useState(route.params?.closeTime?.slice(0, 5) ?? '')
  const [provinces, setProvinces] = React.useState<VnProvince[]>([])
  const [wards, setWards] = React.useState<VnWard[]>([])
  const [selectedProvinceCode, setSelectedProvinceCode] = React.useState<number | null>(null)
  const [selectedWardCode, setSelectedWardCode] = React.useState<number | null>(null)
  const [isAddressLoading, setIsAddressLoading] = React.useState(true)
  const [dropdownTitle, setDropdownTitle] = React.useState('')
  const [dropdownOptions, setDropdownOptions] = React.useState<DropdownOption[]>([])
  const [isDropdownVisible, setIsDropdownVisible] = React.useState(false)

  React.useEffect(() => {
    let isMounted = true

    const loadAddressData = async () => {
      try {
        const provinceList = await vnAddressService.getProvinces()
        if (!isMounted) {
          return
        }

        setProvinces(provinceList)

        const parsedAddress = vnAddressService.parseAddress(route.params?.address)
        if (!route.params?.detailAddress && parsedAddress.detailAddress) {
          setDetailAddress(parsedAddress.detailAddress)
        }

        const initialProvinceName = route.params?.provinceName ?? parsedAddress.provinceName
        const matchedProvince = vnAddressService.findProvinceByName(provinceList, initialProvinceName)
        if (matchedProvince) {
          setSelectedProvinceCode(matchedProvince.code)
          const wardList = matchedProvince.wards ?? []
          setWards(wardList)

          const initialWardName = route.params?.wardName ?? parsedAddress.wardName
          const matchedWard = vnAddressService.findWardByName(wardList, initialWardName)
          if (matchedWard) {
            setSelectedWardCode(matchedWard.code)
          }
        }
      } catch {
        if (isMounted) {
          Alert.alert(
            'Không tải được địa chỉ',
            'Hiện chưa tải được dữ liệu tỉnh/thành và phường/xã. Vui lòng thử lại.',
          )
        }
      } finally {
        if (isMounted) {
          setIsAddressLoading(false)
        }
      }
    }

    loadAddressData()

    return () => {
      isMounted = false
    }
  }, [route.params?.address, route.params?.detailAddress, route.params?.provinceName, route.params?.wardName])

  const selectedProvince = provinces.find(item => item.code === selectedProvinceCode) ?? null
  const selectedWard = wards.find(item => item.code === selectedWardCode) ?? null

  const openDropdown = (title: string, options: DropdownOption[]) => {
    setDropdownTitle(title)
    setDropdownOptions(options)
    setIsDropdownVisible(true)
  }

  const closeDropdown = () => {
    setIsDropdownVisible(false)
  }

  const openProvincePicker = () => {
    if (isAddressLoading) {
      return
    }

    openDropdown(
      'Chọn tỉnh / thành phố',
      provinces.map(province => ({
          key: String(province.code),
          label: province.name,
          onPress: () => {
            setSelectedProvinceCode(province.code)
            setWards(province.wards ?? [])
            setSelectedWardCode(null)
            closeDropdown()
          },
        })),
    )
  }

  const openWardPicker = () => {
    if (!selectedProvinceCode) {
      Alert.alert('Thông báo', 'Vui lòng chọn tỉnh / thành phố trước.')
      return
    }

    openDropdown(
      'Chọn phường / xã',
      wards.map(ward => ({
        key: String(ward.code),
        label: ward.name,
        onPress: () => {
          setSelectedWardCode(ward.code)
          closeDropdown()
        },
      })),
    )
  }

  const openTimePicker = (target: 'open' | 'close') => {
    openDropdown(
      target === 'open' ? 'Chọn giờ mở cửa' : 'Chọn giờ đóng cửa',
      TIME_OPTIONS.map(time => ({
          key: `${target}-${time}`,
          label: time,
          onPress: () => {
            if (target === 'open') {
              setOpenTime(time)
            } else {
              setCloseTime(time)
            }
            closeDropdown()
          },
        })),
    )
  }

  const onSubmit = async () => {
    const fullAddress = [detailAddress.trim(), selectedWard?.name, selectedProvince?.name]
      .filter(Boolean)
      .join(', ')

    if (
      !name.trim() ||
      !detailAddress.trim() ||
      !selectedProvince ||
      !selectedWard ||
      !hotline.trim() ||
      !openTime.trim() ||
      !closeTime.trim()
    ) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập tên, tỉnh/thành phố, phường/xã, địa chỉ chi tiết, hotline, giờ mở cửa và giờ đóng cửa.',
      )
      return
    }

    if (!TIME_OPTIONS.includes(openTime.trim()) || !TIME_OPTIONS.includes(closeTime.trim())) {
      Alert.alert('Sai định dạng giờ', 'Vui lòng chọn giờ mở cửa và giờ đóng cửa từ danh sách.')
      return
    }

    const ok =
      isEditMode && facilityId
        ? await facilityService.updateFacility(facilityId, {
            name: name.trim(),
            address: fullAddress,
            detailAddress: detailAddress.trim(),
            wardName: selectedWard.name,
            provinceName: selectedProvince.name,
            hotline: hotline.trim(),
            imageUrl: imageUrl.trim() || undefined,
            status: 'ACTIVE',
            openTime: openTime.trim(),
            closeTime: closeTime.trim(),
          })
        : await facilityService.createFacility({
            name: name.trim(),
            address: fullAddress,
            detailAddress: detailAddress.trim(),
            wardName: selectedWard.name,
            provinceName: selectedProvince.name,
            hotline: hotline.trim(),
            status: 'ACTIVE',
            imageUrl: imageUrl.trim() || undefined,
            openTime: openTime.trim(),
            closeTime: closeTime.trim(),
          })

    if (!ok) {
      Alert.alert(
        'Thông báo',
        isEditMode
          ? 'API cập nhật cơ sở chưa sẵn sàng. Dữ liệu có thể chưa đồng bộ.'
          : 'API thêm cơ sở chưa sẵn sàng. Dữ liệu mới có thể chưa hiển thị.',
      )
    }
    navigation.goBack()
  }

  const onCancel = () => {
    navigation.goBack()
  }

  return (
    <SafeAreaView style={styles.container}>
      <Modal
        visible={isDropdownVisible}
        transparent
        animationType="fade"
        onRequestClose={closeDropdown}>
        <Pressable style={styles.modalBackdrop} onPress={closeDropdown}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <Text style={styles.modalTitle}>{dropdownTitle}</Text>
            <FlatList
              data={dropdownOptions}
              keyExtractor={item => item.key}
              style={styles.modalList}
              renderItem={({ item }) => (
                <Pressable style={styles.modalOption} onPress={item.onPress}>
                  <Text style={styles.modalOptionText}>{item.label}</Text>
                </Pressable>
              )}
            />
            <Pressable style={styles.modalCancelButton} onPress={closeDropdown}>
              <Text style={styles.modalCancelButtonText}>Đóng</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()} hitSlop={10}>
          <Image
            source={require('../../assets/icon/arrow.png')}
            style={styles.backIcon}
          />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.title}>{isEditMode ? 'CHỈNH SỬA CƠ SỞ' : 'THÊM CƠ SỞ'}</Text>
        </View>
        <View style={styles.rightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} decelerationRate="normal">
        <Pressable style={styles.uploadBox}>
          <Image source={require('../../assets/icon/picture.png')} style={styles.uploadIcon} />
          <Text style={styles.uploadText}>Thêm hình ảnh</Text>
        </Pressable>

        <View style={styles.formCard}>
          <Text style={styles.label}>Tên cơ sở</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ví dụ: SanVui123"
            placeholderTextColor="#8b93a1"
            style={styles.input}
          />

          <Text style={styles.label}>Tỉnh / Thành phố</Text>
          <Pressable
            style={[styles.selector, isAddressLoading && styles.selectorDisabled]}
            onPress={openProvincePicker}
            disabled={isAddressLoading}>
            <Text style={selectedProvince ? styles.selectorValue : styles.selectorPlaceholder}>
              {isAddressLoading
                ? 'Đang tải tỉnh / thành phố...'
                : selectedProvince?.name ?? 'Chọn tỉnh / thành phố'}
            </Text>
          </Pressable>

          <Text style={styles.label}>Phường / Xã</Text>
          <Pressable
            style={[styles.selector, !selectedProvinceCode && styles.selectorDisabled]}
            onPress={openWardPicker}
            disabled={!selectedProvinceCode}>
            <Text style={selectedWard ? styles.selectorValue : styles.selectorPlaceholder}>
              {!selectedProvinceCode
                ? 'Chọn tỉnh / thành phố trước'
                : selectedWard?.name ?? 'Chọn phường / xã'}
            </Text>
          </Pressable>

          <Text style={styles.label}>Địa chỉ chi tiết</Text>
          <TextInput
            value={detailAddress}
            onChangeText={setDetailAddress}
            placeholder="Ví dụ: 12 Võ Văn Ngân"
            placeholderTextColor="#8b93a1"
            style={styles.input}
          />

          <Text style={styles.label}>Số điện thoại liên hệ</Text>
          <TextInput
            value={hotline}
            onChangeText={setHotline}
            placeholder="Ví dụ: 0123456789"
            placeholderTextColor="#8b93a1"
            style={styles.input}
          />

          <Text style={styles.label}>Giờ mở cửa</Text>
          <Pressable style={styles.selector} onPress={() => openTimePicker('open')}>
            <Text style={openTime ? styles.selectorValue : styles.selectorPlaceholder}>
              {openTime || 'Chọn giờ mở cửa'}
            </Text>
          </Pressable>

          <Text style={styles.label}>Giờ đóng cửa</Text>
          <Pressable style={styles.selector} onPress={() => openTimePicker('close')}>
            <Text style={closeTime ? styles.selectorValue : styles.selectorPlaceholder}>
              {closeTime || 'Chọn giờ đóng cửa'}
            </Text>
          </Pressable>

          <TextInput
            value={imageUrl}
            onChangeText={setImageUrl}
            placeholder="Link hình ảnh (tuỳ chọn)"
            placeholderTextColor="#8b93a1"
            style={[styles.input, styles.hiddenInput]}
          />
        </View>

        <Pressable style={styles.primaryButton} onPress={onSubmit}>
          <Text style={styles.primaryButtonText}>LƯU CƠ SỞ</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={onCancel}>
          <Text style={styles.secondaryButtonText}>HỦY</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef1f5' },
  header: {
    backgroundColor: '#59A2FF',
    height: 68,
    paddingHorizontal: 16,
    paddingBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 16,
    height: 16,
    tintColor: '#ffffff',
  },
  headerTitleWrap: {
    width: 236,
    paddingRight: 40,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.45,
  },
  rightSpacer: {
    width: 40,
    height: 40,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 26,
    gap: 12,
  },
  uploadBox: {
    height: 170,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#c4ccda',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f6fa',
  },
  uploadIcon: {
    width: 42,
    height: 42,
    tintColor: '#656d79',
    marginBottom: 6,
  },
  uploadText: {
    color: '#656d79',
    fontWeight: '700',
    fontSize: 14,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
  },
  label: {
    color: '#5f6673',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#f1f3f7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#1f2937',
    marginBottom: 10,
    fontSize: 14,
  },
  selector: {
    backgroundColor: '#f1f3f7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 10,
  },
  selectorDisabled: {
    opacity: 0.6,
  },
  selectorValue: {
    color: '#1f2937',
    fontSize: 14,
  },
  selectorPlaceholder: {
    color: '#8b93a1',
    fontSize: 14,
  },
  hiddenInput: {
    height: 0,
    marginBottom: 0,
    paddingVertical: 0,
    opacity: 0,
  },
  primaryButton: {
    marginTop: 2,
    backgroundColor: '#59A2FF',
    borderRadius: 24,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  secondaryButton: {
    backgroundColor: '#c2c8d6',
    borderRadius: 24,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#2e3440',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: '70%',
    padding: 16,
  },
  modalTitle: {
    color: '#1f2937',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  modalList: {
    maxHeight: 360,
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  modalOptionText: {
    color: '#1f2937',
    fontSize: 14,
  },
  modalCancelButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#eef1f5',
  },
  modalCancelButtonText: {
    color: '#1f2937',
    fontWeight: '700',
  },
})
