import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { managerPhieuTraService, PhieuTraDetail } from '../../services/manager/phieutra.service';

const formatCurrency = (n: number | null | undefined) =>
  `${Number(n ?? 0).toLocaleString('vi-VN')} ₫`;
const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');
const fmtDate = (s?: string | null) => (s ? new Date(s).toLocaleDateString('vi-VN') : '—');

const ReturnSlipDetail: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const maphieutradc = route.params?.maphieutradc as string;
  const [detail, setDetail] = useState<PhieuTraDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!maphieutradc) return;
    setLoading(true);
    setDetail(await managerPhieuTraService.getById(maphieutradc));
    setLoading(false);
  }, [maphieutradc]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const pt = detail?.phieuthue;
  const ctSan = pt?.ct_thuesan?.[0];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT PHIẾU TRẢ</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      ) : !detail ? (
        <Text style={styles.empty}>Không tìm thấy phiếu trả.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          {/* Tổng quan phiếu trả */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.code}>{detail.maphieutradc}</Text>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      Number(detail.tongtienphatsinh ?? 0) > 0 ? '#FFE1E1' : '#C6FFCA',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: Number(detail.tongtienphatsinh ?? 0) > 0 ? '#BA1A1A' : '#4D9A53' },
                  ]}
                >
                  {Number(detail.tongtienphatsinh ?? 0) > 0 ? 'Có phát sinh' : 'Không phát sinh'}
                </Text>
              </View>
            </View>
            <Text style={styles.muted}>Ngày trả: {fmtDate(detail.ngaylap)}</Text>
            <Text style={styles.total}>Tổng phát sinh: {formatCurrency(detail.tongtienphatsinh)}</Text>
          </View>

          {/* Thông tin phiếu thuê */}
          <Text style={styles.sectionTitle}>Phiếu thuê liên quan</Text>
          <View style={styles.card}>
            <InfoRow label="Mã phiếu thuê" value={detail.maphieuthue ?? '—'} />
            <InfoRow label="Ngày thuê" value={fmtDate(pt?.ngaylap)} />
            {ctSan ? (
              <>
                <InfoRow label="Sân" value={ctSan.san?.tensan ?? ctSan.masan} />
                <InfoRow
                  label="Khung giờ"
                  value={`${fmtGio(ctSan.giobd)} - ${fmtGio(ctSan.giokt)}`}
                />
                {ctSan.san?.loaithethao?.tenloaithethao ? (
                  <InfoRow label="Bộ môn" value={ctSan.san.loaithethao.tenloaithethao} />
                ) : null}
              </>
            ) : null}
            <InfoRow label="Cơ sở" value={pt?.coso?.tencs ?? pt?.macs ?? '—'} />
          </View>

          {/* Khách hàng */}
          <Text style={styles.sectionTitle}>Khách hàng</Text>
          <View style={styles.card}>
            <InfoRow label="Họ và tên" value={detail.khachhang?.hovaten ?? '—'} />
            <InfoRow label="Số điện thoại" value={detail.khachhang?.sdt ?? '—'} />
            {detail.khachhang?.cccd ? (
              <InfoRow label="CCCD" value={detail.khachhang.cccd} />
            ) : null}
          </View>

          {/* Ảnh CCCD */}
          {(pt?.anhcccdmattruoc || pt?.anhcccdmatsau) ? (
            <>
              <Text style={styles.sectionTitle}>Ảnh CCCD/CMND</Text>
              <View style={styles.cccdRow}>
                <View style={styles.cccdItem}>
                  {pt?.anhcccdmattruoc ? (
                    <Image source={{ uri: pt.anhcccdmattruoc }} style={styles.cccdImg} resizeMode="cover" />
                  ) : (
                    <View style={[styles.cccdImg, styles.cccdPlaceholder]}>
                      <Icon name="image" size={28} color="#94A3B8" />
                    </View>
                  )}
                  <Text style={styles.cccdLabel}>Mặt trước</Text>
                </View>
                <View style={styles.cccdItem}>
                  {pt?.anhcccdmatsau ? (
                    <Image source={{ uri: pt.anhcccdmatsau }} style={styles.cccdImg} resizeMode="cover" />
                  ) : (
                    <View style={[styles.cccdImg, styles.cccdPlaceholder]}>
                      <Icon name="image" size={28} color="#94A3B8" />
                    </View>
                  )}
                  <Text style={styles.cccdLabel}>Mặt sau</Text>
                </View>
              </View>
            </>
          ) : null}

          {/* Dụng cụ trả */}
          <Text style={styles.sectionTitle}>Dụng cụ trả ({detail.chitiet.length})</Text>
          {detail.chitiet.length === 0 ? (
            <Text style={styles.empty}>Không có dòng chi tiết.</Text>
          ) : (
            detail.chitiet.map((line, idx) => {
              const huHong =
                Number(line.tienphatsinh ?? 0) > 0 || !!line.ghichuhuhong || !!line.anhhuhong;
              return (
                <View
                  key={`${line.madc}-${idx}`}
                  style={[styles.lineCard, { borderLeftColor: huHong ? '#BA1A1A' : '#4D9A53' }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.lineName}>{line.tendungcu ?? line.madc}</Text>
                    <View
                      style={[styles.badge, { backgroundColor: huHong ? '#FFE1E1' : '#C6FFCA' }]}
                    >
                      <Text style={[styles.badgeText, { color: huHong ? '#BA1A1A' : '#4D9A53' }]}>
                        {huHong ? 'Hư hỏng' : 'Bình thường'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.muted}>Mã: {line.madc}</Text>

                  {line.ghichuhuhong ? (
                    <Text style={styles.descText}>Ghi chú: {line.ghichuhuhong}</Text>
                  ) : null}

                  {Number(line.tienphatsinh ?? 0) > 0 ? (
                    <Text style={styles.lineCost}>Phí phát sinh: {formatCurrency(line.tienphatsinh)}</Text>
                  ) : null}

                  {line.anhhuhong ? (
                    <Image source={{ uri: line.anhhuhong }} style={styles.damageImg} resizeMode="cover" />
                  ) : huHong ? (
                    <Text style={styles.noImg}>Không có ảnh hư hỏng</Text>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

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
  body: { padding: 16, gap: 12 },

  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#59A2FF',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 18, fontWeight: '800', color: '#1A1C1E' },
  muted: { color: '#717783', fontSize: 13 },
  total: { color: '#008BFF', fontWeight: '800', fontSize: 16, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#414752', marginTop: 8 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  infoLabel: { color: '#717783', fontSize: 14 },
  infoValue: { color: '#191C21', fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right' },

  cccdRow: { flexDirection: 'row', gap: 12 },
  cccdItem: { flex: 1, gap: 6 },
  cccdImg: { width: '100%', height: 120, borderRadius: 12, backgroundColor: '#F2F3FB' },
  cccdPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  cccdLabel: { fontSize: 12, color: '#717783', textAlign: 'center', fontWeight: '500' },

  lineCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#4D9A53',
  },
  lineName: { fontSize: 15, fontWeight: '700', color: '#1A1C1E', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  descText: { color: '#414752', fontSize: 14, marginTop: 2 },
  lineCost: { color: '#BA1A1A', fontWeight: '700', marginTop: 2 },
  damageImg: { width: '100%', height: 180, borderRadius: 10, marginTop: 8, backgroundColor: '#F2F3FB' },
  noImg: { color: '#94A3B8', fontSize: 12, fontStyle: 'italic', marginTop: 6 },

  empty: { textAlign: 'center', marginTop: 40, color: '#717783' },
});

export default ReturnSlipDetail;
