import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { staffBookingService, KhachHangLite } from '../../services/staff/booking.service';
import { getAuthSession } from '../../services/auth-session';

export default function StaffTaoDonMoi() {
  const navigation = useNavigation<any>();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<KhachHangLite[]>([]);
  const [selected, setSelected] = useState<KhachHangLite | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Nhập toàn số (>=9 ký tự) coi như SĐT -> cho phép tạo khách vãng lai mới
  const isPhone = /^\d{9,11}$/.test(query.trim());

  // Tìm khách theo SĐT hoặc tên (debounce)
  useEffect(() => {
    const q = query.trim();
    setSelected(null);
    if (q.length >= 2) {
      setIsSearching(true);
      const timer = setTimeout(async () => {
        try {
          const list = await staffBookingService.searchCustomers(q);
          setResults(list);
          // Khớp đúng 1 khách -> tự chọn cho nhanh
          if (list.length === 1) setSelected(list[0]);
        } catch {
          setResults([]);
        } finally {
          setHasSearched(true);
          setIsSearching(false);
        }
      }, 400);
      return () => clearTimeout(timer);
    } else {
      setResults([]);
      setHasSearched(false);
    }
  }, [query]);

  const handleContinue = () => {
    const macs = getAuthSession().macs || '';
    if (selected) {
      navigation.navigate('StaffBookingScreen', {
        phone: selected.sdt || '',
        customerName: selected.hovaten || '',
        macs,
      });
      return;
    }
    if (isPhone) {
      // Khách chưa tồn tại: tạo vãng lai, nhập tên ở bước sau
      navigation.navigate('StaffBookingScreen', {
        phone: query.trim(),
        customerName: '',
        macs,
      });
      return;
    }
    Alert.alert(
      'Chưa chọn khách',
      'Chọn một khách hàng trong danh sách, hoặc nhập số điện thoại hợp lệ để tạo khách mới.',
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>TẠO LỊCH THUÊ SÂN MỚI</Text>
        <View style={styles.headerRight} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

            <Text style={styles.descriptionText}>
              Nhập tên hoặc số điện thoại để tìm khách hàng. Nếu chưa có, nhập số điện thoại rồi nhấn "Tiếp tục" để tạo khách mới.
            </Text>

            {/* Ô tìm kiếm (tên hoặc SĐT) */}
            <View style={styles.searchContainer}>
              <View style={styles.inputWrapper}>
                <Icon name="search" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên hoặc số điện thoại..."
                  placeholderTextColor="#9CA3AF"
                  value={query}
                  onChangeText={setQuery}
                  maxLength={50}
                />
                {isSearching && <ActivityIndicator size="small" color="#008BFF" />}
                {query.length > 0 && !isSearching && (
                  <TouchableOpacity onPress={() => setQuery('')}>
                    <Icon name="x-circle" size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Danh sách kết quả */}
            {results.map(kh => {
              const isActive = selected?.makh === kh.makh;
              return (
                <TouchableOpacity
                  key={kh.makh}
                  style={[styles.customerCard, isActive && styles.customerCardSelected]}
                  activeOpacity={0.7}
                  onPress={() => setSelected(isActive ? null : kh)}
                >
                  <View style={styles.customerAvatar}>
                    <Icon name="user" size={24} color="#008BFF" />
                  </View>
                  <View style={styles.customerInfo}>
                    <Text style={styles.customerName}>{kh.hovaten || '(Chưa có tên)'}</Text>
                    <Text style={styles.customerPhone}>{kh.sdt || '—'}</Text>
                  </View>
                  {isActive && (
                    <View style={styles.checkboxSelected}>
                      <Icon name="check" size={20} color="#008BFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Không tìm thấy */}
            {hasSearched && !isSearching && results.length === 0 && (
              <View style={styles.emptyBox}>
                <Icon name="user-x" size={28} color="#C1C6D4" />
                <Text style={styles.emptyText}>Không tìm thấy khách hàng</Text>
                {isPhone ? (
                  <Text style={styles.emptyHint}>
                    Nhấn "Tiếp tục" để tạo khách mới với SĐT {query.trim()}.
                  </Text>
                ) : (
                  <Text style={styles.emptyHint}>
                    Nhập số điện thoại để tạo khách mới.
                  </Text>
                )}
              </View>
            )}

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* Bottom Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.continueButton, !selected && !isPhone && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!selected && !isPhone}
        >
          <Text style={styles.continueButtonText}>TIẾP TỤC</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEFEFE' },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#59A2FF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  backButton: { padding: 4 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase'
  },
  headerRight: { width: 32 },
  keyboardView: { flex: 1 },
  scrollContent: { padding: 20 },
  descriptionText: { fontSize: 14, color: '#6B7280', marginBottom: 24, lineHeight: 20 },
  searchContainer: { marginBottom: 20 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 52,
  },
  input: { flex: 1, fontSize: 16, color: '#1F2937', paddingVertical: 0 },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  customerCardSelected: { borderColor: '#008BFF', backgroundColor: '#EFF6FF' },
  customerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 16, fontWeight: '700', color: '#1A1C1E', marginBottom: 4 },
  customerPhone: { fontSize: 14, color: '#6B7280' },
  checkboxSelected: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  emptyBox: { alignItems: 'center', marginTop: 24, gap: 8 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#717783', fontFamily: 'Lexend' },
  emptyHint: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', fontFamily: 'Lexend', paddingHorizontal: 20 },
  footer: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  continueButton: {
    backgroundColor: '#005FAF',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: { backgroundColor: '#A1A1AA' },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Lexend',
    textTransform: 'uppercase'
  },
});
