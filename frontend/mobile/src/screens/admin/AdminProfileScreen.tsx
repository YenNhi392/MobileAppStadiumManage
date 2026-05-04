import React from 'react';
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
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather'; // Giả định bạn dùng Feather icons như các file trước [cite: 93]

const { width } = Dimensions.get('window');

/**
 * AdminProfileScreen: Màn hình quản lý hồ sơ dành cho Admin
 * Được bóc tách từ thiết kế Figma với các thông số màu sắc và font chữ chuẩn xác
 */
const AdminProfileScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar: Logo RENTSTA */}
      <View style={styles.headerBar}>
        <Text style={styles.logoText}>RENTSTA</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Profile Card: Thông tin Alex Admin */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: 'https://placehold.co/72x72' }} 
              style={styles.avatar} 
            />
            {/* Status Online dot */}
            <View style={styles.statusDot} />
          </View>
          
          <View style={styles.profileInfo}>
            <Text style={styles.adminName}>CHOKHOI</Text>
            <View style={styles.tagRow}>
              <View style={styles.roleTag}>
                <Text style={styles.roleText}>Admin</Text>
              </View>
              <Text style={styles.activeStatus}>• Hoạt động</Text>
            </View>
          </View>
        </View>

        {/* 3. Management Section: Các mục quản lý */}
        <Text style={styles.sectionTitle}>Quản lý hệ thống</Text>
        
        {/* Menu Items */}
        {[
          { title: 'Báo cáo doanh thu', icon: 'bar-chart-2' },
          { title: 'Hoạt động trong ngày', icon: 'calendar' },
          { title: 'Quản lý dụng cụ', icon: 'box' },
          { title: 'Quản lý sân con', icon: "map"},
        ].map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuItem}>
            <View style={styles.menuIconContainer}>
               <Icon name={item.icon} size={20} color="white" />
            </View>
            <Text style={styles.menuItemText}>{item.title}</Text>
            <Icon name="chevron-right" size={22} color="#002346" />
          </TouchableOpacity>
        ))}

        {/* 4. Others Section & Logout */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Khác</Text>
        <TouchableOpacity style={styles.logoutButton}>
          <Icon name="log-out" size={18} color="#570008" />
          <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
        </TouchableOpacity>

      </ScrollView>F
    </SafeAreaView>
  );
};

// Component con cho Bottom Navigation để code sạch hơn
const NavItem = ({ icon, label, color, active }: { icon: string, label: string, color: string, active?: boolean }) => (
  <View style={[styles.navItem, active && styles.navItemActive]}>
    <Icon name={icon} size={20} color={color} />
    <Text style={[styles.navLabel, { color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FBFF', // Linear gradient thay bằng màu nền sáng [cite: 131]
  },
  headerBar: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1 },
      android: { elevation: 2 },
    }),
  } as ViewStyle,
  logoText: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
  } as TextStyle,
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 100, // Chừa khoảng trống cho Bottom Nav
  },
  profileCard: {
    height: 180, // Tối ưu dựa trên chiều cao thiết kế
    backgroundColor: 'rgba(89, 162, 255, 0.17)',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#EEEEF0',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  } as ViewStyle,
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#008BFF',
  },
  statusDot: {
    width: 24,
    height: 24,
    backgroundColor: '#106E00',
    borderRadius: 12,
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: 'white',
  },
  profileInfo: {
    alignItems: 'center',
  },
  adminName: {
    fontSize: 24,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
  } as TextStyle,
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  roleTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#005CA9',
    borderRadius: 9999,
  },
  roleText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  } as TextStyle,
  activeStatus: {
    fontSize: 10,
    fontFamily: 'Plus Jakarta Sans',
    color: '#A1A1AA',
    letterSpacing: 1,
  } as TextStyle,
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
    marginVertical: 16,
  } as TextStyle,
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 40,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05 },
      android: { elevation: 3 },
    }),
  } as ViewStyle,
  menuIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: '#005CA9',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    color: '#002346',
  } as TextStyle,
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FB5151',
    borderRadius: 9999,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  logoutText: {
    color: '#570008',
    fontSize: 16,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
    letterSpacing: 1.6,
  } as TextStyle,
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: width,
    height: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F4F4F5',
    paddingBottom: 15,
  } as ViewStyle,
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },
  navItemActive: {
    backgroundColor: 'rgba(89, 162, 255, 0.1)',
    borderRadius: 13,
    paddingHorizontal: 15,
  },
  navLabel: {
    fontSize: 11,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  } as TextStyle,
});

export default AdminProfileScreen;