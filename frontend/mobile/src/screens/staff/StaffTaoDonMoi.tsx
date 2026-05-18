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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

export default function StaffTaoDonMoi() {
  const navigation = useNavigation<any>();
  const [phone, setPhone] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [customer, setCustomer] = useState<{ id: string; name: string; phone: string } | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSelected, setIsSelected] = useState(false);

  const recentContacts = [
    { id: '1', name: 'Anh Tuấn', initial: 'A' },
    { id: '2', name: 'Beo Binh', initial: 'B' },
  ];

  // Giả lập API tìm kiếm khách hàng
  useEffect(() => {
    if (phone.length >= 10) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        // Mock data: số 0946083045 hoặc 0123456789 sẽ ra khách hàng đã tồn tại
        if (phone === '0946083045' || phone === '0123456789') {
          setCustomer({ id: 'KH001', name: 'Nguyễn Văn A', phone: phone });
          setIsSelected(true); // Tự động chọn nếu tìm thấy
        } else {
          setCustomer(null);
          setIsSelected(false);
        }
        setHasSearched(true);
        setIsSearching(false);
      }, 600);
      return () => clearTimeout(timer);
    } else {
      setHasSearched(false);
      setCustomer(null);
      setIsSelected(false);
    }
  }, [phone]);

  const handleContinue = () => {
    navigation.navigate('StaffBookingScreen', {
      phone,
      customerName: customer?.name || '',
      macs: 'CS01', // TODO: Cập nhật mã cơ sở nếu cần
    });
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
              Nhập số điện thoại khách hàng. Vui lòng nhập số điện thoại để tìm kiếm hoặc tạo mới khách hàng.
            </Text>

            {/* Input số điện thoại */}
            <View style={styles.searchContainer}>
              <View style={[styles.inputWrapper, hasSearched && !customer && styles.inputWrapperError]}>
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>+84</Text>
                  <Icon name="chevron-down" size={16} color="#6B7280" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập số điện thoại..."
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  maxLength={11}
                  value={phone}
                  onChangeText={setPhone}
                />
                {isSearching && <ActivityIndicator size="small" color="#008BFF" />}
                {phone.length > 0 && !isSearching && (
                  <TouchableOpacity onPress={() => setPhone('')}>
                    <Icon name="x-circle" size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Thông báo chưa tồn tại */}
              {hasSearched && !customer && !isSearching && (
                <Text style={styles.errorText}>Không tìm thấy khách hàng</Text>
              )}
            </View>

            {/* Thẻ khách hàng nếu tìm thấy */}
            {customer && !isSearching && (
              <TouchableOpacity
                style={[styles.customerCard, isSelected && styles.customerCardSelected]}
                activeOpacity={0.7}
                onPress={() => setIsSelected(!isSelected)}
              >
                <View style={styles.customerAvatar}>
                  <Icon name="user" size={24} color="#008BFF" />
                </View>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  <Text style={styles.customerPhone}>{customer.phone}</Text>
                </View>
                {isSelected && (
                  <View style={styles.checkboxSelected}>
                    <Icon name="check" size={20} color="#008BFF" />
                  </View>
                )}
              </TouchableOpacity>
            )}

            {/* Danh sách khách hàng gần đây */}
            {!customer && phone.length === 0 && (
              <View style={styles.recentSection}>
                <Text style={styles.recentTitle}>GẦN ĐÂY</Text>
                <View style={styles.recentChips}>
                  {recentContacts.map(contact => (
                    <TouchableOpacity key={contact.id} style={styles.recentChip}>
                      <View style={styles.recentAvatar}>
                        <Text style={styles.recentAvatarText}>{contact.initial}</Text>
                      </View>
                      <Text style={styles.recentName}>{contact.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* Bottom Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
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
  inputWrapperError: { borderColor: '#EF4444' },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
    paddingRight: 8,
    marginRight: 8,
  },
  countryCodeText: { fontSize: 16, color: '#374151', marginRight: 4, fontWeight: '500' },
  input: { flex: 1, fontSize: 16, color: '#1F2937', paddingVertical: 0 },
  errorText: { color: '#EF4444', fontSize: 13, marginTop: 8, fontWeight: '500' },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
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
  recentSection: { marginTop: 10 },
  recentTitle: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', marginBottom: 16 },
  recentChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 8,
    paddingRight: 16,
    borderRadius: 20,
  },
  recentAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#59A2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  recentAvatarText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  recentName: { fontSize: 14, color: '#374151', fontWeight: '500' },
  footer: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  continueButton: {
    backgroundColor: '#005FAF',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: { 
    color: '#FFFFFF', 
    fontSize: 20, 
    fontWeight: '600', 
    fontFamily: 'Lexend', 
    textTransform: 'uppercase' 
  },
});
