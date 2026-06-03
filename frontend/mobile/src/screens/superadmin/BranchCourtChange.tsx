import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    TextInput,
    Platform,
  StatusBar,
  ViewStyle,
    TextStyle,
    ImageStyle,
    ActivityIndicator,
    Alert,
    Modal,
    FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { sanService, KhungGio } from '../../services/superadmin/san.service';
import { loaiTheThaoService, LoaiTheThao } from '../../services/superadmin/loai.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const BranchCourtChange: React.FC = () => {
  const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const courtId = route.params?.courtId;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [court, setCourt] = useState<any>(null);
    const [courtName, setCourtName] = useState('');
    const [sportType, setSportType] = useState('');
    const [slots, setSlots] = useState<KhungGio[]>([]);
    const [sportTypes, setSportTypes] = useState<LoaiTheThao[]>([]);
    const [showSportModal, setShowSportModal] = useState(false);

    useEffect(() => {
        (async () => {
            const list = await loaiTheThaoService.getAll();
            setSportTypes(list);
        })();
    }, []);

    useEffect(() => {
        if (!courtId) return;
        (async () => {
            try {
                setLoading(true);
                const data = await sanService.getById(courtId);
                if (data) {
                    setCourt(data);
                    setCourtName(data.tensan ?? '');
                    setSportType(data.tenloaithethao ?? '');
                    setSlots(
                        (data.khunggio ?? []).map((kg) => ({
                            makhunggio: kg.makhunggio,
                            giobatdau: String(kg.giobatdau ?? '').slice(0, 5),
                            gioketthuc: String(kg.gioketthuc ?? '').slice(0, 5),
                            giathue: Number(kg.giathue ?? 0),
                        })),
                    );
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        })();
    }, [courtId]);

    const updateSlot = (index: number, field: keyof KhungGio, value: string) => {
        setSlots((prev) =>
            prev.map((s, i) =>
                i === index
                    ? {
                          ...s,
                          [field]:
                              field === 'giathue' ? Number(value.replace(/\D/g, '')) || 0 : value,
                      }
                    : s,
            ),
        );
    };

    const addSlot = () =>
        setSlots((prev) => [
            ...prev,
            { giobatdau: '07:00', gioketthuc: '08:00', giathue: 0 },
        ]);

    const removeSlot = (index: number) =>
        setSlots((prev) => prev.filter((_, i) => i !== index));

    const handleSave = async () => {
        if (!courtName.trim()) {
            Alert.alert('Lỗi', 'Vui lòng nhập tên sân.');
            return;
        }
        try {
            setSaving(true);
            const ok = await sanService.update(
                courtId,
                {
                    tensan: courtName.trim(),
                    tenloaithethao: sportType.trim() || undefined,
                },
                slots.map((s) => ({
                    giobatdau: s.giobatdau,
                    gioketthuc: s.gioketthuc,
                    giathue: s.giathue,
                })),
            );
            if (ok) {
                Alert.alert('Thành công', 'Cập nhật thông tin sân thành công!', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            } else {
                Alert.alert('Lỗi', 'Không thể cập nhật thông tin sân.');
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Có lỗi xảy ra khi lưu.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <SuperAdminHeader title="SỬA THÔNG TIN SÂN CON" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.courtCard}>
                    <Image source={{ uri: court?.hinhanh || 'https://placehold.co/350x192' }} style={styles.courtImg} />
                </View>

                <View style={styles.formSection}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Tên sân</Text>
                        <TextInput style={styles.input} value={courtName} onChangeText={setCourtName} placeholder="Tên sân" />
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Loại thể thao</Text>
                        <TouchableOpacity
                            style={styles.selectorInput}
                            onPress={() => setShowSportModal(true)}
                        >
                            <Text style={sportType ? styles.selectorValue : styles.selectorPlaceholder}>
                                {sportType || 'Chọn loại thể thao'}
                            </Text>
                            <Icon name="chevron-down" size={18} color="#717783" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Khung giờ & giá</Text>
                    <TouchableOpacity style={styles.addSlotBtn} onPress={addSlot}>
                        <Icon name="plus" size={14} color="white" />
                        <Text style={styles.addSlotText}>Thêm</Text>
                    </TouchableOpacity>
                </View>

                {slots.length === 0 ? (
                    <Text style={styles.emptyText}>Chưa có khung giờ. Bấm "Thêm" để tạo.</Text>
                ) : (
                    slots.map((s, index) => (
                        <View key={index} style={styles.slotCard}>
                            <View style={styles.slotRow}>
                                <View style={styles.slotCol}>
                                    <Text style={styles.slotLabel}>Bắt đầu</Text>
                                    <TextInput
                                        style={styles.slotInput}
                                        value={s.giobatdau}
                                        onChangeText={(v) => updateSlot(index, 'giobatdau', v)}
                                        placeholder="07:00"
                                    />
                                </View>
                                <View style={styles.slotCol}>
                                    <Text style={styles.slotLabel}>Kết thúc</Text>
                                    <TextInput
                                        style={styles.slotInput}
                                        value={s.gioketthuc}
                                        onChangeText={(v) => updateSlot(index, 'gioketthuc', v)}
                                        placeholder="08:00"
                                    />
                                </View>
                                <TouchableOpacity style={styles.removeBtn} onPress={() => removeSlot(index)}>
                                    <Icon name="trash-2" size={18} color="#BA1A1A" />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.slotLabel}>Giá thuê (VND)</Text>
                            <TextInput
                                style={styles.slotInput}
                                value={String(s.giathue || '')}
                                onChangeText={(v) => updateSlot(index, 'giathue', v)}
                                keyboardType="numeric"
                                placeholder="150000"
                            />
                        </View>
                    ))
                )}

                <View style={styles.bottomActions}>
                    <TouchableOpacity
                        style={[styles.saveBtn, saving && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={saving}
                    >
                        <Text style={styles.saveBtnText}>{saving ? 'ĐANG LƯU...' : 'LƯU THÔNG TIN'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
                        <Text style={styles.cancelBtnText}>HỦY</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                visible={showSportModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowSportModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalBackdrop}
                    activeOpacity={1}
                    onPress={() => setShowSportModal(false)}
                >
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Chọn loại thể thao</Text>
                        <FlatList
                            data={sportTypes}
                            keyExtractor={(item) => item.maloaithethao}
                            style={styles.modalList}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.modalOption}
                                    onPress={() => {
                                        setSportType(item.tenloaithethao);
                                        setShowSportModal(false);
                                    }}
                                >
                                    <Text style={styles.modalOptionText}>{item.tenloaithethao}</Text>
                                    {sportType === item.tenloaithethao && (
                                        <Icon name="check" size={18} color="#005FAF" />
                                    )}
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>Chưa có loại thể thao.</Text>
                            }
                        />
                        <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={() => setShowSportModal(false)}
                        >
                            <Text style={styles.modalCancelButtonText}>Đóng</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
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

    formSection: { backgroundColor: 'white', borderRadius: 16, padding: 16, gap: 16, marginBottom: 24, elevation: 2 },
    inputGroup: { gap: 4 },
    inputLabel: { fontSize: 12, fontFamily: 'Lexend', fontWeight: '700', color: '#414752', letterSpacing: 0.6 },
    input: {
        backgroundColor: '#F4F4F5',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 48,
        fontSize: 14,
        fontFamily: 'Lexend',
        color: '#191C21',
    },

    selectorInput: {
        backgroundColor: '#F4F4F5',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    } as ViewStyle,
    selectorValue: { fontSize: 14, fontFamily: 'Lexend', color: '#191C21' } as TextStyle,
    selectorPlaceholder: { fontSize: 14, fontFamily: 'Lexend', color: '#717783' } as TextStyle,
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        paddingHorizontal: 20,
    } as ViewStyle,
    modalCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        maxHeight: '70%',
        padding: 16,
    } as ViewStyle,
    modalTitle: {
        fontSize: 18,
        fontFamily: 'Lexend',
        fontWeight: '700',
        color: '#1A1C1E',
        marginBottom: 12,
    } as TextStyle,
    modalList: { maxHeight: 360 } as ViewStyle,
    modalOption: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#EEF1F5',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    } as ViewStyle,
    modalOptionText: { fontSize: 14, fontFamily: 'Lexend', color: '#1F2937' } as TextStyle,
    modalCancelButton: {
        marginTop: 12,
        alignSelf: 'flex-end',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#EEF1F5',
    } as ViewStyle,
    modalCancelButtonText: { color: '#1F2937', fontWeight: '700' } as TextStyle,
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: { fontSize: 20, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
    addSlotBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#005FAF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 6,
    },
    addSlotText: { color: 'white', fontWeight: '700', fontSize: 14 },
    emptyText: { textAlign: 'center', color: '#717783', marginVertical: 16 },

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

    bottomActions: { marginTop: 28, gap: 12 },
    saveBtn: { height: 48, backgroundColor: '#005FAF', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    saveBtnText: { color: 'white', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
    cancelBtn: { height: 48, backgroundColor: '#C1C6D4', borderRadius: 9999, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    cancelBtnText: { color: '#2D2F2F', fontSize: 18, fontFamily: 'Lexend', fontWeight: '700', textTransform: 'uppercase' },
});

export default BranchCourtChange;
