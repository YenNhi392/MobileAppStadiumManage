import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Image,
    Platform,
    Dimensions,
    ViewStyle,
    TextStyle,
    ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const CourtChange: React.FC = () => {
    const navigation = useNavigation();

    // --- 1. Hooks luôn đặt ở đầu ---
    const [selectedDate, setSelectedDate] = useState('12');
    const [activeSlot, setActiveSlot] = useState<string | null>(null);

    // Tạo danh sách giờ từ 07:00 đến 18:00 [cite: 361, 382]
    const hours = Array.from({ length: 12 }, (_, i) => {
        const h = i + 7;
        return h < 10 ? `0${h}:00` : `${h}:00`;
    });

    return (
        <SafeAreaView style={styles.container}>
            {/* Header Bar */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Icon name="chevron-left" size={26} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>SỬA THÔNG TIN SÂN CON</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Card thông tin sân */}
                <View style={styles.courtCard}>
                    <Image source={{ uri: 'https://placehold.co/350x192' }} style={styles.courtImg} />
                    <View style={styles.courtInfoContainer}>
                        <Text style={styles.courtName}>Sân Pickleball 1</Text>
                        <View style={styles.tagRow}>
                            <View style={styles.tag}>
                                <Icon name="activity" size={12} color="#414752" />
                                <Text style={styles.tagText}>Pickleball</Text>
                            </View>
                            <View style={styles.tag}>
                                <Icon name="maximize" size={12} color="#414752" />
                                <Text style={styles.tagText}>10m x 20m</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Chọn ngày */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Chọn ngày</Text>
                    <Text style={styles.monthLabel}>Tháng 10 năm 2023</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateSelector}>
                    {['12', '13', '14', '15', '16', '17'].map((d) => (
                        <TouchableOpacity
                            key={d}
                            style={[styles.dateCard, selectedDate === d && styles.dateCardActive]}
                            onPress={() => setSelectedDate(d)}
                        >
                            <Text style={[styles.dateLabel, selectedDate === d && styles.textWhite]}>
                                {d === '12' ? 'Hôm nay' : 'Thứ...'}
                            </Text>
                            <Text style={[styles.dateNumber, selectedDate === d && styles.textWhite]}>{d}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* 4. PHẦN HƯỚNG DẪN + / - (RentSta đã thêm style đầy đủ) */}
                <View style={styles.guideActionRow}>
                    <View style={styles.guideItem}>
                        <View style={styles.iconCircleSmall}>
                            <Icon name="plus" size={10} color="white" />
                        </View>
                        <Text style={styles.guideText}>THÊM KHUNG GIỜ NÀY</Text>
                    </View>

                    <View style={styles.guideItem}>
                        <View style={styles.iconCircleSmall}>
                            <Icon name="minus" size={10} color="white" />
                        </View>
                        <Text style={styles.guideText}>BỎ GIỜ NÀY</Text>
                    </View>
                </View>

                {/* Lịch đặt sân */}
                <View style={styles.timeGrid}>
                    {hours.map((time) => {
                        const isSelected = activeSlot === time;
                        return (
                            <TouchableOpacity
                                key={time}
                                activeOpacity={0.9}
                                onPress={() => setActiveSlot(isSelected ? null : time)}
                                style={[styles.timeSlot, isSelected && styles.timeSlotActive]}
                            >
                                <View style={styles.slotMainInfo}>
                                    <Text style={[styles.slotTimeText, isSelected && styles.textBlueDark]}>{time}</Text>
                                    <Text style={[styles.slotPriceText, isSelected && styles.textBlueDark]}>
                                        {isSelected ? 'ĐIỀN GIÁ' : '150.000đ'}
                                    </Text>
                                </View>

                                {isSelected && (
                                    <View style={styles.controlRow}>
                                        <TouchableOpacity style={styles.roundBtn}>
                                            <Icon name="minus" size={18} color="white" />
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.roundBtn}>
                                            <Icon name="plus" size={18} color="white" />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Nút cuối trang */}
                <View style={styles.bottomActions}>
                    <TouchableOpacity style={styles.saveBtn}>
                        <Text style={styles.saveBtnText}>LƯU THÔNG TIN</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
                        <Text style={styles.cancelBtnText}>HỦY</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F4F5' },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
            android: { elevation: 4 },
        }),
    } as ViewStyle,
    headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

    courtCard: { backgroundColor: 'white', borderRadius: 20, overflow: 'hidden', marginBottom: 32, elevation: 2 },
    courtImg: { width: '100%', height: 160 } as ImageStyle,
    courtInfoContainer: { padding: 16, gap: 8 },
    courtName: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
    tagRow: { flexDirection: 'row', gap: 12 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F2F3FB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9999 },
    tagText: { fontSize: 12, fontFamily: 'Lexend', color: '#414752' } as TextStyle,

    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
    sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
    monthLabel: { fontSize: 14, color: '#005CA9', fontWeight: '500' },

    dateSelector: { marginBottom: 24 },
    dateCard: { width: 80, height: 83, backgroundColor: 'white', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    dateCardActive: { backgroundColor: '#3B82F6' },
    dateLabel: { fontSize: 10, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#A3A3A3', textTransform: 'uppercase' },
    dateNumber: { fontSize: 24, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' },
    textWhite: { color: 'white' },

    guideActionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginBottom: 16 },
    guideItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    iconCircleSmall: { width: 18, height: 18, backgroundColor: '#59A2FF', borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
    guideText: { fontSize: 10, fontFamily: 'Lexend', color: '#59A2FF', fontWeight: '700' } as TextStyle,

    timeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
    timeSlot: {
        width: (width - 52) / 2,
        minHeight: 80,
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#C1C6D4',
        justifyContent: 'center',
    } as ViewStyle,
    timeSlotActive: {
        backgroundColor: '#C3E4FF',
        borderColor: '#59A2FF',
        minHeight: 140,
    },
    slotMainInfo: { alignItems: 'center', width: '100%' },
    slotTimeText: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
    slotPriceText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', color: '#59A2FF', marginTop: 4 },
    textBlueDark: { color: '#005CA9' },

    controlRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: 'rgba(89, 162, 255, 0.2)'
    },
    roundBtn: { width: 40, height: 40, backgroundColor: '#59A2FF', borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 3 },

    bottomActions: { marginTop: 40, gap: 12 },
    saveBtn: { height: 48, backgroundColor: '#59A2FF', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    saveBtnText: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' },
    cancelBtn: { height: 48, backgroundColor: '#C1C6D4', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    cancelBtnText: { color: '#2D2F2F', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' },
});

export default CourtChange;