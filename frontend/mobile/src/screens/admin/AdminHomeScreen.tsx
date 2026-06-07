import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  Dimensions,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { http } from '../../services/http';
import { clearAuthSession } from '../../services/auth-session';
import { getRoleDisplayName } from '../../utils/roleLabels';

const { width } = Dimensions.get('window');

const AdminHomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const res = await http.get<{ data: any }>('/auth/me');
          if (active) setProfile(res.data?.data ?? res.data ?? null);
        } catch {
          /* giữ mặc định nếu lỗi */
        }
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const handleLogout = () => {
    clearAuthSession();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  // Danh sách các chức năng quản lý để code gọn hơn
  const managementFunctions = [
    { id: '1', title: 'Quản lý tài khoản', icon: 'users', route: 'AdminAccountManagement' },
    { id: '2', title: 'Quản lý doanh thu', icon: 'trending-up', route: 'ManagerVenue' },
    { id: '3', title: 'Quản lý cơ sở', icon: 'map', route: 'AdminBranchManagement' },
    { id: '4', title: 'Quản lý hạng khách hàng', icon: 'award', route: 'AdminCustomerType' },
    { id: '5', title: 'Quản lý phiếu nhập hàng', icon: 'file-text', route: 'ImportSlips' },
    { id: '6', title: 'Quản lý loại dụng cụ', icon: 'layers', route: 'ManagerSportEquipment' },
    { id: '7', title: 'Quản lý loại thể thao', icon: 'calendar', route: 'AdminSportType' },
  ];

  return (
    <View style={styles.container}>
      {/* 1. Header Bar */}
      <View style={{ height: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : insets.top, backgroundColor: '#59A2FF' }} />
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={{ width: 20 }} />
          <Text style={styles.headerLogo}>RENTSTA</Text>
          <View style={{ width: 20 }} />
        </View>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 2. Profile Card Section */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarBorder}>
              <Image
                source={{ uri: profile?.hinhanh || 'https://placehold.co/100x100' }}
                style={styles.avatarImg}
              />
            </View>
            <View style={styles.activeBadge}>
              <View style={styles.innerActiveDot} />
            </View>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.managerName}>{profile?.hovaten || 'Admin'}</Text>
            <View style={styles.statusRow}>
              <View style={styles.roleTag}>
                <Text style={styles.roleText}>{getRoleDisplayName(profile?.role || 'superadmin')}</Text>
              </View>
              <Text style={styles.activeStatus}>• ACTIVE</Text>
            </View>
          </View>
        </View>

        {/* 3. Chức năng quản lý */}
        <Text style={styles.sectionTitle}>Chức năng quản lý</Text>
        <View style={styles.menuContainer}>
          {managementFunctions.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.route)}
              activeOpacity={0.7}
            >
              <View style={styles.iconBox}>
                <Icon name={item.icon} size={22} color="white" />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
              <Icon name="chevron-right" size={20} color="#A1A1AA" />
            </TouchableOpacity>
          ))}
        </View>

        {/* 4. Chức năng khác */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Chức năng khác</Text>
        <View style={styles.otherActions}>
          <TouchableOpacity 
            style={styles.editProfileBtn} 
            activeOpacity={0.8}
            onPress={() => {navigation.navigate('SelfAccountEdit')}}
          >
            <Text style={styles.btnTextWhite}>Chỉnh sửa thông tin cá nhân</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.editProfileBtn, { backgroundColor: '#4b5563', marginTop: 12 }]} 
            activeOpacity={0.8}
            onPress={() => {navigation.navigate('AdminSystemParams')}}
          >
            <Text style={styles.btnTextWhite}>Cài đặt tham số hệ thống</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.logoutBtn, { marginTop: 12 }]}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <Text style={styles.btnTextWhite}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#59A2FF',
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    paddingHorizontal: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 4 },
    }),
  } as ViewStyle,
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLogo: {
    color: 'white',
    fontSize: 24,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
  } as TextStyle,
  scrollArea: {
    flex: 1,
    backgroundColor: '#F9F9FC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: 'rgba(89, 162, 255, 0.17)',
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEF0',
    marginBottom: 32,
  } as ViewStyle,
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarBorder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 4,
    borderColor: '#008BFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 80,
    height: 80,
    borderRadius: 40,
  } as ImageStyle,
  activeBadge: {
    width: 24,
    height: 24,
    backgroundColor: '#106E00',
    borderRadius: 12,
    position: 'absolute',
    bottom: 4,
    right: 4,
    borderWidth: 2,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerActiveDot: {
    width: 10,
    height: 10,
    backgroundColor: 'white',
    borderRadius: 5,
  },
  profileInfo: {
    alignItems: 'center',
  },
  managerName: {
    fontSize: 24,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 8,
  } as TextStyle,
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleTag: {
    backgroundColor: '#59A2FF',
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  roleText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  } as TextStyle,
  activeStatus: {
    color: '#A1A1AA',
    fontSize: 10,
    fontFamily: 'Plus Jakarta Sans',
    textTransform: 'uppercase',
    letterSpacing: 1,
  } as TextStyle,
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    color: '#414752',
    letterSpacing: 0.6,
    marginBottom: 16,
    paddingLeft: 8,
  } as TextStyle,
  menuContainer: {
    gap: 12,
  },
  menuItem: {
    backgroundColor: 'white',
    borderRadius: 40,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {},
      android: { },
    }),
    borderWidth: 1,
    borderColor: '#005FAF',
  } as ViewStyle,
  iconBox: {
    width: 43,
    height: 43,
    backgroundColor: '#59A2FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    marginLeft: 10,
  },
  menuText: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Lexend',
    color: 'black',
    fontWeight: '700',
  } as TextStyle,
  otherActions: {
    gap: 12,
    marginTop: 8,
  },
  editProfileBtn: {
    height: 48,
    backgroundColor: '#59A2FF',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { },
    }),
  } as ViewStyle,
  logoutBtn: {
    height: 48,
    backgroundColor: '#E75A5A',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { },
    }),
  } as ViewStyle,
  btnTextWhite: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
  } as TextStyle,
});

export default AdminHomeScreen;
