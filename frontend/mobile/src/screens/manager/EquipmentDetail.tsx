import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
  RouteProp,
} from '@react-navigation/native';
import { managerDungCuService, DungCuRecord } from '../../services/manager/dungcu.service';
import { ManagerStackParamList } from '../../navigation/manager/ManagerStack';
import { getAuthSession } from '../../services/auth-session';

const getStatusStyle = (status?: string) => {
  if (status === 'Sẵn sàng' || status === 'Có sẵn') return { color: '#4D9A53', bg: '#C6FFCA' };
  if (status === 'Đang thuê') return { color: '#856404', bg: '#FFF3CD' };
  if (status === 'Bảo trì') return { color: '#BA1A1A', bg: '#FFE1E1' };
  return { color: '#94A3B8', bg: '#F1F5F9' };
};

const EquipmentDetail: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ManagerStackParamList, 'EquipmentDetail'>>();
  const { equipmentId } = route.params;

  const session = getAuthSession();
  const isStaff = session?.role === 'staff'
  const [data, setData] = useState<DungCuRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await managerDungCuService.getById(equipmentId);
      setData(result);
    } catch (e) {
      console.error('Lỗi khi tải chi tiết dụng cụ:', e);
    } finally {
      setLoading(false);
    }
  }, [equipmentId]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handleDelete = () => {
    Alert.alert('Xóa dụng cụ', 'Bạn có chắc chắn muốn xóa dụng cụ này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          const ok = await managerDungCuService.remove(equipmentId);
          if (ok) {
            Alert.alert('Thành công', 'Đã xóa dụng cụ.');
            navigation.goBack();
          } else {
            Alert.alert('Lỗi', 'Không thể xóa dụng cụ.');
          }
        },
      },
    ]);
  };

  const isBaoTri = data?.trangthai === 'Bảo trì';

  const handleToggleMaintenance = () => {
    const target = isBaoTri ? 'Sẵn sàng' : 'Bảo trì';
    Alert.alert(
      isBaoTri ? 'Kết thúc bảo trì' : 'bảo trì',
      isBaoTri
        ? 'Đưa dụng cụ về trạng thái "Sẵn sàng"?'
        : 'Chuyển dụng cụ sang trạng thái "Bảo trì"?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đồng ý',
          onPress: async () => {
            const ok = await managerDungCuService.update(equipmentId, { trangthai: target });
            if (ok) {
              fetchData();
            } else {
              Alert.alert('Lỗi', 'Không thể cập nhật trạng thái.');
            }
          },
        },
      ],
    );
  };

  const statusStyle = getStatusStyle(data?.trangthai);

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="chevron-left" size={26} color="white" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>CHI TIẾT DỤNG CỤ</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 60 }} />
      ) : !data ? (
        <View style={styles.emptyContainer}>
          <Icon name="inbox" size={48} color="#C1C6D4" />
          <Text style={styles.emptyText}>Không tìm thấy dụng cụ</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* 2. Thông tin cơ bản */}
          <View style={styles.infoSection}>
            <Text style={styles.brandSubTitle}>
              {data.loaidungcu?.loaithethao?.tenloaithethao || 'Dụng cụ thể thao'}
            </Text>
            <Text style={styles.equipmentName}>
              {data.loaidungcu?.tenloaidc || 'Dụng cụ'}
            </Text>
            <View style={styles.idBadge}>
              <Text style={styles.idText}>Mã: {data.madc}</Text>
            </View>
          </View>

          {/* 3. Thẻ thông số (Đơn giá thuê) */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>ĐƠN GIÁ THUÊ</Text>
              <View style={styles.statValueRow}>
                <View style={[styles.iconBox, { backgroundColor: '#005CA9' }]}>
                  <Icon name="dollar-sign" size={24} color="white" />
                </View>
                <Text style={styles.statValue}>
                  {(data.dongiachothue ?? 0).toLocaleString('vi-VN')}đ
                </Text>
              </View>
            </View>
          </View>

          {/* 4. Trạng thái */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Trạng thái</Text>
            <View style={[styles.statusRow, { backgroundColor: statusStyle.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: statusStyle.color }]} />
              <Text style={[styles.statusText, { color: statusStyle.color }]}>
                {data.trangthai}
              </Text>
            </View>
          </View>

          {/* 5. Nhóm nút hành động */}
          <View style={styles.buttonGroup}>
            
            {/* CHỈ QUẢN LÝ MỚI THẤY NÚT SỬA */}
            {!isStaff && (
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => navigation.navigate('EquipmentChange', { equipmentId: data.madc })}
                activeOpacity={0.8}
              >
                <Icon name="edit-3" size={20} color="white" />
                <Text style={styles.btnText}>SỬA THÔNG TIN</Text>
              </TouchableOpacity>
            )}

            {/* AI CŨNG CÓ THỂ CHUYỂN BẢO TRÌ */}
            <TouchableOpacity
              style={isBaoTri ? styles.maintenanceDoneBtn : styles.maintenanceBtn}
              onPress={handleToggleMaintenance}
              activeOpacity={0.8}
            >
              <Icon name={isBaoTri ? 'check-circle' : 'tool'} size={20} color="white" />
              <Text style={styles.btnText}>
                {isBaoTri ? 'KẾT THÚC BẢO TRÌ' : 'CHUYỂN SANG BẢO TRÌ'}
              </Text>
            </TouchableOpacity>

            {/* CHỈ QUẢN LÝ MỚI THẤY NÚT XÓA */}
            {!isStaff && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDelete}
                activeOpacity={0.8}
              >
                <Icon name="trash-2" size={20} color="white" />
                <Text style={styles.btnText}>XÓA DỤNG CỤ</Text>
              </TouchableOpacity>
            )}
            
          </View>
        </ScrollView>
      )}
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
    fontWeight: '800',
  } as TextStyle,

  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  // Info Section
  infoSection: { marginBottom: 32, gap: 8 },
  brandSubTitle: {
    fontSize: 20,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
    color: '#005CA9',
  } as TextStyle,
  equipmentName: {
    fontSize: 40,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
    color: '#2D2F2F',
    lineHeight: 46,
  } as TextStyle,
  idBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEEEF0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  idText: {
    fontSize: 13,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    color: '#3C4B35',
  } as TextStyle,

  // Stats
  statsContainer: { width: '100%', marginBottom: 32 },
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
    letterSpacing: 1.2,
  } as TextStyle,
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 50, height: 50, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statValue: {
    fontSize: 24,
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    color: '#2D2F2F',
  } as TextStyle,

  // Status
  descriptionSection: { gap: 16, marginBottom: 48 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Space Grotesk',
    fontWeight: '700',
    color: '#2D2F2F',
  } as TextStyle,
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusText: {
    fontSize: 15,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  } as TextStyle,

  // Empty
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#94A3B8',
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
  maintenanceBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#E08600',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  maintenanceDoneBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#4D9A53',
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
    letterSpacing: 0.5,
  } as TextStyle,
});

export default EquipmentDetail;
