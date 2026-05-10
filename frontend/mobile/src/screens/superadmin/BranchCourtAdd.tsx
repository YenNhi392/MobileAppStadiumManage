import React, { useState } from 'react';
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

const { width } = Dimensions.get('window');

const BranchCourtAdd: React.FC = () => {
  const navigation = useNavigation();

  // --- State quản lý ---
  const [selectedDate, setSelectedDate] = useState('12');
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [courtName, setCourtName] = useState('');
  const [sportType, setSportType] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);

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

  // Tạo danh sách giờ từ 07:00 đến 18:00
  const hours = Array.from({ length: 12 }, (_, i) => {
    const h = i + 7;
    return h < 10 ? `0${h}:00` : `${h}:00`;
  });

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

        {/* 4. Chọn ngày */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Chọn ngày</Text>
          <Text style={styles.monthLabel}>Tháng 10 năm 2023</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateSelector}>
          {['12', '13', '14', '15', '16', '17'].map((d) => (
            <TouchableOpacity 
              key={d}
              style={[styles.dateCard, selectedDate === d && styles.dateCardActive]}
              onPress={() => setSelectedDate(d)}
            >
              <Text style={[styles.dateLabel, selectedDate === d && styles.textWhite]}>
                {d === '12' ? 'Hôm nay' : 'Thứ...'}
              </Text>
              <Text style={[styles.dateNumber, selectedDate === d && styles.textWhite]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 5. Hướng dẫn */}
        <View style={styles.guideActionRow}>
          <TouchableOpacity style={styles.guideBtn} activeOpacity={0.8}>
            <Icon name="plus" size={12} color="white" />
            <Text style={styles.guideBtnText}>THÊM KHUNG GIỜ NÀY</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.guideBtn} activeOpacity={0.8}>
            <Icon name="minus" size={12} color="white" />
            <Text style={styles.guideBtnText}>BỎ GIỜ NÀY</Text>
          </TouchableOpacity>
        </View>

        {/* 6. Lưới khung giờ (Logic giống CourtChange) */}
        <View style={styles.timeGrid}>
          {hours.map((time) => {
            const isSelected = activeSlot === time;
            return (
              <TouchableOpacity 
                key={time} 
                activeOpacity={0.9}
                onPress={() => setActiveSlot(isSelected ? null : time)}
                style={[styles.timeSlot, isSelected && styles.timeSlotActive]}
              >
                <View style={styles.slotMainInfo}>
                  <Text style={[styles.slotTimeText, isSelected && styles.textBlueDark]}>{time}</Text>
                  <Text style={[styles.slotPriceText, isSelected && styles.textBlueDark]}>
                    {isSelected ? 'ĐIỀN GIÁ' : '150.000đ'}
                  </Text>
                </View>

                {isSelected && (
                  <View style={styles.controlRow}>
                    <TouchableOpacity style={styles.roundBtn}><Icon name="minus" size={18} color="white" /></TouchableOpacity>
                    <TouchableOpacity style={styles.roundBtn}><Icon name="plus" size={18} color="white" /></TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 7. Nút hành động cuối */}
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8}>
            <Text style={styles.saveBtnText}>LƯU SÂN</Text>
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

  // Date Section
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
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

export default BranchCourtAdd;