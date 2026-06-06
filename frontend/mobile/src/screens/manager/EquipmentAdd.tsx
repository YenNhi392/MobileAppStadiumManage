import React, { useState } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { managerDungCuService } from '../../services/manager/dungcu.service';

const EquipmentAdd: React.FC = () => {
  const navigation = useNavigation<any>();

  // --- 1. State quản lý Form ---
  const [equipmentName, setEquipmentName] = useState('');
  const [sportType, setSportType] = useState('Bóng rổ'); // Mặc định chọn Bóng rổ
  const sportsList = ['Bóng rổ', 'Bóng đá', 'Tennis', 'Pickleball', 'Cầu lông', 'Bóng chuyền'];
  const [price, setPrice] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!equipmentName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên dụng cụ.');
      return;
    }
    setSaving(true);
    const ok = await managerDungCuService.create({
      tenloaidc: equipmentName.trim(),
      tenloaithethao: sportType,
      dongiachothue: Number(price) || 0,
      trangthai: 'Sẵn sàng',
    });
    setSaving(false);
    if (ok) {
      Alert.alert('Thành công', 'Đã thêm dụng cụ.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Lỗi', 'Không thể thêm dụng cụ.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>NHẬP DỤNG CỤ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Form nhập liệu */}
        <View style={styles.formSection}>
          {/* Tên dụng cụ */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tên dụng cụ</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Bóng rổ Spalding"
              placeholderTextColor="#717783"
              value={equipmentName}
              onChangeText={setEquipmentName}
            />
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

          {/* Hãng / Thương hiệu */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Hãng / thương hiệu</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Nike, Spalding..."
              placeholderTextColor="#717783"
              value={brand}
              onChangeText={setBrand}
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
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveBtnText}>LƯU DỤNG CỤ</Text>
            )}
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

export default EquipmentAdd;