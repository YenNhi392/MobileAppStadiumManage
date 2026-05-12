import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Platform,
  Dimensions,
  Modal,
  FlatList,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

/**
 * AdminVenue: Màn hình Báo cáo doanh thu hoàn chỉnh
 */
const AdminVenueScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  // --- States quản lý dữ liệu lọc ---
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('11');
  const [selectedBranch, setSelectedBranch] = useState('Tất cả');

  // --- States quản lý Modal chọn ---
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'year' | 'month' | 'branch'>('year');

  const years = ['2023', '2024', '2025', '2026'];
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const branches = ['Tất cả', 'Quận 1', 'Thủ Đức', 'Bình Thạnh'];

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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header Bar: Màu xanh #59A2FF */}
     <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>BÁO CÁO DOANH THU</Text>
        
        {/* View trống để giữ tiêu đề ở giữa (cân bằng với nút Back) */}
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 2. Filter Section: Nền #F0F1F1, Bo góc 48 */}
        <View style={styles.filterCard}>
          <View style={styles.filterInputsRow}>
            {/* Chọn Năm */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CHỌN NĂM</Text>
              <TouchableOpacity style={styles.selectorInput} onPress={() => openPicker('year')}>
                <Text style={styles.inputText}>{selectedYear}</Text>
                <Icon name="chevron-down" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Chọn Tháng */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CHỌN THÁNG</Text>
              <TouchableOpacity style={styles.selectorInput} onPress={() => openPicker('month')}>
                <Text style={styles.inputText}>{selectedMonth}</Text>
                <Icon name="chevron-down" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Chọn Chi nhánh */}
          <View style={[styles.inputGroup, { marginTop: 16 }]}>
            <Text style={styles.inputLabel}>CHỌN CHI NHÁNH</Text>
            <TouchableOpacity style={[styles.selectorInput, { width: width * 0.75 }]} onPress={() => openPicker('branch')}>
              <Text style={styles.inputText} numberOfLines={1}>{selectedBranch}</Text>
              <Icon name="chevron-down" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Nút Áp dụng: Fix lỗi lệch bằng Flexbox */}
          <View style={styles.applyBtnWrapper}>
            <TouchableOpacity style={styles.applyBtn} activeOpacity={0.8}>
              <Text style={styles.applyBtnText}>Áp dụng</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Stats Section: Lợi nhuận, Doanh thu, Chi phí */}
        <View style={styles.statsContainer}>
          <View style={styles.profitCard}>
            <Text style={styles.profitLabel}>LỢI NHUẬN</Text>
            <Text style={styles.profitValue}>150.000.000 VND</Text>
          </View>

          <View style={styles.statsRow}>
            {/* Doanh thu */}
            <View style={[styles.subStatCard, { borderLeftColor: '#99FAA0' }]}>
              <View style={[styles.iconBg, { backgroundColor: '#C6FFCA' }]}>
                <Icon name="trending-up" size={15} color="#33663D" />
              </View>
              <Text style={[styles.subStatLabel, { color: '#32643C' }]}>DOANH THU</Text>
              <Text style={styles.subStatValue}>250.000.000 VND</Text>
            </View>

            {/* Chi phí */}
            <View style={[styles.subStatCard, { borderLeftColor: '#E75A5A' }]}>
              <View style={[styles.iconBg, { backgroundColor: 'rgba(186, 26, 26, 0.1)' }]}>
                <Icon name="trending-down" size={15} color="#BA1A1A" />
              </View>
              <Text style={[styles.subStatLabel, { color: '#BA1A1A' }]}>CHI PHÍ</Text>
              <Text style={styles.subStatValue}>100.000.000 VND</Text>
            </View>
          </View>
        </View>

        {/* 4. Chart Section */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartSubLabel}>BIỂU ĐỒ</Text>
              <Text style={styles.chartTitle}>DOANH THU</Text>
            </View>
            <View style={styles.dailyTag}>
              <View style={styles.blueDot} />
              <Text style={styles.dailyText}>DAILY</Text>
            </View>
          </View>

          <View style={styles.barChartContainer}>
            <View style={[styles.bar, { height: 96, backgroundColor: '#F4F4F5' }]} />
            <View style={[styles.bar, { height: 128, backgroundColor: '#F4F4F5' }]} />
            <View style={[styles.bar, { height: 144, backgroundColor: '#59A2FF' }]} />
            <View style={[styles.bar, { height: 96, backgroundColor: '#F4F4F5' }]} />
            <View style={[styles.bar, { height: 153, backgroundColor: '#F4F4F5' }]} />
            <View style={[styles.bar, { height: 180, backgroundColor: '#59A2FF' }]} />
            <View style={[styles.bar, { height: 128, backgroundColor: '#F4F4F5' }]} />
          </View>

          <View style={styles.dayLabelsRow}>
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
              <Text key={day} style={styles.dayLabel}>{day}</Text>
            ))}
          </View>
        </View>

        {/* 5. Invoice List Section */}
        <View style={styles.invoiceSection}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Danh sách hóa đơn</Text>
            <TouchableOpacity onPress={() => { navigation.navigate('AdminInvoiceList') }}>
              <Text style={styles.viewAllText}>Tất cả </Text>
            </TouchableOpacity>
          </View>

          <InvoiceItem id="INV-2024-001" date="May 14, 2024" amount="450.000 VND" />
          <InvoiceItem id="INV-2024-002" date="May 12, 2024" amount="250.000 VND" />
          <InvoiceItem id="INV-2024-003" date="May 11, 2024" amount="$2,400.00" />
        </View>
      </ScrollView>

      {/* 6. Modal Selection: Hiện thị khi chọn picker */}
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
    </SafeAreaView>
  );
};

