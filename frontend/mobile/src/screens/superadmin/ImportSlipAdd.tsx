import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useNavigation } from '@react-navigation/native'
import { facilityService } from '../../services/superadmin/facility.service'
import { loaiDungCuService, LoaiDungCu } from '../../services/superadmin/loai.service'
import { phieuNhapService } from '../../services/superadmin/phieunhap.service'
import { SuperAdminFacility } from '../../types/superadmin'

interface LineDraft {
  maloaidc: string
  soluong: string
  dongianhap: string
  dongiachothue: string
  sotienthechan: string
}

const emptyLine = (): LineDraft => ({
  maloaidc: '',
  soluong: '1',
  dongianhap: '0',
  dongiachothue: '0',
  sotienthechan: '0',
})

const ImportSlipAddScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const [facilities, setFacilities] = useState<SuperAdminFacility[]>([])
  const [loaiList, setLoaiList] = useState<LoaiDungCu[]>([])
  const [macs, setMacs] = useState<string>('')
  const [ngaynhap, setNgaynhap] = useState<string>(
    new Date().toISOString().slice(0, 10),
  )
  const [lines, setLines] = useState<LineDraft[]>([emptyLine()])
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      const [fs, ll] = await Promise.all([
        facilityService.getFacilities(),
        loaiDungCuService.getAll(),
      ])
      setFacilities(fs)
      setLoaiList(ll)
      if (fs.length > 0) setMacs(fs[0].id)
      setLoading(false)
    })()
  }, [])

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines(prev => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)))
  }

  const removeLine = (idx: number) => {
    setLines(prev => prev.filter((_, i) => i !== idx))
  }

  const tongTien = lines.reduce((sum, l) => {
    return sum + Number(l.soluong || 0) * Number(l.dongianhap || 0)
  }, 0)

  const handleSubmit = useCallback(async () => {
    if (!macs) {
      Alert.alert('Thiếu thông tin', 'Chọn cơ sở.')
      return
    }
    if (lines.length === 0) {
      Alert.alert('Thiếu thông tin', 'Thêm ít nhất 1 dòng.')
      return
    }
    for (const [i, l] of lines.entries()) {
      if (!l.maloaidc) {
        Alert.alert('Thiếu thông tin', `Dòng ${i + 1}: chọn loại dụng cụ.`)
        return
      }
      const sl = Number(l.soluong)
      const dg = Number(l.dongianhap)
      if (!Number.isFinite(sl) || sl <= 0) {
        Alert.alert('Sai dữ liệu', `Dòng ${i + 1}: số lượng > 0.`)
        return
      }
      if (!Number.isFinite(dg) || dg < 0) {
        Alert.alert('Sai dữ liệu', `Dòng ${i + 1}: đơn giá nhập không hợp lệ.`)
        return
      }
    }

    setSubmitting(true)
    const { data, error } = await phieuNhapService.create({
      macs,
      ngaynhap,
      chitiet: lines.map(l => ({
        maloaidc: l.maloaidc,
        soluong: Number(l.soluong),
        dongianhap: Number(l.dongianhap),
        dongiachothue: Number(l.dongiachothue || 0),
        sotienthechan: Number(l.sotienthechan || 0),
      })),
    })
    setSubmitting(false)

    if (data) {
      Alert.alert('Thành công', 'Đã tạo phiếu nhập.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } else {
      Alert.alert('Lỗi', error ?? 'Không thể tạo phiếu nhập.')
    }
  }, [macs, ngaynhap, lines, navigation])

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tạo phiếu nhập</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.label}>Cơ sở</Text>
          <View style={styles.chipRow}>
            {facilities.map(f => (
              <TouchableOpacity
                key={f.id}
                style={[styles.chip, macs === f.id && styles.chipActive]}
                onPress={() => setMacs(f.id)}>
                <Text
                  style={[
                    styles.chipText,
                    macs === f.id && styles.chipTextActive,
                  ]}>
                  {f.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Ngày nhập (YYYY-MM-DD)</Text>
          <TextInput
            value={ngaynhap}
            onChangeText={setNgaynhap}
            style={styles.input}
            placeholder="2026-05-20"
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Chi tiết</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setLines(prev => [...prev, emptyLine()])}>
              <Icon name="plus" size={16} color="white" />
              <Text style={styles.addBtnText}>Thêm dòng</Text>
            </TouchableOpacity>
          </View>

          {lines.map((line, idx) => (
            <View key={idx} style={styles.lineCard}>
              <View style={styles.lineHeader}>
                <Text style={styles.lineTitle}>Dòng {idx + 1}</Text>
                {lines.length > 1 && (
                  <TouchableOpacity onPress={() => removeLine(idx)}>
                    <Icon name="x" size={18} color="#E75A5A" />
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.label}>Loại dụng cụ</Text>
              <View style={styles.chipRow}>
                {loaiList.map(l => (
                  <TouchableOpacity
                    key={l.maloaidc}
                    style={[
                      styles.chipSmall,
                      line.maloaidc === l.maloaidc && styles.chipActive,
                    ]}
                    onPress={() => updateLine(idx, { maloaidc: l.maloaidc })}>
                    <Text
                      style={[
                        styles.chipText,
                        line.maloaidc === l.maloaidc && styles.chipTextActive,
                      ]}>
                      {l.tenloaidc}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Số lượng</Text>
                  <TextInput
                    value={line.soluong}
                    onChangeText={t => updateLine(idx, { soluong: t })}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Đơn giá nhập</Text>
                  <TextInput
                    value={line.dongianhap}
                    onChangeText={t => updateLine(idx, { dongianhap: t })}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Giá cho thuê</Text>
                  <TextInput
                    value={line.dongiachothue}
                    onChangeText={t => updateLine(idx, { dongiachothue: t })}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Tiền thế chân</Text>
                  <TextInput
                    value={line.sotienthechan}
                    onChangeText={t => updateLine(idx, { sotienthechan: t })}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.lineSubtotal}>
                Thành tiền:{' '}
                {(
                  Number(line.soluong || 0) * Number(line.dongianhap || 0)
                ).toLocaleString('vi-VN')}{' '}
                ₫
              </Text>
            </View>
          ))}

          <Text style={styles.totalText}>
            Tổng tiền: {tongTien.toLocaleString('vi-VN')} ₫
          </Text>

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            disabled={submitting}
            onPress={handleSubmit}>
            <Text style={styles.submitText}>
              {submitting ? 'Đang lưu...' : 'Tạo phiếu nhập'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  body: { padding: 16, gap: 8, paddingBottom: 40 },
  label: { color: '#414752', fontWeight: '600', marginTop: 8, marginBottom: 4 },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    padding: 10,
    fontSize: 14,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E0E2EA',
  },
  chipSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E0E2EA',
  },
  chipActive: { backgroundColor: '#59A2FF', borderColor: '#59A2FF' },
  chipText: { color: '#414752', fontSize: 13 },
  chipTextActive: { color: 'white', fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#414752' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#59A2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  lineCard: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 12,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#8DFC71',
  },
  lineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lineTitle: { fontWeight: '700', color: '#1A1C1E' },
  row2: { flexDirection: 'row', gap: 8 },
  lineSubtotal: { marginTop: 6, color: '#008BFF', fontWeight: '700' },
  totalText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '800',
    color: '#008BFF',
    textAlign: 'right',
  },
  submitBtn: {
    backgroundColor: '#59A2FF',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  submitText: { color: 'white', fontWeight: '800', fontSize: 16 },
})

export default ImportSlipAddScreen
