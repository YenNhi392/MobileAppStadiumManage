import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  StatusBar,
  Dimensions,
  ViewStyle,
  TextStyle,
  ImageStyle,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';
import { dungcuService } from '../../services/superadmin/dungcu.service';
import { loaiDungCuService, LoaiDungCu } from '../../services/superadmin/loai.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const { width } = Dimensions.get('window');

const BranchEquipmentAdd: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;
  const [saving, setSaving] = useState(false);

  // --- 1. State quản lý Form ---
  const [equipmentName, setEquipmentName] = useState('');
  const [sportType, setSportType] = useState('Bóng rổ'); // Mặc định chọn Bóng rổ
  const sportsList = ['Bóng rổ', 'Bóng đá', 'Tennis', 'Pickleball', 'Cầu lông', 'Bóng chuyền'];
  const quantity = 1; // Số lượng mặc định là 1, không đổi
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);

  // --- Combobox loại dụng cụ: gõ để gợi ý loại có sẵn, hoặc tạo loại mới ---
  const [loaiList, setLoaiList] = useState<LoaiDungCu[]>([]);
  const [selectedMaloaidc, setSelectedMaloaidc] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    loaiDungCuService.getAll().then(setLoaiList).catch(() => {});
  }, []);

  const suggestions = useMemo(() => {
    const q = equipmentName.trim().toLowerCase();
    if (!q) return [] as LoaiDungCu[];
    return loaiList
      .filter((l) => (l.tenloaidc ?? '').toLowerCase().includes(q))
      .slice(0, 6);
  }, [equipmentName, loaiList]);

  const exactLoai = useMemo(
    () =>
      loaiList.find(
        (l) => (l.tenloaidc ?? '').trim().toLowerCase() === equipmentName.trim().toLowerCase(),
      ) ?? null,
    [equipmentName, loaiList],
  );

  const pickLoai = (l: LoaiDungCu) => {
    setEquipmentName(l.tenloaidc);
    setSelectedMaloaidc(l.maloaidc);
    if (l.loaithethao?.tenloaithethao) setSportType(l.loaithethao.tenloaithethao);
    setShowSuggestions(false);
  };

  const handlePickImage = () => {
    Alert.alert('Chọn ảnh', 'Bạn muốn lấy ảnh từ đâu?', [
      {
        text: 'Thư viện ảnh',
        onPress: async () => {
          const asset = await pickImageFromGallery();
          if (!asset) return;
          setLocalImageUri(asset.uri);
          setIsUploading(true);
          const result = await uploadImage('dungcu', asset);
          setIsUploading(false);
          if (result.success) {
            setImageUrl(result.url);
          } else {
            Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.');
          }
        },
      },
      {
        text: 'Chụp ảnh',
        onPress: async () => {
          const asset = await pickImageFromCamera();
          if (!asset) return;
          setLocalImageUri(asset.uri);
          setIsUploading(true);
          const result = await uploadImage('dungcu', asset);
          setIsUploading(false);
          if (result.success) {
            setImageUrl(result.url);
          } else {
            Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.');
          }
        },
      },
      { text: 'Hủy', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!equipmentName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên dụng cụ.');
      return;
    }
    if (!branchId) {
      Alert.alert('Thiếu cơ sở', 'Không xác định được cơ sở. Vui lòng mở lại từ màn quản lý dụng cụ của cơ sở.');
      return;
    }
    try {
      setSaving(true);
      const dongia = price ? Number(String(price).replace(/\D/g, '')) : 0;
      // Nếu đã chọn (hoặc gõ trùng) loại có sẵn -> gửi maloaidc, KHÔNG tạo loại mới.
      // Ngược lại -> gửi tenloaidc để backend tạo loại mới.
      const maloaidcChon = selectedMaloaidc ?? exactLoai?.maloaidc;
      const ok = await dungcuService.create(
        maloaidcChon
          ? {
              maloaidc: maloaidcChon,
              macs: branchId,
              dongiachothue: dongia,
              hinhanh: imageUrl || undefined,
            }
          : {
              tenloaidc: equipmentName.trim(),
              tenloaithethao: sportType,
              macs: branchId,
              dongiachothue: dongia,
              hinhanh: imageUrl || undefined,
            },
      );
      if (ok) {
        Alert.alert('Thành công', 'Thêm dụng cụ thành công!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể thêm dụng cụ.');
      }
    } catch {
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi thêm dụng cụ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <SuperAdminHeader title="NHẬP DỤNG CỤ" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* 2. Khung thêm hình ảnh (Dashed Border) */}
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
              <View style={styles.iconPlaceholder}>
                <Icon name="image" size={30} color="#414752" />
              </View>
              <Text style={styles.uploadText}>Thêm hình ảnh</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* 3. Form nhập liệu */}
        <View style={styles.formSection}>
          {/* Loại dụng cụ: gõ để tìm loại có sẵn hoặc tạo loại mới */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Loại dụng cụ</Text>
            <TextInput
              style={styles.input}
              placeholder="Gõ để tìm loại có sẵn hoặc tạo loại mới..."
              placeholderTextColor="#717783"
              value={equipmentName}
              onChangeText={(t) => {
                setEquipmentName(t);
                setSelectedMaloaidc(null);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
            />
            {showSuggestions && suggestions.length > 0 && (
              <View style={styles.suggestBox}>
                {suggestions.map((l) => (
                  <TouchableOpacity
                    key={l.maloaidc}
                    style={styles.suggestItem}
                    onPress={() => pickLoai(l)}>
                    <Text style={styles.suggestText}>{l.tenloaidc}</Text>
                    {l.loaithethao?.tenloaithethao ? (
                      <Text style={styles.suggestSub}>{l.loaithethao.tenloaithethao}</Text>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {selectedMaloaidc ? (
              <Text style={styles.loaiHintExisting}>✓ Dùng loại có sẵn ({selectedMaloaidc})</Text>
            ) : equipmentName.trim() && !exactLoai ? (
              <Text style={styles.loaiHintNew}>Loại mới — sẽ được tạo khi lưu</Text>
            ) : null}
          </View>

          {/* Loại thể thao (Scroll Selection) */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Loại thể thao</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sportsScroll}>
              {sportsList.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.sportChip,
                    sportType === item && styles.sportChipActive
                  ]}
                  onPress={() => setSportType(item)}
                >
                  <Text style={[
                    styles.sportChipText,
                    sportType === item && styles.sportChipTextActive
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Số lượng (Cố định là 1) */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Số lượng</Text>
            <View style={styles.quantitySelectorFixed}>
              <Text style={styles.qtyTextFixed}>1</Text>
            </View>
          </View>

          {/* Đơn giá nhập */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Đơn giá nhập (VND)</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor="#717783"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          {/* Mô tả */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mô tả</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập mô tả chi tiết về dụng cụ..."
              placeholderTextColor="#717783"
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* 4. Nút hành động */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            activeOpacity={0.8}
            disabled={saving}
            onPress={handleSave}
          >
            <Text style={styles.saveBtnText}>{saving ? 'ĐANG LƯU...' : 'LƯU DỤNG CỤ'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            activeOpacity={0.8}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelBtnText}>HỦY</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F5' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 4 },
    }),
  } as ViewStyle,
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '700',
    textAlign: 'center'
  } as TextStyle,
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 60 },

  // Upload Section
  uploadCard: {
    height: 192,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C1C6D4',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  uploadContent: { alignItems: 'center', gap: 8, width: '100%', height: '100%', justifyContent: 'center' },
  iconPlaceholder: { width: 30, height: 30, justifyContent: 'center', alignItems: 'center' },
  uploadPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  uploadingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
    marginTop: 6,
  },
  uploadText: {
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#414752',
    letterSpacing: 0.6
  } as TextStyle,

  // Form Section
  formSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 24,
    marginBottom: 32,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06 },
      android: { elevation: 2 },
    }),
  },
  inputGroup: { gap: 4 },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#414752',
    letterSpacing: 0.6
  } as TextStyle,
  input: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 14,
    fontFamily: 'Lexend',
    color: '#191C21',
  },
  textArea: { height: 120, textAlignVertical: 'top', paddingTop: 12 },

  // Combobox loại dụng cụ
  suggestBox: {
    marginTop: 6,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    overflow: 'hidden',
  },
  suggestItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  suggestText: { fontSize: 14, color: '#1A1C1E', fontWeight: '600' },
  suggestSub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  loaiHintExisting: { fontSize: 12, color: '#4D9A53', marginTop: 6, fontWeight: '600' },
  loaiHintNew: { fontSize: 12, color: '#005CA9', marginTop: 6, fontWeight: '600' },

  // Quantity Fixed View
  quantitySelectorFixed: {
    height: 48,
    backgroundColor: '#E0E2EA',
    borderRadius: 16,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  qtyTextFixed: { fontSize: 14, fontFamily: 'Lexend', color: '#717783' } as TextStyle,

  // Action Buttons
  bottomActions: { gap: 12 },
  saveBtn: {
    height: 42,
    backgroundColor: '#005FAF',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 21,
  } as ViewStyle,
  saveBtnText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  cancelBtn: {
    height: 42,
    backgroundColor: 'rgba(193, 198, 212, 0.84)',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center'
  } as ViewStyle,
  cancelBtnText: {
    color: '#2D2F2F',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  // Sports Selection
  sportsScroll: {
    marginTop: 8,
    flexDirection: 'row',
  },
  sportChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sportChipActive: {
    backgroundColor: '#005FAF',
    borderColor: '#005FAF',
  },
  sportChipText: {
    fontSize: 14,
    fontFamily: 'Lexend',
    color: '#414752',
    fontWeight: '500',
  },
  sportChipTextActive: {
    color: 'white',
    fontWeight: '700',
  },
});

export default BranchEquipmentAdd;
