import React from 'react'
import {
  Alert,
  Image,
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
import { facilityService } from '../../services/admin/facility.service'
import { AdminStackParamList } from '../../navigation/admin/types'
import { AdminFacility } from '../../types/admin'
import { adminAccountService } from '../../services/admin/adminaccount.service'
import { AdminHeader } from '../../components/AdminHeader'

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminAccountCreate'>
type AccountRole = 'admin' | 'staff'

const ROLE_OPTIONS: { label: string; value: AccountRole }[] = [
  { label: 'Quản lý', value: 'admin' },
  { label: 'Nhân viên', value: 'staff' },
]

export function AdminAccountCreateFormScreen({ navigation, route }: Props) {
  const isEditMode = route.params?.mode === 'edit'
  const [fullName, setFullName] = React.useState(route.params?.fullName ?? '')
  const [username, setUsername] = React.useState(route.params?.username ?? '')
  const [phone, setPhone] = React.useState(route.params?.phone ?? '')
  const [password, setPassword] = React.useState(route.params?.password ?? '')
  const [confirmPassword, setConfirmPassword] = React.useState(route.params?.confirmPassword ?? '')
  const [selectedRole, setSelectedRole] = React.useState<AccountRole>(route.params?.role ?? 'admin')
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = React.useState(false)
  const [facilities, setFacilities] = React.useState<AdminFacility[]>([])
  const [selectedFacilityId, setSelectedFacilityId] = React.useState(route.params?.facilityId ?? '')
  const [isLoadingFacilities, setIsLoadingFacilities] = React.useState(true)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (route.params?.facilityId) {
      setSelectedFacilityId(route.params.facilityId)
    }
  }, [route.params?.facilityId])

  React.useEffect(() => {
    if (typeof route.params?.fullName === 'string') {
      setFullName(route.params.fullName)
    }
    if (typeof route.params?.username === 'string') {
      setUsername(route.params.username)
    }
    if (typeof route.params?.phone === 'string') {
      setPhone(route.params.phone)
    }
    if (typeof route.params?.password === 'string') {
      setPassword(route.params.password)
    }
    if (typeof route.params?.confirmPassword === 'string') {
      setConfirmPassword(route.params.confirmPassword)
    }
    if (route.params?.role === 'admin' || route.params?.role === 'staff') {
      setSelectedRole(route.params.role)
    }
  }, [
    route.params?.fullName,
    route.params?.username,
    route.params?.phone,
    route.params?.password,
    route.params?.confirmPassword,
    route.params?.role,
  ])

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
        } as AdminFacility)
      : null)

  const openFacilityDropdown = () => {
    if (isLoadingFacilities) {
      return
    }
    navigation.navigate('FacilityManagement', {
      selectionMode: true,
      selectedFacilityId,
      draftAdminAccount: {
        mode: isEditMode ? 'edit' : 'create',
        accountId: route.params?.accountId,
        fullName,
        username,
        phone,
        password,
        confirmPassword,
        role: selectedRole,
        facilityName: selectedFacility?.name,
      },
    })
  }

  const onSave = async () => {
    if (isSubmitting) {
      return
    }

    if (!fullName.trim() || !phone.trim() || !selectedFacilityId || (!isEditMode && !username.trim())) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập họ và tên, tên đăng nhập, số điện thoại và chọn cơ sở quản lý.',
      )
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

    try {
      setIsSubmitting(true)
      if (!isEditMode) {
        await adminAccountService.createAdminAccount({
          username: username.trim(),
          password,
          hovaten: fullName.trim(),
          sdt: phone.trim(),
          macs: selectedFacilityId,
          role: selectedRole,
          email: `${username.trim()}@rensta.local`,
        })
        const createdRoleLabel = selectedRole === 'staff' ? 'nhân viên' : 'quản lý'
        Alert.alert('Thành công', `Tạo tài khoản ${createdRoleLabel} thành công.`, [
          {
            text: 'OK',
            onPress: () =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'AdminAccountManagement' as const }],
              }),
          },
        ])
        return
      }

      if (!route.params?.accountId) {
        Alert.alert('Thiếu thông tin', 'Không tìm thấy tài khoản cần cập nhật.')
        return
      }

      await adminAccountService.updateAccount(route.params.accountId, {
        hovaten: fullName.trim(),
        sdt: phone.trim(),
        macs: selectedFacilityId,
      })

      Alert.alert('Thành công', 'Cập nhật tài khoản thành công.', [
        {
          text: 'OK',
          onPress: () =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'AdminAccountManagement' as const }],
            }),
        },
      ])
    } catch (error: any) {
      const message =
        error?.response?.data?.error ??
        error?.response?.data?.message ??
        error?.message ??
        (isEditMode ? 'Không thể cập nhật tài khoản.' : 'Không thể tạo tài khoản.')
      Alert.alert(isEditMode ? 'Cập nhật tài khoản thất bại' : 'Tạo tài khoản thất bại', message)
    } finally {
      setIsSubmitting(false)
    }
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
      <AdminHeader title={isEditMode ? 'CHỈNH SỬA TÀI KHOẢN' : 'THÊM TÀI KHOẢN'} />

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
            label="TÊN ĐĂNG NHẬP"
            value={username}
            onChangeText={setUsername}
            placeholder="Nhập tên đăng nhập"
          />
          <Field
            label="SỐ ĐIỆN THOẠI"
            value={phone}
            onChangeText={setPhone}
            placeholder="Ví dụ: 0123456789"
            keyboardType="phone-pad"
          />
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>VAI TRÒ</Text>
            {isEditMode ? (
              <View style={[styles.selector, styles.selectorDisabled]}>
                <Text style={styles.selectorValue}>
                  {ROLE_OPTIONS.find(option => option.value === selectedRole)?.label ?? 'Quản lý'}
                </Text>
              </View>
            ) : (
              <View>
                <Pressable
                  style={styles.selector}
                  onPress={() => setIsRoleDropdownOpen(current => !current)}>
                  <Text style={styles.selectorValue}>
                    {ROLE_OPTIONS.find(option => option.value === selectedRole)?.label ?? 'Quản lý'}
                  </Text>
                  <Icon
                    name={isRoleDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#414752"
                    style={styles.selectorIcon}
                  />
                </Pressable>
                {isRoleDropdownOpen ? (
                  <View style={styles.dropdownMenu}>
                    {ROLE_OPTIONS.map(option => (
                      <Pressable
                        key={option.value}
                        style={[
                          styles.dropdownItem,
                          selectedRole === option.value && styles.dropdownItemActive,
                        ]}
                        onPress={() => {
                          setSelectedRole(option.value)
                          setIsRoleDropdownOpen(false)
                        }}>
                        <Text
                          style={[
                            styles.dropdownItemText,
                            selectedRole === option.value && styles.dropdownItemTextActive,
                          ]}>
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            )}
          </View>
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
        <Pressable style={[styles.saveButton, isSubmitting && styles.buttonDisabled]} onPress={onSave} disabled={isSubmitting}>
          <Text style={styles.saveButtonText}>
            {isEditMode ? 'LƯU THAY ĐỔI' : 'LƯU TÀI KHOẢN'}
          </Text>
        </Pressable>

        <Pressable style={[styles.cancelButton, isSubmitting && styles.buttonDisabled]} onPress={() => navigation.goBack()} disabled={isSubmitting}>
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
  keyboardType?: 'default' | 'phone-pad'
  secureTextEntry?: boolean
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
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
          style={[styles.fieldInput, secureTextEntry ? styles.fieldInputWithToggle : null]}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry ? !isPasswordVisible : false}
          // Mật khẩu: KHÔNG để bàn phím tự viết hoa / tự sửa -> tránh lưu sai mật khẩu
          autoCapitalize={secureTextEntry ? 'none' : 'sentences'}
          autoCorrect={!secureTextEntry}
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
    minHeight: 48,
    justifyContent: 'center',
  },
  selectorIcon: { position: 'absolute', right: 16, top: 15 },
  selectorDisabled: { opacity: 0.6 },
  selectorValue: { color: '#1a1c1e', fontSize: 14, paddingRight: 28 },
  selectorPlaceholder: { color: '#717783', fontSize: 14 },
  dropdownMenu: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 17,
    paddingVertical: 14,
    backgroundColor: '#fff',
  },
  dropdownItemActive: { backgroundColor: '#eaf2ff' },
  dropdownItemText: { color: '#1a1c1e', fontSize: 14, fontWeight: '500' },
  dropdownItemTextActive: { color: '#005faf', fontWeight: '700' },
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
  buttonDisabled: { opacity: 0.7 },
})
