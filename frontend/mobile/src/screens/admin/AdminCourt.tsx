import React, { useState } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';


const AreaCourt: React.FC = () => {
    const [search, setSearch] = useState('');
    const navigation = useNavigation<any>();

    // Dữ liệu mẫu danh sách sân (Giữ nguyên từ thiết kế của bạn)
    const courtList = [
        { id: 1, name: 'Sân Pickleball 1', type: 'Pickleball • 20m x 10m', status: 'Hoạt động', color: '#4D9A53', bg: '#C6FFCA' },
        { id: 2, name: 'Sân Pickleball 2', type: 'Pickleball • 20m x 10m', status: 'Hoạt động', color: '#4D9A53', bg: '#C6FFCA' },
        { id: 3, name: 'Sân Pickleball 3', type: 'Pickleball • 20m x 10m', status: 'Bảo trì', color: '#BA1A1A', bg: '#FFD6D6' },
        { id: 4, name: 'Sân Pickleball 4', type: 'Tennis • Tiêu chuẩn', status: 'Hoạt động', color: '#4D9A53', bg: '#C6FFCA' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header - QUẢN LÝ SÂN CON */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>QUẢN LÝ SÂN CON</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Summary Cards: Tổng số, Hoạt động, Bảo trì */}
                <View style={styles.summaryRow}>
                    <SummaryCard label="TỔNG SỐ" value="12" borderColor="#59A2FF" valueColor="#005FAF" iconName="grid" />
                    <SummaryCard label="HOẠT ĐỘNG" value="10" borderColor="#7CFA85" valueColor="#7CFA85" iconName="check-circle" />
                    <SummaryCard label="BẢO TRÌ" value="2" borderColor="#BA1A1A" valueColor="#BA1A1A" iconName="alert-triangle" />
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
                    />
                </View>

                {/* 4. Filter Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs}>
                    <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                        <Text style={styles.activeTabText}>Tất cả</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.tab}>
                        <Text style={styles.tabText}>Đang hoạt động</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.tab}>
                        <Text style={styles.tabText}>Bảo trì</Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* 5. Danh sách Title & Nút Thêm */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Danh sách</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddCourt')}>
                        <Icon name="plus" size={14} color="white" />
                        <Text style={styles.addBtnText}>THÊM</Text>
                    </TouchableOpacity>
                </View>

                {/* 6. Court List với Khung Ảnh Mới */}
                <View style={styles.listContainer}>
                    {courtList.map((court) => (
                        <TouchableOpacity key={court.id} style={styles.courtCard} onPress={() => navigation.navigate('CourtDetail')}>
                            {/* Khung ảnh sân (Image Frame) */}
                            <View style={styles.imageFrame}>
                                <Image
                                    source={{ uri: 'https://placehold.co/80x80' }}
                                    style={styles.courtImg}
                                />
                            </View>

                            <View style={styles.courtInfo}>
                                <Text style={styles.courtName}>{court.name}</Text>
                                <Text style={styles.courtType}>{court.type}</Text>
                                {/* Badge trạng thái */}
                                <View style={[styles.statusBadge, { backgroundColor: court.bg }]}>
                                    <View style={[styles.statusDot, { backgroundColor: court.color }]} />
                                    <Text style={[styles.statusText, { color: court.color }]}>{court.status}</Text>
                                </View>
                            </View> 
                            <TouchableOpacity>
                                <Icon name="chevron-right" size={20} color="#A1A1AA" />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))}
                </View>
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

    // Styles mới cho Khung ảnh
    imageFrame: {
        width: 80,
        height: 80,
        backgroundColor: '#F1F5F9', // Màu nền khung
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0', // Viền nhẹ cho khung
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
});

export default AreaCourt;