import React from 'react'
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { facilityService } from '../../services/superadmin/facility.service'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { SuperAdminFacility } from '../../types/superadmin'
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'AdminAccountCreate'>

type DropdownOption = {
  key: string
  label: string
  onPress: () => void
}

export function AdminAccountCreateScreen({ navigation, route }: Props) {
  return <AdminAccountCreateScreenContent navigation={navigation} route={route} />
}

function AdminAccountCreateScreenContent({ navigation, route }: Props) {
  const isEditMode = route.params?.mode === 'edit'
  const [fullName, setFullName] = React.useState(route.params?.fullName ?? '')
  const [email, setEmail] = React.useState(route.params?.email ?? '')
  const [phone, setPhone] = React.useState(route.params?.phone ?? '')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [facilities, setFacilities] = React.useState<SuperAdminFacility[]>([])
  const [selectedFacilityId, setSelectedFacilityId] = React.useState(route.params?.facilityId ?? '')
  const [isLoadingFacilities, setIsLoadingFacilities] = React.useState(true)
  const [dropdownTitle, setDropdownTitle] = React.useState('')
  const [dropdownOptions, setDropdownOptions] = React.useState<DropdownOption[]>([])
  const [isDropdownVisible, setIsDropdownVisible] = React.useState(false)

  React.useEffect(() => {
    let isMounted = true

    const loadFacilities = async () => {
      try {
        const data = await facilityService.getFacilities()
        if (isMounted) {
          setFacilities(data)
        }
      } finally {
        if (isMounted) {
          setIsLoadingFacilities(false)
        }
      }
    }

    loadFacilities()

    return () => {
      isMounted = false
    }
  }, [])

  const selectedFacility =
    facilities.find(item => item.id === selectedFacilityId) ??
    (route.params?.facilityId && route.params?.facilityName
      ? ({
          id: route.params.facilityId,
          name: route.params.facilityName,
        } as SuperAdminFacility)
      : null)

  const openDropdown = (title: string, options: DropdownOption[]) => {
    setDropdownTitle(title)
    setDropdownOptions(options)
    setIsDropdownVisible(true)
  }

  const closeDropdown = () => {
    setIsDropdownVisible(false)
  }

  const openFacilityDropdown = () => {
    if (isLoadingFacilities) {
      return
    }

    openDropdown(
      'Chọn cơ sở quản lý',
      facilities.map(item => ({
        key: item.id,
        label: item.name,
        onPress: () => {
          setSelectedFacilityId(item.id)
          closeDropdown()
        },
      })),
    )
  }

  const onSave = () => {
    if (!fullName.trim() || !email.trim() || !phone.trim() || !selectedFacilityId) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập họ và tên, email, số điện thoại và chọn cơ sở quản lý.',
      )
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Sai định dạng', 'Email không hợp lệ.')
      return
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      Alert.alert('Sai định dạng', 'Số điện thoại phải đúng 10 chữ số.')
      return
    }

    if (!isEditMode && (!password || !confirmPassword)) {
      Alert.alert('Thiếu mật khẩu', 'Vui lòng nhập mật khẩu và xác nhận mật khẩu.')
      return
    }

    if (!isEditMode && password !== confirmPassword) {
      Alert.alert('Mật khẩu chưa khớp', 'Mật khẩu và xác nhận mật khẩu phải giống nhau.')
      return
    }

    navigation.goBack()
  }

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    navigation.navigate('AdminAccountManagement')
  }

  return (
    <View style={styles.container}>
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

      <SuperAdminHeader title={isEditMode ? 'CHỈNH SỬA TÀI KHOẢN' : 'THÊM TÀI KHOẢN'} />

      <ScrollView contentContainerStyle={styles.content} decelerationRate="normal">
        <Pressable style={styles.uploadBox}>
          <Image source={require('../../assets/icon/picture.png')} style={styles.uploadIcon} />
          <Text style={styles.uploadText}>Thêm hình ảnh</Text>
        </Pressable>

        <View style={styles.formCard}>
          <Field
            label="HỌ VÀ TÊN"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ví dụ: Nguyễn Văn A"
          />
          <Field
            label="SỐ ĐIỆN THOẠI"
            value={phone}
            onChangeText={setPhone}
            placeholder="Ví dụ: 0123456789"
            keyboardType="phone-pad"
          />
          <Field
            label="EMAIL"
            value={email}
            onChangeText={setEmail}
            placeholder="Ví dụ: admin@example.com"
            keyboardType="email-address"
          />
          <Pressable
            style={[styles.selector, isLoadingFacilities && styles.selectorDisabled]}
            onPress={openFacilityDropdown}
            disabled={isLoadingFacilities}>
            <Text style={styles.fieldLabel}>CƠ SỞ QUẢN LÝ</Text>
            <Text style={selectedFacility ? styles.selectorValue : styles.selectorPlaceholder}>
              {isLoadingFacilities
                ? 'Đang tải danh sách cơ sở...'
                : selectedFacility?.name ?? 'Chọn cơ sở quản lý'}
            </Text>
          </Pressable>
          {!isEditMode ? (
            <>
              <Field
                label="TẠO MẬT KHẨU"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
              />
              <Field
                label="XÁC NHẬN MẬT KHẨU"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                secureTextEntry
              />
            </>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.bottomActionBar}>
        <Pressable style={styles.saveButton} onPress={onSave}>
          <Text style={styles.saveButtonText}>
            {isEditMode ? 'LƯU THAY ĐỔI' : 'LƯU TÀI KHOẢN'}
          </Text>
        </Pressable>

        <Pressable style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButtonText}>HỦY</Text>
        </Pressable>
      </View>
    </View>
  )
}

