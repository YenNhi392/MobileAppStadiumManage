import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useNavigation, useRoute } from '@react-navigation/native'
import { adminHoatDongService } from '../../services/admin/hoatdong.service'

const fmtVND = (value: number) => `${value.toLocaleString('vi-VN')} đ`

const ThanhToanPhatSinh: React.FC = () => {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const { invoiceId, tongPhatSinh, phatSinhItems = [], customerName, customerPhone } = route.params || {}
  const [submitting, setSubmitting] = useState(false)

  const costItems: { label: string; value: number }[] = phatSinhItems
  const totalCost =
    typeof tongPhatSinh === 'number'
      ? tongPhatSinh
      : costItems.reduce((sum, item) => sum + item.value, 0)

  const handleConfirmPayment = async () => {
    setSubmitting(true)
    try {
      const success = await adminHoatDongService.thanhToanPhatSinh(invoiceId, totalCost)
      if (!success) {
        Alert.alert('Lỗi', 'Không thể thanh toán phát sinh.')
        return
      }

      Alert.alert('Thành công', 'Đã xác nhận thanh toán phát sinh thành công!', [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('InvoiceDetail', {
              invoiceId,
              flowType: 'COMPLETED',
              hasEquipment: true,
              hasExtraFee: true,
              returnToActivityOnBack: true,
            }),
        },
      ])
    } catch {
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi thanh toán.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>THANH TOÁN PHÁT SINH</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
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

        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>GHI NHẬN THANH TOÁN</Text>
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>
              Màn hình này đã bỏ hoàn toàn QR mẫu và yêu cầu ảnh minh chứng. Phát sinh sẽ được nhân viên xác nhận trực tiếp tại quầy.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity
          style={[styles.confirmBtn, submitting && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleConfirmPayment}
          disabled={submitting}>
          {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.confirmBtnText}>XÁC NHẬN THANH TOÁN</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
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
  noteCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#D1D5DB' },
  noteText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#414752', lineHeight: 22 },
  bottomBtnContainer: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 32 : 20, paddingTop: 12, backgroundColor: 'white' },
  confirmBtn: { backgroundColor: '#005FAF', borderRadius: 9999, height: 56, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase' },
})

export default ThanhToanPhatSinh
