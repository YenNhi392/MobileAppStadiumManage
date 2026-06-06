import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput,
    Image,
    Platform,
    ViewStyle,
    TextStyle,
    ImageStyle,
    ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { managerSanService, SanRecord, SanThongKe } from '../../services/manager/san.service';
import { getAuthSession } from '../../services/auth-session';

const AreaCourt: React.FC = () => {
    const session = getAuthSession();
    const isStaff = session?.role === 'staff';
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'Hoạt động' | 'Bảo trì'>('all');
    const [courtList, setCourtList] = useState<SanRecord[]>([]);
    const [thongKe, setThongKe] = useState<SanThongKe>({ tongSo: 0, hoatDong: 0, baoTri: 0 });
    const navigation = useNavigation<any>();

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [sanList, tk] = await Promise.all([
                managerSanService.getAll({ search: search || undefined }),
                managerSanService.getThongKe(),
            ]);
            setCourtList(sanList);
            setThongKe(tk);
        } catch (e) {
            console.error('Lỗi khi tải danh sách sân:', e);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData]),
    );

    const getStatusInfo = (status?: string | null) => {
        if (status === 'Hoạt động') return { color: '#4D9A53', bg: '#C6FFCA' };
        if (status === 'Bảo trì' || status === 'Tạm đóng') return { color: '#BA1A1A', bg: '#FFD6D6' };
        return { color: '#94A3B8', bg: '#F1F5F9' };
    };

    const filteredList = courtList.filter((court) => {
        if (filter === 'all') return true;
        if (filter === 'Bảo trì') return court.trangthai === 'Bảo trì' || court.trangthai === 'Tạm đóng';
        return court.trangthai === filter;
    });

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header - QUẢN LÝ SÂN CON */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>QUẢN LÝ SÂN CON</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Summary Cards */}
                <View style={styles.summaryRow}>
                    <SummaryCard label="TỔNG SỐ" value={String(thongKe.tongSo)} borderColor="#59A2FF" valueColor="#005FAF" iconName="grid" />
                    <SummaryCard label="HOẠT ĐỘNG" value={String(thongKe.hoatDong)} borderColor="#7CFA85" valueColor="#7CFA85" iconName="check-circle" />
                    <SummaryCard label="BẢO TRÌ" value={String(thongKe.baoTri)} borderColor="#BA1A1A" valueColor="#BA1A1A" iconName="alert-triangle" />
                </View>

                {/* 3. Search Bar */}
                <View style={styles.searchContainer}>
                    <Icon name="search" size={18} color="#94A3B8" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm kiếm sân..."
                        placeholderTextColor="#94A3B8"
                        value={search}
                        onChangeText={setSearch}
                        onSubmitEditing={fetchData}
                    />
                </View>

                {/* 4. Filter Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs}>
                    {(['all', 'Hoạt động', 'Bảo trì'] as const).map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={[styles.tab, filter === f && styles.activeTab]}
                            onPress={() => setFilter(f)}
                        >
                            <Text style={filter === f ? styles.activeTabText : styles.tabText}>
                                {f === 'all' ? 'Tất cả' : f === 'Hoạt động' ? 'Đang hoạt động' : 'Bảo trì'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* 5. Danh sách Title & Nút Thêm */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Danh sách</Text>
                    {!isStaff && (
                        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('CourtAdd')}>
                            <Icon name="plus" size={16} color="white" />
                            <Text style={styles.addBtnText}>THÊM</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* 6. Court List */}
                {loading ? (
                    <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
                ) : filteredList.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Icon name="inbox" size={48} color="#C1C6D4" />
                        <Text style={styles.emptyText}>Chưa có sân nào</Text>
                    </View>
                ) : (
                    <View style={styles.listContainer}>
                        {filteredList.map((court) => {
                            const statusInfo = getStatusInfo(court.trangthai);
                            return (
                                <TouchableOpacity
                                    key={court.masan}
                                    style={styles.courtCard}
                                    onPress={() => navigation.navigate('CourtDetail', { courtId: court.masan })}
                                >
                                    <View style={styles.imageFrame}>
                                        <Image
                                            source={{ uri: court.hinhanh || 'https://placehold.co/80x80' }}
                                            style={styles.courtImg}
                                        />
                                    </View>

                                    <View style={styles.courtInfo}>
                                        <Text style={styles.courtName}>{court.tensan}</Text>
                                        <Text style={styles.courtType}>
                                            {court.tenloaithethao || 'Chưa phân loại'}
                                            {court.dongiathuesan ? ` • ${Number(court.dongiathuesan).toLocaleString('vi-VN')}đ/h` : ''}
                                        </Text>
                                        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
                                            <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
                                            <Text style={[styles.statusText, { color: statusInfo.color }]}>
                                                {court.trangthai || 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity>
                                        <Icon name="chevron-right" size={20} color="#A1A1AA" />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

// --- Component phụ trợ cho các thẻ tóm tắt ---
const SummaryCard = ({ label, value, borderColor, valueColor, iconName }: any) => (
    <View style={[styles.sumCard, { borderTopColor: borderColor }]}>
        <Icon name={iconName} size={18} color={valueColor} />
        <View style={styles.sumTextContainer}>
            <Text style={styles.sumLabel}>{label}</Text>
            <Text style={[styles.sumValue, { color: valueColor }]}>{value}</Text>
        </View>
    </View>
);

// --- Styles ---
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F9FC' },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        justifyContent: 'center',
        alignItems: 'center',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1 },
            android: { elevation: 2 },
        }),
    } as ViewStyle,
    headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
    scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 30 },

    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    sumCard: {
        flex: 1,
        marginHorizontal: 4,
        padding: 16,
        backgroundColor: 'white',
        borderRadius: 20,
        alignItems: 'center',
        borderTopWidth: 4,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06 },
            android: { elevation: 3 },
        }),
    } as ViewStyle,
    sumTextContainer: { alignItems: 'center', marginTop: 4 },
    sumLabel: { fontSize: 10, fontFamily: 'Lexend', color: 'black', textTransform: 'uppercase', fontWeight: '700' } as TextStyle,
    sumValue: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '800' } as TextStyle,

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 30,
        paddingHorizontal: 16,
        height: 50,
        marginBottom: 20,
        borderWidth: 1.5,
        borderColor: '#C1C6D4',
    } as ViewStyle,
    searchIcon: { marginRight: 12 },
    searchInput: { flex: 1, fontSize: 14, fontFamily: 'Lexend', color: 'black' } as TextStyle,

    filterTabs: { flexDirection: 'row', marginBottom: 24 },
    tab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 9999, backgroundColor: 'white', marginRight: 10, borderWidth: 1, borderColor: '#F1F5F9' } as ViewStyle,
    activeTab: { backgroundColor: '#59A2FF', borderColor: '#59A2FF' } as ViewStyle,
    tabText: { color: 'black', fontSize: 15, fontFamily: 'Lexend' } as TextStyle,
    activeTabText: { color: 'white', fontWeight: '600' } as TextStyle,

    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '800', color: '#1A1C1E' } as TextStyle,
    addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#005FAF', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 12 } as ViewStyle,
    addBtnText: { color: 'white', fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', marginLeft: 5, textTransform: 'uppercase' } as TextStyle,

    listContainer: { gap: 16 },
    courtCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F8FAFC',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06 },
            android: { elevation: 2 },
        }),
    } as ViewStyle,

    imageFrame: {
        width: 80,
        height: 80,
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    } as ViewStyle,
    courtImg: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    } as ImageStyle,

    courtInfo: { flex: 1 },
    courtName: { fontSize: 16, fontFamily: 'Lexend', color: 'black', fontWeight: '700' } as TextStyle,
    courtType: { fontSize: 12, fontFamily: 'Lexend', color: '#94A3B8', marginVertical: 4 } as TextStyle,
    statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9999 },
    statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
    statusText: { fontSize: 10, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,

    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        gap: 12,
    },
    emptyText: {
        fontSize: 16,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '500',
        color: '#94A3B8',
    },
});

export default AreaCourt;