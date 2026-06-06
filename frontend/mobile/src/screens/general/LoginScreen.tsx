import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useNavigation } from '@react-navigation/native'
import Icon from 'react-native-vector-icons/Feather'
import { RootStackParamList } from '../../navigation/types'
import { http } from '../../services/http'
import { setAuthSession } from '../../services/auth-session'

const { width, height } = Dimensions.get('window')

interface BlurredOrbProps {
  color: string
  size: number
  opacity?: number
  style?: object
}

const BlurredOrb: React.FC<BlurredOrbProps> = ({ color, size, opacity = 0.5, style }) => (
  <View
    style={[
      {
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
      },
      style,
    ]}
    pointerEvents="none"
  />
)

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const orbSize = width * 0.8

  const handleLogin = async () => {
    if (isSubmitting) return

    const missingFields: string[] = []
    if (!username.trim()) {
      missingFields.push('Tên tài khoản / Số điện thoại')
    }
    if (!password) {
      missingFields.push('Mật khẩu')
    }

    if (missingFields.length > 0) {
      Alert.alert('Thiếu thông tin', `Vui lòng nhập: ${missingFields.join(', ')}.`)
      return
    }

    try {
      setIsSubmitting(true)
      const response = await http.post('/auth/login', {
        accountOrPhone: username.trim(),
        password,
      })

      const role = String(response?.data?.role ?? '').toLowerCase()
      const userId = String(response?.data?.profile?.userid ?? '')
      const macs = String(response?.data?.profile?.macs ?? '')
      const hovaten = String(response?.data?.profile?.hovaten ?? '')
      const hinhanh = String(response?.data?.profile?.hinhanh ?? '')

      setAuthSession({ userId, role, macs, hovaten, hinhanh })

      if (role === 'superadmin') {
        navigation.navigate('AdminRoot')
        return
      }
      if (role === 'admin') {
        navigation.navigate('ManagerRoot')
        return
      }
      if (role === 'staff') {
        navigation.navigate('StaffProfile')
        return
      }
      if (role === 'customer') {
        navigation.navigate('CustomerHome')
        return
      }

      Alert.alert('Đăng nhập thất bại', 'Vai trò tài khoản không hợp lệ.')
    } catch (error: any) {
      const message =
        error?.response?.data?.error ?? error?.message ?? 'Không thể đăng nhập. Vui lòng thử lại.'
      Alert.alert('Đăng nhập thất bại', message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <BlurredOrb
        color="#FEC7EA"
        size={orbSize}
        opacity={0.4}
        style={{ top: -height * 0.1, left: -width * 0.2 }}
      />
      <BlurredOrb
        color="#C6FFCA"
        size={orbSize}
        opacity={0.4}
        style={{ bottom: -height * 0.05, right: -width * 0.2 }}
      />

      <KeyboardAvoidingView style={styles.keyboardAvoidingView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.headerContainer}>
            <View style={styles.logoWrapper}>
              <View style={styles.iconCircle}>
                <Image source={require('../../assets/icon/LOGO.png')} style={styles.logoImage} />
              </View>
              <View style={styles.iconRing} />
            </View>
            <Text style={styles.brandName}>Rensta</Text>
            <Text style={styles.subtitle}>Chào mừng trở lại!</Text>
            <Image source={require('../../assets/icon/LOGIN1.png')} style={styles.loginDecorTop} />
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>TÊN ĐĂNG NHẬP</Text>
              <View style={styles.inputWrapper}>
                <Icon name="user" size={20} color="#757777" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Tên đăng nhập hoặc số điện thoại"
                  placeholderTextColor="#ACADAD"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>MẬT KHẨU</Text>
              <View style={styles.inputWrapper}>
                <Icon name="lock" size={20} color="#757777" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#ACADAD"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity style={styles.passwordToggle} onPress={() => setShowPassword(prev => !prev)}>
                  <Image
                    source={
                      showPassword
                        ? require('../../assets/icon/eye.png')
                        : require('../../assets/icon/closeeye.png')
                    }
                    style={styles.passwordToggleIcon}
                  />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.forgotPasswordBtn}
                onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.loginButton, isSubmitting && styles.loginButtonDisabled]}
              activeOpacity={0.8}
              onPress={() => {
                void handleLogin()
              }}
              disabled={isSubmitting}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
                  <Icon name="arrow-right" size={24} color="white" style={styles.loginButtonIcon} />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Bạn chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.registerLink}>Đăng kí ngay</Text>
              </TouchableOpacity>
            </View>
            <Image source={require('../../assets/icon/LOGIN2.png')} style={styles.loginDecorLeft} />
            <Image source={require('../../assets/icon/LOGIN3.png')} style={styles.loginDecorRight} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEFEFE' },
  keyboardAvoidingView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 48,
  },
  headerContainer: { alignItems: 'center', marginBottom: 40 },
  logoWrapper: { alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  iconCircle: {
    width: 100,
    height: 100,
    backgroundColor: 'white',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  logoImage: { width: 52, height: 52, resizeMode: 'contain' },
  iconRing: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
    borderColor: 'rgba(89, 162, 255, 0.1)',
  },
  brandName: { fontSize: 48, fontWeight: '700', color: '#2D2F2F' },
  subtitle: { fontSize: 16, fontWeight: '500', color: '#5A5C5C', marginTop: 8 },
  loginDecorTop: {
    position: 'absolute',
    right: 12,
    bottom: 10,
    width: 28,
    height: 28,
    resizeMode: 'contain',
    opacity: 0.35,
  },
  formContainer: { width: '100%', marginBottom: 30 },
  inputGroup: { marginBottom: 24 },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5A5C5C',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
    paddingLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    height: 64,
    borderRadius: 9999,
    borderWidth: 0.5,
    borderColor: '#59A2FF',
    paddingHorizontal: 20,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: '#2D2F2F', height: '100%' },
  passwordToggle: { padding: 6, marginLeft: 8 },
  passwordToggleIcon: { width: 18, height: 18, tintColor: '#717783', resizeMode: 'contain' },
  forgotPasswordBtn: { alignSelf: 'flex-end', marginTop: 12, paddingRight: 4 },
  forgotPasswordText: { fontSize: 12, fontWeight: '700', color: '#59A2FF' },
  actionContainer: { width: '100%', alignItems: 'center' },
  loginButton: {
    width: '100%',
    height: 64,
    backgroundColor: '#008BFF',
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    marginBottom: 24,
  },
  loginButtonDisabled: { opacity: 0.7 },
  loginButtonText: { color: 'white', fontSize: 20, fontWeight: '600' },
  loginButtonIcon: { marginLeft: 8 },
  registerContainer: { flexDirection: 'row', alignItems: 'center' },
  registerText: { fontSize: 14, color: '#5A5C5C' },
  registerLink: { fontSize: 14, fontWeight: '700', color: '#59A2FF' },
  loginDecorLeft: {
    position: 'absolute',
    left: -16,
    top: -4,
    width: 34,
    height: 34,
    resizeMode: 'contain',
    opacity: 0.28,
  },
  loginDecorRight: {
    position: 'absolute',
    right: -6,
    bottom: -38,
    width: 30,
    height: 30,
    resizeMode: 'contain',
    opacity: 0.28,
  },
})

export default LoginScreen
