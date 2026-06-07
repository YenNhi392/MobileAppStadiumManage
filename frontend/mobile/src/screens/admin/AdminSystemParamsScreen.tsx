import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, KeyboardAvoidingView, ScrollView, StatusBar, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AdminHeader } from '../../components/AdminHeader';
import { http } from '../../services/http';

const AdminSystemParamsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [holdTime, setHoldTime] = useState('10');
  const [maxDiscount, setMaxDiscount] = useState('40');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchParams();
  }, []);

  const fetchParams = async () => {
    try {
      const res = await http.get('/admin/thamso');
      if (res.data) {
        setHoldTime(String(res.data.holdTime || 10));
        setMaxDiscount(String(res.data.maxDiscount || 40));
      }
    } catch (error) {
      console.log('Lỗi lấy tham số', error);
    }
  };

  const handleSave = async () => {
    const holdTimeNum = parseInt(holdTime);
    const maxDiscountNum = parseInt(maxDiscount);

    if (isNaN(holdTimeNum) || holdTimeNum <= 0) {
      Alert.alert('Lỗi', 'Thời gian giữ sân không hợp lệ.');
      return;
    }
    if (isNaN(maxDiscountNum) || maxDiscountNum < 0 || maxDiscountNum > 100) {
      Alert.alert('Lỗi', 'Tỉ lệ giảm giá không hợp lệ (0-100%).');
      return;
    }

    try {
      setSaving(true);
      await http.post('/admin/thamso', {
        holdTime: holdTimeNum,
        maxDiscount: maxDiscountNum
      });
      Alert.alert('Thành công', 'Cập nhật tham số hệ thống thành công!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu tham số hệ thống.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <AdminHeader title="CÀI ĐẶT THAM SỐ HỆ THỐNG" />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>THỜI GIAN GIỮ SÂN (PHÚT)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 10"
                  placeholderTextColor="#717783"
                  value={holdTime}
                  onChangeText={setHoldTime}
                  keyboardType="numeric"
                />
              </View>
              <Text style={styles.noteText}>* Thời gian tối đa để khách hàng thanh toán giữ chỗ</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>TỈ LỆ GIẢM GIÁ TỐI ĐA (%)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 40"
                  placeholderTextColor="#717783"
                  value={maxDiscount}
                  onChangeText={setMaxDiscount}
                  keyboardType="numeric"
                />
              </View>
              <Text style={styles.noteText}>* Giới hạn mức phần trăm giảm giá cao nhất có thể áp dụng</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.saveButton, saving && { opacity: 0.7 }]} 
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>{saving ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>HỦY</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#59A2FF' },
  flex: { flex: 1, backgroundColor: '#F4F4F5' },
  scrollContent: { paddingTop: 32, paddingHorizontal: 20, gap: 25 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 24,
    borderWidth: 1,
    borderColor: '#F9FAFB',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12 },
      android: { elevation: 3 },
    }),
  },
  inputGroup: { gap: 4 },
  label: { color: '#414752', fontSize: 12, fontFamily: 'Lexend', fontWeight: '600', letterSpacing: 0.6 },
  inputWrapper: {
    backgroundColor: '#F4F4F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 13 : 8,
  },
  input: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '400', color: '#1A1C1E' },
  noteText: { color: '#6B7280', fontSize: 12, fontFamily: 'Lexend', marginTop: 4, marginLeft: 4 },
  buttonContainer: { gap: 16, alignItems: 'center' },
  saveButton: {
    width: '100%', height: 42, backgroundColor: '#005CA9', borderRadius: 9999,
    justifyContent: 'center', alignItems: 'center',
  },
  saveButtonText: { color: 'white', fontSize: 20, fontFamily: 'Lexend', fontWeight: '600', letterSpacing: 0.5 },
  cancelButton: {
    width: '100%', height: 42, backgroundColor: 'rgba(193, 198, 212, 0.84)', borderRadius: 9999,
    justifyContent: 'center', alignItems: 'center',
  },
  cancelButtonText: { color: '#2D2F2F', fontSize: 20, fontFamily: 'Lexend', fontWeight: '600', letterSpacing: 0.5 },
});

export default AdminSystemParamsScreen;
