import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  ViewStyle,
  TextStyle,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';
import { sanService, KhungGio } from '../../services/superadmin/san.service';

const BranchCourtAdd: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;

  const [courtName, setCourtName] = useState('');
  const [sportType, setSportType] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [slots, setSlots] = useState<KhungGio[]>([]);

  const handlePickImage = () => {
    Alert.alert('Chọn ảnh', 'Bạn muốn lấy ảnh từ đâu?', [
      {
        text: 'Thư viện ảnh',
        onPress: async () => {
          const asset = await pickImageFromGallery();
          if (!asset) return;
          setLocalImageUri(asset.uri);
          setIsUploading(true);
          const result = await uploadImage('san', asset);
          setIsUploading(false);
          if (result.success) setImageUrl(result.url);
          else Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.');
        },
      },
      {
        text: 'Chụp ảnh',
        onPress: async () => {
          const asset = await pickImageFromCamera();
          if (!asset) return;
          setLocalImageUri(asset.uri);
          setIsUploading(true);
          const result = await uploadImage('san', asset);
          setIsUploading(false);
          if (result.success) setImageUrl(result.url);
          else Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.');
        },
      },
      { text: 'Hủy', style: 'cancel' },
    ]);
  };

  const updateSlot = (index: number, field: keyof KhungGio, value: string) => {
    setSlots((prev) =>
      prev.map((s, i) =>
        i === index
          ? {
              ...s,
              [field]:
                field === 'giathue' ? Number(value.replace(/\D/g, '')) || 0 : value,
            }
          : s,
      ),
    );
  };

  const addSlot = () =>
    setSlots((prev) => [
      ...prev,
      { giobatdau: '07:00', gioketthuc: '08:00', giathue: Number(price) || 0 },
    ]);

  const removeSlot = (index: number) =>
    setSlots((prev) => prev.filter((_, i) => i !== index));

  const handleSave = async () => {
    if (!courtName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sân.');
      return;
    }
    try {
      setSaving(true);
      const ok = await sanService.create({
        tensan: courtName.trim(),
        macs: branchId || '',
        tenloaithethao: sportType.trim() || undefined,
        dongiathuesan: price ? Number(price) : undefined,
        hinhanh: imageUrl || undefined,
        danhSachKhungGio: slots.map((s) => ({
          giobatdau: s.giobatdau,
          gioketthuc: s.gioketthuc,
          giathue: s.giathue,
        })),
      });
      if (ok) {
        Alert.alert('Thành công', 'Thêm sân thành công!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể thêm sân.');
      }
    } catch {
      Alert.alert('Lỗi', 'Có lỗi xảy ra.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THÊM SÂN CON</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.uploadCard} activeOpacity={0.7} onPress={handlePickImage} disabled={isUploading}>
          {localImageUri || imageUrl ? (
            <View style={styles.uploadContent}>
              <Image source={{ uri: localImageUri || imageUrl }} style={styles.uploadPreview} resizeMode="cover" />
              {isUploading && (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.uploadingText}>Đang tải lên...</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.uploadContent}>
              <Icon name="image" size={30} color="#414752" />
              <Text style={styles.uploadText}>Thêm hình ảnh</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.formSection}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên sân</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Sân bóng đá số 1"
              placeholderTextColor="#717783"
              value={courtName}
              onChangeText={setCourtName}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Loại thể thao</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Pickleball, bóng đá,..."
              placeholderTextColor="#717783"
              value={sportType}
              onChangeText={setSportType}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Đơn giá thuê sân (VND)</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor="#717783"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Khung giờ & giá</Text>
          <TouchableOpacity style={styles.addSlotBtn} onPress={addSlot}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addSlotText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {slots.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có khung giờ. Bấm "Thêm" để tạo.</Text>
        ) : (
          slots.map((s, index) => (
            <View key={index} style={styles.slotCard}>
              <View style={styles.slotRow}>
                <View style={styles.slotCol}>
                  <Text style={styles.slotLabel}>Bắt đầu</Text>
                  <TextInput
                    style={styles.slotInput}
                    value={s.giobatdau}
                    onChangeText={(v) => updateSlot(index, 'giobatdau', v)}
                    placeholder="07:00"
                  />
                </View>
                <View style={styles.slotCol}>
                  <Text style={styles.slotLabel}>Kết thúc</Text>
                  <TextInput
                    style={styles.slotInput}
                    value={s.gioketthuc}
                    onChangeText={(v) => updateSlot(index, 'gioketthuc', v)}
                    placeholder="08:00"
                  />
                </View>
                <TouchableOpacity style={styles.removeBtn} onPress={() => removeSlot(index)}>
                  <Icon name="trash-2" size={18} color="#BA1A1A" />
                </TouchableOpacity>
              </View>
              <Text style={styles.slotLabel}>Giá thuê (VND)</Text>
              <TextInput
                style={styles.slotInput}
                value={String(s.giathue || '')}
                onChangeText={(v) => updateSlot(index, 'giathue', v)}
                keyboardType="numeric"
                placeholder="150000"
              />
            </View>
          ))
        )}

        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            activeOpacity={0.8}
            disabled={saving}
            onPress={handleSave}
          >
            <Text style={styles.saveBtnText}>{saving ? 'ĐANG LƯU...' : 'LƯU SÂN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Text style={styles.cancelBtnText}>HỦY</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F5' },
  header: {
    paddingTop: 50,
    height: 110,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    elevation: 3,
  } as ViewStyle,
  headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 60 },

  uploadCard: {
    height: 192,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C1C6D4',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  uploadContent: { alignItems: 'center', gap: 8, width: '100%', height: '100%', justifyContent: 'center' },
  uploadPreview: { width: '100%', height: '100%', borderRadius: 14 },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  uploadingText: { color: '#fff', fontWeight: '600', fontSize: 13, marginTop: 6 },
  uploadText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '600', color: '#414752', letterSpacing: 0.6 },

  formSection: { backgroundColor: 'white', borderRadius: 16, padding: 16, gap: 16, marginBottom: 24, elevation: 2 },
  inputGroup: { gap: 4 },
  inputLabel: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', color: '#414752', letterSpacing: 0.6 },
  input: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 14,
    fontFamily: 'Lexend',
    color: '#191C21',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#005FAF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  addSlotText: { color: 'white', fontWeight: '700', fontSize: 14 },
  emptyText: { textAlign: 'center', color: '#717783', marginVertical: 16 },

  slotCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  slotCol: { flex: 1, gap: 4 },
  slotLabel: { fontSize: 11, fontFamily: 'Lexend', fontWeight: '700', color: '#6B7280' },
  slotInput: {
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: '#191C21',
  },
  removeBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFE1E1',
    borderRadius: 12,
  },

  bottomActions: { marginTop: 28, gap: 12 },
  saveBtn: { height: 48, backgroundColor: '#005FAF', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
  saveBtnText: { color: 'white', fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
  cancelBtn: { height: 48, backgroundColor: '#C1C6D4', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
  cancelBtnText: { color: '#2D2F2F', fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
});

export default BranchCourtAdd;
