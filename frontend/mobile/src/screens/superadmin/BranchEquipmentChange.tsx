import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  TextInput,
  Platform,
  ViewStyle,
  TextStyle,
  ImageStyle,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { dungcuService } from '../../services/superadmin/dungcu.service';

const TRANG_THAI = ['Sẵn sàng', 'Đang thuê', 'Bảo trì'];

const BranchEquipmentChange: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const equipmentId = route.params?.equipmentId;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [equipment, setEquipment] = useState<any>(null);
  const [price, setPrice] = useState('');
  const [trangthai, setTrangthai] = useState('Sẵn sàng');

  useEffect(() => {
    if (!equipmentId) return;
    (async () => {
      try {
        setLoading(true);
        const data = await dungcuService.getById(equipmentId);
        if (data) {
          setEquipment(data);
          setPrice(data.dongiachothue ? String(data.dongiachothue) : '');
          setTrangthai(data.trangthai || 'Sẵn sàng');
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [equipmentId]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const ok = await dungcuService.update(equipmentId, {
        dongiachothue: price ? Number(String(price).replace(/\D/g, '')) : 0,
        trangthai,
      });
      if (ok) {
        Alert.alert('Thành công', 'Cập nhật dụng cụ thành công!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể cập nhật dụng cụ.');
      }
    } catch {
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi lưu.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  const name = equipment?.loaidungcu?.tenloaidc ?? equipment?.madc ?? 'Dụng cụ';
  const sportName = equipment?.loaidungcu?.loaithethao?.tenloaithethao ?? '';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Icon name="arrow-left" size={26} color="white" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>SỬA THÔNG TIN DỤNG CỤ</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageCard}>
          <Image
            source={{ uri: equipment?.hinhanh || 'https://placehold.co/246x246' }}
            style={styles.equipmentImg}
            resizeMode="cover"
          />
        </View>

        <View style={styles.infoSection}>
          {!!sportName && <Text style={styles.brandSubTitle}>{sportName}</Text>}
          <Text style={styles.equipmentName}>{name}</Text>
          <Text style={styles.idText}>Mã: {equipment?.madc}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>ĐƠN GIÁ CHO THUÊ (VND)</Text>
          <TextInput
            style={styles.input}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            placeholder="0"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>TRẠNG THÁI</Text>
          <View style={styles.statusRow}>
            {TRANG_THAI.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.statusChip, trangthai === t && styles.statusChipActive]}
                onPress={() => setTrangthai(t)}
              >
                <Text style={[styles.statusChipText, trangthai === t && styles.statusChipTextActive]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.editBtn, saving && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Icon name="check" size={20} color="white" />
            <Text style={styles.btnText}>{saving ? 'ĐANG LƯU...' : 'LƯU THÔNG TIN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Icon name="x" size={20} color="white" />
            <Text style={styles.btnText}>HỦY THAY ĐỔI</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: { height: 64, backgroundColor: '#59A2FF', justifyContent: 'center', paddingHorizontal: 24 } as ViewStyle,
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: 8, borderRadius: 9999 },
  titleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  imageCard: {
    alignSelf: 'stretch',
    height: 240,
    backgroundColor: 'white',
    borderRadius: 32,
    overflow: 'hidden',
    marginBottom: 24,
    ...Platform.select({ android: { elevation: 4 }, ios: { shadowOpacity: 0.05 } }),
  } as ViewStyle,
  equipmentImg: { width: '100%', height: '100%' } as ImageStyle,

  infoSection: { marginBottom: 24, gap: 4 },
  brandSubTitle: { fontSize: 18, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#005CA9' } as TextStyle,
  equipmentName: { fontSize: 32, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  idText: { fontSize: 14, color: '#5A5C5C' },

  formCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, marginBottom: 24, elevation: 2 },
  label: { fontSize: 13, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#047800', letterSpacing: 0.8 } as TextStyle,
  input: {
    marginTop: 8,
    backgroundColor: '#F0F1F1',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 16,
    color: '#2D2F2F',
  },
  statusRow: { flexDirection: 'row', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  statusChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: '#F0F1F1',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statusChipActive: { backgroundColor: '#005FAF', borderColor: '#005FAF' },
  statusChipText: { fontSize: 14, fontFamily: 'Lexend', color: '#414752', fontWeight: '500' },
  statusChipTextActive: { color: 'white', fontWeight: '700' },

  buttonGroup: { marginTop: 16, gap: 12 },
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
  btnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', letterSpacing: 0.5 } as TextStyle,
});

export default BranchEquipmentChange;
