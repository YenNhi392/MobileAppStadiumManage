import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { loaiDungCuService, LoaiDungCu } from '../../services/admin/loai.service';
import { managerPhieuNhapService } from '../../services/manager/phieunhap.service';
import { getAuthSession } from '../../services/auth-session';

interface LineDraft {
  maloaidc: string;
  loaiText: string;
  showSuggest: boolean;
  soluong: string;
  dongianhap: string;
  dongiachothue: string;
}

const emptyLine = (): LineDraft => ({
  maloaidc: '',
  loaiText: '',
  showSuggest: false,
  soluong: '1',
  dongianhap: '0',
  dongiachothue: '0',
});

const ImportSlipAdd: React.FC = () => {
  const navigation = useNavigation<any>();
  const macs = getAuthSession().macs ?? '';

  const [loaiList, setLoaiList] = useState<LoaiDungCu[]>([]);
  const [ngaynhap, setNgaynhap] = useState<string>(new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<LineDraft[]>([emptyLine()]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const ll = await loaiDungCuService.getAll();
      setLoaiList(ll);
      setLoading(false);
    })();
  }, []);

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const removeLine = (idx: number) => {
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const getSuggestions = (text: string) => {
    const q = text.trim().toLowerCase();
    if (!q) return [] as LoaiDungCu[];
    return loaiList.filter((l) => (l.tenloaidc ?? '').toLowerCase().includes(q)).slice(0, 6);
  };
  const getExact = (text: string) =>
    loaiList.find((l) => (l.tenloaidc ?? '').trim().toLowerCase() === text.trim().toLowerCase()) ??
    null;

  const tongTien = lines.reduce(
    (sum, l) => sum + Number(l.soluong || 0) * Number(l.dongianhap || 0),
    0,
  );

  const handleSubmit = useCallback(async () => {
    if (!macs) {
      Alert.alert('Thiếu cơ sở', 'Tài khoản chưa được gắn với cơ sở nào.');
      return;
    }
    if (lines.length === 0) {
      Alert.alert('Thiếu thông tin', 'Thêm ít nhất 1 dòng.');
      return;
    }
    const resolved = lines.map((l) => ({
      ...l,
      maloaidc: l.maloaidc || getExact(l.loaiText)?.maloaidc || '',
    }));
    for (const [i, l] of resolved.entries()) {
      if (!l.maloaidc) {
        Alert.alert('Thiếu thông tin', `Dòng ${i + 1}: chọn loại dụng cụ từ gợi ý.`);
        return;
      }
      const sl = Number(l.soluong);
      const dg = Number(l.dongianhap);
      if (!Number.isFinite(sl) || sl <= 0) {
        Alert.alert('Sai dữ liệu', `Dòng ${i + 1}: số lượng > 0.`);
        return;
      }
      if (!Number.isFinite(dg) || dg < 0) {
        Alert.alert('Sai dữ liệu', `Dòng ${i + 1}: đơn giá nhập không hợp lệ.`);
        return;
      }
    }

    setSubmitting(true);
    const { data, error } = await managerPhieuNhapService.create({
      ngaynhap,
      chitiet: resolved.map((l) => ({
        maloaidc: l.maloaidc,
        soluong: Number(l.soluong),
        dongianhap: Number(l.dongianhap),
        dongiachothue: Number(l.dongiachothue || 0),
        sotienthechan: 0,
      })),
    });
    setSubmitting(false);

    if (data) {
      Alert.alert('Thành công', 'Đã tạo phiếu nhập.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Lỗi', error ?? 'Không thể tạo phiếu nhập.');
    }
  }, [macs, ngaynhap, lines, navigation]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>TẠO PHIẾU NHẬP</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.label}>Cơ sở</Text>
            <View style={styles.readonlyField}>
              <Text style={styles.readonlyText}>{macs || 'Chưa gắn cơ sở'}</Text>
              <Icon name="home" size={16} color="#717783" />
            </View>

            <Text style={styles.label}>Ngày nhập</Text>
            <View style={styles.readonlyField}>
              <Text style={styles.readonlyText}>{ngaynhap}</Text>
              <Icon name="calendar" size={16} color="#717783" />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Chi tiết</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setLines((prev) => [...prev, emptyLine()])}
              >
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
                  onChangeText={(t) => updateLine(idx, { loaiText: t, maloaidc: '', showSuggest: true })}
                  onFocus={() => updateLine(idx, { showSuggest: true })}
                  placeholder="Gõ để tìm loại dụng cụ..."
                  placeholderTextColor="#717783"
                  style={styles.input}
                />
                {line.showSuggest && getSuggestions(line.loaiText).length > 0 && (
                  <View style={styles.suggestBox}>
                    {getSuggestions(line.loaiText).map((l) => (
                      <TouchableOpacity
                        key={l.maloaidc}
                        style={styles.suggestItem}
                        onPress={() =>
                          updateLine(idx, {
                            maloaidc: l.maloaidc,
                            loaiText: l.tenloaidc,
                            showSuggest: false,
                          })
                        }
                      >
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
                      onChangeText={(t) => updateLine(idx, { soluong: t.replace(/[^0-9]/g, '') })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Đơn giá nhập</Text>
                    <TextInput
                      value={line.dongianhap}
                      onChangeText={(t) => updateLine(idx, { dongianhap: t.replace(/[^0-9]/g, '') })}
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
                      onChangeText={(t) => updateLine(idx, { dongiachothue: t.replace(/[^0-9]/g, '') })}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.lineSubtotal}>
                  Thành tiền:{' '}
                  {(Number(line.soluong || 0) * Number(line.dongianhap || 0)).toLocaleString('vi-VN')}{' '}
                  ₫
                </Text>
              </View>
            ))}

            <Text style={styles.totalText}>Tổng tiền: {tongTien.toLocaleString('vi-VN')} ₫</Text>

            <TouchableOpacity
              style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
              disabled={submitting}
              onPress={handleSubmit}
            >
              <Text style={styles.submitText}>{submitting ? 'Đang lưu...' : 'Tạo phiếu nhập'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' },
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
});

export default ImportSlipAdd;
