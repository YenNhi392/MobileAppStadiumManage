import React, { useState, useCallback } from 'react';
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
    FlatList,
    ViewStyle,
    TextStyle,
    ImageStyle,
    ActivityIndicator,
    Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect, NavigationProp } from '@react-navigation/native';
import { sanService } from '../../services/superadmin/san.service';

const { width } = Dimensions.get('window');

const BranchCourtDetail: React.FC = () => {
    const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
    const route = useRoute<any>();
    const courtId = route.params?.courtId;
    const [loading, setLoading] = useState(true);
    const [court, setCourt] = useState<any>(null);

    // Dynamic dates generation (Today + 5 next days)
    const generateDates = () => {
        const result = [];
        const now = new Date();
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        
        for (let i = 0; i < 6; i++) {
            const date = new Date();
            date.setDate(now.getDate() + i);
            const dateStr = date.getDate().toString();
            result.push({
                id: dateStr,
                day: i === 0 ? 'Hôm nay' : days[date.getDay()],
                date: dateStr,
                fullDate: date
            });
        }
        return result;
    };

    const dates = generateDates();
    const [selectedDate, setSelectedDate] = useState(dates[0].id);

    const getMonthLabel = () => {
        const now = new Date();
        return `Tháng ${now.getMonth() + 1} năm ${now.getFullYear()}`;
    };

    useFocusEffect(
        useCallback(() => {
            if (!courtId) {
                Alert.alert('Lỗi', 'Không tìm thấy ID sân.');
                navigation.goBack();
                return;
            }

            let active = true;
            (async () => {
                try {
                    setLoading(true);
                    const data = await sanService.getById(courtId);
                    if (active) setCourt(data);
                } catch (error) {
                    console.error('Error fetching court detail:', error);
                } finally {
                    if (active) setLoading(false);
                }
            })();
            return () => { active = false; };
        }, [courtId, navigation])
    );

    const handleDelete = () => {
        Alert.alert('Xác nhận xóa', `Xóa sân "${court?.tensan}"?`, [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa', style: 'destructive',
                onPress: async () => {
                    const ok = await sanService.remove(courtId);
                    if (ok) navigation.goBack();
                    else Alert.alert('Lỗi', 'Không thể xóa sân.');
                },
            },
        ]);
    };

    // Khung giờ từ API hoặc mặc định
    const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');
    const timeSlots = (court?.khunggio && court.khunggio.length > 0)
        ? court.khunggio.map((kg: any) => ({
            time: `${fmtGio(kg.giobatdau)}${kg.gioketthuc ? ' - ' + fmtGio(kg.gioketthuc) : ''}`,
            price: `${Number(kg.giathue ?? court?.dongiathuesan ?? 0).toLocaleString()}đ`,
        }))
        : [
            { time: '07:00', price: '150.000đ' }, { time: '08:00', price: '150.000đ' },
            { time: '09:00', price: '150.000đ' }, { time: '10:00', price: '150.000đ' },
            { time: '11:00', price: '150.000đ' }, { time: '12:00', price: '150.000đ' },
            { time: '13:00', price: '150.000đ' }, { time: '14:00', price: '150.000đ' },
            { time: '15:00', price: '150.000đ' }, { time: '16:00', price: '150.000đ' },
        ];

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Header Bar */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <Icon name="arrow-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>CHI TIẾT SÂN CON</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* 2. Card Thông tin sân */}
                {loading ? (
                    <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
                ) : (
                    <>
                    <View style={styles.courtCard}>
                        <Image
                            source={{ uri: court?.hinhanh || 'https://placehold.co/600x340' }}
                            style={styles.courtImg}
                        />
                        <View style={styles.courtInfo}>
                            <Text style={styles.courtName}>{court?.tensan || 'Sân'}</Text>
                            <View style={styles.tagRow}>
                                <View style={styles.tag}>
                                    <Icon name="activity" size={12} color="#414752" />
                                    <Text style={styles.tagText}>{court?.tenloaithethao || 'Chung'}</Text>
                                </View>
                                {court?.mota && (
                                    <View style={styles.tag}>
                                        <Icon name="maximize" size={12} color="#414752" />
                                        <Text style={styles.tagText}>{court.mota}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>

                {/* 3. Chọn ngày (Horizontal Scroll) */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Chọn ngày</Text>
                    <Text style={styles.monthLabel}>{getMonthLabel()}</Text>
                </View>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={dates}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.dateList}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.dateCard, item.id === selectedDate && styles.dateCardActive]}
                            onPress={() => setSelectedDate(item.id)}
                        >
                            <Text style={[styles.dateDay, item.id === selectedDate && styles.textWhite]}>
                                {item.day}
                            </Text>
                            <Text style={[styles.dateNumber, item.id === selectedDate && styles.textWhite]}>
                                {item.date}
                            </Text>
                        </TouchableOpacity>
                    )}
                />

                {/* 4. Lịch đặt sân */}
                <Text style={[styles.sectionTitle, { marginTop: 32, marginBottom: 16 }]}>Lịch đặt sân</Text>
                <View style={styles.timeGrid}>
                    {timeSlots.map((slot: { time: string; price: string }, index: number) => (
                        <View key={index} style={styles.timeSlotCard}>
                            <Text style={styles.timeText}>{slot.time}</Text>
                            <Text style={styles.priceText}>{slot.price}</Text>
                        </View>
                    ))}
                </View>

                {/* 5. Nhóm nút điều khiển ở cuối */}
                <View style={styles.buttonGroup}>
                    <TouchableOpacity style={styles.editBtn} activeOpacity={0.8}
                        onPress={() => navigation.navigate('BranchCourtChange', { courtId })}>
                        <Icon name="edit-3" size={20} color="white" />
                        <Text style={styles.btnText}>SỬA THÔNG TIN</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.8}
                        onPress={handleDelete}>
                        <Icon name="trash-2" size={20} color="white" />
                        <Text style={styles.btnText}>XÓA SÂN CON</Text>
                    </TouchableOpacity>
                </View>
                </>
                )}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F4F4F5' },
    header: {
        paddingTop: 50,
        height: 110,
        backgroundColor: '#59A2FF',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        ...Platform.select({ ios: { shadowOpacity: 0.1 }, android: { elevation: 4 } }),
    } as ViewStyle,
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,

    scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

    // Court Card
    courtCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 24,
        ...Platform.select({ ios: { shadowOpacity: 0.05 }, android: { elevation: 2 } }),
    } as ViewStyle,
    courtImg: { width: '100%', height: 192, resizeMode: 'cover' } as ImageStyle,
    courtInfo: { padding: 16, gap: 8 },
    courtName: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
    tagRow: { flexDirection: 'row', gap: 12 },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#F2F3FB',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 9999
    },
    tagText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '500', color: '#414752' } as TextStyle,

    // Date Selector
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
    sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
    monthLabel: { fontSize: 14, fontFamily: 'Be Vietnam Pro', color: '#005CA9', fontWeight: '500' } as TextStyle,
    dateList: { gap: 16, paddingRight: 20 },
    dateCard: {
        width: 80,
        height: 83,
        backgroundColor: 'white',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4,
    } as ViewStyle,
    dateCardActive: { backgroundColor: '#3B82F6' },
    dateDay: { fontSize: 10, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#A3A3A3', textTransform: 'uppercase' },
    dateNumber: { fontSize: 24, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' },
    textWhite: { color: 'white' },

    // Time Grid
    timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
    timeSlotCard: {
        width: (width - 52) / 2, // Chia đôi màn hình trừ padding
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#C1C6D4',
        gap: 4,
    } as ViewStyle,
    timeText: { fontSize: 20, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
    priceText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', color: '#59A2FF' } as TextStyle,

    // Buttons
    buttonGroup: { marginTop: 40, gap: 12 },
    editBtn: {
        flexDirection: 'row',
        height: 48,
        backgroundColor: '#005FAF',
        borderRadius: 9999,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    } as ViewStyle,
    deleteBtn: {
        flexDirection: 'row',
        height: 48,
        backgroundColor: '#BA1A1A',
        borderRadius: 9999,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    } as ViewStyle,
    btnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', letterSpacing: 0.5 },
});

export default BranchCourtDetail;