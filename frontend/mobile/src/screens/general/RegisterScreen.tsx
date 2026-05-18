import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { http } from '../../services/http';

const { width, height } = Dimensions.get('window');

interface BlurredOrbProps {
  color: string;
  size: number;
  opacity?: number;
  style?: object;
}

const BlurredOrb: React.FC<BlurredOrbProps> = ({ color, size, opacity = 0.5, style }) => {
  return (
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
  );
};

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const headerTopPadding = Math.max(0, (StatusBar.currentHeight ?? 0) + 18 - 70);
  const goToLogin = () => {
    const parentNavigation = navigation.getParent<NavigationProp<RootStackParamList>>();
    if (parentNavigation) {
      parentNavigation.navigate('Login');
      return;
    }
    navigation.navigate('Login');
  };
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    phone: '',
    email: '',
    otp: '',
    password: '',
    confirmPassword: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const orbSize = width * 0.8;
  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === 'email') {
      setOtpVerified(false);
    }
  };

  const handleSendOtp = async () => {
    if (isSendingOtp) return;

    const email = formData.email.trim().toLowerCase();
    if (!email) {
      Alert.alert('Thiếu email', 'Vui lòng nhập email để nhận OTP.');
      return;
    }

    try {
      setIsSendingOtp(true);
      await http.post('/auth/otp/send', {
        email,
        purpose: 'register',
      });
      setOtpVerified(false);
      Alert.alert('Đã gửi OTP', 'Vui lòng kiểm tra email của bạn.');
    } catch (error: any) {
      const message = error?.response?.data?.error ?? error?.message ?? 'Không thể gửi OTP.';
      Alert.alert('Gửi OTP thất bại', message);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (isVerifyingOtp) return;

    const email = formData.email.trim().toLowerCase();
    const otp = formData.otp.trim();
    if (!email || !otp) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập email và mã OTP.');
      return;
    }

    try {
      setIsVerifyingOtp(true);
      await http.post('/auth/otp/verify', {
        email,
        purpose: 'register',
        otp,
      });
      setOtpVerified(true);
      Alert.alert('Xác thực thành công', 'OTP hợp lệ, bạn có thể đăng ký tài khoản.');
    } catch (error: any) {
      setOtpVerified(false);
      const message = error?.response?.data?.error ?? error?.message ?? 'Không thể xác thực OTP.';
      Alert.alert('Xác thực OTP thất bại', message);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleRegister = async () => {
    if (isSubmitting) return;

    const missingFields: string[] = [];
    if (!formData.fullName.trim()) missingFields.push('Họ và tên');
    if (!formData.username.trim()) missingFields.push('Tên đăng nhập');
    if (!formData.phone.trim()) missingFields.push('Số điện thoại');
    if (!formData.email.trim()) missingFields.push('Email');
    if (!formData.password) missingFields.push('Mật khẩu');
    if (!formData.confirmPassword) missingFields.push('Xác nhận mật khẩu');

    if (missingFields.length > 0) {
      Alert.alert('Thiếu thông tin', `Vui lòng nhập: ${missingFields.join(', ')}.`);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Mật khẩu chưa khớp', 'Mật khẩu và xác nhận mật khẩu phải giống nhau.');
      return;
    }
    if (!otpVerified) {
      Alert.alert('Chưa xác thực OTP', 'Vui lòng gửi và xác thực OTP trước khi đăng ký.');
      return;
    }

    try {
      setIsSubmitting(true);
      await http.post('/auth/register', {
        fullName: formData.fullName.trim(),
        username: formData.username.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      Alert.alert('Thành công', 'Tạo tài khoản thành công.', [
        { text: 'OK', onPress: goToLogin },
      ]);
    } catch (error: any) {
      const message =
        error?.response?.data?.error ??
        error?.message ??
        'Không thể tạo tài khoản. Vui lòng thử lại.';
      Alert.alert('Đăng ký thất bại', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <BlurredOrb color="#FEC7EA" size={orbSize} opacity={0.3} style={{ top: -100, left: -100 }} />
      <BlurredOrb color="#FB5151" size={orbSize * 0.7} opacity={0.2} style={{ bottom: 100, left: -150 }} />
      <BlurredOrb color="#C6FFCA" size={orbSize} opacity={0.3} style={{ top: 200, right: -150 }} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.backHeader, { paddingTop: headerTopPadding }]}>
          <TouchableOpacity style={styles.backButton} hitSlop={16} onPress={goToLogin}>
            <Icon name="arrow-left" size={24} color="#01345E" />
            <Text style={styles.backText}>Trở về trang đăng nhập</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.logoWrapper}>
              <View style={styles.iconCircle}>
                <Icon name="search" size={40} color="#59A2FF" />
              </View>
              <View style={styles.iconRing} />
            </View>
            <Text style={styles.brandName}>Rensta</Text>
            <Text style={styles.title}>Tạo tài khoản</Text>
            <Text style={styles.subtitle}>Điền thông tin để bắt đầu</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>HỌ VÀ TÊN</Text>
              <View style={styles.inputWrapper}>
                <Icon name="user" size={18} color="#3F95F7" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  placeholderTextColor="#ACADAD"
                  value={formData.fullName}
                  onChangeText={(value) => updateField('fullName', value)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TÊN ĐĂNG NHẬP</Text>
              <View style={styles.inputWrapper}>
                <Icon name="at-sign" size={18} color="#59A2FF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên đăng nhập"
                  placeholderTextColor="#ACADAD"
                  autoCapitalize="none"
                  value={formData.username}
                  onChangeText={(value) => updateField('username', value)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>SỐ ĐIỆN THOẠI</Text>
              <View style={styles.inputWrapper}>
                <Icon name="phone" size={18} color="#9F0519" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#ACADAD"
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={(value) => updateField('phone', value)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputWrapper}>
                <Icon name="mail" size={18} color="#008BFF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="example@email.com"
                  placeholderTextColor="#ACADAD"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(value) => updateField('email', value)}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.otpActionBtn, isSendingOtp && styles.otpActionBtnDisabled]}
              onPress={handleSendOtp}
              disabled={isSendingOtp}
            >
              {isSendingOtp ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.otpActionText}>GỬI MÃ OTP</Text>
              )}
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>XÁC NHẬN OTP</Text>
              <View style={styles.inputWrapper}>
                <Icon name="shield" size={18} color="#59A2FF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập mã gồm 6 số"
                  placeholderTextColor="#ACADAD"
                  keyboardType="number-pad"
                  value={formData.otp}
                  onChangeText={(value) => updateField('otp', value)}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.otpActionBtn, isVerifyingOtp && styles.otpActionBtnDisabled]}
              onPress={handleVerifyOtp}
              disabled={isVerifyingOtp}
            >
              {isVerifyingOtp ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.otpActionText}>{otpVerified ? 'OTP ĐÃ XÁC THỰC' : 'XÁC NHẬN OTP'}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TẠO MẬT KHẨU</Text>
              <View style={styles.inputWrapper}>
                <Icon name="lock" size={18} color="#794E6B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  secureTextEntry={!showPassword}
                  placeholderTextColor="#ACADAD"
                  value={formData.password}
                  onChangeText={(value) => updateField('password', value)}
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
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>XÁC NHẬN MẬT KHẨU</Text>
              <View style={styles.inputWrapper}>
                <Icon name="lock" size={18} color="#794E6B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  secureTextEntry={!showConfirmPassword}
                  placeholderTextColor="#ACADAD"
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateField('confirmPassword', value)}
                />
                <TouchableOpacity style={styles.passwordToggle} onPress={() => setShowConfirmPassword(prev => !prev)}>
                  <Image
                    source={
                      showConfirmPassword
                        ? require('../../assets/icon/eye.png')
                        : require('../../assets/icon/closeeye.png')
                    }
                    style={styles.passwordToggleIcon}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
            onPress={handleRegister}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>ĐĂNG KÝ</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Bạn đã có tài khoản? </Text>
            <TouchableOpacity onPress={goToLogin}>
              <Text style={styles.footerLink}>Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEFEFE' },
  backHeader: { paddingHorizontal: 16, zIndex: 100, elevation: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, minHeight: 44 },
  backText: { fontSize: 20, color: '#01345E', marginLeft: 8, fontWeight: '400' },
  scrollContent: { paddingHorizontal: 32, paddingBottom: 50, paddingTop: 20 },
  header: { alignItems: 'center', marginBottom: 30 },
  logoWrapper: { marginBottom: 15, alignItems: 'center', justifyContent: 'center' },
  iconCircle: { width: 100, height: 100, backgroundColor: 'white', borderRadius: 50, justifyContent: 'center', alignItems: 'center', elevation: 10, shadowOpacity: 0.1, shadowRadius: 20 },
  iconRing: { position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: 'rgba(89, 162, 255, 0.1)' },
  brandName: { fontSize: 48, fontWeight: '700', color: '#2D2F2F', marginBottom: 10 },
  title: { fontSize: 30, fontWeight: '700', color: '#2D2F2F', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#5A5C5C', fontWeight: '500' },
  form: { width: '100%' },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 12, fontWeight: '700', color: '#5A5C5C', marginBottom: 8, letterSpacing: 1.2 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 56, borderRadius: 28, borderWidth: 0.5, borderColor: '#59A2FF', paddingHorizontal: 20, backgroundColor: 'white' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: '#2D2F2F' },
  passwordToggle: { padding: 6, marginLeft: 8 },
  passwordToggleIcon: { width: 18, height: 18, tintColor: '#717783', resizeMode: 'contain' },
  otpActionBtn: { backgroundColor: '#59A2FF', height: 28, borderRadius: 14, alignSelf: 'flex-end', paddingHorizontal: 15, justifyContent: 'center', marginBottom: 15 },
  otpActionBtnDisabled: { opacity: 0.7 },
  otpActionText: { color: 'white', fontSize: 12, fontWeight: '700' },
  submitBtn: { height: 60, backgroundColor: '#008BFF', borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginTop: 20, elevation: 5, shadowColor: '#59A2FF', shadowOpacity: 0.2, shadowRadius: 10 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: 'white', fontSize: 24, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerText: { color: '#5A5C5C', fontSize: 14, fontWeight: '500' },
  footerLink: { color: '#59A2FF', fontSize: 14, fontWeight: '700' },
});

export default RegisterScreen;