type FieldProps = {
  label: string
  value: string
  onChangeText: (text: string) => void
  placeholder: string
  multiline?: boolean
  keyboardType?: 'default' | 'phone-pad' | 'email-address'
  secureTextEntry?: boolean
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  secureTextEntry,
}: FieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false)

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldInputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#717783"
          style={[
            styles.fieldInput,
            multiline ? styles.fieldTextarea : null,
            secureTextEntry ? styles.fieldInputWithToggle : null,
          ]}
          multiline={multiline}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry ? !isPasswordVisible : false}
          // Mật khẩu: KHÔNG để bàn phím tự viết hoa / tự sửa -> tránh lưu sai mật khẩu
          autoCapitalize={secureTextEntry ? 'none' : 'sentences'}
          autoCorrect={!secureTextEntry}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
        {secureTextEntry ? (
          <Pressable
            style={styles.passwordToggle}
            onPress={() => setIsPasswordVisible(current => !current)}
            hitSlop={8}>
            <Image
              source={
                isPasswordVisible
                  ? require('../../assets/icon/eye.png')
                  : require('../../assets/icon/closeeye.png')
              }
              style={styles.passwordToggleIcon}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f5' },
  header: {
    minHeight: 64 ,
    backgroundColor: '#59A2FF',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingHorizontal: 16,
        flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { width: 16, height: 16, tintColor: '#fff' },
  headerTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.45,
  },
  headerSpacer: { width: 40 },
  content: { paddingHorizontal: 20, paddingTop: 26, paddingBottom: 132, gap: 14 },
  uploadBox: {
    height: 192,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#c1c6d4',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIcon: { width: 30, height: 30, tintColor: '#586172', marginBottom: 8 },
  uploadText: { color: '#414752', fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6 },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f9fafb',
    padding: 17,
    gap: 16,
  },
  fieldWrap: { gap: 4 },
  fieldLabel: { color: '#414752', fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6 },
  fieldInputWrap: { position: 'relative', justifyContent: 'center' },
  fieldInput: {
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    paddingHorizontal: 17,
    paddingVertical: 14,
    color: '#1a1c1e',
    fontSize: 14,
  },
  fieldInputWithToggle: { paddingRight: 50 },
  fieldTextarea: {
    minHeight: 107,
    paddingTop: 13,
    paddingBottom: 13,
  },
  passwordToggle: {
    position: 'absolute',
    right: 14,
    alignSelf: 'center',
  },
  passwordToggleIcon: { width: 18, height: 18, tintColor: '#717783', resizeMode: 'contain' },
  selector: {
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    paddingHorizontal: 17,
    paddingVertical: 14,
    gap: 6,
  },
  selectorDisabled: {
    opacity: 0.6,
  },
  selectorValue: {
    color: '#1a1c1e',
    fontSize: 14,
  },
  selectorPlaceholder: {
    color: '#717783',
    fontSize: 14,
  },
  bottomActionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    elevation: 20,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  saveButton: {
    width: '100%',
    height: 42,
    borderRadius: 999,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 20,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  cancelButton: {
    width: '100%',
    height: 42,
    borderRadius: 999,
    backgroundColor: 'rgba(193,198,212,0.84)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#2d2f2f',
    fontSize: 20,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0.5,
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

