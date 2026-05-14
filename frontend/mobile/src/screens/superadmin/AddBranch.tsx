import React, { useState } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const AddBranch: React.FC = () => {
  const navigation = useNavigation();

  // --- States quản lý form ---
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrapper}>
          <Text style={styles.headerTitle}>THÊM CƠ SỞ</Text>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollBody} 
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Upload Image Box */}
        <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7}>
          <View style={styles.uploadContent}>
            <Icon name="image" size={30} color="#414752" />
            <Text style={styles.uploadText}>Thêm hình ảnh</Text>
          </View>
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
        <View style={styles.buttonContainer}>
          {/* Nút Lưu */}
          <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8}>
            <View style={styles.btnIconWrapper}>
               <Icon name="check" size={20} color="white" />
            </View>
            <Text style={styles.saveBtnText}>LƯU CƠ SỞ</Text>
          </TouchableOpacity>

          {/* Nút Hủy */}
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
  // Header
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
      android: { elevation: 4 },
    }),
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrapper: {
    flex: 1,
    alignItems: 'center',
    paddingRight: 40, // Để cân bằng với nút back
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
  },
  // Body
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
    gap: 25,
  },
  // Image Upload
  uploadBox: {
    alignSelf: 'stretch',
    height: 192,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C1C6D4',
    borderStyle: 'dashed', // Tạo hiệu ứng đường đứt đoạn cho khung ảnh
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadContent: {
    alignItems: 'center',
    gap: 8,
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
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  inputGroup: {
    alignSelf: 'stretch',
    gap: 4,
  },
  label: {
    color: '#414752',
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 14,
    fontFamily: 'Lexend',
    color: '#191C21',
  },
  textArea: {
    minHeight: 120,
    paddingTop: 12,
  },
  // Buttons
  buttonContainer: {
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
    position: 'relative',
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 4,
  },
  btnIconWrapper: {
    position: 'absolute',
    left: 20,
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

export default AddBranch;