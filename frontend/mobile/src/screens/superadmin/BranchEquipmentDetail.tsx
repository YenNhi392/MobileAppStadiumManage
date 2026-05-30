import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  Dimensions,
  ViewStyle,
  TextStyle,
  ImageStyle,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { dungcuService } from '../../services/superadmin/dungcu.service';

const { width } = Dimensions.get('window');

const BranchEquipmentDetail: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const equipmentId = route.params?.equipmentId;
  const [loading, setLoading] = useState(true);
  const [equipment, setEquipment] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setLoading(true);
          const data = await dungcuService.getById(equipmentId);
          if (active) setEquipment(data);
        } catch { /* ignore */ }
        finally { if (active) setLoading(false); }
      })();
      return () => { active = false; };
    }, [equipmentId])
  );

  const handleDelete = () => {
    Alert.alert('Xác nhận xóa', 'Bạn có chắc muốn xóa dụng cụ này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa', style: 'destructive',
        onPress: async () => {
          const ok = await dungcuService.remove(equipmentId);
          if (ok) navigation.goBack();
          else Alert.alert('Lỗi', 'Không thể xóa dụng cụ.');
        },
      },
    ]);
  };

  const equipName = equipment?.loaidungcu?.tenloaidc ?? equipment?.madc ?? 'Dụng cụ';
  const sportName = equipment?.loaidungcu?.loaithethao?.tenloaithethao ?? '';

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar: Xanh dương, Blur */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="arrow-left" size={26} color="white" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>CHI TIẾT DỤNG CỤ</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Khung ảnh dụng cụ */}
        <View style={styles.imageCard}>
          <Image 
            source={{ uri: equipment?.hinhanh || 'https://placehold.co/246x246' }} 
            style={styles.equipmentImg} 
            resizeMode="cover"
          />
        </View>

        {/* 3. Thông tin cơ bản */}
        <View style={styles.infoSection}>
          <Text style={styles.brandSubTitle}>{sportName}</Text>
          <Text style={styles.equipmentName}>{equipName}</Text>
        </View>

        {/* 4. Thẻ thông số (Số lượng & Hãng) */}
        <View style={styles.statsContainer}>
          {/* Card Số lượng */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>SỐ LƯỢNG CÒN</Text>
            <View style={styles.statValueRow}>
              <View style={[styles.iconBox, { backgroundColor: '#33663D' }]}>
                <Icon name="archive" size={25} color="white" />
              </View>
              <Text style={styles.statValue}>{equipment?.trangthai ?? 'Sẵn sàng'}</Text>
            </View>
          </View>
        </View>

        {/* 5. Phần mô tả */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Mô tả</Text>
          <Text style={styles.descriptionText}>
            Mã: {equipment?.madc ?? ''}{"\n"}
            Giá cho thuê: {(equipment?.dongiachothue ?? 0).toLocaleString()}đ{"\n"}
            Trạng thái: {equipment?.trangthai ?? 'Không rõ'}
          </Text>
        </View>

        {/* 6. Nhóm nút hành động - Đã sửa theo yêu cầu */}
        <View style={styles.buttonGroup}>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => (navigation as any).navigate('BranchEquipmentChange', { equipmentId })}
            activeOpacity={0.8}
          >
            <Icon name="edit-3" size={20} color="white" />
            <Text style={styles.btnText}>SỬA THÔNG TIN</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.deleteBtn} 
            activeOpacity={0.8}
            onPress={handleDelete}
          >
            <Icon name="trash-2" size={20} color="white" />
            <Text style={styles.btnText}>XÓA DỤNG CỤ</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  
  // Header
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    paddingHorizontal: 24,
  } as ViewStyle,
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: { padding: 8, borderRadius: 9999 },
  titleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { 
    color: 'white', 
    fontSize: 20, 
    fontFamily: 'Plus Jakarta Sans', 
    fontWeight: '800' 
  } as TextStyle,

  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  // Image Card
  imageCard: {
    alignSelf: 'stretch',
    height: width - 48,
    backgroundColor: 'white',
    borderRadius: 48,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
    ...Platform.select({
      ios: { shadowColor: '#005CA9', shadowOffset: { width: 0, height: 40 }, shadowOpacity: 0.04, shadowRadius: 60 },
      android: { elevation: 4 },
    }),
  } as ViewStyle,
  equipmentImg: { width: '100%', height: '100%' } as ImageStyle,

  // Info Section
  infoSection: { marginBottom: 32, gap: 6.9 },
  brandSubTitle: { 
    fontSize: 20, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#005CA9' 
  } as TextStyle,
  equipmentName: { 
    fontSize: 48, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#2D2F2F',
    lineHeight: 52.8 
  } as TextStyle,
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  priceText: { 
    fontSize: 32, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#2D2F2F' 
  } as TextStyle,
  taxNote: { 
    fontSize: 16, 
    fontFamily: 'Be Vietnam Pro', 
    fontWeight: '500', 
    color: '#5A5C5C',
    paddingBottom: 4 
  } as TextStyle,

  // Stats
  statsContainer: { width: 200, height: 170 },
  statCard: {
    backgroundColor: '#F0F1F1',
    borderRadius: 32,
    padding: 24,
    gap: 8,
  },
  statLabel: { 
    fontSize: 15, 
    fontFamily: 'Be Vietnam Pro', 
    fontWeight: '700', 
    color: '#047800',
    textTransform: 'uppercase',
    letterSpacing: 1.2
  } as TextStyle,
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBox: { width: 50, height: 50, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statValue: { 
    fontSize: 20, 
    fontFamily: 'Be Vietnam Pro', 
    fontWeight: '700', 
    color: '#2D2F2F' 
  } as TextStyle,

  // Description
  descriptionSection: { gap: 16, marginBottom: 48 },
  sectionTitle: { 
    fontSize: 18, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#2D2F2F' 
  } as TextStyle,
  descriptionText: { 
    fontSize: 18, 
    fontFamily: 'Be Vietnam Pro', 
    fontWeight: '300', 
    color: '#5A5C5C',
    lineHeight: 29.25 
  } as TextStyle,

  // Buttons
buttonGroup: { marginTop: 40, gap: 12 },
  editBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#59A2FF',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  deleteBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#BA1A1A',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  btnText: { 
    color: 'white', 
    fontSize: 16, 
    fontFamily: 'Lexend', 
    fontWeight: '700', 
    letterSpacing: 0.5 
  } as TextStyle,
});

export default BranchEquipmentDetail;