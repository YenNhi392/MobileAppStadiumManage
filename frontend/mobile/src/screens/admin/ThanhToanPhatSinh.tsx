import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { adminHoatDongService } from '../../services/admin/hoatdong.service';

const fmtVND = (n: number) => n.toLocaleString('vi-VN') + ' đ';

const ThanhToanPhatSinh: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const {
    invoiceId,
    tongPhatSinh,
    phatSinhItems = [],
    customerName,
    customerPhone,
  } = route.params || {};

  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qr'>('cash');
  const [proofUploaded, setProofUploaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const costItems: { label: string; value: number }[] = phatSinhItems;

  const totalCost =
    typeof tongPhatSinh === 'number'
      ? tongPhatSinh
      : costItems.reduce((s, i) => s + i.value, 0);

  const handleConfirmPayment = async () => {
    if (paymentMethod === 'qr' && !proofUploaded) {
      Alert.alert('Thông báo', 'Vui lòng tải ảnh minh chứng chuyển khoản trước khi xác nhận.');
      return;
    }

    setSubmitting(true);
    try {
      const success = await adminHoatDongService.thanhToanPhatSinh(invoiceId, totalCost);
      if (success) {
        Alert.alert(
          'Thành công',
          'Đã xác nhận thanh toán thành công!',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('InvoiceDetail', { 
                  invoiceId, 
                  flowType: 'COMPLETED',
                  hasEquipment: true, 
                  hasExtraFee: true,
                  returnToActivityOnBack: true,
                });
              },
            },
          ],
        );
      } else {
        Alert.alert('Lỗi', 'Không thể thanh toán phát sinh.');
      }
    } catch {
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi thanh toán.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadProof = () => {
    // Simulate upload
    Alert.alert('Thông báo', 'Đã tải ảnh minh chứng thành công!');
    setProofUploaded(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN PHÁT SINH</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* 1. Staff Section */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>NHÂN VIÊN TRỰC CA</Text>
          <View style={styles.personCard}>
            <View style={styles.personAvatar}>
              <Icon name="user" size={22} color="#59A2FF" />
            </View>
            <View>
              <Text style={styles.personName}>Nguyễn Văn A</Text>
              <Text style={styles.personSub}>NV-202391</Text>
            </View>
          </View>
        </View>

        {/* 2. Customer Info */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>THÔNG TIN KHÁCH HÀNG</Text>
          <View style={styles.personCard}>
            <View style={styles.personAvatar}>
              <Icon name="user" size={22} color="#59A2FF" />
            </View>
            <View>
              <Text style={styles.personName}>{customerName || 'Khách hàng'}</Text>
              <Text style={styles.personSub}>{customerPhone || '—'}</Text>
            </View>
          </View>
        </View>

        {/* 3. Cost Breakdown */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.costTitle}>Chi phí phát sinh</Text>
          <View style={styles.costCard}>
            {costItems.length === 0 ? (
              <View style={styles.costRow}>
                <Text style={styles.costLabel}>Không có khoản phát sinh</Text>
                <Text style={styles.costAmount}>0 đ</Text>
              </View>
            ) : (
              costItems.map((item, index) => (
                <View key={index} style={styles.costRow}>
                  <Text style={styles.costLabel}>{item.label}</Text>
                  <Text style={styles.costAmount}>{fmtVND(item.value)}</Text>
                </View>
              ))
            )}
            <View style={styles.costDivider} />
            <View style={styles.costRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalAmount}>{fmtVND(totalCost)}</Text>
            </View>
          </View>
        </View>

        {/* 4. Payment Method */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>PHƯƠNG THỨC THANH TOÁN</Text>
          <View style={styles.paymentRow}>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'cash' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('cash')}
            >
              {paymentMethod === 'cash' && (
                <View style={styles.checkBadge}>
                  <Icon name="check" size={10} color="white" />
                </View>
              )}
              <Icon name="dollar-sign" size={28} color={paymentMethod === 'cash' ? '#59A2FF' : '#717783'} />
              <Text style={[styles.paymentOptionText, paymentMethod === 'cash' && styles.paymentOptionTextActive]}>
                Tiền mặt
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'qr' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('qr')}
            >
              {paymentMethod === 'qr' && (
                <View style={styles.checkBadge}>
                  <Icon name="check" size={10} color="white" />
                </View>
              )}
              <Icon name="grid" size={28} color={paymentMethod === 'qr' ? '#59A2FF' : '#717783'} />
              <Text style={[styles.paymentOptionText, paymentMethod === 'qr' && styles.paymentOptionTextActive]}>
                Mã QR
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 5. QR Code Section (visible when QR selected) */}
        {paymentMethod === 'qr' && (
          <View style={styles.sectionWrapper}>
            <Text style={styles.sectionLabel}>MÃ QR THANH TOÁN</Text>
            <View style={styles.qrCard}>
              <View style={styles.qrImageBox}>
                <Icon name="grid" size={64} color="#59A2FF" />
              </View>
              <Text style={styles.qrInstruction}>
                Quét mã QR bằng ứng dụng ngân hàng hoặc ví điện tử để thanh toán.
              </Text>
            </View>
          </View>
        )}

        {/* 6. Upload Proof (visible when QR selected) */}
        {paymentMethod === 'qr' && (
          <View style={styles.sectionWrapper}>
            <Text style={styles.sectionLabel}>ẢNH XÁC NHẬN THANH TOÁN</Text>
            <TouchableOpacity
              style={[styles.uploadCard, proofUploaded && styles.uploadCardDone]}
              onPress={handleUploadProof}
            >
              <Icon name={proofUploaded ? 'check-circle' : 'camera'} size={28} color={proofUploaded ? '#22C55E' : '#59A2FF'} />
              <Text style={[styles.uploadTitle, proofUploaded && { color: '#22C55E' }]}>
                {proofUploaded ? 'Đã tải ảnh minh chứng' : 'Tải ảnh minh chứng chuyển khoản'}
              </Text>
              <Text style={styles.uploadSub}>Hỗ trợ JPG, PNG (Tối đa 5MB)</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      {/* Footer Button */}
      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity
          style={[styles.confirmBtn, submitting && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleConfirmPayment}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.confirmBtnText}>XÁC NHẬN THANH TOÁN</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64, backgroundColor: '#59A2FF', flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 100 },

  sectionWrapper: { marginBottom: 24 },
  sectionLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#717783', marginBottom: 12, letterSpacing: 1 },

  personCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB', gap: 12 },
  personAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E0E2EA', justifyContent: 'center', alignItems: 'center' },
  personName: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21' },
  personSub: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783', marginTop: 2 },

  costTitle: { fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21', marginBottom: 16 },
  costCard: { gap: 12 },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  costLabel: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752' },
  costAmount: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#191C21' },
  costDivider: { height: 1, backgroundColor: '#E0E2EA', marginVertical: 4 },
  totalLabel: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21' },
  totalAmount: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#59A2FF' },

  paymentRow: { flexDirection: 'row', gap: 16 },
  paymentOption: { flex: 1, backgroundColor: 'white', borderRadius: 12, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#D1D5DB', gap: 8, position: 'relative' as const },
  paymentOptionActive: { backgroundColor: '#D4E3FF', borderColor: '#59A2FF' },
  paymentOptionText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783' },
  paymentOptionTextActive: { color: '#191C21' },
  checkBadge: { position: 'absolute' as const, top: 8, right: 8, width: 18, height: 18, borderRadius: 9, backgroundColor: '#59A2FF', justifyContent: 'center' as const, alignItems: 'center' as const },

  qrCard: { backgroundColor: 'white', borderRadius: 12, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB', gap: 16 },
  qrImageBox: { width: 160, height: 160, backgroundColor: '#F2F3FB', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  qrInstruction: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#717783', textAlign: 'center', lineHeight: 20 },

  uploadCard: { backgroundColor: 'white', borderRadius: 12, padding: 28, alignItems: 'center', borderWidth: 2, borderColor: '#59A2FF', borderStyle: 'dashed' as const, gap: 8 },
  uploadCardDone: { borderColor: '#22C55E', borderStyle: 'solid' as const },
  uploadTitle: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#59A2FF', textAlign: 'center' },
  uploadSub: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#717783', textAlign: 'center' },

  bottomBtnContainer: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 32 : 20, paddingTop: 12, backgroundColor: 'white' },
  confirmBtn: { backgroundColor: '#005FAF', borderRadius: 9999, height: 56, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase' },
});

export default ThanhToanPhatSinh;
