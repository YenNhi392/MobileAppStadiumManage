import React from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { getAuthSession, clearAuthSession } from '../../services/auth-session';

const { width } = Dimensions.get('window');

const StaffProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const session = getAuthSession();

  const handleLogout = () => {
    clearAuthSession();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <Text style={styles.logoText}>RENTSTA</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image
            source={{ uri: session.hinhanh || 'https://placehold.co/100x100' }}
            style={styles.avatar}
          />
          <Text style={styles.StaffName}>{session.hovaten || session.userId || 'Nhân viên'}</Text>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>Nhân viên  •  </Text>
            <Text style={styles.activeText}>ACTIVE</Text>
            <View style={styles.activeDot} />
          </View>
          {session.macs ? (
            <Text style={styles.macsText}>Cơ sở: {session.macs}</Text>
          ) : null}
        </View>

        {/* System Menu */}
        <Text style={styles.sectionTitle}>Hệ thống</Text>
        <View style={styles.menuContainer}>
          {[
            { title: 'Thông tin phiên bản', icon: 'info' },
            { title: 'Điều khoản & chính sách', icon: 'file-text' },
            { title: 'Ứng dụng có gì mới', icon: 'star' },
            { title: 'Ngôn ngữ', icon: 'globe' },
          ].map((item, index) => (
            <View key={index}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => { }}
              >
                <Icon name={item.icon} size={20} color="#717783" style={styles.menuIcon} />
                <Text style={styles.menuItemText}>{item.title}</Text>
                <Icon name="chevron-right" size={20} color="#C4C4C4" />
              </TouchableOpacity>
              {index < 3 && <View style={styles.separator} />}
            </View>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Icon name="log-out" size={20} color="white" />
          <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FBFF',
  },
  headerBar: {
    height: 60,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  logoText: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: '#EAF2FF',
    borderRadius: 24,
    paddingVertical: 32,
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: 'white',
  },
  StaffName: {
    fontSize: 22,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    color: '#717783',
  },
  activeText: {
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    color: '#106E00',
    marginRight: 6,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#106E00',
  },
  macsText: {
    marginTop: 8,
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#717783',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 16,
  },
  menuContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 32,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05 },
      android: { elevation: 2 },
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
  },
  menuIcon: {
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#1A1C1E',
  },
  separator: {
    height: 1,
    backgroundColor: '#F4F4F5',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#F85D5D',
    borderRadius: 9999,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default StaffProfileScreen;
