import React, { useState, useEffect, useCallback } from 'react';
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
    ActivityIndicator,
    Alert,
    ViewStyle,
    TextStyle,
    ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { managerSanService } from '../../services/manager/san.service';
import { loaiTheThaoService, LoaiTheThao } from '../../services/admin/loai.service';

const STATUS_OPTIONS = ['Hoạt động', 'Bảo trì', 'Tạm đóng'];

/** Tách 1 khoảng giờ thành các khung 1 giờ: 07:00-09:00 -> [07:00-08:00, 08:00-09:00] */
const expandHourlySlots = (start: string, end: string, giathue: number) => {
    const toMin = (s: string) => {
        const m = s.match(/^(\d{1,2}):(\d{2})$/);
        if (!m) return NaN;
        return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    };
    const toStr = (mins: number) =>
        `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    const s = toMin(start);
    const e = toMin(end);
    if (Number.isNaN(s) || Number.isNaN(e) || e <= s) {
        return [{ giobatdau: start, gioketthuc: end, giathue }];
    }
    const out: { giobatdau: string; gioketthuc: string; giathue: number }[] = [];
    for (let cur = s; cur < e; cur += 60) {
        out.push({ giobatdau: toStr(cur), gioketthuc: toStr(Math.min(cur + 60, e)), giathue });
    }
    return out;
};

const CourtChange: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const courtId = route.params?.courtId as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [hinhanh, setHinhanh] = useState<string | null>(null);
    const [tensan, setTensan] = useState('');
    const [sport, setSport] = useState('');
    const [trangthai, setTrangthai] = useState('Hoạt động');
    const [loaiTTList, setLoaiTTList] = useState<LoaiTheThao[]>([]);
    const [showSportSuggest, setShowSportSuggest] = useState(false);
    const [khungList, setKhungList] = useState<
        { giobatdau: string; gioketthuc: string; giathue: string }[]
    >([]);

    const addSlot = () =>
        setKhungList((prev) => [...prev, { giobatdau: '', gioketthuc: '', giathue: '' }]);
    const removeSlot = (idx: number) =>
        setKhungList((prev) => prev.filter((_, i) => i !== idx));
    const updateSlot = (idx: number, field: 'giobatdau' | 'gioketthuc' | 'giathue', value: string) =>
        setKhungList((prev) => prev.map((k, i) => (i === idx ? { ...k, [field]: value } : k)));

    useEffect(() => {
        (async () => {
            setLoaiTTList(await loaiTheThaoService.getAll());
        })();
    }, []);

    const sportSuggestions = (() => {
        const q = sport.trim().toLowerCase();
        const base = q
            ? loaiTTList.filter((l) => (l.tenloaithethao ?? '').toLowerCase().includes(q))
            : loaiTTList;
        return base.slice(0, 6);
    })();

    useFocusEffect(
        useCallback(() => {
            let active = true;
            (async () => {
                if (!courtId) { setLoading(false); return; }
                setLoading(true);
                const c = await managerSanService.getById(courtId);
                if (active && c) {
                    setHinhanh(c.hinhanh ?? null);
                    setTensan(c.tensan ?? '');
                    setSport(c.tenloaithethao ?? '');
                    setTrangthai(c.trangthai ?? 'Hoạt động');
                    const sortedKhung = [...(c.khunggio ?? [])].sort((a, b) => {
                        const timeA = String(a.giobatdau || '');
                        const timeB = String(b.giobatdau || '');
                        return timeA.localeCompare(timeB);
                    });

                    setKhungList(
                        sortedKhung.map((kg) => ({
                            giobatdau: kg.giobatdau ? String(kg.giobatdau).slice(0, 5) : '',
                            gioketthuc: kg.gioketthuc ? String(kg.gioketthuc).slice(0, 5) : '',
                            giathue: kg.giathue != null ? String(kg.giathue) : '',
                        })),
                    );
                }
                if (active) setLoading(false);
            })();
            return () => { active = false; };
        }, [courtId]),
    );

    const handleSave = async () => {
        if (!tensan.trim()) {
            Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sân.');
            return;
        }
        const danhSachKhungGio = khungList
            .filter((k) => k.giobatdau.trim() && k.gioketthuc.trim())
            .flatMap((k) =>
                expandHourlySlots(k.giobatdau.trim(), k.gioketthuc.trim(), Number(k.giathue) || 0),
            );
        // Đơn giá hiển thị = giá thấp nhất trong các khung giờ (để danh sách hiện được giá)
        const giaList = danhSachKhungGio.map((k) => k.giathue).filter((g) => g > 0);
        const dongiathuesan = giaList.length ? Math.min(...giaList) : undefined;
        setSaving(true);
        const ok = await managerSanService.update(
            courtId,
            {
                tensan: tensan.trim(),
                tenloaithethao: sport.trim() || undefined,
                trangthai,
                dongiathuesan,
            },
            danhSachKhungGio,
        );
        setSaving(false);
        if (ok) {
            Alert.alert('Thành công', 'Đã cập nhật thông tin sân.', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } else {
            Alert.alert('Lỗi', 'Không thể cập nhật sân.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Icon name="chevron-left" size={26} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>SỬA THÔNG TIN SÂN CON</Text>
                <View style={{ width: 40 }} />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Ảnh sân (chỉ hiển thị) */}
                    <View style={styles.courtCard}>
                        <Image source={{ uri: hinhanh || 'https://placehold.co/350x192' }} style={styles.courtImg} />
                    </View>

                    {/* Form */}
                    <View style={styles.formCard}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Tên sân</Text>
                            <TextInput
                                style={styles.input}
                                value={tensan}
                                onChangeText={setTensan}
                                placeholder="Ví dụ: Sân Pickleball 1"
                                placeholderTextColor="#717783"
                            />
                        </View>

                        <View style={[styles.inputGroup, { zIndex: 10 }]}>
                            <Text style={styles.label}>Loại thể thao</Text>
                            <TextInput
                                style={styles.input}
                                value={sport}
                                onChangeText={(t) => { setSport(t); setShowSportSuggest(true); }}
                                onFocus={() => setShowSportSuggest(true)}
                                placeholder="Gõ hoặc chọn loại thể thao..."
                                placeholderTextColor="#717783"
                            />
                            {showSportSuggest && sportSuggestions.length > 0 && (
                                <View style={styles.suggestBox}>
                                    {sportSuggestions.map((l) => (
                                        <TouchableOpacity
                                            key={l.maloaithethao}
                                            style={styles.suggestItem}
                                            onPress={() => { setSport(l.tenloaithethao); setShowSportSuggest(false); }}
                                        >
                                            <Text style={styles.suggestText}>{l.tenloaithethao}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Trạng thái</Text>
                            <View style={styles.chipRow}>
                                {STATUS_OPTIONS.map((s) => (
                                    <TouchableOpacity
                                        key={s}
                                        style={[styles.chip, trangthai === s && styles.chipActive]}
                                        onPress={() => setTrangthai(s)}
                                    >
                                        <Text style={[styles.chipText, trangthai === s && styles.chipTextActive]}>{s}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Khung giờ & giá */}
                    <View style={styles.slotHeader}>
                        <Text style={styles.slotSectionTitle}>Khung giờ & giá</Text>
                        <TouchableOpacity style={styles.addSlotBtn} onPress={addSlot} activeOpacity={0.8}>
                            <Icon name="plus" size={14} color="white" />
                            <Text style={styles.addSlotText}>Thêm khung giờ</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.slotHint}>Khoảng nhiều giờ (vd 07:00–09:00) sẽ tự tách thành các khung 1 giờ.</Text>

                    {khungList.length === 0 ? (
                        <Text style={styles.slotEmpty}>Chưa có khung giờ. Nhấn "Thêm khung giờ" để thêm.</Text>
                    ) : (
                        khungList.map((kg, idx) => (
                            <View key={idx} style={styles.slotCard}>
                                <View style={styles.slotRow}>
                                    <View style={styles.slotCol}>
                                        <Text style={styles.slotLabel}>Bắt đầu</Text>
                                        <TextInput
                                            style={styles.slotInput}
                                            value={kg.giobatdau}
                                            onChangeText={(t) => updateSlot(idx, 'giobatdau', t)}
                                            placeholder="07:00"
                                            placeholderTextColor="#9AA0AC"
                                        />
                                    </View>
                                    <View style={styles.slotCol}>
                                        <Text style={styles.slotLabel}>Kết thúc</Text>
                                        <TextInput
                                            style={styles.slotInput}
                                            value={kg.gioketthuc}
                                            onChangeText={(t) => updateSlot(idx, 'gioketthuc', t)}
                                            placeholder="08:00"
                                            placeholderTextColor="#9AA0AC"
                                        />
                                    </View>
                                    <TouchableOpacity style={styles.removeBtn} onPress={() => removeSlot(idx)}>
                                        <Icon name="trash-2" size={18} color="#BA1A1A" />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.slotLabel}>Giá thuê (VND)</Text>
                                <TextInput
                                    style={styles.slotInput}
                                    value={kg.giathue}
                                    onChangeText={(t) => updateSlot(idx, 'giathue', t.replace(/[^0-9]/g, ''))}
                                    placeholder="150000"
                                    placeholderTextColor="#9AA0AC"
                                    keyboardType="numeric"
                                />
                            </View>
                        ))
                    )}

                    {/* Nút */}
                    <View style={styles.bottomActions}>
                        <TouchableOpacity
                            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                            onPress={handleSave}
                            disabled={saving}
                        >
                            {saving ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={styles.saveBtnText}>LƯU THÔNG TIN</Text>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
                            <Text style={styles.cancelBtnText}>HỦY</Text>
                        </TouchableOpacity>
                    </View>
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
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
            android: { elevation: 4 },
        }),
    } as ViewStyle,
    headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700' } as TextStyle,
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },

    courtCard: { backgroundColor: 'white', borderRadius: 20, overflow: 'hidden', marginBottom: 24, elevation: 2 },
    courtImg: { width: '100%', height: 160 } as ImageStyle,

    formCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, gap: 20 },
    inputGroup: { gap: 6 },
    label: { fontSize: 14, fontFamily: 'Lexend', fontWeight: '700', color: '#414752' } as TextStyle,
    input: {
        backgroundColor: '#F4F4F5',
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 48,
        fontSize: 14,
        fontFamily: 'Lexend',
        color: '#191C21',
    },
    suggestBox: {
        marginTop: 6,
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E0E2EA',
        overflow: 'hidden',
    },
    suggestItem: {
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    suggestText: { fontSize: 14, color: '#1A1C1E', fontWeight: '600', fontFamily: 'Lexend' },
    slotHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 12,
    },
    slotSectionTitle: { fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', color: '#2D2F2F' },
    addSlotBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#005FAF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
    },
    addSlotText: { color: 'white', fontWeight: '700', fontSize: 12, fontFamily: 'Lexend' },
    slotEmpty: { fontSize: 13, color: '#717783', fontFamily: 'Lexend', textAlign: 'center', marginVertical: 16 },
    slotHint: { fontSize: 12, color: '#94A3B8', fontFamily: 'Lexend', marginBottom: 12, fontStyle: 'italic' },
    slotCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    slotRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
    slotCol: { flex: 1, gap: 4 },
    slotLabel: { fontSize: 11, fontFamily: 'Lexend', fontWeight: '700', color: '#6B7280' },
    slotInput: {
        backgroundColor: '#F4F4F5',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        fontSize: 14,
        fontFamily: 'Lexend',
        color: '#191C21',
    },
    removeBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFE1E1',
        borderRadius: 12,
    },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    chipActive: { backgroundColor: '#005FAF', borderColor: '#005FAF' },
    chipText: { fontSize: 14, fontFamily: 'Lexend', color: '#414752', fontWeight: '500' },
    chipTextActive: { color: 'white', fontWeight: '700' },

    bottomActions: { marginTop: 32, gap: 12 },
    saveBtn: { height: 48, backgroundColor: '#005FAF', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    saveBtnText: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
    cancelBtn: { height: 48, backgroundColor: '#C1C6D4', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    cancelBtnText: { color: '#2D2F2F', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
});

export default CourtChange;
