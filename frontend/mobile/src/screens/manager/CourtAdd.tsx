import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Dimensions,
  Platform,
  ViewStyle,
  TextStyle,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';
import { managerSanService } from '../../services/manager/san.service';
import { getAuthSession } from '../../services/auth-session';
import { loaiTheThaoService, LoaiTheThao } from '../../services/admin/loai.service';

const { width } = Dimensions.get('window');

/** Tách 1 khoảng giờ thành các khung 1 giờ: 07:00-09:00 -> [07:00-08:00, 08:00-09:00] */
const expandHourlySlots = (start: string, end: string, giathue: number) => {
  const toMin = (s: string) => {
    const m = s.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return NaN;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  };
  const toStr = (mins: number) =>
    `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const s = toMin(start);
  const e = toMin(end);
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) {
    return [{ giobatdau: start, gioketthuc: end, giathue }];
  }
  const out: { giobatdau: string; gioketthuc: string; giathue: number }[] = [];
  for (let cur = s; cur < e; cur += 60) {
    out.push({ giobatdau: toStr(cur), gioketthuc: toStr(Math.min(cur + 60, e)), giathue });
  }
  return out;
};

const CourtAdd: React.FC = () => {
  const navigation = useNavigation();

  // --- State quản lý ---
  const [khungList, setKhungList] = useState<
    { giobatdau: string; gioketthuc: string; giathue: string }[]
  >([]);
  const [courtName, setCourtName] = useState('');
  const [sportType, setSportType] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaiTTList, setLoaiTTList] = useState<LoaiTheThao[]>([]);
  const [showSportSuggest, setShowSportSuggest] = useState(false);

  useEffect(() => {
    (async () => {
      setLoaiTTList(await loaiTheThaoService.getAll());
    })();
  }, []);

  const sportSuggestions = (() => {
    const q = sportType.trim().toLowerCase();
    const base = q
      ? loaiTTList.filter((l) => (l.tenloaithethao ?? '').toLowerCase().includes(q))
      : loaiTTList;
    return base.slice(0, 6);
  })();

  const addSlot = () =>
    setKhungList((prev) => [...prev, { giobatdau: '', gioketthuc: '', giathue: '' }]);
  const removeSlot = (idx: number) =>
    setKhungList((prev) => prev.filter((_, i) => i !== idx));
  const updateSlot = (idx: number, field: 'giobatdau' | 'gioketthuc' | 'giathue', value: string) =>
    setKhungList((prev) => prev.map((k, i) => (i === idx ? { ...k, [field]: value } : k)));

  const handleSave = async () => {
    if (!courtName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sân.');
      return;
    }
    if (isUploading) {
      Alert.alert('Thông báo', 'Vui lòng đợi ảnh tải lên xong.');
      return;
    }
    const danhSachKhungGio = khungList
      .filter((k) => k.giobatdau.trim() && k.gioketthuc.trim())
      .flatMap((k) =>
        expandHourlySlots(k.giobatdau.trim(), k.gioketthuc.trim(), Number(k.giathue) || 0),
      );
    // Đơn giá hiển thị = giá thấp nhất trong các khung giờ (để danh sách hiện được giá)
    const giaList = danhSachKhungGio.map((k) => k.giathue).filter((g) => g > 0);
    const dongiathuesan = giaList.length ? Math.min(...giaList) : undefined;
    setSaving(true);
    const ok = await managerSanService.create({
      tensan: courtName.trim(),
      macs: getAuthSession().macs ?? '',
      tenloaithethao: sportType.trim() || undefined,
      hinhanh: imageUrl || undefined,
      dongiathuesan,
      danhSachKhungGio,
    });
    setSaving(false);
    if (ok) {
      Alert.alert('Thành công', 'Đã thêm sân con.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Lỗi', 'Không thể thêm sân con.');
    }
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
          const result = await uploadImage('san', asset);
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
          const result = await uploadImage('san', asset);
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

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THÊM SÂN CON</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Khung thêm hình ảnh */}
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

        {/* 3. Form nhập thông tin */}
        <View style={styles.formSection}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên sân</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Bóng rổ Spalding"
              placeholderTextColor="#717783"
              value={courtName}
              onChangeText={setCourtName}
            />
          </View>

          <View style={[styles.inputGroup, { zIndex: 10 }]}>
            <Text style={styles.inputLabel}>Loại thể thao</Text>
            <TextInput
              style={styles.input}
              placeholder="Gõ hoặc chọn loại thể thao..."
              placeholderTextColor="#717783"
              value={sportType}
              onChangeText={(t) => { setSportType(t); setShowSportSuggest(true); }}
              onFocus={() => setShowSportSuggest(true)}
            />
            {showSportSuggest && sportSuggestions.length > 0 && (
              <View style={styles.suggestBox}>
                {sportSuggestions.map((l) => (
                  <TouchableOpacity
                    key={l.maloaithethao}
                    style={styles.suggestItem}
                    onPress={() => { setSportType(l.tenloaithethao); setShowSportSuggest(false); }}
                  >
                    <Text style={styles.suggestText}>{l.tenloaithethao}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mô tả</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập mô tả về sân..."
              placeholderTextColor="#717783"
              multiline
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* 4. Khung giờ & giá */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Khung giờ & giá</Text>
          <TouchableOpacity style={styles.addSlotBtn} onPress={addSlot} activeOpacity={0.8}>
            <Icon name="plus" size={14} color="white" />
            <Text style={styles.addSlotText}>Thêm khung giờ</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.slotHint}>Khoảng nhiều giờ (vd 07:00–09:00) sẽ tự tách thành các khung 1 giờ.</Text>

        {khungList.length === 0 ? (
          <Text style={styles.slotEmpty}>Chưa có khung giờ. Nhấn "Thêm khung giờ" để thêm.</Text>
        ) : (
          khungList.map((kg, idx) => (
            <View key={idx} style={styles.slotCard}>
              <View style={styles.slotRow}>
                <View style={styles.slotCol}>
                  <Text style={styles.slotLabel}>Bắt đầu</Text>
                  <TextInput
                    style={styles.slotInput}
                    value={kg.giobatdau}
                    onChangeText={(t) => updateSlot(idx, 'giobatdau', t)}
                    placeholder="07:00"
                    placeholderTextColor="#9AA0AC"
                  />
                </View>
                <View style={styles.slotCol}>
                  <Text style={styles.slotLabel}>Kết thúc</Text>
                  <TextInput
                    style={styles.slotInput}
                    value={kg.gioketthuc}
                    onChangeText={(t) => updateSlot(idx, 'gioketthuc', t)}
                    placeholder="08:00"
                    placeholderTextColor="#9AA0AC"
                  />
                </View>
                <TouchableOpacity style={styles.removeBtn} onPress={() => removeSlot(idx)}>
                  <Icon name="trash-2" size={18} color="#BA1A1A" />
                </TouchableOpacity>
              </View>
              <Text style={styles.slotLabel}>Giá thuê (VND)</Text>
              <TextInput
                style={styles.slotInput}
                value={kg.giathue}
                onChangeText={(t) => updateSlot(idx, 'giathue', t.replace(/[^0-9]/g, ''))}
                placeholder="150000"
                placeholderTextColor="#9AA0AC"
                keyboardType="numeric"
              />
            </View>
          ))
        )}

        {/* 7. Nút hành động cuối */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveBtnText}>LƯU SÂN</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.cancelBtn} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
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
    height: 64,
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

  // Upload Card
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
  uploadText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '600', color: '#414752', letterSpacing: 0.6 },

  // Form
  formSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 24,
    marginBottom: 32,
    elevation: 2,
  },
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
  textArea: { height: 120, textAlignVertical: 'top', paddingTop: 12 },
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  suggestText: { fontSize: 14, color: '#1A1C1E', fontWeight: '600', fontFamily: 'Lexend' },
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#005FAF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  addSlotText: { color: 'white', fontWeight: '700', fontSize: 14, fontFamily: 'Lexend' },
  slotEmpty: { fontSize: 13, color: '#717783', fontFamily: 'Lexend', textAlign: 'center', marginVertical: 16 },
  slotHint: { fontSize: 12, color: '#94A3B8', fontFamily: 'Lexend', marginBottom: 12, fontStyle: 'italic' },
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
    fontFamily: 'Lexend',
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

  // Date Section
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  monthLabel: { fontSize: 14, color: '#005CA9', fontWeight: '500' },
  dateSelector: { marginBottom: 16 },
  dateCard: { width: 80, height: 83, backgroundColor: 'white', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  dateCardActive: { backgroundColor: '#3B82F6' },
  dateLabel: { fontSize: 10, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#A3A3A3', textTransform: 'uppercase' },
  dateNumber: { fontSize: 24, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' },
  textWhite: { color: 'white' },

  // Guide Action Row
  guideActionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginBottom: 16 },
  guideBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#005FAF',
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
  },
  guideBtnText: { fontSize: 10, fontFamily: 'Lexend', color: 'white', fontWeight: '700', textTransform: 'uppercase' } as TextStyle,

  // Time Grid
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  timeSlot: {
    width: (width - 52) / 2,
    minHeight: 80,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C1C6D4',
    justifyContent: 'center',
  } as ViewStyle,
  timeSlotActive: { 
    backgroundColor: '#C3E4FF', 
    borderColor: '#59A2FF',
    minHeight: 140, 
  },
  slotMainInfo: { alignItems: 'center', width: '100%' },
  slotTimeText: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
  slotPriceText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', color: '#59A2FF', marginTop: 4 },
  textBlueDark: { color: '#005CA9' },

  controlRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    width: '100%', 
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(89, 162, 255, 0.2)' 
  },
  roundBtn: { width: 40, height: 40, backgroundColor: '#59A2FF', borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 3 },

  // Bottom Buttons
  bottomActions: { marginTop: 40, gap: 12 },
  saveBtn: { height: 48, backgroundColor: '#005FAF', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
  saveBtnText: { color: 'white', fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
  cancelBtn: { height: 48, backgroundColor: '#C1C6D4', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
  cancelBtnText: { color: '#2D2F2F', fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
});

export default CourtAdd;