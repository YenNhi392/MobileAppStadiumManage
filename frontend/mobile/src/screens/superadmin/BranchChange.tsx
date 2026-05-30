import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  StatusBar,
  Dimensions,
  Platform,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { facilityService } from '../../services/superadmin/facility.service';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';

const { width } = Dimensions.get('window');

const BranchChange: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;

  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const data = await facilityService.getFacilityDetail(branchId);
          if (active && data) {
            setBranchName(data.name || '');
            setAddress(data.address || '');
            setPhone(data.hotline || '');
            if (data.imageUrl) setImageUrl(data.imageUrl);
          }
        } catch { /* ignore */ }
      })();
      return () => { active = false; };
    }, [branchId])
  );

  const handlePickImage = () => {
    Alert.alert('Chọn ảnh', 'Bạn muốn lấy ảnh từ đâu?', [
      {
        text: 'Thư viện ảnh',
        onPress: async () => {
          const asset = await pickImageFromGallery();
          if (!asset) return;
          setLocalImageUri(asset.uri);
          setIsUploading(true);
          const result = await uploadImage('coso', asset);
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
          const result = await uploadImage('coso', asset);
          setIsUploading(false);
          if (result.success) setImageUrl(result.url);
          else Alert.alert('Lỗi upload', result.error || 'Không thể upload ảnh.');
        },
      },
      { text: 'Hủy', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!branchName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên cơ sở.');
      return;
    }
    try {
      setSaving(true);
      const ok = await facilityService.updateFacility(branchId, {
        name: branchName.trim(),
        address: address.trim(),
        hotline: phone.trim(),
        ...(imageUrl ? { imageUrl } : {}),
      });
      if (ok) {
        Alert.alert('Thành công', 'Cập nhật cơ sở thành công!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể cập nhật.');
      }
    } catch {
      Alert.alert('Lỗi', 'Có lỗi xảy ra.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header: CHỈNH SỬA CƠ SỞ */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrapper}>
          <Text style={styles.headerTitle}>CHỈNH SỬA CƠ SỞ</Text>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollBody} 
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Box thay đổi hình ảnh */}
        <TouchableOpacity style={styles.imagePickerBox} activeOpacity={0.7} onPress={handlePickImage} disabled={isUploading}>
          {localImageUri || imageUrl ? (
            <>
              <Image source={{ uri: localImageUri || imageUrl }} style={styles.uploadPreview} resizeMode="cover" />
              {isUploading && (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              )}
            </>
          ) : (
            <>
              <View style={styles.uploadIconWrapper}>
                <Icon name="image" size={30} color="#414752" />
              </View>
              <Text style={styles.uploadText}>Thêm hình ảnh</Text>
            </>
          )}
        </TouchableOpacity>

        {/* 3. Form Input Card */}
        <View style={styles.formCard}>
          {/* Tên cơ sở */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tên cơ sở</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: SanVui123"
              placeholderTextColor="#717783"
              value={branchName}
              onChangeText={setBranchName}
            />
          </View>

          {/* Địa chỉ */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: số 1 Võ Văn Ngân, Thủ Đức, Hồ Chí Minh"
              placeholderTextColor="#717783"
              value={address}
              onChangeText={setAddress}
            />
          </View>

          {/* Số điện thoại */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Số điện thoại liên hệ</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 0123456789"
              placeholderTextColor="#717783"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          {/* Mô tả */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mô tả</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập mô tả chi tiết về dụng cụ..."
              placeholderTextColor="#717783"
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* 4. Action Buttons */}
        <View style={styles.footerButtons}>
          <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={handleSave} disabled={saving}>
            <Text style={styles.saveBtnText}>{saving ? 'ĐANG LƯU...' : 'LƯU CƠ SỞ'}</Text>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F5',
  },
  // Header Styles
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
  headerTitleWrapper: {
    flex: 1,
    alignItems: 'center',
    paddingRight: 40,
  },

  // Body Styles
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 150,
    paddingBottom: 40,
    gap: 25,
  },
  // Image Picker
  imagePickerBox: {
    alignSelf: 'stretch',
    height: 192,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C1C6D4',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIconWrapper: {
    marginBottom: 8,
  },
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
  uploadText: {
    color: '#414752',
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  // Form Card
  formCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  inputGroup: {
    gap: 4,
  },
  label: {
    color: '#414752',
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'none', // Theo thiết kế không cần uppercase hoàn toàn
  },
  input: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 15 : 10,
    fontSize: 14,
    fontFamily: 'Lexend',
    color: '#191C21',
  },
  textArea: {
    minHeight: 120,
    paddingTop: 12,
  },
  // Buttons
  footerButtons: {
    gap: 12,
    alignItems: 'center',
  },
  saveBtn: {
    width: '100%',
    height: 48,
    backgroundColor: '#005FAF',
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#005FAF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  saveIconBg: {
    position: 'absolute',
    left: 15,
  },
  saveBtnText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelBtn: {
    width: '100%',
    height: 48,
    backgroundColor: 'rgba(193, 198, 212, 0.84)',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#2D2F2F',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default BranchChange;