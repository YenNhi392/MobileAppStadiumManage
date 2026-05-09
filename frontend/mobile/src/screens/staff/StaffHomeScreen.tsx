import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { clearAuthSession } from '../../services/auth-session';
import Icon from 'react-native-vector-icons/Feather';

const { width, height } = Dimensions.get('window');

const StaffHomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleLogout = () => {
    clearAuthSession();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />

      {/* Background decorations */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <View style={styles.bgCircle3} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarCircle}>
            <Icon name="user" size={28} color="#7C3AED" />
          </View>
          <View>
            <Text style={styles.headerGreeting}>Xin chào 👋</Text>
            <Text style={styles.headerRole}>Staff</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Icon name="log-out" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Main content */}
      <View style={styles.body}>
        <View style={styles.badge}>
          <Icon name="shield" size={18} color="#7C3AED" />
          <Text style={styles.badgeText}>STAFF PORTAL</Text>
        </View>

        <Text style={styles.mainTitle}>Staff Screen</Text>
        <Text style={styles.mainSubtitle}>
          Chào mừng bạn đến với trang quản lý dành riêng cho nhân viên.
        </Text>

        <View style={styles.infoCard}>
          <Icon name="info" size={20} color="#7C3AED" />
          <Text style={styles.infoText}>
            Khu vực này chỉ dành cho tài khoản có vai trò{' '}
            <Text style={styles.infoHighlight}>Staff</Text>.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1A',
  },
  bgCircle1: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#7C3AED',
    opacity: 0.08,
    top: -width * 0.2,
    right: -width * 0.2,
  },
  bgCircle2: {
    position: 'absolute',
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: '#A78BFA',
    opacity: 0.06,
    bottom: height * 0.1,
    left: -width * 0.2,
  },
  bgCircle3: {
    position: 'absolute',
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: '#6D28D9',
    opacity: 0.1,
    bottom: -width * 0.1,
    right: width * 0.1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1E1B4B',
    borderWidth: 2,
    borderColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerGreeting: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  headerRole: {
    fontSize: 18,
    color: '#F3F4F6',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1F1F2E',
    borderWidth: 1,
    borderColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 20,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#7C3AED',
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  badgeText: {
    color: '#A78BFA',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 2,
  },
  mainTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: '#F3F4F6',
    textAlign: 'center',
    letterSpacing: -1,
  },
  mainSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#13111C',
    borderWidth: 1,
    borderColor: '#2E1F5E',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    width: '100%',
  },
  infoText: {
    flex: 1,
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 20,
  },
  infoHighlight: {
    color: '#A78BFA',
    fontWeight: '700',
  },
});

export default StaffHomeScreen;
