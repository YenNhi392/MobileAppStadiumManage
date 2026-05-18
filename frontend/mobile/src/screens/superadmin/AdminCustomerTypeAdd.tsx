import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const AdminCustomerTypeAdd = () => {
  const navigation = useNavigation();
  const [typeName, setTypeName] = useState('');
  const [discountRate, setDiscountRate] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const API_URL = 'http://10.0.2.2:3000/superadmin/hangkhachhang';

  const handleSave = async () => {
    // Kiểm tra rỗng
    if (!typeName.trim()) {
      Alert.alert('Lỗi nhập liệu', 'Vui lòng nhập tên hạng khách hàng!');
      return;
    }

    // Xử lý Tỉ lệ giảm giá thông minh (Xóa dấu % nếu người dùng lỡ gõ vào)
    const cleanDiscount = discountRate.replace('%', '').trim();
    const discountValue = Number(cleanDiscount);

    if (
      cleanDiscount === '' ||
      isNaN(discountValue) ||
      discountValue < 0 ||
      discountValue > 100
    ) {
      Alert.alert(
        'Lỗi nhập liệu',
        'Tỉ lệ giảm giá phải là một số từ 0 đến 100!',
      );
      return;
    }

    setIsLoading(true);

    try {
      // Tự động sinh mã: H + 4 số ngẫu nhiên
      const random4Digits = Math.floor(1000 + Math.random() * 9000);
      const generatedMaHang = 'H' + random4Digits.toString();

      // Đóng gói dữ liệu gửi lên DB
      const payload = {
        mahtv: generatedMaHang,
        tenhtv: typeName.trim(),
        tilegiamgia: discountValue,
        // Thuộc tính này phục vụ cho tính năng tự động nâng hạng
        // Tạm thời gán bằng 0 nếu giao diện thêm mới chưa yêu cầu nhập
        dieukien_chitieu: 0,
      };

      // Gọi API
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Thành công', 'Đã thêm hạng khách hàng mới!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('Lỗi', data.message || 'Không thể lưu hạng khách hàng');
      }
    } catch (error) {
      console.error('Lỗi khi lưu:', error);
      Alert.alert('Lỗi mạng', 'Không thể kết nối đến Server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>THÊM HẠNG KHÁCH HÀNG</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Form Input Card */}
          <View style={styles.card}>
            {/* Tên hạng khách hàng */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>TÊN HẠNG KHÁCH HÀNG</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: SanVui123"
                  placeholderTextColor="#717783"
                  value={typeName}
                  onChangeText={setTypeName}
                />
              </View>
            </View>

            {/* Tỉ lệ giảm giá */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>TỈ LỆ GIẢM GIÁ</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 5 hoặc 10"
                  placeholderTextColor="#717783"
                  value={discountRate}
                  onChangeText={setDiscountRate}
                  keyboardType="numeric" // Tự động mở bàn phím số
                />
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {/* Nút Lưu */}
            <TouchableOpacity
              style={[styles.saveButton, isLoading && { opacity: 0.7 }]}
              onPress={handleSave}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.saveButtonText}>LƯU HẠNG KHÁCH HÀNG</Text>
              )}
            </TouchableOpacity>

            {/* Nút Hủy */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>HỦY</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F5',
  },
  flex: {
    flex: 1,
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginRight: 40, // Để cân bằng với backButton
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '700',
    lineHeight: 28,
  },
  scrollContent: {
    paddingTop: 32,
    paddingHorizontal: 20,
    gap: 25,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 24,
    borderWidth: 1,
    borderColor: '#F9FAFB',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  inputGroup: {
    gap: 4,
  },
  label: {
    color: '#414752',
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 13 : 8,
  },
  input: {
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '400',
    color: '#1A1C1E',
  },
  buttonContainer: {
    gap: 16,
    alignItems: 'center',
  },
  saveButton: {
    width: '100%',
    height: 42,
    backgroundColor: '#005CA9',
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  iconSquare: {
    position: 'absolute',
    left: 21,
    width: 23,
    height: 26,
    backgroundColor: 'white',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelButton: {
    width: '100%',
    height: 42,
    backgroundColor: 'rgba(193, 198, 212, 0.84)',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#2D2F2F',
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default AdminCustomerTypeAdd;
