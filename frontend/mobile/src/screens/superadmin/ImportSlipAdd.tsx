import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  Pressable,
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
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

interface LineDraft {
  maloaidc: string
  loaiText: string
  showSuggest: boolean
  soluong: string
  dongianhap: string
  dongiachothue: string
}

const emptyLine = (): LineDraft => ({
  maloaidc: '',
  loaiText: '',
  showSuggest: false,
  soluong: '1',
  dongianhap: '0',
  dongiachothue: '0',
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
  const [showFacilityModal, setShowFacilityModal] = useState(false)

  const selectedFacilityName = facilities.find(f => f.id === macs)?.name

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

  // Combobox loại dụng cụ: gõ -> gợi ý loại có sẵn
  const getSuggestions = (text: string) => {
    const q = text.trim().toLowerCase()
    if (!q) return [] as LoaiDungCu[]
    return loaiList
      .filter(l => (l.tenloaidc ?? '').toLowerCase().includes(q))
      .slice(0, 6)
  }
  const getExact = (text: string) =>
    loaiList.find(
      l => (l.tenloaidc ?? '').trim().toLowerCase() === text.trim().toLowerCase(),
    ) ?? null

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
    // Suy ra maloaidc: ưu tiên cái đã chọn, nếu chưa thì khớp đúng tên đã gõ
    const resolved = lines.map(l => ({
      ...l,
      maloaidc: l.maloaidc || getExact(l.loaiText)?.maloaidc || '',
    }))
    for (const [i, l] of resolved.entries()) {
      if (!l.maloaidc) {
        Alert.alert('Thiếu thông tin', `Dòng ${i + 1}: chọn loại dụng cụ từ gợi ý.`)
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
      chitiet: resolved.map(l => ({
        maloaidc: l.maloaidc,
        soluong: Number(l.soluong),
        dongianhap: Number(l.dongianhap),
        dongiachothue: Number(l.dongiachothue || 0),
        sotienthechan: 0,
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
      <View style={styles.container}>
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <SuperAdminHeader title="Tạo phiếu nhập" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.label}>Cơ sở</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowFacilityModal(true)}>
            <Text
              style={
                selectedFacilityName
                  ? styles.selectorValue
                  : styles.selectorPlaceholder
              }>
              {selectedFacilityName ?? 'Chọn cơ sở'}
            </Text>
            <Icon name="chevron-down" size={18} color="#717783" />
          </TouchableOpacity>

          <Text style={styles.label}>Ngày nhập</Text>
          <View style={styles.readonlyField}>
            <Text style={styles.readonlyText}>{ngaynhap}</Text>
            <Icon name="calendar" size={16} color="#717783" />
          </View>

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
              <TextInput
                value={line.loaiText}
                onChangeText={t =>
                  updateLine(idx, { loaiText: t, maloaidc: '', showSuggest: true })
                }
                onFocus={() => updateLine(idx, { showSuggest: true })}
                placeholder="Gõ để tìm loại dụng cụ..."
                placeholderTextColor="#717783"
                style={styles.input}
              />
              {line.showSuggest && getSuggestions(line.loaiText).length > 0 && (
                <View style={styles.suggestBox}>
                  {getSuggestions(line.loaiText).map(l => (
                    <TouchableOpacity
                      key={l.maloaidc}
                      style={styles.suggestItem}
                      onPress={() =>
                        updateLine(idx, {
                          maloaidc: l.maloaidc,
                          loaiText: l.tenloaidc,
                          showSuggest: false,
                        })
                      }>
                      <Text style={styles.suggestText}>{l.tenloaidc}</Text>
                      {l.loaithethao?.tenloaithethao ? (
                        <Text style={styles.suggestSub}>{l.loaithethao.tenloaithethao}</Text>
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {line.maloaidc ? (
                <Text style={styles.loaiHintOk}>✓ Đã chọn ({line.maloaidc})</Text>
              ) : line.loaiText.trim() ? (
                <Text style={styles.loaiHintWarn}>Chọn 1 loại từ danh sách gợi ý</Text>
              ) : null}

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

      <Modal
        visible={showFacilityModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFacilityModal(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowFacilityModal(false)}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <Text style={styles.modalTitle}>Chọn cơ sở</Text>
            <FlatList
              data={facilities}
              keyExtractor={item => item.id}
              style={styles.modalList}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.modalOption}
                  onPress={() => {
                    setMacs(item.id)
                    setShowFacilityModal(false)
                  }}>
                  <Text style={styles.modalOptionText}>{item.name}</Text>
                  {macs === item.id && (
                    <Icon name="check" size={18} color="#59A2FF" />
                  )}
                </Pressable>
              )}
            />
            <Pressable
              style={styles.modalCancelButton}
              onPress={() => setShowFacilityModal(false)}>
              <Text style={styles.modalCancelButtonText}>Đóng</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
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
  selector: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorValue: { color: '#1A1C1E', fontSize: 14 },
  selectorPlaceholder: { color: '#717783', fontSize: 14 },
  readonlyField: {
    backgroundColor: '#EEF1F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readonlyText: { color: '#414752', fontSize: 14, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: '70%',
    padding: 16,
  },
  modalTitle: {
    color: '#1f2937',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  modalList: { maxHeight: 360 },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionText: { color: '#1f2937', fontSize: 14 },
  modalCancelButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#eef1f5',
  },
  modalCancelButtonText: { color: '#1f2937', fontWeight: '700' },
  suggestBox: {
    marginTop: 6,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E2EA',
    overflow: 'hidden',
  },
  suggestItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  suggestText: { fontSize: 14, color: '#1A1C1E', fontWeight: '600' },
  suggestSub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  loaiHintOk: { fontSize: 12, color: '#4D9A53', marginTop: 6, fontWeight: '600' },
  loaiHintWarn: { fontSize: 12, color: '#E75A5A', marginTop: 6, fontWeight: '600' },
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
