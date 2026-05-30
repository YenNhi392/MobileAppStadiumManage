import React from 'react'
import {
  ActivityIndicator,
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
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { PROVINCE_NAMES, PROVINCES_DATA } from '../../data/vietnamLocations'
import { facilityService } from '../../services/superadmin/facility.service'

type FilterValue = 'ALL' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE'
type Props = NativeStackScreenProps<SuperAdminStackParamList, 'FacilityFilter'>
type DropdownOption = {
  key: string
  label: string
  selected?: boolean
  onPress: () => void
}

const androidStatusBarInset =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0

const keywordOptions: Array<{ label: string; value: FilterValue }> = [
  { label: 'Hoạt động', value: 'ACTIVE' },
  { label: 'Bảo trì', value: 'MAINTENANCE' },
  { label: 'Ngừng hoạt động', value: 'INACTIVE' },
]

export function FacilityFilterScreen({ navigation, route }: Props) {
  const [selectedFilter, setSelectedFilter] = React.useState<FilterValue>(
    route.params?.selectedFilter ?? 'ALL',
  )
  const [provinces] = React.useState<string[]>(PROVINCE_NAMES)
  const [wards, setWards] = React.useState<string[]>([])
  const [selectedProvinceName, setSelectedProvinceName] = React.useState(
    route.params?.selectedProvinceName ?? '',
  )
  const [selectedWardName, setSelectedWardName] = React.useState(
    route.params?.selectedWardName ?? '',
  )
  const [isAddressLoading] = React.useState(false)
  const [sportOptions, setSportOptions] = React.useState<string[]>([])
  const [isSportLoading, setIsSportLoading] = React.useState(true)
  const [selectedSport, setSelectedSport] = React.useState<string>(
    route.params?.selectedSport ?? '',
  )
  const [dropdownTitle, setDropdownTitle] = React.useState('')
  const [dropdownOptions, setDropdownOptions] = React.useState<DropdownOption[]>([])
  const [isDropdownVisible, setIsDropdownVisible] = React.useState(false)

  const selectedProvince = selectedProvinceName || null
  const selectedWard = selectedWardName || null

  React.useEffect(() => {
    let isMounted = true
    const loadSports = async () => {
      try {
        const sports = await facilityService.getSports()
        if (isMounted) {
          setSportOptions(sports)
          if (sports.length > 0) {
            setSelectedSport(sports[0])
          }
        }
      } finally {
        if (isMounted) {
          setIsSportLoading(false)
        }
      }
    }

    loadSports()
    return () => {
      isMounted = false
    }
  }, [])

  React.useEffect(() => {
    if (!selectedProvinceName) {
      setWards([])
      return
    }
    setWards(PROVINCES_DATA[selectedProvinceName] ?? [])
  }, [selectedProvinceName])

  const openDropdown = (title: string, options: DropdownOption[]) => {
    setDropdownTitle(title)
    setDropdownOptions(options)
    setIsDropdownVisible(true)
  }

  const closeDropdown = () => setIsDropdownVisible(false)

  const openProvincePicker = () => {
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
      return
    }
    openDropdown(
      'Chọn quận / huyện',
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

  const applyFilter = () => {
    navigation.navigate({
      name: 'FacilityManagement',
      params: {
        selectedFilter,
        selectedProvinceName: selectedProvince ?? selectedProvinceName,
        selectedWardName: selectedWard ?? selectedWardName,
        selectedSport,
      },
      merge: true,
    } as never)
  }

  const clearFilter = () => {
    setSelectedFilter('ALL')
    setSelectedProvinceName('')
    setWards([])
    setSelectedWardName('')
    setSelectedSport('')
    navigation.navigate({
      name: 'FacilityManagement',
      params: {
        selectedFilter: 'ALL',
        selectedProvinceName: '',
        selectedWardName: '',
        selectedSport: '',
      },
      merge: true,
    } as never)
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
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Image
            source={require('../../assets/icon/arrow.png')}
            style={styles.backIcon}
            resizeMode="contain"
          />
        </Pressable>
        <Text style={styles.headerTitle}>TÌM KIẾM CƠ SỞ</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        decelerationRate="normal">
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Môn thể thao</Text>
          <View style={styles.chipWrap}>
            {isSportLoading ? (
              <ActivityIndicator color="#59A2FF" />
            ) : (
              sportOptions.map(label => {
                const isActive = selectedSport === label
                return (
                  <Pressable
                    key={label}
                    style={[styles.sportChip, isActive && styles.sportChipActive]}
                    onPress={() =>
                      setSelectedSport(current => (current === label ? '' : label))
                    }>
                    <Text
                      style={[
                        styles.sportChipText,
                        isActive && styles.sportChipTextActive,
                      ]}>
                      {label}
                    </Text>
                  </Pressable>
                )
              })
            )}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Khu vực</Text>
          <View style={styles.regionRow}>
            <Pressable
              style={[styles.regionSelect, isAddressLoading && styles.regionSelectDisabled]}
              onPress={openProvincePicker}
              disabled={isAddressLoading}>
              <Text style={selectedProvince ? styles.regionText : styles.regionPlaceholderText}>
                {isAddressLoading
                  ? 'Đang tải tỉnh / thành...'
                  : selectedProvince ||
                    'Chọn tỉnh / thành'}
              </Text>
              <Text style={styles.regionChevron}>⌄</Text>
            </Pressable>
            <Pressable
              style={[styles.regionSelect, !selectedProvinceName && styles.regionSelectDisabled]}
              onPress={openWardPicker}
              disabled={!selectedProvinceName}>
              <Text style={selectedWard ? styles.regionText : styles.regionPlaceholderText}>
                {!selectedProvinceName
                  ? selectedWardName || 'Chọn quận / huyện'
                  : selectedWard ?? selectedWardName ?? 'Chọn quận / huyện'}
              </Text>
              <Text style={styles.regionChevron}>⌄</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Từ khoá</Text>
          <View style={styles.chipWrap}>
            {keywordOptions.map(option => {
              const isActive = selectedFilter === option.value
              return (
                <Pressable
                  key={option.value}
                  style={[styles.keywordChip, isActive && styles.keywordChipActive]}
                  onPress={() =>
                    setSelectedFilter(current =>
                      current === option.value ? 'ALL' : option.value,
                    )
                  }>
                  <Text
                    style={[
                      styles.keywordChipText,
                      isActive && styles.keywordChipTextActive,
                    ]}>
                    {option.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Pressable style={styles.clearButton} onPress={clearFilter}>
          <Text style={styles.clearButtonText}>XÓA BỘ LỌC</Text>
        </Pressable>
        <Pressable style={styles.applyButton} onPress={applyFilter}>
          <Text style={styles.applyButtonText}>LỌC</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f5' },
  header: {
    backgroundColor: '#59A2FF',
    paddingHorizontal: 16,
    paddingTop: androidStatusBarInset,
    height: 64 + androidStatusBarInset,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e2ea',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { width: 16, height: 16, tintColor: '#fff' },
  headerTitle: { flex: 1, color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  headerSpacer: { width: 36 },
  content: { padding: 20, gap: 16, paddingBottom: 180 },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(224,226,234,0.5)',
    padding: 17,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionTitle: { color: '#191c21', fontSize: 16, fontWeight: '600' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sportChip: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(193,198,212,0.3)',
    backgroundColor: '#f2f3fb',
    paddingHorizontal: 17,
    paddingVertical: 9,
  },
  sportChipActive: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
  },
  sportChipText: { color: '#414752', fontSize: 12, fontWeight: '500' },
  sportChipTextActive: { color: '#fff' },
  regionRow: { flexDirection: 'row', gap: 8 },
  regionSelect: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(193,198,212,0.3)',
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 9,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  regionSelectDisabled: { opacity: 0.6 },
  regionText: { color: '#191c21', fontSize: 14, fontWeight: '400' },
  regionPlaceholderText: { color: '#717783', fontSize: 14, fontWeight: '400' },
  regionChevron: { color: '#6b7280', fontSize: 16, fontWeight: '700' },
  keywordChip: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(193,198,212,0.2)',
    backgroundColor: '#f2f3fb',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  keywordChipActive: {
    backgroundColor: '#dce8ff',
    borderColor: '#59A2FF',
  },
  keywordChipText: { color: '#414752', fontSize: 11, fontWeight: '400' },
  keywordChipTextActive: { color: '#005faf', fontWeight: '600' },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: '#e0e2ea',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 17,
    paddingBottom: 20,
    gap: 8,
  },
  clearButton: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#c1c6d4',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: { color: '#414752', fontSize: 13, fontWeight: '700' },
  applyButton: {
    height: 40,
    borderRadius: 12,
    backgroundColor: '#005faf',
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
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
  modalList: { maxHeight: 360 },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  modalOptionText: { color: '#1f2937', fontSize: 14 },
  modalOptionTextSelected: { color: '#59A2FF', fontWeight: '700' },
  modalCancelButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#eef1f5',
  },
  modalCancelButtonText: { color: '#1f2937', fontWeight: '700' },
})