const InvoiceItem = ({ id, date, amount }: any) => {
  const navigation = useNavigation<any>();
  return (
    <View style={styles.invoiceItem}>
      <View style={styles.invoiceLeft}>
        <View style={styles.invoiceIconBg}><Icon name="file-text" size={20} color="#A1A1AA" /></View>
        <View>
          <Text style={styles.invoiceId}>{id}</Text>
          <Text style={styles.invoiceDate}>{date}</Text>
        </View>
      </View>
      <View style={styles.invoiceRight}>
        <Text style={styles.invoiceAmount}>{amount}</Text>
        <TouchableOpacity style={styles.detailsBadge} onPress={() => navigation.navigate('AdminInvoiceDetail')}>
          <Text style={styles.detailsText}>Chi tiết</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: { 
    height: 64, 
    backgroundColor: '#59A2FF', 
    flexDirection: 'row', // Chuyển sang hàng ngang
    alignItems: 'center', 
    justifyContent: 'space-between', // Căn cách nút back và title
    paddingHorizontal: 16 
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { 
    color: 'white', 
    fontSize: 18, // Giảm nhẹ size để không bị đè nếu màn hình nhỏ
    fontFamily: 'Plus Jakarta Sans', 
    fontWeight: '800',
    textAlign: 'center',
    flex: 1 // Chiếm toàn bộ không gian còn lại để căn giữa
  },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

  // Filter UI
  filterCard: { backgroundColor: '#F0F1F1', borderRadius: 48, padding: 32, marginBottom: 24 },
  filterInputsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
  inputGroup: { flex: 1, gap: 8 },
  inputLabel: { color: '#5A5C5C', fontSize: 11, fontFamily: 'Be Vietnam Pro', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  selectorInput: { backgroundColor: 'white', borderRadius: 22, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  inputText: { color: '#2D2F2F', fontSize: 16, fontFamily: 'Be Vietnam Pro' },
  
  applyBtnWrapper: { alignItems: 'flex-end', marginTop: 15 },
  applyBtn: { backgroundColor: '#005CA9', borderRadius: 22, height: 44, paddingHorizontal: 30, justifyContent: 'center', alignItems: 'center' },
  applyBtnText: { color: '#EEF3FF', fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700' },

  // Stats UI
  statsContainer: { gap: 16, marginBottom: 24 },
  profitCard: { backgroundColor: 'white', borderRadius: 24, paddingVertical: 20, alignItems: 'center', borderTopWidth: 5, borderTopColor: '#007DE6', elevation: 2 },
  profitLabel: { color: '#005CA9', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' },
  profitValue: { color: '#2D2F2F', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  subStatCard: { flex: 1, backgroundColor: 'white', borderRadius: 15, padding: 16, borderLeftWidth: 3 },
  iconBg: { width: 31, height: 31, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  subStatLabel: { fontSize: 13, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  subStatValue: { color: '#2D2F2F', fontSize: 12, fontFamily: 'Lexend', fontWeight: '700' },

  // Chart UI
  chartCard: { backgroundColor: 'white', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#F4F4F5', marginBottom: 24 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  chartSubLabel: { color: '#71717A', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', textTransform: 'uppercase' },
  chartTitle: { color: '#1A1C1E', fontSize: 24, fontFamily: 'Lexend', fontWeight: '600' },
  dailyTag: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  blueDot: { width: 10, height: 10, backgroundColor: '#59A2FF', borderRadius: 5 },
  dailyText: { color: '#A1A1AA', fontSize: 10, fontWeight: '700' },
  barChartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 180 },
  bar: { width: 22, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  dayLabelsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  dayLabel: { width: 30, textAlign: 'center', color: '#A1A1AA', fontSize: 10, fontFamily: 'Plus Jakarta Sans' },

  // List UI
  invoiceSection: { gap: 16 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listTitle: { fontSize: 24, fontFamily: 'Lexend', fontWeight: '600', color: '#1A1C1E' },
  viewAllText: { color: '#59A2FF', fontSize: 12, fontWeight: '700' },
  invoiceItem: { backgroundColor: 'white', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  invoiceLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  invoiceIconBg: { width: 44, height: 44, backgroundColor: '#FAFAFA', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  invoiceId: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#1A1C1E' },
  invoiceDate: { fontSize: 12, color: '#71717A' },
  invoiceRight: { alignItems: 'flex-end', gap: 4 },
  invoiceAmount: { fontSize: 12, fontFamily: 'Lexend', color: '#1A1C1E' },
  detailsBadge: { paddingHorizontal: 12, paddingVertical: 4, backgroundColor: 'rgba(89, 162, 255, 0.1)', borderRadius: 12 },
  detailsText: { color: '#59A2FF', fontSize: 11, fontWeight: '600' },

  // Modal UI
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', width: width * 0.8, maxHeight: height * 0.5, borderRadius: 24, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15, textAlign: 'center', color: '#1A1C1E' },
  modalItem: { paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: '#EEE', alignItems: 'center' },
  modalItemText: { fontSize: 16, color: '#2D2F2F' },
});

export default AdminVenueScreen;