import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  StatusBar,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
// import LinearGradient removed to fix missing native module crash
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { facilityService } from '../../services/superadmin/facility.service';

const { width } = Dimensions.get('window');

// --- Sub-Component cho các nút quản lý ---
interface MenuButtonProps {
  label: string;
  iconName: string;
  onPress: () => void;
}

const MenuButton: React.FC<MenuButtonProps> = ({ label, iconName, onPress }) => (
  <TouchableOpacity style={styles.menuButton} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.menuIconWrapper}>
      <Icon name={iconName} size={20} color="white" />
    </View>
    <Text style={styles.menuLabel}>{label}</Text>
  </TouchableOpacity>
);

const BranchDetail: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;
  const [loading, setLoading] = useState(true);
  const [facility, setFacility] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setLoading(true);
          const data = await facilityService.getFacilityDetail(branchId);
          if (active) setFacility(data);
        } catch { /* ignore */ }
        finally { if (active) setLoading(false); }
      })();
      return () => { active = false; };
    }, [branchId])
  );

  const handleDelete = () => {
    Alert.alert('Xác nhận xóa', `Xóa cơ sở "${facility?.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa', style: 'destructive',
        onPress: async () => {
          const ok = await facilityService.deleteFacility(branchId);
          if (ok) navigation.goBack();
          else Alert.alert('Lỗi', 'Không thể xóa cơ sở.');
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* 1. Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT CƠ SỞ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        
        {/* 2. Hero Image Section (Giữ nguyên) */}
        <View style={styles.heroSection}>
          <Image 
            source={{ uri: facility?.imageUrl || 'https://placehold.co/390x397' }} 
            style={styles.heroImage} 
          />
          <View
            style={[styles.gradientOverlay, { backgroundColor: 'rgba(246, 246, 246, 0.5)' }]}
          />
          <View style={styles.infoOverlay}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {facility?.isOpenNow ? 'ĐANG MỞ' : 'ĐÓNG CỬA'}
              </Text>
            </View>
            <Text style={styles.branchName}>{facility?.name || 'Cơ sở'}</Text>
            <Text style={styles.infoText}>{facility?.address || ''}</Text>
            <Text style={styles.infoText}>Số điện thoại: {facility?.hotline || 'Chưa có'}</Text>
          </View>
        </View>

        {/* 3. Management Section - PHẦN ĐÃ SỬA ĐIỀU HƯỚNG */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Quản lý cơ sở</Text>
          <View style={styles.menuGroup}>
            <MenuButton 
              label="Quản lý doanh thu" 
              iconName="bar-chart-2" 
              onPress={() => navigation.navigate('BranchAdminVenue', { branchId })} 
            />
            <MenuButton 
              label="Quản lý sân con" 
              iconName="grid" 
              onPress={() => navigation.navigate('BranchCourtList', { branchId })} 
            />
            <MenuButton 
              label="Quản lý hoạt động" 
              iconName="calendar" 
              onPress={() => navigation.navigate('BranchAdminDailyActivity', { branchId })} 
            />
            <MenuButton 
              label="Quản lý dụng cụ" 
              iconName="package" 
              onPress={() => navigation.navigate('BranchAdminSportEquipment', { branchId })} 
            />
          </View>
        </View>

        {/* 4. Action Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Thao tác khác</Text>
          <View style={styles.actionGroup}>
            <TouchableOpacity 
              style={styles.editBtn} 
              onPress={() => navigation.navigate('BranchChange', { branchId })}
            >
              <Text style={styles.editBtnText}>CHỈNH SỬA THÔNG TIN</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.deleteBtn} 
              onPress={handleDelete}
            >
              <Text style={styles.deleteBtnText}>Xóa CƠ SỞ</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height:110,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal:16,
    zIndex: 100,
    paddingTop: 50,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
  scrollBody: {
    paddingTop: 0,
  },
  // Hero Section
  heroSection: {
    width: width,
    height: 450,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: '60%',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 30,
    left: 32,
    right: 32,
    gap: 8,
  },
  statusBadge: {
    backgroundColor: '#C6FFCA',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#32643C',
    fontSize: 12,
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  branchName: {
    color: '#2D2F2F',
    fontSize: 48,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
    lineHeight: 48,
  },
  infoText: {
    color: '#5A5C5C',
    fontSize: 14,
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '500',
    lineHeight: 20,
  },
  // Management Section
  sectionContainer: {
    paddingHorizontal: 32,
    marginTop: 20,
    gap: 12,
  },
  sectionTitle: {
    color: '#414752',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    paddingLeft: 10,
  },
  menuGroup: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  menuButton: {
    height: 62,
    backgroundColor: 'white',
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderWidth: 0.5,
    borderColor: '#005FAF',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuIconWrapper: {
    width: 43,
    height: 43,
    backgroundColor: '#59A2FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuLabel: {
    color: 'black',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '400',
  },
  // Action Buttons
  actionGroup: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    padding: 22,
    gap: 15,
  },
  editBtn: {
    height: 48,
    backgroundColor: '#005FAF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  editBtnText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '500',
  },
  deleteBtn: {
    height: 48,
    backgroundColor: 'rgba(200, 31, 65, 0.84)',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});

export default BranchDetail;