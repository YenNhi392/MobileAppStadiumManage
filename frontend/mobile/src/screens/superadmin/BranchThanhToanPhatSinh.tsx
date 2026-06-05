import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useNavigation, useRoute } from '@react-navigation/native'
import { hoatDongService } from '../../services/superadmin/hoatdong.service'
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const BranchThanhToanPhatSinh: React.FC = () => {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const maphieuthue = route.params?.maphieuthue ?? route.params?.invoiceId
  const soTien = Number(route.params?.soTien ?? 0)
  const [saving, setSaving] = useState(false)

  const costItems = [
    { label: 'vợt Tennis', amount: '300,000 đ' },
    { label: 'bóng Tennis', amount: '150,000 đ' },
  ]

  const handleConfirmPayment = async () => {
    if (!maphieuthue) {
      Alert.alert('Lỗi', 'Thiếu mã phiếu thuê.')
      return
    }

    setSaving(true)
    await hoatDongService.traDungCu(maphieuthue)
    const ok = await hoatDongService.thanhToanPhatSinh(maphieuthue, soTien)
    setSaving(false)

    if (!ok) {
      Alert.alert('Lỗi', 'Không thể xác nhận thanh toán.')
      return
    }

    Alert.alert('Thành công', 'Đã xác nhận thanh toán thành công!', [
      {
        text: 'OK',
        onPress: () =>
          navigation.navigate('AdminInvoiceDetail', {
            maphieuthue,
            flowType: 'COMPLETED',
          }),
      },
    ])
  }

  return (
    <View style={styles.container}>
      <SuperAdminHeader title="THANH TOÁN PHÁT SINH" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>KHÁCH HÀNG</Text>
          <View style={styles.personCard}>
            <View style={styles.personAvatar}>
              <Icon name="user" size={22} color="#59A2FF" />
            </View>
            <View>
              <Text style={styles.personName}>Khách thanh toán tại quầy</Text>
              <Text style={styles.personSub}>Phát sinh đơn {maphieuthue || '---'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionWrapper}>
          <Text style={styles.costTitle}>Chi phí phát sinh</Text>
          <View style={styles.costCard}>
            {costItems.map((item, index) => (
              <View key={index} style={styles.costRow}>
                <Text style={styles.costLabel}>{item.label}</Text>
                <Text style={styles.costAmount}>{item.amount}</Text>
              </View>
            ))}
            <View style={styles.costDivider} />
            <View style={styles.costRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalAmount}>{soTien.toLocaleString('vi-VN')} đ</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>GHI NHẬN THANH TOÁN</Text>
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>
              Màn hình này đã bỏ QR mẫu và upload ảnh minh chứng. Phí phát sinh được xác nhận trực tiếp bởi nhân viên/superadmin tại quầy.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity style={[styles.confirmBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={handleConfirmPayment} disabled={saving}>
          {saving ? <ActivityIndicator color="white" /> : <Text style={styles.confirmBtnText}>XÁC NHẬN THANH TOÁN</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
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

export default BranchThanhToanPhatSinh
