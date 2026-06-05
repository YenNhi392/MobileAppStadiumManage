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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
    adminDoanhThuService,
    DoanhThuTongQuan,
    HoaDonItem,
} from '../../services/admin/doanhthu.service';
import { getAuthSession } from '../../services/auth-session';

const formatVND = (amount: number) => {
    return amount.toLocaleString('vi-VN') + ' VND';
};

/**
 * AdminVenue: Màn hình Báo cáo doanh thu
 * Hiển thị thẻ Lợi nhuận, Doanh thu, Chi phí với dữ liệu thật
 */
const AdminVenue: React.FC = () => {
    const navigation = useNavigation<any>();

    const session = getAuthSession();
    const isStaff = session?.role === 'staff';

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
    const [hoaDonList, setHoaDonList] = useState<HoaDonItem[]>([]);

    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
    const years = ['2022', '2023', '2024', '2025', '2026'];

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [tq, hd] = await Promise.all([
                adminDoanhThuService.getTongQuan({
                    month: Number(month),
                    year: Number(year),
                }),
                adminDoanhThuService.getHoaDon({
                    month: Number(month),
                    year: Number(year),
                }),
            ]);
            setTongQuan(tq);
            setHoaDonList(hd);
        } catch (e) {
            console.error('Lỗi khi tải doanh thu:', e);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData]),
    );

    // Tạo bar chart data từ bieuDoTheoNgay
    const maxBarValue = Math.max(...tongQuan.bieuDoTheoNgay.map((d) => d.tong), 1);
    const barData =
        tongQuan.bieuDoTheoNgay.length > 0
            ? tongQuan.bieuDoTheoNgay.slice(0, 7).map((d) => ({
                  label: d.ngay.slice(8, 10),
                  value: d.tong,
                  height: Math.max((d.tong / maxBarValue) * 180, 10),
              }))
            : [
                  { label: 'MON', value: 0, height: 10 },
                  { label: 'TUE', value: 0, height: 10 },
                  { label: 'WED', value: 0, height: 10 },
                  { label: 'THU', value: 0, height: 10 },
                  { label: 'FRI', value: 0, height: 10 },
                  { label: 'SAT', value: 0, height: 10 },
                  { label: 'SUN', value: 0, height: 10 },
              ];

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
                            <Text style={styles.createReportText}>Tạo báo cáo</Text>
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
                            <Text style={styles.dailyText}>DAILY</Text>
                        </View>
                    </View>

                    <View style={styles.barChartContainer}>
                        {barData.map((bar, i) => (
                            <View
                                key={i}
                                style={[
                                    styles.bar,
                                    {
                                        height: bar.height,
                                        backgroundColor: bar.value > 0 ? '#59A2FF' : '#F4F4F5',
                                    },
                                ]}
                            />
                        ))}
                    </View>

                    <View style={styles.dayLabelsRow}>
                        {barData.map((bar, i) => (
                            <Text key={i} style={styles.dayLabel}>{bar.label}</Text>
                        ))}
                    </View>
                </View>

                {/* 5. Invoice List Section */}
                <View style={styles.invoiceSection}>
                    {/*Header chỉ có Tiêu đề bên trái và View All bên phải */}
                    <View style={[styles.listHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                        <Text style={styles.listTitle}>Danh sách hóa đơn</Text>
                        
                        <TouchableOpacity onPress={() => navigation.navigate('InvoiceList')}>
                            <Text style={{ color: '#59A2FF', fontSize: 14, fontWeight: '600' }}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    {/* slice(0, 10) để giới hạn số dòng hiển thị trên Dashboard */}
                    {hoaDonList.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Chưa có hóa đơn nào</Text>
                        </View>
                    ) : (
                        hoaDonList.slice(0, 10).map((hd) => (
                            <InvoiceItem
                                key={hd.maphieuthue}
                                id={hd.maphieuthue}
                                date={new Date(hd.ngaylap).toLocaleDateString('vi-VN')}
                                amount={formatVND(hd.tongtienphieuthue)}
                                status={hd.trangthai}
                                isStaff={isStaff} 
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
        </SafeAreaView>
    );
};

/** Component con hiển thị từng dòng Hóa đơn */
const InvoiceItem = ({ id, date, amount, status, isStaff }: { id: string, date: string, amount: string, status?: string, isStaff?: boolean }) => {
    const navigation = useNavigation<any>();
    const isCompleted = (status ?? '').includes('thanh toán') || (status ?? '').includes('hoàn thành');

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
                
                {/* CHỈ HIỂN THỊ NÚT CHI TIẾT NẾU KHÔNG PHẢI LÀ STAFF */}
                {!isStaff && (
                    <TouchableOpacity 
                        style={styles.detailsBadge} 
                        onPress={() => navigation.navigate('InvoiceDetail', { 
                            invoiceId: id, 
                            flowType: isCompleted ? 'COMPLETED' : 'CHECK_IN',
                            hasEquipment: true, 
                            hasExtraFee: false 
                        })}
                    >
                        <Text style={styles.detailsText}>Chi tiết</Text>
                    </TouchableOpacity>
                )}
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
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#F4F4F5',
    } as ViewStyle,
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '800',
    } as TextStyle,
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40,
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
    invoiceCountBadge: {
        backgroundColor: '#E8F2FF',
        borderRadius: 9999,
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
    invoiceCountText: {
        color: '#005CA9',
        fontSize: 14,
        fontFamily: 'Lexend',
        fontWeight: '700',
    },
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
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 30,
    },
    emptyText: {
        fontSize: 14,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '500',
        color: '#94A3B8',
    },
});

export default AdminVenue;