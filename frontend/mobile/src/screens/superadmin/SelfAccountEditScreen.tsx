import React from 'react'
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SuperAdminStackParamList } from '../../navigation/superadmin/types'
import { http } from '../../services/http'

type Props = NativeStackScreenProps<SuperAdminStackParamList, 'SelfAccountEdit'>

export function SelfAccountEditScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const [fullName, setFullName] = React.useState('')
  const [username, setUsername] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [oldPassword, setOldPassword] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmNewPassword, setConfirmNewPassword] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    let mounted = true
    const loadMe = async () => {
      try {
        const response = await http.get('/auth/me')
        const profile = response?.data?.profile
        if (!mounted) {
          return
        }
        setFullName(String(profile?.hovaten ?? '').trim())
        setUsername(String(profile?.username ?? '').trim())
        setPhone(String(profile?.sdt ?? '').trim())
      } catch {
        if (mounted) {
          Alert.alert('Thông báo', 'Không thể tải thông tin tài khoản.')
        }
      }
    }
    loadMe()
    return () => {
      mounted = false
    }
  }, [])

  const onSave = async () => {
    if (isSubmitting) {
      return
    }
    if (!fullName.trim() || !username.trim() || !phone.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập họ tên, tên đăng nhập và số điện thoại.')
      return
    }
    const hasAnyPasswordInput =
      Boolean(oldPassword) || Boolean(newPassword) || Boolean(confirmNewPassword)
    if (hasAnyPasswordInput) {
      if (!oldPassword || !newPassword || !confirmNewPassword) {
        Alert.alert(
          'Thiếu thông tin',
          'Vui lòng nhập mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu mới.',
        )
        return
      }
      if (newPassword !== confirmNewPassword) {
        Alert.alert(
          'Mật khẩu chưa khớp',
          'Mật khẩu mới và xác nhận mật khẩu mới phải giống nhau.',
        )
        return
      }
    }
    try {
      setIsSubmitting(true)
      if (hasAnyPasswordInput) {
        await http.patch('/auth/me/change-password', {
          oldPassword,
          newPassword,
        })
      }
      await http.patch('/auth/me', {
        fullName: fullName.trim(),
        username: username.trim(),
        phone: phone.trim(),
        hovaten: fullName.trim(),
        sdt: phone.trim(),
      })
      setOldPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
      Alert.alert('Thành công', 'Đã cập nhật thông tin tài khoản.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      const message =
        error?.response?.data?.error ??
        error?.response?.data?.message ??
        error?.message ??
        'Không thể cập nhật thông tin tài khoản.'
      Alert.alert('Cập nhật thất bại', message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top, minHeight: 64 + insets.top }]}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()} hitSlop={12}>
          <Image source={require('../../assets/icon/arrow.png')} style={styles.backIcon} />
        </Pressable>
        <Text style={styles.headerTitle}>CHỈNH SỬA THÔNG TIN</Text>
        <View style={styles.headerSpacer} />
      </View>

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
          <Field
            label="MẬT KHẨU HIỆN TẠI"
            value={oldPassword}
            onChangeText={setOldPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Field
            label="MẬT KHẨU MỚI"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="••••••••"
            secureTextEntry
          />
          <Field
            label="XÁC NHẬN MẬT KHẨU MỚI"
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            placeholder="••••••••"
            secureTextEntry
          />
        </View>
      </ScrollView>

      <View style={styles.bottomActionBar}>
        <Pressable
          style={[styles.saveButton, isSubmitting && styles.buttonDisabled]}
          onPress={onSave}
          disabled={isSubmitting}>
          <Text style={styles.saveButtonText}>LƯU THAY ĐỔI</Text>
        </Pressable>
      </View>
    </SafeAreaView>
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
    textAlign: 'center',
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
  uploadText: {
    color: '#414752',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f9fafb',
    padding: 17,
    gap: 16,
  },
  fieldWrap: { gap: 4 },
  fieldInputWrap: { position: 'relative', justifyContent: 'center' },
  fieldLabel: {
    color: '#414752',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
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
    height: 34,
    borderRadius: 999,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  buttonDisabled: { opacity: 0.7 },
})
