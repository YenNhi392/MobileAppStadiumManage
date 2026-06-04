import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Platform,
  StatusBar,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hoatDongService, HoatDongItem } from '../../services/superadmin/hoatdong.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

// ── Helpers ngày (dùng giờ địa phương, tránh lệch ngày do timezone của toISOString) ──
const pad2 = (n: number) => String(n).padStart(2, '0');
/** Date -> 'YYYY-MM-DD' theo giờ địa phương */
const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const VN_THU = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
/** 'YYYY-MM-DD' -> 'Thứ 4, 02/06/2026' */
const formatDisplay = (ds: string) => {
  const [y, m, d] = ds.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${VN_THU[dt.getDay()]}, ${pad2(d)}/${pad2(m)}/${y}`;
};
/** Các ô lịch của tháng (m: 0-indexed); null = ô trống đầu tháng, tuần bắt đầu Thứ 2 */
const buildCells = (y: number, m: number): (number | null)[] => {
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // 0 = Thứ 2
  const days = new Date(y, m + 1, 0).getDate();
  const arr: (number | null)[] = [];
  for (let i = 0; i < lead; i++) arr.push(null);
  for (let d = 1; d <= days; d++) arr.push(d);
  return arr;
};

const BranchAdminDailyActivity: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const branchId = route.params?.branchId;

  const todayStr = toDateStr(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr); // mặc định hôm nay
  const [pickerVisible, setPickerVisible] = useState(false);
  const [calCursor, setCalCursor] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const [activityList, setActivityList] = useState<HoatDongItem[]>([]);
  const [tongKhach, setTongKhach] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const { items, tongKhach } = await hoatDongService.getDanhSach({
      macs: branchId || undefined,
      date: selectedDate,
    });
    setActivityList(items);
    setTongKhach(tongKhach);
    setLoading(false);
  }, [branchId, selectedDate]);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const cells = React.useMemo(() => buildCells(calCursor.y, calCursor.m), [calCursor]);

  /** Lùi/tiến 1 ngày */
  const shiftDay = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    setSelectedDate(toDateStr(new Date(y, m - 1, d + delta)));
  };
  /** Lùi/tiến 1 tháng trong lịch */
  const shiftMonth = (delta: number) => {
    setCalCursor((c) => {
      const dt = new Date(c.y, c.m + delta, 1);
      return { y: dt.getFullYear(), m: dt.getMonth() };
    });
  };
  /** Mở lịch, nhảy tới tháng của ngày đang chọn */
  const openPicker = () => {
    const [y, m] = selectedDate.split('-').map(Number);
    setCalCursor({ y, m: m - 1 });
    setPickerVisible(true);
  };
  const pickDate = (ds: string) => {
    setSelectedDate(ds);
    setPickerVisible(false);
  };

  const filtered = activityList.filter(
    (i) =>
      i.court.toLowerCase().includes(search.toLowerCase()) ||
      i.orderId.toLowerCase().includes(search.toLowerCase()),
  );

  const handleActivityPress = (item: HoatDongItem) => {
    const flowType =
      item.status === 'renting'
        ? 'RETURN_EQUIPMENT'
        : item.status === 'completed'
        ? 'COMPLETED'
        : item.hasEquipment
        ? 'CONFIRM_RENTAL'
        : 'CHECK_IN';
    navigation.navigate('AdminInvoiceDetail', {
      maphieuthue: item.orderId,
      flowType,
    });
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <SuperAdminHeader title="HOẠT ĐỘNG TRONG NGÀY" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Bộ chọn ngày (mặc định hôm nay) */}
        <View style={styles.dateRow}>
          <TouchableOpacity
            onPress={() => shiftDay(-1)}
            style={styles.dateArrow}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Icon name="chevron-left" size={22} color="#005CA9" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateCenter} activeOpacity={0.7} onPress={openPicker}>
            <Icon name="calendar" size={16} color="#005CA9" />
            <Text style={styles.dateText}>{formatDisplay(selectedDate)}</Text>
            {selectedDate === todayStr && <Text style={styles.todayTag}>Hôm nay</Text>}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => shiftDay(1)}
            style={styles.dateArrow}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Icon name="chevron-right" size={22} color="#005CA9" />
          </TouchableOpacity>
        </View>

        {/* Summary Card: Tổng khách hàng */}
        <View style={styles.summaryContainer}>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>
              {selectedDate === todayStr ? 'TỔNG ĐƠN HÔM NAY' : 'TỔNG ĐƠN TRONG NGÀY'}
            </Text>
            <Text style={styles.totalValue}>{tongKhach}</Text>
          </View>
        </View>

        {/* Search Bar & Filter */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm..."
              placeholderTextColor="#6B7280"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {selectedDate === todayStr ? 'Danh sách đặt sân hôm nay' : 'Danh sách đặt sân'}
          </Text>
        </View>

        {/* Activity List */}
        <View style={styles.listContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 20 }} />
          ) : filtered.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 20 }}>
              {search ? 'Không tìm thấy' : 'Chưa có đơn nào trong ngày này'}
            </Text>
          ) : (
            filtered.map((item) => (
            <TouchableOpacity
              key={item.orderId}
              style={styles.activityCard}
              onPress={() => handleActivityPress(item)}
            >
              {/* Thumbnail Image */}
              <View style={styles.imageFrame}>
                <Image source={{ uri: item.image || 'https://placehold.co/80x80' }} style={styles.courtImg} />
              </View>

              {/* Info Column */}
              <View style={styles.infoContainer}>
                <Text style={styles.courtName}>{item.court}</Text>
                <Text style={styles.orderIdText}>Mã đơn: {item.orderId}</Text>

                {/* Badges Row */}
                <View style={styles.badgesRow}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.time}</Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.date}</Text>
                  </View>
                </View>
              </View>

              {/* Action Button */}
              <View style={styles.actionBtn}>
                <Icon name="chevron-right" size={16} color="#717783" />
              </View>
            </TouchableOpacity>
            ))
          )}
        </View>

      </ScrollView>

      {/* Modal lịch chọn ngày */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}>
        <Pressable style={styles.calBackdrop} onPress={() => setPickerVisible(false)}>
          <Pressable style={styles.calCard} onPress={() => undefined}>
            {/* Điều hướng tháng */}
            <View style={styles.calHeader}>
              <TouchableOpacity
                onPress={() => shiftMonth(-1)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon name="chevron-left" size={22} color="#005CA9" />
              </TouchableOpacity>
              <Text style={styles.calTitle}>Tháng {calCursor.m + 1} / {calCursor.y}</Text>
              <TouchableOpacity
                onPress={() => shiftMonth(1)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon name="chevron-right" size={22} color="#005CA9" />
              </TouchableOpacity>
            </View>

            {/* Tên thứ */}
            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={styles.weekDay}>{w}</Text>
              ))}
            </View>

            {/* Lưới ngày */}
            <View style={styles.gridWrap}>
              {cells.map((cell, idx) => {
                if (cell === null) {
                  return <View key={`blank-${idx}`} style={styles.cell} />;
                }
                const ds = `${calCursor.y}-${pad2(calCursor.m + 1)}-${pad2(cell)}`;
                const isSelected = ds === selectedDate;
                const isToday = ds === todayStr;
                return (
                  <TouchableOpacity
                    key={ds}
                    style={[styles.cell, isSelected && styles.cellSelected]}
                    onPress={() => pickDate(ds)}>
                    <Text
                      style={[
                        styles.cellText,
                        isSelected && styles.cellTextSelected,
                        !isSelected && isToday && styles.cellTextToday,
                      ]}>
                      {cell}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Footer */}
            <View style={styles.calFooter}>
              <TouchableOpacity style={styles.calTodayBtn} onPress={() => pickDate(todayStr)}>
                <Text style={styles.calTodayText}>Hôm nay</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.calCloseBtn} onPress={() => setPickerVisible(false)}>
                <Text style={styles.calCloseText}>Đóng</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FC',
  },
  // ── Bộ chọn ngày ──
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 8,
    height: 50,
    marginBottom: 20,
  },
  dateArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 15,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    color: '#1A1C1E',
  },
  todayTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#005CA9',
    backgroundColor: '#E8F2FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  // ── Modal lịch ──
  calBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  calCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1C1E',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellSelected: {
    backgroundColor: '#59A2FF',
    borderRadius: 9999,
  },
  cellText: {
    fontSize: 14,
    color: '#1A1C1E',
  },
  cellTextSelected: {
    color: 'white',
    fontWeight: '700',
  },
  cellTextToday: {
    color: '#005CA9',
    fontWeight: '700',
  },
  calFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 12,
  },
  calTodayBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#E8F2FF',
  },
  calTodayText: {
    color: '#005CA9',
    fontWeight: '700',
  },
  calCloseBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#005FAF',
  },
  calCloseText: {
    color: 'white',
    fontWeight: '700',
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  summaryContainer: {
    marginBottom: 24,
  },
  totalCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    color: '#33663D',
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 36,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
  },
  searchRow: {
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 30, // Node 30
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1.5,
    borderColor: '#C1C6D4',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    color: '#6B7280',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#F1F5F9',
  },
  filterText: {
    color: '#005CA9',
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  sectionHeader: {
    marginBottom: 16,
    paddingLeft: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '700',
    color: '#1A1C1E',
  },
  listContainer: {
    gap: 16,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20, // Exact 20 from Figma
    borderWidth: 1,
    borderColor: '#D1D5DB', // Chuẩn Flat Design xám rõ ràng giống AdminSportEquipment
  },
  imageFrame: {
    width: 80,
    height: 80,
    backgroundColor: '#F1F5F9', // Exact
    borderRadius: 12, // Exact
    overflow: 'hidden',
    marginRight: 16,
  },
  courtImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  infoContainer: {
    flex: 1,
  },
  courtName: {
    fontSize: 16, // Exact 16
    fontFamily: 'Lexend',
    color: '#1A1C1E',
    fontWeight: '600', // Đậm một chút để nổi bật
    marginBottom: 2,
  },
  orderIdText: {
    fontSize: 12, // Exact 12
    fontFamily: 'Plus Jakarta Sans',
    color: '#94A3B8',
    fontWeight: '500', // Exact 500
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: 'rgba(89, 162, 255, 0.1)', // Light blue background
    borderRadius: 9999, // Pill shape
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#59A2FF',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F4F5', // Exact
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

export default BranchAdminDailyActivity;