import React, { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import {
  phieuNhapService,
  PhieuNhapDetail,
} from '../../services/superadmin/phieunhap.service'

const formatCurrency = (n: number | null | undefined) =>
  `${Number(n ?? 0).toLocaleString('vi-VN')} ₫`

const ImportSlipDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const maphieunhap = route.params?.maphieunhap as string
  const [detail, setDetail] = useState<PhieuNhapDetail | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!maphieunhap) return
    setLoading(true)
    setDetail(await phieuNhapService.getById(maphieunhap))
    setLoading(false)
  }, [maphieunhap])

  useFocusEffect(
    useCallback(() => {
      fetchData()
    }, [fetchData]),
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết phiếu nhập</Text>
        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      ) : !detail ? (
        <Text style={styles.empty}>Không tìm thấy phiếu nhập.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.card}>
            <Text style={styles.code}>{detail.maphieunhap}</Text>
            <Text style={styles.muted}>Cơ sở: {detail.coso?.tencs ?? detail.macs ?? '—'}</Text>
            <Text style={styles.muted}>Ngày nhập: {detail.ngaynhap ?? '—'}</Text>
            <Text style={styles.total}>
              Tổng tiền nhập: {formatCurrency(detail.tongtiennhap)}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Chi tiết</Text>
          {detail.chitiet.map((line, idx) => (
            <View key={`${line.maloaidc}-${idx}`} style={styles.lineCard}>
              <Text style={styles.lineName}>
                {line.loaidungcu?.tenloaidc ?? line.maloaidc}
              </Text>
              <Text style={styles.muted}>
                {line.loaidungcu?.loaithethao?.tenloaithethao ?? 'Chung'}
              </Text>
              <View style={styles.lineRow}>
                <Text style={styles.muted}>SL: {line.soluong}</Text>
                <Text style={styles.muted}>Đơn giá: {formatCurrency(line.dongianhap)}</Text>
              </View>
              <View style={styles.lineRow}>
                <Text style={styles.muted}>
                  Giá thuê: {formatCurrency(line.dongiachothue)}
                </Text>
                <Text style={styles.muted}>
                  Thế chân: {formatCurrency(line.sotienthechan)}
                </Text>
              </View>
              <Text style={styles.lineTotal}>
                Thành tiền: {formatCurrency(line.thanhtien)}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 56,
    backgroundColor: '#59A2FF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: '700' },
  body: { padding: 16, gap: 12 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#59A2FF',
  },
  code: { fontSize: 18, fontWeight: '800', color: '#1A1C1E' },
  muted: { color: '#717783', fontSize: 13 },
  total: { color: '#008BFF', fontWeight: '800', fontSize: 16, marginTop: 6 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#414752',
    marginTop: 8,
  },
  lineCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#8DFC71',
  },
  lineName: { fontSize: 15, fontWeight: '700', color: '#1A1C1E' },
  lineRow: { flexDirection: 'row', justifyContent: 'space-between' },
  lineTotal: { color: '#008BFF', fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 40, color: '#717783' },
})

export default ImportSlipDetailScreen
