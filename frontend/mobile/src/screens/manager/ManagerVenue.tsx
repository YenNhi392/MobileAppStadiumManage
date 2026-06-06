import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Platform,
    ViewStyle,
    TextStyle,
    Modal,
    FlatList,
    ActivityIndicator,
    Alert,
    Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
    managerDoanhThuService,
    DoanhThuTongQuan,
} from '../../services/manager/doanhthu.service';
import { managerBaoCaoService, BaoCaoItem } from '../../services/baocao.service';
import { getAuthSession } from '../../services/auth-session';

const formatVND = (amount: number) => {
    return amount.toLocaleString('vi-VN') + ' VND';
};

/**
 * ManagerVenue: Màn hình Báo cáo doanh thu
 * Hiển thị thẻ Lợi nhuận, Doanh thu, Chi phí với dữ liệu thật
 * Phần dưới hiển thị danh sách báo cáo đã lập (thay vì hóa đơn)
 */
const ManagerVenue: React.FC = () => {
    const navigation = useNavigation<any>();

    const session = getAuthSession();
    const isStaff = session?.role === 'staff';
    const macs = session?.macs ?? '';

    const now = new Date();
    const [month, setMonth] = useState(String(now.getMonth() + 1));
    const [year, setYear] = useState(String(now.getFullYear()));
    const [showMonthModal, setShowMonthModal] = useState(false);
    const [showYearModal, setShowYearModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const [tongQuan, setTongQuan] = useState<DoanhThuTongQuan>({
        doanhThu: 0,
        chiPhi: 0,
        loiNhuan: 0,
        soHoaDon: 0,
        bieuDoTheoNgay: [],
    });
    const [baoCaoList, setBaoCaoList] = useState<BaoCaoItem[]>([]);

    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
    const years = ['2022', '2023', '2024', '2025', '2026'];

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [tq, bc] = await Promise.all([
                managerDoanhThuService.getTongQuan({
                    month: Number(month),
                    year: Number(year),
                }),
                managerBaoCaoService.getAll(macs),
            ]);
            setTongQuan(tq);
            setBaoCaoList(bc);
        } catch (e) {
            console.error('Lỗi khi tải doanh thu:', e);
        } finally {
            setLoading(false);
        }
    }, [month, year, macs]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData]),
    );

    const handleLapBaoCao = () => {
        navigation.navigate('ReportPreview', {
            macs,
            thang: Number(month),
            nam: Number(year),
            apiType: 'manager',
        });
    };

    const handleDownload = (url: string | null) => {
        if (url) {
            Linking.openURL(url);
        } else {
            Alert.alert('Lỗi', 'Không tìm thấy file báo cáo.');
        }
    };

    const renderSelectItem = (item: string, type: 'month' | 'year') => (
        <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
                if (type === 'month') {
                    setMonth(item);
                    setShowMonthModal(false);
                } else {
                    setYear(item);
                    setShowYearModal(false);
                }
            }}
        >
            <Text style={[
                styles.modalItemText,
                (type === 'month' ? month : year) === item && styles.selectedText
            ]}>
                {type === 'month' ? `Tháng ${item}` : `Năm ${item}`}
            </Text>
            {(type === 'month' ? month : year) === item && <Icon name="check" size={20} color="#005CA9" />}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header Bar */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>BÁO CÁO DOANH THU</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Filter Section */}
                <View style={styles.filterContainer}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>CHỌN THÁNG</Text>
                        <TouchableOpacity
                            style={styles.selectorInput}
                            onPress={() => setShowMonthModal(true)}
                        >
                            <Text style={styles.inputText}>{month}</Text>
                            <Icon name="chevron-down" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>CHỌN NĂM</Text>
                        <TouchableOpacity
                            style={styles.selectorInput}
                            onPress={() => setShowYearModal(true)}
                        >
                            <Text style={styles.inputText}>{year}</Text>
                            <Icon name="chevron-down" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.createReportBtn} onPress={fetchData}>
                        {loading ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Text style={styles.createReportText}>Xem thống kê</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* 3. Stats Section */}
                <View style={styles.statsContainer}>
                    <View style={styles.profitCard}>
                        <Text style={styles.profitLabel}>LỢI NHUẬN</Text>
                        <Text style={styles.profitValue}>{formatVND(tongQuan.loiNhuan)}</Text>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.revenueCard}>
                            <View style={styles.revenueIconBg}>
                                <Icon name="arrow-up-right" size={16} color="#33663D" />
                            </View>
                            <View style={styles.statTextWrap}>
                                <Text style={styles.revenueLabel}>DOANH THU</Text>
                                <Text style={styles.statSubValue}>{formatVND(tongQuan.doanhThu)}</Text>
                            </View>
                        </View>

                        <View style={styles.costCard}>
                            <View style={styles.costIconBg}>
                                <Icon name="arrow-down-right" size={16} color="#BA1A1A" />
                            </View>
                            <View style={styles.statTextWrap}>
                                <Text style={styles.costLabel}>CHI PHÍ</Text>
                                <Text style={styles.statSubValue}>{formatVND(tongQuan.chiPhi)}</Text>
                            </View>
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
                            <Text style={styles.dailyText}>THEO NGÀY</Text>
                        </View>
                    </View>

                    {(() => {
                        const y = Number(year);
                        const m = Number(month);
                        const daysInMonth = new Date(y, m, 0).getDate();
                        const dailyData = tongQuan.bieuDoTheoNgay ?? [];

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
                                            <View key={day} style={{ alignItems: 'center', marginHorizontal: 4, minWidth: 28 }}>
                                                {tong > 0 && (
                                                    <Text style={{ fontSize: 7, color: '#717783', marginBottom: 2 }}>
                                                        {(tong / 1000000).toFixed(1)}tr
                                                    </Text>
                                                )}
                                                <View style={[styles.bar, { height: h, backgroundColor: isToday ? '#59A2FF' : tong > 0 ? '#A3CFFF' : '#F4F4F5' }]} />
                                                <Text style={[styles.dayLabel, isToday && { color: '#005CA9', fontWeight: '700' as const }]}>{day}</Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            </ScrollView>
                        );
                    })()}
                </View>

                {/* 5. Nút Lập báo cáo */}
                <TouchableOpacity style={styles.lapBaoCaoBtn} onPress={handleLapBaoCao} activeOpacity={0.8}>
                    <Icon name="file-plus" size={20} color="white" />
                    <Text style={styles.lapBaoCaoBtnText}>Lập báo cáo tháng {month}/{year}</Text>
                </TouchableOpacity>

                {/* 6. Danh sách Báo cáo đã lập */}
                <View style={styles.invoiceSection}>
                    <View style={styles.listHeader}>
                        <Text style={styles.listTitle}>Danh sách báo cáo</Text>
                    </View>

                    {baoCaoList.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Chưa có báo cáo nào được lập</Text>
                        </View>
                    ) : (
                        baoCaoList.map((bc) => (
                            <View key={bc.mabaocao} style={styles.invoiceItem}>
                                <View style={styles.invoiceLeft}>
                                    <View style={styles.invoiceIconBg}>
                                        <Icon name="file-text" size={20} color="#005CA9" />
                                    </View>
                                    <View>
                                        <Text style={styles.invoiceId}>{bc.mabaocao}</Text>
                                        <Text style={styles.invoiceDate}>T{bc.thang}/{bc.nam}</Text>
                                    </View>
                                </View>
                                <View style={styles.invoiceRight}>
                                    <Text style={styles.invoiceAmount}>{formatVND(bc.tong_doanh_thu)}</Text>
                                    {bc.linkbaocao ? (
                                        <TouchableOpacity
                                            style={styles.downloadBadge}
                                            onPress={() => handleDownload(bc.linkbaocao)}
                                        >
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

            {/* --- MODAL CHỌN THÁNG --- */}
            <Modal visible={showMonthModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Chọn tháng</Text>
                        <FlatList
                            data={months}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => renderSelectItem(item, 'month')}
                        />
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowMonthModal(false)}>
                            <Text style={styles.closeBtnText}>ĐÓNG</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* --- MODAL CHỌN NĂM --- */}
            <Modal visible={showYearModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Chọn năm</Text>
                        <FlatList
                            data={years}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => renderSelectItem(item, 'year')}
                        />
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowYearModal(false)}>
                            <Text style={styles.closeBtnText}>ĐÓNG</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F9FC' },
    header: {
        height: 64, backgroundColor: '#59A2FF', justifyContent: 'center', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: '#F4F4F5',
    } as ViewStyle,
    headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
    scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
    filterContainer: {
        backgroundColor: '#F0F1F1', borderRadius: 48, paddingVertical: 32, paddingHorizontal: 32,
        gap: 15, marginBottom: 24,
    } as ViewStyle,
    inputGroup: { gap: 8 },
    inputLabel: {
        color: '#5A5C5C', fontSize: 12, fontFamily: 'Be Vietnam Pro', fontWeight: '700',
        textTransform: 'uppercase', letterSpacing: 1.2, paddingLeft: 8,
    } as TextStyle,
    selectorInput: {
        backgroundColor: 'white', borderRadius: 9999, height: 40, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24,
    } as ViewStyle,
    inputText: { color: '#2D2F2F', fontSize: 16, fontFamily: 'Be Vietnam Pro' } as TextStyle,
    createReportBtn: {
        backgroundColor: '#005CA9', borderRadius: 9999, height: 44, justifyContent: 'center',
        alignItems: 'center', marginTop: 10,
        ...Platform.select({
            ios: { shadowColor: '#005CA9', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2 },
            android: { elevation: 4 },
        }),
    } as ViewStyle,
    createReportText: { color: '#EEF3FF', fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700' } as TextStyle,
    statsContainer: { gap: 16, marginBottom: 24 },
    profitCard: {
        backgroundColor: 'white', borderRadius: 24, paddingVertical: 20, alignItems: 'center',
        borderTopWidth: 5, borderTopColor: '#007DE6',
        ...Platform.select({ android: { elevation: 2 } }),
    } as ViewStyle,
    profitLabel: { color: '#005CA9', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
    profitValue: { color: '#2D2F2F', fontSize: 24, fontFamily: 'Lexend', fontWeight: '700', marginTop: 4 } as TextStyle,
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    revenueCard: {
        flex: 1, backgroundColor: 'white', borderRadius: 15, padding: 20, borderLeftWidth: 3,
        borderLeftColor: '#99FAA0',
        ...Platform.select({ android: { elevation: 3 } }),
    } as ViewStyle,
    revenueIconBg: { width: 31, height: 31, backgroundColor: '#C6FFCA', borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    revenueLabel: { color: '#32643C', fontSize: 13, fontFamily: 'PlusJakartaSans', fontWeight: '700' } as TextStyle,
    costCard: {
        flex: 1, backgroundColor: 'white', borderRadius: 15, padding: 20, borderLeftWidth: 3,
        borderLeftColor: '#E75A5A',
        ...Platform.select({ android: { elevation: 3 } }),
    } as ViewStyle,
    costIconBg: { width: 31, height: 31, backgroundColor: 'rgba(159, 5, 25, 0.09)', borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    costLabel: { color: '#BA1A1A', fontSize: 13, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,
    statTextWrap: { justifyContent: 'flex-start' },
    statSubValue: { color: '#2D2F2F', fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', marginTop: 4 } as TextStyle,
    chartCard: { backgroundColor: 'white', borderRadius: 32, padding: 24, borderWidth: 1, borderColor: '#F4F4F5', marginBottom: 24 } as ViewStyle,
    chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
    chartSubLabel: { color: '#71717A', fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2 } as TextStyle,
    chartTitle: { color: '#1A1C1E', fontSize: 24, fontFamily: 'Lexend', fontWeight: '800' } as TextStyle,
    dailyTag: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    blueDot: { width: 12, height: 12, backgroundColor: '#59A2FF', borderRadius: 6 },
    dailyText: { color: '#A1A1AA', fontSize: 10, fontFamily: 'Nimbus Sans', fontWeight: '700' } as TextStyle,
    barChartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 200, paddingBottom: 8 } as ViewStyle,
    bar: { width: 24, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
    dayLabelsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
    dayLabel: { width: 32, textAlign: 'center', color: '#A1A1AA', fontSize: 10, fontFamily: 'Plus Jakarta Sans' } as TextStyle,

    // Nút Lập báo cáo
    lapBaoCaoBtn: {
        backgroundColor: '#005CA9', borderRadius: 9999, height: 52, flexDirection: 'row',
        justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 24,
        ...Platform.select({ android: { elevation: 4 } }),
    } as ViewStyle,
    lapBaoCaoBtnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,

    // Danh sách báo cáo
    invoiceSection: { gap: 16 },
    listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    listTitle: { fontSize: 24, fontFamily: 'Lexend', fontWeight: '700', color: '#1A1C1E' } as TextStyle,
    invoiceItem: {
        backgroundColor: 'white', padding: 16, borderRadius: 16, flexDirection: 'row',
        justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#FAFAFA',
        ...Platform.select({ android: { elevation: 1 } }),
    } as ViewStyle,
    invoiceLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    invoiceIconBg: { width: 48, height: 48, backgroundColor: '#E8F2FF', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    invoiceId: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#1A1C1E' } as TextStyle,
    invoiceDate: { fontSize: 12, fontFamily: 'Nimbus Sans', fontWeight: '500', color: '#71717A' } as TextStyle,
    invoiceRight: { alignItems: 'flex-end', gap: 4 },
    invoiceAmount: { fontSize: 12, fontFamily: 'Lexend', color: '#1A1C1E' } as TextStyle,
    downloadBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 12, paddingVertical: 4,
        backgroundColor: '#E8F2FF', borderRadius: 9999,
    },
    downloadText: { color: '#005CA9', fontSize: 11, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,

    // Modals
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: 'white', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '50%' },
    modalTitle: { fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', marginBottom: 16, textAlign: 'center', color: '#1A1C1E' },
    modalItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F4F4F5' },
    modalItemText: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#2D2F2F' },
    selectedText: { color: '#005CA9', fontWeight: '700' },
    closeBtn: { marginTop: 16, backgroundColor: '#F0F1F1', padding: 15, borderRadius: 999, alignItems: 'center' },
    closeBtnText: { fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#5A5C5C', textTransform: 'uppercase' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#94A3B8' },
});

export default ManagerVenue;