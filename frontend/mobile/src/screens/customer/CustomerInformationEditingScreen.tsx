import React, { useState, useEffect } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { CustomerHomeStackParamList } from '../../navigation/customer/types'
import { profileService } from '../../services/customer/profile.service'
import { launchImageLibrary } from 'react-native-image-picker'

type NavigationProp = NativeStackNavigationProp<CustomerHomeStackParamList, 'CustomerInformationEditing'>

export function CustomerInformationEditingScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<NavigationProp>()

  // Personal info state
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [avatarUri, setAvatarUri] = useState<any>(require('../../assets/icon/profile.png'))
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Password visibility toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Validation state
  const [newPasswordError, setNewPasswordError] = useState('')
  const [newPasswordValid, setNewPasswordValid] = useState(false)
  const [currentPasswordValid, setCurrentPasswordValid] = useState(false)
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  const [confirmPasswordValid, setConfirmPasswordValid] = useState(false)

  // Load profile khi mount
  useEffect(() => {
    profileService.getProfile()
      .then(data => {
        setFullName(data.hovaten ?? '')
        setPhone(data.sdt ?? '')
        setEmail(data.email ?? '')
        setUsername(data.username ?? '')
        if (data.hinhanh) {
          setAvatarUri({ uri: data.hinhanh })
        }
      })
      .catch(err => console.error('Lỗi tải profile:', err))
      .finally(() => setLoadingProfile(false))
  }, [])

  const handlePickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: false,
      },
      async (response) => {
        if (response.didCancel) {
          return;
        }
        if (response.errorMessage) {
          Alert.alert('Lỗi', response.errorMessage);
          return;
        }
        if (response.assets && response.assets[0]) {
          const asset = response.assets[0];
          setAvatarUri({ uri: asset.uri });
          // Upload the image
          try {
            setUploadingImage(true);
            const result = await profileService.uploadProfileImage(asset.uri!);
            // Update local state with the uploaded URL
            setAvatarUri({ uri: result.url });
          } catch (error: any) {
            Alert.alert('Lỗi', error?.response?.data?.message ?? 'Không thể upload ảnh');
            // Revert to original
            setAvatarUri(require('../../assets/icon/profile.png'));
          } finally {
            setUploadingImage(false);
          }
        }
      }
    );
  }

  const validateNewPassword = (text: string) => {
    setNewPassword(text)
    if (text.length === 0) {
      setNewPasswordError('')
      setNewPasswordValid(false)
      if (confirmPassword.length > 0) {
        setConfirmPasswordError('Mật khẩu mới không trùng khớp, vui lòng nhập lại')
        setConfirmPasswordValid(false)
      }
      return
    }
    if (text.length < 6) {
      setNewPasswordError('Mật khẩu phải có ít nhất 6 ký tự')
      setNewPasswordValid(false)
    } else {
      setNewPasswordError('')
      setNewPasswordValid(true)
    }
    if (confirmPassword.length > 0) {
      if (confirmPassword === text) {
        setConfirmPasswordError('')
        setConfirmPasswordValid(true)
      } else {
        setConfirmPasswordError('Mật khẩu mới không trùng khớp, vui lòng nhập lại')
        setConfirmPasswordValid(false)
      }
    }
  }

  const validateConfirmPassword = (text: string) => {
    setConfirmPassword(text)
    if (text.length === 0) {
      setConfirmPasswordError('')
      setConfirmPasswordValid(false)
      return
    }
    if (text === newPassword && newPasswordValid) {
      setConfirmPasswordError('')
      setConfirmPasswordValid(true)
    } else {
      setConfirmPasswordError('Mật khẩu mới không trùng khớp, vui lòng nhập lại')
      setConfirmPasswordValid(false)
    }
  }

  const handleSave = async () => {
    const isChangingPassword = currentPassword.length > 0 || newPassword.length > 0 || confirmPassword.length > 0

    if (isChangingPassword) {
      if (!currentPassword) {
        Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu hiện tại')
        return
      }
      if (!newPasswordValid) {
        Alert.alert('Lỗi', 'Mật khẩu mới không hợp lệ')
        return
      }
      if (!confirmPasswordValid) {
        Alert.alert('Lỗi', 'Mật khẩu nhập lại không trùng khớp')
        return
      }
    }

    try {
      setSaving(true)

      // Cập nhật thông tin cá nhân
      await profileService.updateProfile({
        fullName: fullName.trim(),
        username: username.trim(),
        phone: phone.trim(),
        email: email.trim(),
      })

      // Đổi mật khẩu nếu có
      if (isChangingPassword) {
        await profileService.changePassword(currentPassword, newPassword)
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setCurrentPasswordValid(false)
        setNewPasswordValid(false)
        setConfirmPasswordValid(false)
      }

      Alert.alert('Thành công', 'Lưu thông tin thành công!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      const msg = error?.response?.data?.message ?? error?.message ?? 'Có lỗi xảy ra.'
      Alert.alert('Lỗi', msg)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigation.goBack()
  }

  if (loadingProfile) {
    return (
      <View style={[s.root, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={{ color: '#FFFFFF', marginTop: 12, fontFamily: 'Lexend' }}>Đang tải thông tin...</Text>
      </View>
    )
  }

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>CHỈNH SỬA THÔNG TIN</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={s.body} contentContainerStyle={s.bodyContent} keyboardShouldPersistTaps="handled">

          {/* Profile Photo */}
          <View style={s.photoSection}>
            <View style={s.avatarContainer}>
              <View style={s.avatarBorder}>
                <View style={s.avatarWrapper}>
                  <Image
                    source={avatarUri}
                    style={s.avatarImage}
                  />
                  {uploadingImage && (
                    <View style={s.uploadingOverlay}>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity style={s.cameraBtn} onPress={handlePickImage} disabled={uploadingImage}>
                <Icon name="camera" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Personal Information Section */}
          <View style={s.sectionCard}>
            <Text style={s.sectionTitle}>THÔNG TIN CÁ NHÂN</Text>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Họ và tên</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.textInput}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nhập họ và tên"
                  placeholderTextColor="#A1A1AA"
                />
              </View>
            </View>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Số điện thoại</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.textInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#A1A1AA"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Email</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.textInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Nhập email"
                  placeholderTextColor="#A1A1AA"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>

          {/* Account Section */}
          <View style={s.sectionCard}>
            <Text style={s.sectionTitle}>TÀI KHOẢN</Text>

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Tên đăng nhập</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.textInput}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Nhập tên đăng nhập"
                  placeholderTextColor="#A1A1AA"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={[s.divider, { marginLeft: 0, marginBottom: 20 }]} />

            {/* Change Password Part */}
            <Text style={[s.fieldLabel, { marginBottom: 12, fontWeight: '700' }]}>Đổi mật khẩu</Text>

            {/* Current Password */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Mật khẩu hiện tại</Text>
              <View style={[s.inputContainer, currentPasswordValid ? s.inputValid : null]}>
                <TextInput
                  style={s.textInput}
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text)
                    setCurrentPasswordValid(text.length > 0)
                  }}
                  placeholder="Nhập mật khẩu hiện tại"
                  placeholderTextColor="#A1A1AA"
                  secureTextEntry={!showCurrentPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity style={s.eyeBtn} onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                  <Image
                    source={
                      showCurrentPassword
                        ? require('../../assets/icon/eye.png')
                        : require('../../assets/icon/closeeye.png')
                    }
                    style={s.eyeIcon}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* New Password */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Mật khẩu mới</Text>
              <View style={[s.inputContainer, newPasswordError ? s.inputError : null, newPasswordValid ? s.inputValid : null]}>
                <TextInput
                  style={[s.textInput, !currentPassword && { opacity: 0.5 }]}
                  value={newPassword}
                  onChangeText={validateNewPassword}
                  placeholder="Nhập mật khẩu mới"
                  placeholderTextColor="#A1A1AA"
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                  editable={currentPassword.length > 0}
                />
                <TouchableOpacity
                  style={s.eyeBtn}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  disabled={!currentPassword}
                >
                  <Image
                    source={
                      showNewPassword
                        ? require('../../assets/icon/eye.png')
                        : require('../../assets/icon/closeeye.png')
                    }
                    style={[s.eyeIcon, !currentPassword && { tintColor: '#C1C6D4' }]}
                  />
                </TouchableOpacity>
                {newPasswordValid && (
                  <View style={s.checkIcon}>
                    <Icon name="check-circle" size={20} color="#22C55E" />
                  </View>
                )}
              </View>
              {newPasswordError ? (
                <Text style={s.errorText}>{newPasswordError}</Text>
              ) : null}
            </View>

            {/* Confirm New Password */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Nhập lại mật khẩu mới</Text>
              <View style={[s.inputContainer, confirmPasswordError ? s.inputError : null, confirmPasswordValid ? s.inputValid : null]}>
                <TextInput
                  style={[s.textInput, !currentPassword && { opacity: 0.5 }]}
                  value={confirmPassword}
                  onChangeText={validateConfirmPassword}
                  placeholder="Nhập lại mật khẩu mới"
                  placeholderTextColor="#A1A1AA"
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={currentPassword.length > 0}
                />
                <TouchableOpacity
                  style={s.eyeBtn}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={!currentPassword}
                >
                  <Image
                    source={
                      showConfirmPassword
                        ? require('../../assets/icon/eye.png')
                        : require('../../assets/icon/closeeye.png')
                    }
                    style={[s.eyeIcon, !currentPassword && { tintColor: '#C1C6D4' }]}
                  />
                </TouchableOpacity>
                {confirmPasswordValid && (
                  <View style={s.checkIcon}>
                    <Icon name="check-circle" size={20} color="#22C55E" />
                  </View>
                )}
              </View>
              {confirmPasswordError ? (
                <Text style={s.errorText}>{confirmPasswordError}</Text>
              ) : null}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={s.actionSection}>
            <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.7 }]} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.saveBtnText}>LƯU THAY ĐỔI</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={handleCancel} disabled={saving}>
              <Text style={s.cancelBtnText}>HỦY</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#59A2FF' },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  body: { flex: 1, backgroundColor: '#F5F7FA' },
  bodyContent: { paddingBottom: 40 },

  // Profile Photo
  photoSection: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#F5F7FA',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarBorder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E0E2EA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarWrapper: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 4,
  },

  // Section Card
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Plus Jakarta Sans',
    marginBottom: 20,
    textTransform: 'uppercase',
  },

  // Fields
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#414752',
    fontFamily: 'Lexend',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    paddingHorizontal: 16,
    height: 50,
  },
  inputError: {
    borderColor: '#E53935',
    borderWidth: 1.5,
  },
  inputValid: {
    borderColor: '#22C55E',
    borderWidth: 1.5,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#191C21',
    fontFamily: 'Lexend',
    height: '100%',
  },
  eyeBtn: {
    padding: 6,
    marginLeft: 4,
  },
  eyeIcon: { width: 18, height: 18, tintColor: '#717783', resizeMode: 'contain' },
  checkIcon: {
    marginLeft: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#E53935',
    fontFamily: 'Lexend',
    marginTop: 6,
    marginLeft: 4,
  },

  // Actions
  actionSection: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
    gap: 12,
  },
  saveBtn: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#005FAF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Lexend',
    textTransform: 'uppercase',
  },
  cancelBtn: {
    backgroundColor: '#E0E2EA',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#414752',
    fontFamily: 'Plus Jakarta Sans',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 10,
  },
})
