import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
  Modal,
  FlatList,
  StatusBar,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { doanhThuService, DoanhThuTongQuan } from '../../services/superadmin/doanhthu.service';
import { facilityService } from '../../services/superadmin/facility.service';
import { SuperAdminFacility } from '../../types/superadmin';
import { SuperAdminHeader } from '../../components/SuperAdminHeader';
import { superadminBaoCaoService, BaoCaoItem } from '../../services/baocao.service';

const { width, height } = Dimensions.get('window');

const fmtVND = (n: number) => `${Number(n || 0).toLocaleString('vi-VN')} VND`;

/**
 * AdminVenueScreen (SuperAdmin): Báo cáo doanh thu với chọn cơ sở
 * Phần dưới hiển thị danh sách báo cáo đã lập (thay vì hóa đơn)
 */
const AdminVenueScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth() + 1));
  const [selectedBranch, setSelectedBranch] = useState('Tất cả');

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'year' | 'month' | 'branch'>('year');

  const [facilities, setFacilities] = useState<SuperAdminFacility[]>([]);
  const [tq, setTq] = useState<DoanhThuTongQuan>({
    doanhThu: 0, chiPhi: 0, loiNhuan: 0, soHoaDon: 0, bieuDoTheoNgay: [],
  });
  const [baoCaoList, setBaoCaoList] = useState<BaoCaoItem[]>([]);
  const [loading, setLoading] = useState(false);

  const years = ['2023', '2024', '2025', '2026', '2027'];
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const branches = ['Tất cả', ...facilities.map((f) => f.name)];

  const getSelectedMacs = () => {
    if (selectedBranch === 'Tất cả') return undefined;
    return facilities.find((f) => f.name === selectedBranch)?.id;
  };

  const loadReport = useCallback(async () => {
    setLoading(true);
    const macs = getSelectedMacs() || 'ALL';
    const params = { macs, month: Number(selectedMonth), year: Number(selectedYear) };
    const [tongQuan, bc] = await Promise.all([
      doanhThuService.getTongQuan(params),
      superadminBaoCaoService.getAll(macs),
    ]);
    setTq(tongQuan);
    setBaoCaoList(bc);
    setLoading(false);
  }, [facilities, selectedBranch, selectedMonth, selectedYear]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const fac = await facilityService.getFacilities();
        if (active) setFacilities(fac);
      })();
      return () => { active = false; };
    }, []),
  );

  // Chỉ tải khi focus lần đầu hoặc khi bấm Áp dụng
  useFocusEffect(
    useCallback(() => {
      loadReport();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const openPicker = (type: 'year' | 'month' | 'branch') => {
    setModalType(type);
    setModalVisible(true);
  };

  const handleSelect = (item: string) => {
    if (modalType === 'year') setSelectedYear(item);
    else if (modalType === 'month') setSelectedMonth(item);
    else setSelectedBranch(item);
    setModalVisible(false);
  };

  const handleLapBaoCao = () => {
    const macs = getSelectedMacs() || 'ALL';
    // Luôn mở màn hình xem trước cho cả 1 cơ sở lẫn tất cả chi nhánh
    navigation.navigate('ReportPreview', {
      macs,
      thang: Number(selectedMonth),
      nam: Number(selectedYear),
      apiType: 'superadmin',
    });
  };

  const handleDownload = (url: string | null) => {
    if (url) {
      Linking.openURL(url);
    } else {
      Alert.alert('Lỗi', 'Không tìm thấy file báo cáo.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      <SuperAdminHeader title="BÁO CÁO DOANH THU" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Filter Section */}
        <View style={styles.filterCard}>
          <View style={styles.filterInputsRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CHỌN NĂM</Text>
              <TouchableOpacity style={styles.selectorInput} onPress={() => openPicker('year')}>
                <Text style={styles.inputText}>{selectedYear}</Text>
                <Icon name="chevron-down" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CHỌN THÁNG</Text>
              <TouchableOpacity style={styles.selectorInput} onPress={() => openPicker('month')}>
                <Text style={styles.inputText}>{selectedMonth}</Text>
                <Icon name="chevron-down" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.inputGroup, { marginTop: 16 }]}>
            <Text style={styles.inputLabel}>CHỌN CHI NHÁNH</Text>
            <TouchableOpacity style={[styles.selectorInput, { width: width * 0.75 }]} onPress={() => openPicker('branch')}>
              <Text style={styles.inputText} numberOfLines={1}>{selectedBranch}</Text>
              <Icon name="chevron-down" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.applyBtnWrapper}>
            <TouchableOpacity style={styles.applyBtn} activeOpacity={0.8} onPress={loadReport} disabled={loading}>
              <Text style={styles.applyBtnText}>{loading ? 'Đang tải...' : 'Áp dụng'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <View style={styles.profitCard}>
            <Text style={styles.profitLabel}>LỢI NHUẬN</Text>
            <Text style={styles.profitValue}>{fmtVND(tq.loiNhuan)}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={[styles.subStatCard, { borderLeftColor: '#99FAA0' }]}>
              <View style={[styles.iconBg, { backgroundColor: '#C6FFCA' }]}>
                <Icon name="trending-up" size={15} color="#33663D" />
              </View>
              <Text style={[styles.subStatLabel, { color: '#32643C' }]}>DOANH THU</Text>
              <Text style={styles.subStatValue}>{fmtVND(tq.doanhThu)}</Text>
            </View>
            <View style={[styles.subStatCard, { borderLeftColor: '#E75A5A' }]}>
              <View style={[styles.iconBg, { backgroundColor: 'rgba(186, 26, 26, 0.1)' }]}>
                <Icon name="trending-down" size={15} color="#BA1A1A" />
              </View>
              <Text style={[styles.subStatLabel, { color: '#BA1A1A' }]}>CHI PHÍ</Text>
              <Text style={styles.subStatValue}>{fmtVND(tq.chiPhi)}</Text>
            </View>
          </View>
        </View>

        {/* Chart Section */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartSubLabel}>BIỂU ĐỒ</Text>
              <Text style={styles.chartTitle}>DOANH THU</Text>
            </View>
            <View style={styles.dailyTag}>
              <View style={styles.blueDot} />
              <Text style={styles.dailyText}>THEO NGÀY</Text>
            </View>
          </View>
          {(() => {
            // Tính số ngày trong tháng đang chọn
            const y = Number(selectedYear);
            const m = Number(selectedMonth);
            const daysInMonth = new Date(y, m, 0).getDate();
            const dailyData = tq.bieuDoTheoNgay ?? [];

            // Map dữ liệu theo ngày (1..daysInMonth)
            const dayValues: number[] = [];
            for (let d = 1; d <= daysInMonth; d++) {
              const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const found = dailyData.find((item) => item.ngay === dateStr);
              dayValues.push(found?.tong ?? 0);
            }

            const maxVal = Math.max(1, ...dayValues);
            const MAX_BAR = 140;
            const today = new Date();
            const isCurrentMonth = today.getFullYear() === y && today.getMonth() + 1 === m;
            const currentDay = today.getDate();

            return (
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ marginTop: 8 }}>
                <View style={styles.barChartContainer}>
                  {dayValues.map((tong, i) => {
                    const day = i + 1;
                    const h = tong > 0 ? Math.max(8, (tong / maxVal) * MAX_BAR) : 4;
                    const isToday = isCurrentMonth && day === currentDay;
                    return (
                      <View key={day} style={[styles.monthCol, { minWidth: 32 }]}>
                        {tong > 0 && (
                          <Text style={{ fontSize: 7, color: '#717783', marginBottom: 2, textAlign: 'center' }}>
                            {(tong / 1000000).toFixed(1)}tr
                          </Text>
                        )}
                        <View style={[styles.bar, { height: h, backgroundColor: isToday ? '#59A2FF' : tong > 0 ? '#A3CFFF' : '#F4F4F5' }]} />
                        <Text style={[styles.dayLabel, isToday && styles.monthLabelActive]}>{day}</Text>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            );
          })()}
        </View>

        {/* Nút Lập báo cáo */}
        <TouchableOpacity style={styles.lapBaoCaoBtn} onPress={handleLapBaoCao} activeOpacity={0.8}>
          <Icon name="file-plus" size={20} color="white" />
          <Text style={styles.lapBaoCaoBtnText}>Lập báo cáo tháng {selectedMonth}/{selectedYear}</Text>
        </TouchableOpacity>

        {/* Danh sách Báo cáo */}
        <View style={styles.invoiceSection}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Danh sách báo cáo</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 16 }} />
          ) : baoCaoList.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 16 }}>
              Chưa có báo cáo nào được lập
            </Text>
          ) : (
            baoCaoList.map((bc) => (
              <View key={bc.mabaocao} style={styles.invoiceItem}>
                <View style={styles.invoiceLeft}>
                  <View style={styles.invoiceIconBg}>
                    <Icon name="file-text" size={20} color="#005CA9" />
                  </View>
                  <View>
                    <Text style={styles.invoiceId}>{bc.mabaocao}</Text>
                    <Text style={styles.invoiceDate}>
                      T{bc.thang}/{bc.nam} • {bc.coso?.tencs || 'Tất cả chi nhánh'}
                    </Text>
                  </View>
                </View>
                <View style={styles.invoiceRight}>
                  <Text style={styles.invoiceAmount}>{fmtVND(bc.tong_doanh_thu)}</Text>
                  {bc.linkbaocao ? (
                    <TouchableOpacity style={styles.downloadBadge} onPress={() => handleDownload(bc.linkbaocao)}>
                      <Icon name="download" size={12} color="#005CA9" />
                      <Text style={styles.downloadText}>Tải PDF</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={{ fontSize: 10, color: '#94A3B8' }}>Chưa có file</Text>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Modal Selection */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setModalVisible(false)} activeOpacity={1}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Vui lòng chọn</Text>
            <FlatList
              data={modalType === 'year' ? years : modalType === 'month' ? months : branches}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.modalItem} onPress={() => handleSelect(item)}>
                  <Text style={styles.modalItemText}>{modalType === 'month' ? `Tháng ${item}` : item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

  filterCard: { backgroundColor: '#F0F1F1', borderRadius: 48, padding: 32, marginBottom: 24 },
  filterInputsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
  inputGroup: { flex: 1, gap: 8 },
  inputLabel: { color: '#5A5C5C', fontSize: 11, fontFamily: 'Be Vietnam Pro', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  selectorInput: { backgroundColor: 'white', borderRadius: 22, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  inputText: { color: '#2D2F2F', fontSize: 16, fontFamily: 'Be Vietnam Pro' },
  applyBtnWrapper: { alignItems: 'flex-end', marginTop: 15 },
  applyBtn: { backgroundColor: '#005CA9', borderRadius: 22, height: 44, paddingHorizontal: 30, justifyContent: 'center', alignItems: 'center' },
  applyBtnText: { color: '#EEF3FF', fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700' },

  statsContainer: { gap: 16, marginBottom: 24 },
  profitCard: { backgroundColor: 'white', borderRadius: 24, paddingVertical: 20, alignItems: 'center', borderTopWidth: 5, borderTopColor: '#007DE6', elevation: 2 },
  profitLabel: { color: '#005CA9', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' },
  profitValue: { color: '#2D2F2F', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  subStatCard: { flex: 1, backgroundColor: 'white', borderRadius: 15, padding: 16, borderLeftWidth: 3 },
  iconBg: { width: 31, height: 31, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  subStatLabel: { fontSize: 13, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  subStatValue: { color: '#2D2F2F', fontSize: 12, fontFamily: 'Lexend', fontWeight: '700' },

  chartCard: { backgroundColor: 'white', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#F4F4F5', marginBottom: 24 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  chartSubLabel: { color: '#71717A', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase' },
  chartTitle: { color: '#1A1C1E', fontSize: 24, fontFamily: 'Lexend', fontWeight: '600' },
  dailyTag: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  blueDot: { width: 10, height: 10, backgroundColor: '#59A2FF', borderRadius: 5 },
  dailyText: { color: '#A1A1AA', fontSize: 10, fontWeight: '700' },
  barChartContainer: { flexDirection: 'row', alignItems: 'flex-end' },
  bar: { width: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  monthCol: { alignItems: 'center', width: 34 },
  dayLabel: { width: 30, textAlign: 'center', color: '#A1A1AA', fontSize: 10, fontFamily: 'Plus Jakarta Sans', marginTop: 8 },
  monthLabelActive: { color: '#59A2FF', fontWeight: '700' },

  // Nút Lập báo cáo
  lapBaoCaoBtn: {
    backgroundColor: '#005CA9', borderRadius: 9999, height: 52, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 24, elevation: 4,
  },
  lapBaoCaoBtnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700' },

  // Danh sách báo cáo
  invoiceSection: { gap: 16 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listTitle: { fontSize: 24, fontFamily: 'Lexend', fontWeight: '600', color: '#1A1C1E' },
  invoiceItem: { backgroundColor: 'white', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  invoiceLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  invoiceIconBg: { width: 44, height: 44, backgroundColor: '#E8F2FF', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  invoiceId: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#1A1C1E' },
  invoiceDate: { fontSize: 12, color: '#71717A' },
  invoiceRight: { alignItems: 'flex-end', gap: 4 },
  invoiceAmount: { fontSize: 12, fontFamily: 'Lexend', color: '#1A1C1E' },
  downloadBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 4,
    backgroundColor: '#E8F2FF', borderRadius: 9999,
  },
  downloadText: { color: '#005CA9', fontSize: 11, fontWeight: '600' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', width: width * 0.8, maxHeight: height * 0.5, borderRadius: 24, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15, textAlign: 'center', color: '#1A1C1E' },
  modalItem: { paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: '#EEE', alignItems: 'center' },
  modalItemText: { fontSize: 16, color: '#2D2F2F' },
});

export default AdminVenueScreen;