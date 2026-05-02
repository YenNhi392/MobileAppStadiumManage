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
import Icon from 'react-native-vector-icons/Feather'; // Sử dụng thư viện icon Feather [cite: 640]
import { useNavigation } from '@react-navigation/native';

const AdminDailyActivity: React.FC = () => {
    const [search, setSearch] = useState('');
    const navigation = useNavigation<any>();

    // Dữ liệu mẫu danh sách hoạt động theo bản thiết kế
    const activityList = [
        { id: 1, court: 'Sân Pickleball 1', customer: 'Tracy Nhi', time: '02:00 - 17:00' },
        { id: 2, court: 'Sân Pickleball 2', customer: 'Bùi Thị Cà Ri', time: '02:00 - 17:00' },
        { id: 3, court: 'Sân Pickleball 3', customer: 'Chối Kho', time: '02:00 - 17:00' },
        { id: 4, court: 'Sân Pickleball 4', customer: 'Trần Thị Ngọc WeeeeWeee', time: '02:00 - 17:00' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header - HOẠT ĐỘNG TRONG NGÀY */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>HOẠT ĐỘNG TRONG NGÀY</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Summary Card: Tổng khách hàng [cite: 684] */}
                <View style={styles.summaryContainer}>
                    <View style={styles.totalCard}>
                        <Text style={styles.totalLabel}>TỔNG KHÁCH HÀNG</Text>
                        <Text style={styles.totalValue}>100</Text>
                    </View>
                </View>

                {/* 3. Search Bar & Filter  */}
                <View style={styles.searchRow}>
                    <View style={styles.searchContainer}>
                        <Icon name="search" size={15} color="#6B7C63" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Tìm kiếm..."
                            placeholderTextColor="#6B7280"
                            value={search}
                            onChangeText={setSearch}
                        />
                        <TouchableOpacity style={styles.filterBtn}>
                            <Icon name="sliders" size={14} color="#005CA9" />
                            <Text style={styles.filterText}>Lọc</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 4. List Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Danh sách</Text>
                </View>

                <View style={styles.listContainer}>
                    {activityList.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.activityCard} onPress={() => (navigation as any).navigate('TempInvoiceDetail')}>
                            {/* Khung ảnh sân [cite: 697] */}
                            <View style={styles.imageFrame}>
                                <Image source={{ uri: 'https://placehold.co/80x80' }} style={styles.courtImg} />
                            </View>

                            <View style={styles.infoContainer}>
                                <Text style={styles.courtName}>{item.court}</Text>
                                <Text style={styles.customerName}>{item.customer}</Text>
                                {/* Time Badge */}
                                <View style={styles.timeBadge}>
                                    <Text style={styles.timeText}>{item.time}</Text>
                                </View>
                            </View>

                            <View style={styles.arrowBg}>
                                <Icon name="chevron-right" size={16} color="#717783" />
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

// --- Styles bám sát mã màu và font chữ từ thiết kế ---
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F9FC' }, // [cite: 650]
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
        fontWeight: '800'
    } as TextStyle, // [cite: 650]

    scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },

    summaryContainer: { alignItems: 'center', marginBottom: 32 },
    totalCard: {
        width: '90%',
        padding: 16,
        backgroundColor: 'white',
        borderRadius: 16,
        alignItems: 'center',
        borderBottomWidth: 4,
        borderBottomColor: '#4D9A53',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05 },
            android: { elevation: 3 },
        }),
    } as ViewStyle,
    totalLabel: {
        color: '#33663D',
        fontSize: 17,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    } as TextStyle,
    totalValue: {
        color: '#1A1C1E',
        fontSize: 32,
        fontFamily: 'Lexend',
        fontWeight: '700',
        marginTop: 4
    } as TextStyle,

    searchRow: { marginBottom: 20 },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 30,
        paddingLeft: 19,
        paddingRight: 16,
        height: 50,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    } as ViewStyle,
    searchIcon: { marginRight: 10 },
    searchInput: {
        flex: 1,
        fontSize: 15,
        fontFamily: 'Plus Jakarta Sans',
        color: '#6B7280'
    } as TextStyle,
    filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    filterText: {
        color: '#005CA9',
        fontSize: 16,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700'
    } as TextStyle,

    sectionHeader: { marginBottom: 10, paddingLeft: 12 },
    sectionTitle: {
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '700',
        color: '#1A1C1E'
    } as TextStyle,

    listContainer: { gap: 10 },
    activityCard: {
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
    } as ViewStyle,
    courtImg: { width: '100%', height: '100%' } as ImageStyle,
    infoContainer: { flex: 1 },
    courtName: {
        fontSize: 16,
        fontFamily: 'Lexend',
        color: 'black',
        fontWeight: '700'
    } as TextStyle,
    customerName: {
        fontSize: 12,
        fontFamily: 'Lexend',
        color: '#94A3B8',
        fontWeight: '500',
        marginVertical: 4,
    } as TextStyle,
    timeBadge: {
        backgroundColor: 'rgba(89, 162, 255, 0.10)',
        borderRadius: 9999,
        paddingHorizontal: 15,
        paddingVertical: 2,
        alignSelf: 'flex-start',
        marginTop: 4,
    } as ViewStyle,
    timeText: {
        color: '#59A2FF',
        fontSize: 12,
        fontFamily: 'Lexend',
        fontWeight: '700'
    } as TextStyle,
    arrowBg: {
        padding: 8,
        backgroundColor: '#F4F4F5',
        borderRadius: 9999,
    } as ViewStyle,
});

export default AdminDailyActivity;