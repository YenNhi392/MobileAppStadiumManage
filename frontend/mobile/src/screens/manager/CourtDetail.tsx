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
    ActivityIndicator,
    Alert,
    ViewStyle,
    TextStyle,
    ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { managerSanService, SanRecord } from '../../services/manager/san.service';
import { getAuthSession } from '../../services/auth-session';

const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');
const fmtVND = (n?: number | null) => `${Number(n ?? 0).toLocaleString('vi-VN')}đ`;

const ManagerCourtDetail: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const session = getAuthSession();
    const isStaff = session?.role === 'staff';
    const courtId = route.params?.courtId as string;
    const [court, setCourt] = useState<SanRecord | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!courtId) { setLoading(false); return; }
        setLoading(true);
        setCourt(await managerSanService.getById(courtId));
        setLoading(false);
    }, [courtId]);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData]),
    );

    const handleDelete = () => {
        Alert.alert('Xóa sân con', 'Bạn có chắc muốn xóa sân con này?', [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa',
                style: 'destructive',
                onPress: async () => {
                    const ok = await managerSanService.remove(courtId);
                    if (ok) navigation.goBack();
                    else Alert.alert('Lỗi', 'Không thể xóa sân (có thể đã có lịch đặt / phiếu thuê liên quan).');
                },
            },
        ]);
    };

    const khung = [...(court?.khunggio ?? [])].sort((a, b) => {
        const timeA = String(a.giobatdau || '');
        const timeB = String(b.giobatdau || '');
        return timeA.localeCompare(timeB);
    });

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
                    <Icon name="chevron-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>CHI TIẾT SÂN CON</Text>
                <View style={{ width: 40 }} />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
            ) : !court ? (
                <View style={styles.emptyContainer}>
                    <Icon name="inbox" size={48} color="#C1C6D4" />
                    <Text style={styles.emptyText}>Không tìm thấy sân con</Text>
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Card thông tin sân */}
                    <View style={styles.courtCard}>
                        <Image
                            source={{ uri: court.hinhanh || 'https://placehold.co/600x340' }}
                            style={styles.courtImg}
                        />
                        <View style={styles.courtInfo}>
                            <Text style={styles.courtName}>{court.tensan}</Text>
                            <View style={styles.tagRow}>
                                <View style={styles.tag}>
                                    <Icon name="activity" size={12} color="#414752" />
                                    <Text style={styles.tagText}>{court.tenloaithethao || 'Chưa phân loại'}</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Icon name="dollar-sign" size={12} color="#414752" />
                                    <Text style={styles.tagText}>{fmtVND(court.dongiathuesan)}/giờ</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Icon name="info" size={12} color="#414752" />
                                    <Text style={styles.tagText}>{court.trangthai || '—'}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Khung giờ & giá */}
                    <Text style={[styles.sectionTitle, { marginBottom: 16 }]}>Khung giờ & giá thuê</Text>
                    {khung.length === 0 ? (
                        <Text style={styles.emptySlot}>Sân chưa có khung giờ riêng. Áp dụng giá mặc định {fmtVND(court.dongiathuesan)}/giờ.</Text>
                    ) : (
                        <View style={styles.timeGrid}>
                            {khung.map((slot, index) => (
                                <View key={slot.makhunggio ?? index} style={styles.timeSlotCard}>
                                    <Text style={styles.timeText}>
                                        {fmtGio(slot.giobatdau)} - {fmtGio(slot.gioketthuc)}
                                    </Text>
                                    <Text style={styles.priceText}>{fmtVND(slot.giathue)}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Nút điều khiển */}
                    {!isStaff ? (
                        // CỤM NÚT CHO QUẢN LÝ
                        <View style={styles.buttonGroup}>
                            <TouchableOpacity
                                style={styles.editBtn}
                                activeOpacity={0.8}
                                onPress={() => navigation.navigate('CourtChange', { courtId })}
                            >
                                <Icon name="edit-3" size={20} color="white" />
                                <Text style={styles.btnText}>SỬA THÔNG TIN</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.8} onPress={handleDelete}>
                                <Icon name="trash-2" size={20} color="white" />
                                <Text style={styles.btnText}>XÓA SÂN CON</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        // NÚT TRỞ VỀ DÀNH RIÊNG CHO STAFF
                        <View style={styles.buttonGroup}>
                            <TouchableOpacity 
                                style={styles.staffBackBtn} 
                                activeOpacity={0.8} 
                                onPress={() => navigation.goBack()}
                            >
                                <Text style={styles.staffBackBtnText}>TRỞ VỀ</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            )}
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
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#F2F3FB',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 9999,
    },
    tagText: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '500', color: '#414752' } as TextStyle,

    sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
    emptySlot: { fontSize: 14, color: '#717783', fontFamily: 'Lexend', marginBottom: 8 },

    // Time Grid
    timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
    timeSlotCard: {
        width: '48%',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#C1C6D4',
        gap: 4,
    } as ViewStyle,
    timeText: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', color: '#191C21' } as TextStyle,
    priceText: { fontSize: 13, fontFamily: 'Lexend', fontWeight: '700', color: '#59A2FF' } as TextStyle,

    // Empty
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
    emptyText: { fontSize: 16, fontFamily: 'Lexend', fontWeight: '500', color: '#94A3B8' },

    // Buttons
    buttonGroup: { marginTop: 32, gap: 12 },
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
    
    staffBackBtn: {
        backgroundColor: '#D2D5DC', // Màu nền xám xanh giống Figma
        paddingVertical: 14,
        borderRadius: 25, // Bo góc tròn
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%', // Nút kéo dài full ngang
        marginTop: 10,
    },
    staffBackBtnText: {
        color: '#414752', // Màu chữ xám đậm
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase', // Tự động in hoa
        letterSpacing: 0.5,
    },
});

export default ManagerCourtDetail;
