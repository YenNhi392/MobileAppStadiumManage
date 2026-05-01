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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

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

const ForgotPasswordScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const orbSize = width * 0.8;
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const headerTopPadding = Math.max(0, Math.max(insets.top, StatusBar.currentHeight ?? 0) + 18 - 70);
  const goToLogin = () => {
    const parentNavigation = navigation.getParent<NavigationProp<RootStackParamList>>();
    if (parentNavigation) {
      parentNavigation.navigate('Login');
      return;
    }
    navigation.navigate('Login');
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <BlurredOrb color="#FEC7EA" size={orbSize} opacity={0.3} style={{ top: -80, left: -100 }} />
      <BlurredOrb color="#FB5151" size={orbSize * 0.7} opacity={0.2} style={{ bottom: 150, left: -50 }} />
      <BlurredOrb color="#C6FFCA" size={orbSize * 0.6} opacity={0.3} style={{ top: 250, right: -120 }} />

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
            <Text style={styles.title}>Đặt lại mật khẩu</Text>
            <Text style={styles.subtitle}>Điền thông tin để tiếp tục</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>SỐ ĐIỆN THOẠI</Text>
              <View style={styles.inputWrapper}>
                <Icon name="phone" size={18} color="#9F0519" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor="rgba(90, 92, 92, 0.40)"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputWrapper}>
                <Icon name="mail" size={18} color="#008BFF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor="rgba(90, 92, 92, 0.40)"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.otpActionBtn}>
              <Text style={styles.otpActionText}>GỬI MÃ OTP</Text>
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>XÁC NHẬN OTP</Text>
              <View style={styles.inputWrapper}>
                <Icon name="shield" size={18} color="#59A2FF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập mã gồm 6 số"
                  placeholderTextColor="rgba(90, 92, 92, 0.40)"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.otpActionBtn}>
              <Text style={styles.otpActionText}>XÁC NHẬN OTP</Text>
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TẠO MẬT KHẨU MỚI</Text>
              <View style={styles.inputWrapper}>
                <Icon name="lock" size={18} color="#794E6B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  secureTextEntry={!showNewPassword}
                  placeholderTextColor="rgba(90, 92, 92, 0.40)"
                />
                <TouchableOpacity style={styles.passwordToggle} onPress={() => setShowNewPassword(prev => !prev)}>
                  <Image
                    source={
                      showNewPassword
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
                  placeholderTextColor="rgba(90, 92, 92, 0.40)"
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

          <TouchableOpacity style={styles.submitBtn} onPress={goToLogin}>
            <Text style={styles.submitBtnText}>XÁC NHẬN</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEFEFE' },
  backHeader: { paddingHorizontal: 16, zIndex: 100, elevation: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, minHeight: 44 },
  backText: { fontSize: 20, color: '#01345E', marginLeft: 8, fontWeight: '400', fontFamily: 'Space Grotesk' },
  scrollContent: { paddingHorizontal: 32, paddingBottom: 50, paddingTop: 20 },
  header: { alignItems: 'center', marginBottom: 30 },
  logoWrapper: { marginBottom: 15, alignItems: 'center', justifyContent: 'center' },
  iconCircle: { width: 100, height: 100, backgroundColor: 'white', borderRadius: 50, justifyContent: 'center', alignItems: 'center', elevation: 10, shadowOpacity: 0.1, shadowRadius: 20 },
  iconRing: { position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: 'rgba(89, 162, 255, 0.1)' },
  brandName: { fontSize: 48, fontWeight: '700', color: '#2D2F2F', marginBottom: 10, fontFamily: 'Space Grotesk' },
  title: { fontSize: 30, fontWeight: '700', color: '#2D2F2F', marginBottom: 5, fontFamily: 'Space Grotesk' },
  subtitle: { fontSize: 14, color: '#5A5C5C', fontWeight: '500' },
  form: { width: '100%' },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '700', color: '#5A5C5C', marginBottom: 8, letterSpacing: 1.2 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 56, borderRadius: 28, borderWidth: 0.5, borderColor: '#59A2FF', paddingHorizontal: 20, backgroundColor: 'white' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: '#2D2F2F' },
  passwordToggle: { padding: 6, marginLeft: 8 },
  passwordToggleIcon: { width: 18, height: 18, tintColor: '#717783', resizeMode: 'contain' },
  otpActionBtn: { backgroundColor: '#59A2FF', height: 28, borderRadius: 14, alignSelf: 'flex-end', paddingHorizontal: 15, justifyContent: 'center', marginBottom: 15 },
  otpActionText: { color: 'white', fontSize: 16, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.9 },
  submitBtn: { height: 50, backgroundColor: '#008BFF', borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginTop: 30, elevation: 5, shadowColor: '#59A2FF', shadowOpacity: 0.2, shadowRadius: 10 },
  submitBtnText: { color: 'white', fontSize: 24, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.9, fontFamily: 'Plus Jakarta Sans' },
});

export default ForgotPasswordScreen;
