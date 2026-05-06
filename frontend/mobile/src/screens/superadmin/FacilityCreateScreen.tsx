import React from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { facilityService } from '../../services/superadmin/facility.service'
import { PROVINCE_NAMES, PROVINCES_DATA } from '../../data/vietnamLocations'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'FacilityCreate'>
type DropdownOption = {
  key: string
  label: string
  selected?: boolean
  onPress: () => void
}

const TIME_OPTIONS = Array.from({ length: 24 * 60 }, (_, index) => {
  const hour = String(Math.floor(index / 60)).padStart(2, '0')
  const minute = String(index % 60).padStart(2, '0')
  return `${hour}:${minute}`
})
const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
const androidStatusBarInset =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0

const normalizeText = (value?: string) =>
  (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/^(tinh|thanh pho|phuong|xa)\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const parseAddress = (address?: string) => {
  const parts = (address ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  if (parts.length >= 3) {
    return {
      detailAddress: parts.slice(0, -2).join(', '),
      wardName: parts[parts.length - 2],
      provinceName: parts[parts.length - 1],
    }
  }

  return {
    detailAddress: address?.trim() ?? '',
    wardName: '',
    provinceName: '',
  }
}

export function FacilityCreateScreen({ navigation, route }: Props) {
  const isEditMode = route.params?.mode === 'edit'
  const facilityId = route.params?.facilityId
  const [name, setName] = React.useState(route.params?.name ?? '')
  const [detailAddress, setDetailAddress] = React.useState(route.params?.detailAddress ?? '')
  const [hotline, setHotline] = React.useState(route.params?.hotline ?? '')
  const [imageUrl, setImageUrl] = React.useState(route.params?.imageUrl ?? '')
  const [isUploading, setIsUploading] = React.useState(false)
  const [localImageUri, setLocalImageUri] = React.useState<string | undefined>(undefined)
  const [openTime, setOpenTime] = React.useState(route.params?.openTime?.slice(0, 5) ?? '')
  const [closeTime, setCloseTime] = React.useState(route.params?.closeTime?.slice(0, 5) ?? '')
  const [provinces] = React.useState<string[]>(PROVINCE_NAMES)
  const [wards, setWards] = React.useState<string[]>([])
  const [selectedProvinceName, setSelectedProvinceName] = React.useState('')
  const [selectedWardName, setSelectedWardName] = React.useState('')
  const [isAddressLoading] = React.useState(false)
  const [dropdownTitle, setDropdownTitle] = React.useState('')
  const [dropdownOptions, setDropdownOptions] = React.useState<DropdownOption[]>([])
  const [isDropdownVisible, setIsDropdownVisible] = React.useState(false)
  const [timePickerVisible, setTimePickerVisible] = React.useState(false)
  const [timePickerTarget, setTimePickerTarget] = React.useState<'open' | 'close'>('open')
  const [pickerHour, setPickerHour] = React.useState('08')
  const [pickerMinute, setPickerMinute] = React.useState('00')

  React.useEffect(() => {
    const parsedAddress = parseAddress(route.params?.address)
    if (!route.params?.detailAddress && parsedAddress.detailAddress) {
      setDetailAddress(parsedAddress.detailAddress)
    }

    const initialProvinceName = route.params?.provinceName ?? parsedAddress.provinceName
    const matchedProvince =
      provinces.find(item => normalizeText(item) === normalizeText(initialProvinceName)) ?? ''

    if (!matchedProvince) {
      return
    }

    setSelectedProvinceName(matchedProvince)
    const wardList = PROVINCES_DATA[matchedProvince] ?? []
    setWards(wardList)

    const initialWardName = route.params?.wardName ?? parsedAddress.wardName
    const matchedWard = wardList.find(item => normalizeText(item) === normalizeText(initialWardName)) ?? ''
    if (matchedWard) {
      setSelectedWardName(matchedWard)
    }
  }, [route.params?.address, route.params?.detailAddress, route.params?.provinceName, route.params?.wardName])

  const selectedProvince = selectedProvinceName || null
  const selectedWard = selectedWardName || null

  const openDropdown = (title: string, options: DropdownOption[]) => {
    setDropdownTitle(title)
    setDropdownOptions(options)
    setIsDropdownVisible(true)
  }

  const closeDropdown = () => {
    setIsDropdownVisible(false)
  }

  const handlePickImage = () => {
    Alert.alert('Chọn ảnh', 'Bạn muốn lấy ảnh từ đâu?', [
      {
        text: 'Thư viện ảnh',
        onPress: async () => {
          const asset = await pickImageFromGallery()
          if (!asset) return
          setLocalImageUri(asset.uri)
          setIsUploading(true)
          const result = await uploadImage('coso', asset)
          setIsUploading(false)
          if (result.success) {
            setImageUrl(result.url)
          } else {
            Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.')
          }
        },
      },
      {
        text: 'Chụp ảnh',
        onPress: async () => {
          const asset = await pickImageFromCamera()
          if (!asset) return
          setLocalImageUri(asset.uri)
          setIsUploading(true)
          const result = await uploadImage('coso', asset)
          setIsUploading(false)
          if (result.success) {
            setImageUrl(result.url)
          } else {
            Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.')
          }
        },
      },
      { text: 'Hủy', style: 'cancel' },
    ])
  }

  const openProvincePicker = () => {
    if (isAddressLoading) {
      return
    }

    openDropdown(
      'Chọn tỉnh / thành phố',
      provinces.map(province => ({
          key: province,
          label: province,
          selected: province === selectedProvinceName,
          onPress: () => {
            setSelectedProvinceName(province)
            setWards(PROVINCES_DATA[province] ?? [])
            setSelectedWardName('')
            closeDropdown()
          },
        })),
    )
  }

  const openWardPicker = () => {
    if (!selectedProvinceName) {
      Alert.alert('Thông báo', 'Vui lòng chọn tỉnh / thành phố trước.')
      return
    }

    openDropdown(
      'Chọn phường / xã',
      wards.map(ward => ({
        key: ward,
        label: ward,
        selected: ward === selectedWardName,
        onPress: () => {
          setSelectedWardName(ward)
          closeDropdown()
        },
      })),
    )
  }

  const openTimePicker = (target: 'open' | 'close') => {
    const currentValue = target === 'open' ? openTime : closeTime
    const [hour, minute] = currentValue.split(':')
    setTimePickerTarget(target)
    setPickerHour(HOURS.includes(hour) ? hour : '08')
    setPickerMinute(MINUTES.includes(minute) ? minute : '00')
    setTimePickerVisible(true)
  }

  const confirmTimePicker = () => {
    const value = `${pickerHour}:${pickerMinute}`
    if (timePickerTarget === 'open') {
      setOpenTime(value)
    } else {
      setCloseTime(value)
    }
    setTimePickerVisible(false)
  }

  const onSubmit = async () => {
    const fullAddress = [detailAddress.trim(), selectedWard, selectedProvince]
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
            wardName: selectedWard,
            provinceName: selectedProvince,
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
            wardName: selectedWard,
            provinceName: selectedProvince,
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
                  <Text style={[styles.modalOptionText, item.selected && styles.modalOptionTextSelected]}>
                    {item.label}
                  </Text>
                  {item.selected ? <Icon name="check" size={18} color="#59A2FF" /> : null}
                </Pressable>
              )}
            />
            <Pressable style={styles.modalCancelButton} onPress={closeDropdown}>
              <Text style={styles.modalCancelButtonText}>Đóng</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal
        visible={timePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimePickerVisible(false)}>
        <Pressable
          style={styles.timeModalBackdrop}
          onPress={() => setTimePickerVisible(false)}>
          <Pressable style={styles.timeModalCard} onPress={() => undefined}>
            <Text style={styles.timeModalTitle}>
              {timePickerTarget === 'open' ? 'Chọn giờ mở cửa' : 'Chọn giờ đóng cửa'}
            </Text>
            <View style={styles.timePickerRow}>
              <View style={styles.timePickerColumn}>
                <Text style={styles.timePickerLabel}>Giờ</Text>
                <ScrollView style={styles.timePickerList} showsVerticalScrollIndicator={false}>
                  {HOURS.map(hour => (
                    <Pressable
                      key={hour}
                      style={[styles.timePickerItem, pickerHour === hour && styles.timePickerItemActive]}
                      onPress={() => setPickerHour(hour)}>
                      <Text
                        style={[
                          styles.timePickerItemText,
                          pickerHour === hour && styles.timePickerItemTextActive,
                        ]}>
                        {hour}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
              <Text style={styles.timePickerSeparator}>:</Text>
              <View style={styles.timePickerColumn}>
                <Text style={styles.timePickerLabel}>Phút</Text>
                <ScrollView style={styles.timePickerList} showsVerticalScrollIndicator={false}>
                  {MINUTES.map(minute => (
                    <Pressable
                      key={minute}
                      style={[
                        styles.timePickerItem,
                        pickerMinute === minute && styles.timePickerItemActive,
                      ]}
                      onPress={() => setPickerMinute(minute)}>
                      <Text
                        style={[
                          styles.timePickerItemText,
                          pickerMinute === minute && styles.timePickerItemTextActive,
                        ]}>
                        {minute}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>
            <View style={styles.timePickerActions}>
              <Pressable
                style={styles.timePickerCancelButton}
                onPress={() => setTimePickerVisible(false)}>
                <Text style={styles.timePickerCancelText}>Hủy</Text>
              </Pressable>
              <Pressable style={styles.timePickerConfirmButton} onPress={confirmTimePicker}>
                <Text style={styles.timePickerConfirmText}>Xác nhận</Text>
              </Pressable>
            </View>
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
        <Text style={styles.title}>{isEditMode ? 'CHỈNH SỬA CƠ SỞ' : 'THÊM CƠ SỞ'}</Text>
        <View style={styles.rightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} decelerationRate="normal">
        <Pressable style={styles.uploadBox} onPress={handlePickImage} disabled={isUploading}>
          {localImageUri || imageUrl ? (
            <>
              <Image
                source={{ uri: localImageUri || imageUrl }}
                style={styles.uploadPreview}
                resizeMode="cover"
              />
              {isUploading && (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.uploadingText}>Đang tải lên...</Text>
                </View>
              )}
            </>
          ) : (
            <>
              <Image source={require('../../assets/icon/picture.png')} style={styles.uploadIcon} />
              <Text style={styles.uploadText}>Thêm hình ảnh</Text>
            </>
          )}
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
          <TouchableOpacity
            style={[styles.selector, isAddressLoading && styles.selectorDisabled]}
            onPress={openProvincePicker}
            disabled={isAddressLoading}>
            <View style={styles.selectorRow}>
              <Text style={selectedProvince ? styles.selectorValue : styles.selectorPlaceholder}>
                {isAddressLoading
                  ? 'Đang tải tỉnh / thành phố...'
                  : selectedProvince ?? 'Chọn tỉnh / thành phố'}
              </Text>
              <Icon name="chevron-down" size={18} color="#414752" />
            </View>
          </TouchableOpacity>

          <Text style={styles.label}>Phường / Xã</Text>
          <TouchableOpacity
            style={[styles.selector, !selectedProvinceName && styles.selectorDisabled]}
            onPress={openWardPicker}
            disabled={!selectedProvinceName}>
            <View style={styles.selectorRow}>
              <Text style={selectedWard ? styles.selectorValue : styles.selectorPlaceholder}>
                {!selectedProvinceName
                  ? 'Chọn tỉnh / thành phố trước'
                  : selectedWard ?? 'Chọn phường / xã'}
              </Text>
              <Icon
                name="chevron-down"
                size={18}
                color={selectedProvinceName ? '#414752' : '#c1c6d4'}
              />
            </View>
          </TouchableOpacity>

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
          <TouchableOpacity style={styles.selector} onPress={() => openTimePicker('open')}>
            <View style={styles.selectorRow}>
              <Text style={openTime ? styles.selectorValue : styles.selectorPlaceholder}>
                {openTime || 'Chọn giờ mở cửa'}
              </Text>
              <Icon name="clock" size={16} color="#717783" />
            </View>
          </TouchableOpacity>

          <Text style={styles.label}>Giờ đóng cửa</Text>
          <TouchableOpacity style={styles.selector} onPress={() => openTimePicker('close')}>
            <View style={styles.selectorRow}>
              <Text style={closeTime ? styles.selectorValue : styles.selectorPlaceholder}>
                {closeTime || 'Chọn giờ đóng cửa'}
              </Text>
              <Icon name="clock" size={16} color="#717783" />
            </View>
          </TouchableOpacity>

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
    minHeight: 68 + androidStatusBarInset,
    paddingHorizontal: 16,
    paddingTop: androidStatusBarInset,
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
  title: {
    flex: 1,
    color: '#fff',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.45,
    textAlign: 'center',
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
    overflow: 'hidden',
  },
  uploadPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  uploadingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
    marginTop: 6,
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
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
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
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  modalOptionText: {
    color: '#1f2937',
    fontSize: 14,
  },
  modalOptionTextSelected: {
    color: '#59A2FF',
    fontWeight: '700',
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
  timeModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  timeModalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  timeModalTitle: {
    color: '#191C21',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePickerColumn: {
    width: 96,
    alignItems: 'center',
  },
  timePickerLabel: {
    color: '#717783',
    fontSize: 13,
    marginBottom: 8,
  },
  timePickerList: {
    height: 180,
    width: '100%',
  },
  timePickerItem: {
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 4,
    alignItems: 'center',
  },
  timePickerItemActive: {
    backgroundColor: '#59A2FF',
  },
  timePickerItemText: {
    color: '#191C21',
    fontSize: 18,
  },
  timePickerItemTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  timePickerSeparator: {
    fontSize: 24,
    fontWeight: '700',
    color: '#191C21',
    marginHorizontal: 12,
  },
  timePickerActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  timePickerCancelButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePickerCancelText: {
    color: '#414752',
    fontWeight: '600',
    fontSize: 15,
  },
  timePickerConfirmButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#005FAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePickerConfirmText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
})
