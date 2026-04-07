import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  ScrollView, SafeAreaView, Alert, Image 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

const ProfileScreen = () => {
  const navigation = useNavigation<any>();

  // Hàm xử lý Đăng xuất triệt để
  const handleLogout = () => {
    Alert.alert(
      "Xác nhận đăng xuất", 
      "Khôi có muốn thoát khỏi hệ thống không?", 
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đăng xuất", 
          style: "destructive",
          onPress: () => {
            // Xóa sạch lịch sử điều hướng và quay về Login
            navigation.replace('Login'); 
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* 1. Header: Thông tin User */}
        <View style={styles.userHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarPlaceholder}>
              <Icon name="user" size={40} color="#22C55E" />
            </View>
            <TouchableOpacity style={styles.editBadge}>
              <Icon name="camera" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>Cao Đăng Khôi</Text>
          <Text style={styles.userEmail}>khoi.cd24520854@st.uit.edu.vn</Text>
        </View>

        {/* 2. Nhóm: Quản lý lịch đặt */}
        <Text style={styles.sectionTitle}>Quản lý lịch đặt</Text>
        <View style={styles.menuGroup}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => navigation.navigate('History')} // Nối với trang History trong AppNavigator
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Icon name="calendar" size={18} color="#2196F3" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuLabel}>Lịch sử đặt sân</Text>
              <Text style={styles.menuSub}>Xem trạng thái các sân đã đặt</Text>
            </View>
            <Icon name="chevron-right" size={18} color="#D1D1D6" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFEBEE' }]}>
              <Icon name="heart" size={18} color="#FF5252" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuLabel}>Sân yêu thích</Text>
              <Text style={styles.menuSub}>Các sân thường xuyên đá</Text>
            </View>
            <Icon name="chevron-right" size={18} color="#D1D1D6" />
          </TouchableOpacity>
        </View>

        {/* 3. Nhóm: Cài đặt ứng dụng */}
        <Text style={styles.sectionTitle}>Cài đặt ứng dụng</Text>
        <View style={styles.menuGroup}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('Notification')}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
              <Icon name="bell" size={18} color="#FF9800" />
            </View>
            <Text style={[styles.menuLabel, { flex: 1, marginLeft: 15 }]}>Thông báo</Text>
            <Icon name="chevron-right" size={18} color="#D1D1D6" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
              <Icon name="lock" size={18} color="#4CAF50" />
            </View>
            <Text style={[styles.menuLabel, { flex: 1, marginLeft: 15 }]}>Bảo mật & Quyền riêng tư</Text>
            <Icon name="chevron-right" size={18} color="#D1D1D6" />
          </TouchableOpacity>
        </View>

        {/* 4. Nút Đăng xuất */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="log-out" size={20} color="#FF5252" />
          <Text style={styles.logoutButtonText}>Đăng xuất</Text>
        </TouchableOpacity>

        <Text style={styles.footerInfo}>Phiên bản 1.0.24520854 (UIT-SE104)</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 20 },
  userHeader: { alignItems: 'center', marginVertical: 30 },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatarPlaceholder: { 
    width: 90, height: 90, borderRadius: 45, 
    backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFF'
  },
  editBadge: { 
    position: 'absolute', bottom: 0, right: 0, 
    backgroundColor: '#22C55E', width: 28, height: 28, 
    borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFF'
  },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
  userEmail: { fontSize: 13, color: '#999', marginTop: 5 },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: '#999', textTransform: 'uppercase', marginBottom: 10, marginLeft: 5 },
  menuGroup: { backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 15, marginBottom: 25, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  iconCircle: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuInfo: { flex: 1, marginLeft: 15 },
  menuLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
  menuSub: { fontSize: 12, color: '#AAA', marginTop: 2 },
  separator: { height: 1, backgroundColor: '#F0F0F0' },
  logoutButton: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    backgroundColor: '#FFF', padding: 16, borderRadius: 20, 
    borderWidth: 1, borderColor: '#FFEBEB', marginTop: 10 
  },
  logoutButtonText: { marginLeft: 10, color: '#FF5252', fontWeight: 'bold', fontSize: 16 },
  footerInfo: { textAlign: 'center', color: '#CCC', marginTop: 30, fontSize: 12, marginBottom: 20 }
});

export default ProfileScreen;