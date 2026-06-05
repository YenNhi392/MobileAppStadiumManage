import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  adminBaoCaoService,
  superadminBaoCaoService,
  BaoCaoPreview,
} from '../../services/baocao.service';
import { getAuthSession } from '../../services/auth-session';

const fmtVND = (n: number) => `${Number(n || 0).toLocaleString('vi-VN')} VND`;

const fmtDate = (d: string) => {
  if (!d) return '';
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
};

/**
 * Màn hình Xem trước Báo cáo Doanh thu
 * route.params: { macs, thang, nam, apiType: 'admin' | 'superadmin' }
 */
const ReportPreviewScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { macs, thang, nam, apiType } = route.params;

  const service = apiType === 'superadmin' ? superadminBaoCaoService : adminBaoCaoService;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<BaoCaoPreview | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await service.preview(macs, Number(thang), Number(nam));
      setPreview(data);
      setLoading(false);
    })();
  }, [macs, thang, nam]);

  const handleLapBaoCao = async () => {
    Alert.alert(
      'Xác nhận lập báo cáo',
      `Bạn có chắc muốn lập báo cáo tháng ${thang}/${nam}?\nSau khi lập, file PDF sẽ được tạo và lưu trên hệ thống.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Lập báo cáo',
          onPress: async () => {
            setSaving(true);
            try {
              const result = await service.lapBaoCao(macs, Number(thang), Number(nam));
              if (result) {
                Alert.alert('Thành công', 'Đã lập báo cáo và tạo file PDF thành công!', [
                  { text: 'OK', onPress: () => navigation.goBack() },
                ]);
              }
            } catch (e: any) {
              Alert.alert('Lỗi', e?.message ?? 'Không thể lập báo cáo.');
            } finally {
              setSaving(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={26} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>XEM TRƯỚC BÁO CÁO</Text>
          <View style={{ width: 40 }} />
        </View>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  if (!preview) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={26} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>XEM TRƯỚC BÁO CÁO</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#717783' }}>Không tải được dữ liệu báo cáo.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>XEM TRƯỚC BÁO CÁO</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Tiêu đề báo cáo */}
        <View style={styles.titleCard}>
          <Text style={styles.reportTitle}>BÁO CÁO DOANH THU VÀ CHI PHÍ</Text>
          <Text style={styles.reportSub}>Cơ sở: {preview.tenCoSo}</Text>
          <Text style={styles.reportSub}>
            Kỳ báo cáo: Tháng {String(preview.thang).padStart(2, '0')} / Năm {preview.nam}
          </Text>
          <Text style={styles.reportSub}>Ngày xuất báo cáo: {fmtDate(new Date().toISOString())}</Text>
        </View>

        {/* Tổng kết */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tổng doanh thu</Text>
            <Text style={[styles.summaryValue, { color: '#32643C' }]}>{fmtVND(preview.tongDoanhThu)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tổng chi phí</Text>
            <Text style={[styles.summaryValue, { color: '#BA1A1A' }]}>{fmtVND(preview.tongChiPhi)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { fontWeight: '800' }]}>Lợi nhuận</Text>
            <Text style={[styles.summaryValue, { color: '#005CA9', fontWeight: '800' }]}>{fmtVND(preview.loiNhuan)}</Text>
          </View>
        </View>

        {/* Phần I: Phiếu thuê */}
        <Text style={styles.sectionTitle}>I. Danh sách phiếu thuê ({preview.phieuThue.length})</Text>
        {preview.phieuThue.length === 0 ? (
          <Text style={styles.emptyText}>Không có phiếu thuê nào trong kỳ này.</Text>
        ) : (
          preview.phieuThue.map((pt: any, idx: number) => (
            <View key={pt.maphieuthue ?? idx} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemCode}>{pt.maphieuthue}</Text>
                <Text style={styles.itemDate}>{pt.ngaylap ? fmtDate(pt.ngaylap) : ''}</Text>
              </View>
              <View style={styles.itemRow}>
                <Text style={styles.itemLabel}>Phí thuê sân:</Text>
                <Text style={styles.itemValue}>{fmtVND(Number(pt.tongtienthuesan ?? 0))}</Text>
              </View>
              <View style={styles.itemRow}>
                <Text style={styles.itemLabel}>Phí thuê dụng cụ:</Text>
                <Text style={styles.itemValue}>{fmtVND(Number(pt.tongtienthuedc ?? 0))}</Text>
              </View>
              <View style={[styles.itemRow, { borderTopWidth: 1, borderTopColor: '#F0F1F1', paddingTop: 6 }]}>
                <Text style={[styles.itemLabel, { fontWeight: '700' }]}>Tổng:</Text>
                <Text style={[styles.itemValue, { fontWeight: '700', color: '#005CA9' }]}>{fmtVND(Number(pt.tongtienphieuthue ?? 0))}</Text>
              </View>
            </View>
          ))
        )}

        {/* Phần II: Phiếu nhập */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>II. Danh sách phiếu nhập ({preview.phieuNhap.length})</Text>
        {preview.phieuNhap.length === 0 ? (
          <Text style={styles.emptyText}>Không có phiếu nhập nào trong kỳ này.</Text>
        ) : (
          preview.phieuNhap.map((pn: any, idx: number) => (
            <View key={pn.maphieunhap ?? idx} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemCode}>{pn.maphieunhap}</Text>
                <Text style={styles.itemDate}>{pn.ngaynhap ? fmtDate(pn.ngaynhap) : ''}</Text>
              </View>
              <View style={styles.itemRow}>
                <Text style={styles.itemLabel}>Tổng tiền nhập:</Text>
                <Text style={[styles.itemValue, { color: '#BA1A1A' }]}>{fmtVND(Number(pn.tongtiennhap ?? 0))}</Text>
              </View>
            </View>
          ))
        )}

        {/* Nút lập báo cáo */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.submitBtn, saving && { opacity: 0.6 }]}
            onPress={handleLapBaoCao}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Icon name="file-plus" size={20} color="white" />
                <Text style={styles.submitBtnText}>LẬP BÁO CÁO & XUẤT PDF</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelBtnText}>QUAY LẠI</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F5' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      android: { elevation: 4 },
    }),
  },
  headerTitle: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700' },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },

  titleCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderTopWidth: 4,
    borderTopColor: '#005CA9',
    elevation: 2,
  },
  reportTitle: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '800', color: '#005CA9', textAlign: 'center' },
  reportSub: { fontSize: 13, fontFamily: 'Lexend', color: '#414752', marginTop: 4, textAlign: 'center' },

  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryLabel: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '600', color: '#414752' },
  summaryValue: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F0F1F1' },

  sectionTitle: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', color: '#1A1C1E', marginBottom: 12 },
  emptyText: { fontSize: 13, color: '#717783', fontFamily: 'Lexend', marginBottom: 16 },

  itemCard: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#59A2FF',
    elevation: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemCode: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', color: '#1A1C1E' },
  itemDate: { fontSize: 12, fontFamily: 'Lexend', color: '#717783' },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  itemLabel: { fontSize: 12, fontFamily: 'Lexend', color: '#717783' },
  itemValue: { fontSize: 12, fontFamily: 'Lexend', color: '#1A1C1E', fontWeight: '600' },

  bottomActions: { marginTop: 32, gap: 12 },
  submitBtn: {
    height: 52,
    backgroundColor: '#005CA9',
    borderRadius: 9999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 3,
  },
  submitBtnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700' },
  cancelBtn: {
    height: 48,
    backgroundColor: '#C1C6D4',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: { color: '#2D2F2F', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700' },
});

export default ReportPreviewScreen;
