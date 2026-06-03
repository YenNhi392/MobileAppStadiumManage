import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
  StatusBar,
  ViewStyle,
    TextStyle,
    Modal,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { doanhThuService, DoanhThuTongQuan, HoaDonItem } from '../../services/superadmin/doanhthu.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const fmtVND = (n: number) => `${Number(n || 0).toLocaleString('vi-VN')} VND`;

/**
 * AdminVenue: Màn hình Báo cáo doanh thu (Cập nhật UI mới)
 * Hiển thị thẻ Lợi nhuận, Doanh thu, Chi phí với màu sắc trực quan
 */
const BranchAdminVenue: React.FC = () => {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const branchId = route.params?.branchId;

    const now = new Date();
    const [month, setMonth] = useState(String(now.getMonth() + 1));
    const [year, setYear] = useState(String(now.getFullYear()));
    const [showMonthModal, setShowMonthModal] = useState(false);
    const [showYearModal, setShowYearModal] = useState(false);
    const [tq, setTq] = useState<DoanhThuTongQuan>({
        doanhThu: 0,
        chiPhi: 0,
        loiNhuan: 0,
        soHoaDon: 0,
        bieuDoTheoNgay: [],
    });
    const [invoices, setInvoices] = useState<HoaDonItem[]>([]);
    const [loading, setLoading] = useState(false);

    const loadReport = useCallback(async () => {
        setLoading(true);
        const params = {
            macs: branchId || undefined,
            month: Number(month),
            year: Number(year),
        };
        const [tongQuan, ds] = await Promise.all([
            doanhThuService.getTongQuan(params),
            doanhThuService.getHoaDon(params),
        ]);
        setTq(tongQuan);
        setInvoices(ds);
        setLoading(false);
    }, [branchId, month, year]);

    useFocusEffect(
        useCallback(() => {
            loadReport();
        }, [loadReport]),
    );

    // Danh sách dữ liệu mẫu
    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
    const years = ['2022', '2023', '2024', '2025', '2026'];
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
        <View style={styles.container}>
            {/* 1. Header Bar */}
            <SuperAdminHeader title="BÁO CÁO DOANH THU" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Filter Section: Chọn tháng/năm */}
                <View style={styles.filterContainer}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>CHỌN THÁNG</Text>
                        <TouchableOpacity
                            style={styles.selectorInput}
                            onPress={() => setShowMonthModal(true)} // Bấm để mở bảng chọn tháng [cite: 85]
                        >
                            <Text style={styles.inputText}>{month}</Text>
                            <Icon name="chevron-down" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>CHỌN NĂM</Text>
                        <TouchableOpacity
                            style={styles.selectorInput}
                            onPress={() => setShowYearModal(true)} // Bấm để mở bảng chọn năm [cite: 85]
                        >
                            <Text style={styles.inputText}>{year}</Text>
                            <Icon name="chevron-down" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.createReportBtn} onPress={loadReport} disabled={loading}>
                        <Text style={styles.createReportText}>{loading ? 'Đang tải...' : 'Tạo báo cáo'}</Text>
                    </TouchableOpacity>
                </View>

                {/* 3. Stats Section (Cập nhật UI mới) */}
                <View style={styles.statsContainer}>

                    {/* Card Lợi Nhuận (Full width) */}
                    <View style={styles.profitCard}>
                        <Text style={styles.profitLabel}>LỢI NHUẬN</Text>
                        <Text style={styles.profitValue}>{fmtVND(tq.loiNhuan)}</Text>
                    </View>

                    {/* Row Doanh Thu & Chi Phí (Chia đôi màn hình) */}
                    <View style={styles.statsRow}>
                        {/* Card Doanh Thu */}
                        <View style={styles.revenueCard}>
                            <View style={styles.revenueIconBg}>
                                <Icon name="arrow-up-right" size={16} color="#33663D" />
                            </View>
                            <View style={styles.statTextWrap}>
                                <Text style={styles.revenueLabel}>DOANH THU</Text>
                                <Text style={styles.statSubValue}>{fmtVND(tq.doanhThu)}</Text>
                            </View>
                        </View>

                        {/* Card Chi Phí */}
                        <View style={styles.costCard}>
                            <View style={styles.costIconBg}>
                                <Icon name="arrow-down-right" size={16} color="#BA1A1A" />
                            </View>
                            <View style={styles.statTextWrap}>
                                <Text style={styles.costLabel}>CHI PHÍ</Text>
                                <Text style={styles.statSubValue}>{fmtVND(tq.chiPhi)}</Text>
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
                            <Text style={styles.dailyText}>THEO THÁNG</Text>
                        </View>
                    </View>

                    {/* Bug #9: biểu đồ 12 tháng trong năm, cao theo tỉ lệ doanh thu */}
                    {(() => {
                        const monthData = tq.bieuDoTheoThang ?? [];
                        const maxVal = Math.max(1, ...monthData.map((m) => m.tong));
                        const MAX_BAR = 160;
                        return (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={styles.barChartContainer}>
                                    {Array.from({ length: 12 }, (_, i) => {
                                        const tong = monthData.find((m) => m.thang === i + 1)?.tong ?? 0;
                                        const h = tong > 0 ? Math.max(8, (tong / maxVal) * MAX_BAR) : 4;
                                        const isSel = Number(month) === i + 1;
                                        return (
                                            <View key={i} style={styles.monthCol}>
                                                <View
                                                    style={[
                                                        styles.bar,
                                                        { height: h, backgroundColor: isSel ? '#59A2FF' : '#F4F4F5' },
                                                    ]}
                                                />
                                                <Text style={[styles.dayLabel, isSel && styles.monthLabelActive]}>
                                                    T{i + 1}
                                                </Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            </ScrollView>
                        );
                    })()}
                </View>

                {/* 5. Invoice List Section */}
                <View style={styles.invoiceSection}>
                    <View style={styles.listHeader}>
                        <Text style={styles.listTitle}>Danh sách hóa đơn</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('AdminInvoiceList')}>
                            <Text style={styles.viewAllText}>Tất cả</Text>
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 16 }} />
                    ) : invoices.length === 0 ? (
                        <Text style={{ textAlign: 'center', color: '#717783', marginTop: 16 }}>
                            Chưa có hóa đơn trong kỳ này
                        </Text>
                    ) : (
                        invoices.slice(0, 10).map((hd) => (
                            <InvoiceItem
                                key={hd.maphieuthue}
                                id={hd.maphieuthue}
                                date={String(hd.ngaylap ?? '').slice(0, 10)}
                                amount={fmtVND(hd.tongtienphieuthue)}
                            />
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
        </View>
    );
};

/** Component con hiển thị từng dòng Hóa đơn */
const InvoiceItem = ({ id, date, amount }: { id: string, date: string, amount: string }) => {
    const navigation = useNavigation<any>();

    return (
        <View style={styles.invoiceItem}>
            <View style={styles.invoiceLeft}>
                <View style={styles.invoiceIconBg}>
                    <Icon name="file-text" size={20} color="#A1A1AA" />
                </View>
                <View>
                    <Text style={styles.invoiceId}>{id}</Text>
                    <Text style={styles.invoiceDate}>{date}</Text>
                </View>
            </View>
            <View style={styles.invoiceRight}>
                <Text style={styles.invoiceAmount}>{amount}</Text>
                <TouchableOpacity 
                    style={styles.detailsBadge} 
                    onPress={() => navigation.navigate('AdminInvoiceDetail', {
                        maphieuthue: id,
                        flowType: 'COMPLETED',
                        viewOnly: true,
                    })}
                >
                    <Text style={styles.detailsText}>Chi tiết</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9F9FC',
    },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F4F4F5',
    } as ViewStyle,
    backBtn: {
        padding: 4,
        marginRight: 8,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '800',
    } as TextStyle,
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40, // Đã bỏ BottomNav nên không cần padding quá lớn
    },
    filterContainer: {
        backgroundColor: '#F0F1F1',
        borderRadius: 48,
        paddingVertical: 32,
        paddingHorizontal: 32,
        gap: 15,
        marginBottom: 24,
    } as ViewStyle,
    inputGroup: {
        gap: 8,
    },
    inputLabel: {
        color: '#5A5C5C',
        fontSize: 12,
        fontFamily: 'Be Vietnam Pro',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        paddingLeft: 8,
    } as TextStyle,
    selectorInput: {
        backgroundColor: 'white',
        borderRadius: 9999,
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
    } as ViewStyle,
    inputText: {
        color: '#2D2F2F',
        fontSize: 16,
        fontFamily: 'Be Vietnam Pro',
    } as TextStyle,
    createReportBtn: {
        backgroundColor: '#005CA9',
        borderRadius: 9999,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        ...Platform.select({
            ios: { shadowColor: '#005CA9', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2 },
            android: { elevation: 4 },
        }),
    } as ViewStyle,
    createReportText: {
        color: '#EEF3FF',
        fontSize: 16,
        fontFamily: 'Be Vietnam Pro',
        fontWeight: '700',
    } as TextStyle,
    statsContainer: {
        gap: 16,
        marginBottom: 24,
    },
    profitCard: {
        backgroundColor: 'white',
        borderRadius: 24,
        paddingVertical: 20,
        alignItems: 'center',
        borderTopWidth: 5,
        borderTopColor: '#007DE6',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05 },
            android: { elevation: 2 },
        }),
    } as ViewStyle,
    profitLabel: {
        color: '#005CA9',
        fontSize: 24,
        fontFamily: 'Lexend',
        fontWeight: '700',
    } as TextStyle,
    profitValue: {
        color: '#2D2F2F',
        fontSize: 24,
        fontFamily: 'Lexend',
        fontWeight: '700',
        marginTop: 4,
    } as TextStyle,
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    revenueCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        borderLeftWidth: 3,
        borderLeftColor: '#99FAA0',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14 },
            android: { elevation: 3 },
        }),
    } as ViewStyle,
    revenueIconBg: {
        width: 31,
        height: 31,
        backgroundColor: '#C6FFCA',
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    revenueLabel: {
        color: '#32643C',
        fontSize: 13,
        fontFamily: 'PlusJakartaSans',
        fontWeight: '700',
    } as TextStyle,
    costCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        borderLeftWidth: 3,
        borderLeftColor: '#E75A5A',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14 },
            android: { elevation: 3 },
        }),
    } as ViewStyle,
    costIconBg: {
        width: 31,
        height: 31,
        backgroundColor: 'rgba(159, 5, 25, 0.09)',
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    costLabel: {
        color: '#BA1A1A',
        fontSize: 13,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    } as TextStyle,
    statTextWrap: {
        justifyContent: 'flex-start',
    },
    statSubValue: {
        color: '#2D2F2F',
        fontSize: 12,
        fontFamily: 'Lexend',
        fontWeight: '700',
        marginTop: 4,
    } as TextStyle,
    chartCard: {
        backgroundColor: 'white',
        borderRadius: 32,
        padding: 24,
        borderWidth: 1,
        borderColor: '#F4F4F5',
        marginBottom: 24,
    } as ViewStyle,
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 20,
    },
    chartSubLabel: {
        color: '#71717A',
        fontSize: 12,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    } as TextStyle,
    chartTitle: {
        color: '#1A1C1E',
        fontSize: 24,
        fontFamily: 'Lexend',
        fontWeight: '800',
    } as TextStyle,
    dailyTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    blueDot: {
        width: 12,
        height: 12,
        backgroundColor: '#59A2FF',
        borderRadius: 6,
    },
    dailyText: {
        color: '#A1A1AA',
        fontSize: 10,
        fontFamily: 'Nimbus Sans',
        fontWeight: '700',
    } as TextStyle,
    barChartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 200,
        paddingBottom: 8,
    } as ViewStyle,
    bar: {
        width: 24,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    monthCol: { alignItems: 'center', width: 36 },
    monthLabelActive: { color: '#59A2FF', fontWeight: '700' },
    dayLabelsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    dayLabel: {
        width: 32,
        textAlign: 'center',
        color: '#A1A1AA',
        fontSize: 10,
        fontFamily: 'Plus Jakarta Sans',
    } as TextStyle,
    invoiceSection: {
        gap: 16,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    listTitle: {
        fontSize: 24,
        fontFamily: 'Lexend',
        fontWeight: '700',
        color: '#1A1C1E',
    } as TextStyle,
    viewAllText: {
        color: '#59A2FF',
        fontSize: 12,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    } as TextStyle,
    invoiceItem: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FAFAFA',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03 },
            android: { elevation: 1 },
        }),
    } as ViewStyle,
    invoiceLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    invoiceIconBg: {
        width: 48,
        height: 48,
        backgroundColor: '#FAFAFA',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    invoiceId: {
        fontSize: 16,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
        color: '#1A1C1E',
    } as TextStyle,
    invoiceDate: {
        fontSize: 12,
        fontFamily: 'Nimbus Sans',
        fontWeight: '500',
        color: '#71717A',
    } as TextStyle,
    invoiceRight: {
        alignItems: 'flex-end',
        gap: 4,
    },
    invoiceAmount: {
        fontSize: 12,
        fontFamily: 'Lexend',
        color: '#1A1C1E',
    } as TextStyle,
    detailsBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: 'rgba(89, 162, 255, 0.2)',
        borderRadius: 9999,
    },
    detailsText: {
        color: '#59A2FF',
        fontSize: 11,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    } as TextStyle,
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: 'white',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        maxHeight: '50%',
    },
    modalTitle: {
        fontSize: 18,
        fontFamily: 'Lexend',
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
        color: '#1A1C1E',
    },
    modalItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F4F4F5',
    },
    modalItemText: {
        fontSize: 16,
        fontFamily: 'Be Vietnam Pro',
        color: '#2D2F2F',
    },
    selectedText: {
        color: '#005CA9',
        fontWeight: '700',
    },
    closeBtn: {
        marginTop: 16,
        backgroundColor: '#F0F1F1',
        padding: 15,
        borderRadius: 999,
        alignItems: 'center',
    },
    closeBtnText: {
        fontFamily: 'Be Vietnam Pro',
        fontWeight: '700',
        color: '#5A5C5C',
        textTransform: 'uppercase',
    },
});

export default BranchAdminVenue;