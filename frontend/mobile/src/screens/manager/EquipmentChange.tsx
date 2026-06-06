import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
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
import { managerDungCuService } from '../../services/manager/dungcu.service';
import { ManagerStackParamList } from '../../navigation/manager/ManagerStack';

const STATUS_OPTIONS = ['Sẵn sàng', 'Bảo trì'];

const EquipmentChange: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ManagerStackParamList, 'EquipmentChange'>>();
  const { equipmentId } = route.params;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tenloaidc, setTenloaidc] = useState('');
  const [sport, setSport] = useState('');
  const [gia, setGia] = useState('');
  const [trangthai, setTrangthai] = useState('Sẵn sàng');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        const dc = await managerDungCuService.getById(equipmentId);
        if (active && dc) {
          setTenloaidc(dc.loaidungcu?.tenloaidc ?? dc.madc);
          setSport(dc.loaidungcu?.loaithethao?.tenloaithethao ?? '');
          setGia(dc.dongiachothue != null ? String(dc.dongiachothue) : '');
          setTrangthai(dc.trangthai === 'Bảo trì' ? 'Bảo trì' : 'Sẵn sàng');
        }
        if (active) setLoading(false);
      })();
      return () => { active = false; };
    }, [equipmentId]),
  );

  const handleSave = async () => {
    setSaving(true);
    const ok = await managerDungCuService.update(equipmentId, {
      dongiachothue: Number(gia) || 0,
      trangthai,
    });
    setSaving(false);
    if (ok) {
      Alert.alert('Thành công', 'Đã cập nhật dụng cụ.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Lỗi', 'Không thể cập nhật dụng cụ.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="white" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>SỬA THÔNG TIN DỤNG CỤ</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Thông tin loại dụng cụ (chỉ đọc) */}
          <View style={styles.infoSection}>
            <Text style={styles.brandSubTitle}>{sport || 'Dụng cụ thể thao'}</Text>
            <Text style={styles.equipmentName}>{tenloaidc}</Text>
            <View style={styles.idBadge}>
              <Text style={styles.idText}>Mã: {equipmentId}</Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Đơn giá thuê (VND)</Text>
              <TextInput
                style={styles.input}
                value={gia}
                onChangeText={(t) => setGia(t.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#717783"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Trạng thái</Text>
              <View style={styles.chipRow}>
                {STATUS_OPTIONS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.chip, trangthai === s && styles.chipActive]}
                    onPress={() => setTrangthai(s)}
                  >
                    <Text style={[styles.chipText, trangthai === s && styles.chipTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Nút */}
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.editBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Icon name="check" size={20} color="white" />
                  <Text style={styles.btnText}>LƯU THÔNG TIN</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
              <Icon name="x" size={20} color="#2D2F2F" />
              <Text style={[styles.btnText, { color: '#2D2F2F' }]}>HỦY THAY ĐỔI</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    paddingHorizontal: 24,
  } as ViewStyle,
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: 8, borderRadius: 9999 },
  titleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  infoSection: { marginBottom: 32, gap: 8 },
  brandSubTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#005CA9' } as TextStyle,
  equipmentName: { fontSize: 36, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F', lineHeight: 42 } as TextStyle,
  idBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEEEF0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
  },
  idText: { fontSize: 13, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#3C4B35' } as TextStyle,

  formCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, gap: 20, marginBottom: 8 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', color: '#414752' } as TextStyle,
  input: {
    backgroundColor: '#F0F1F1',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 16,
    fontFamily: 'Be Vietnam Pro',
    color: '#2D2F2F',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: { backgroundColor: '#005FAF', borderColor: '#005FAF' },
  chipText: { fontSize: 14, fontFamily: 'Lexend', color: '#414752', fontWeight: '500' },
  chipTextActive: { color: 'white', fontWeight: '700' },

  buttonGroup: { marginTop: 32, gap: 12 },
  editBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#59A2FF',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  cancelBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#C1C6D4',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  btnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', letterSpacing: 0.5 } as TextStyle,
});

export default EquipmentChange;
