import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
    StatusBar,
    Alert,
    Modal,
    FlatList,
    Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { loaiDungCuService, loaiTheThaoService, LoaiTheThao } from '../../services/superadmin/loai.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const AdminSportEquipAdd = () => {
  const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [equipName, setEquipName] = useState('');
    const [phanbiet, setPhanbiet] = useState(true); // true = phân biệt từng cái, false = gộp số lượng
    const [ttList, setTtList] = useState<LoaiTheThao[]>([]);
    const [maTT, setMaTT] = useState<string>('');
    const [showTTModal, setShowTTModal] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loaiTheThaoService.getAll().then(setTtList).catch(() => {});
    }, []);

    const selectedTTName = ttList.find(t => t.maloaithethao === maTT)?.tenloaithethao;

    const handleSave = async () => {
        if (!equipName.trim()) {
            Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên loại dụng cụ.');
            return;
        }
        if (!maTT) {
            Alert.alert('Thiếu thông tin', 'Vui lòng chọn loại thể thao.');
            return;
        }
        try {
            setSaving(true);
            const ok = await loaiDungCuService.create({
                tenloaidc: equipName.trim(),
                maloaithethao: maTT,
                phanbiet,
            });
            if (ok) {
                Alert.alert('Thành công', 'Thêm loại dụng cụ thành công!', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            } else {
                Alert.alert('Lỗi', 'Không thể thêm loại dụng cụ.');
            }
        } catch {
            Alert.alert('Lỗi', 'Có lỗi xảy ra.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <SuperAdminHeader title="THÊM LOẠI DỤNG CỤ" />

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    {/* Input Form Card */}
                    <View style={styles.formCard}>
                        {/* Tên loại dụng cụ */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>TÊN LOẠI DỤNG CỤ</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: Bóng đá"
                                    placeholderTextColor="#717783"
                                    value={equipName}
                                    onChangeText={setEquipName}
                                />
                            </View>
                        </View>

                        {/* Loại thể thao (dropdown) */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>LOẠI THỂ THAO</Text>
                            <TouchableOpacity
                                style={styles.selector}
                                activeOpacity={0.7}
                                onPress={() => setShowTTModal(true)}>
                                <Text style={selectedTTName ? styles.selectorValue : styles.selectorPlaceholder}>
                                    {selectedTTName ?? 'Chọn loại thể thao'}
                                </Text>
                                <Icon name="chevron-down" size={18} color="#717783" />
                            </TouchableOpacity>
                        </View>

                        {/* Phân biệt từng cái */}
                        <TouchableOpacity
                            style={styles.checkRow}
                            activeOpacity={0.7}
                            onPress={() => setPhanbiet(v => !v)}>
                            <View style={[styles.checkbox, phanbiet && styles.checkboxChecked]}>
                                {phanbiet && <Icon name="check" size={14} color="#fff" />}
                            </View>
                            <View style={styles.checkTextWrap}>
                                <Text style={styles.checkLabel}>Phân biệt từng cái</Text>
                                <Text style={styles.checkHint}>
                                    Bật: mỗi lần nhập tạo từng dòng riêng (vd: vợt). Tắt: gộp số lượng vào 1 dòng (vd: bóng).
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionContainer}>
                        {/* Nút Lưu */}
                        <TouchableOpacity
                            style={[styles.saveButton, saving && { opacity: 0.7 }]}
                            onPress={handleSave}
                            activeOpacity={0.8}
                            disabled={saving}
                        >
                        <Text style={styles.saveButtonText}>{saving ? 'ĐANG LƯU...' : 'LƯU LOẠI DỤNG CỤ'}</Text>
                        </TouchableOpacity>

                        {/* Nút Hủy */}
                        <TouchableOpacity 
                            style={styles.cancelButton} 
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelButtonText}>HỦY</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Modal chọn loại thể thao */}
            <Modal
                visible={showTTModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowTTModal(false)}>
                <Pressable style={styles.modalBackdrop} onPress={() => setShowTTModal(false)}>
                    <Pressable style={styles.modalCard} onPress={() => undefined}>
                        <Text style={styles.modalTitle}>Chọn loại thể thao</Text>
                        <FlatList
                            data={ttList}
                            keyExtractor={item => item.maloaithethao}
                            style={styles.modalList}
                            renderItem={({ item }) => (
                                <Pressable
                                    style={styles.modalOption}
                                    onPress={() => {
                                        setMaTT(item.maloaithethao);
                                        setShowTTModal(false);
                                    }}>
                                    <Text style={styles.modalOptionText}>{item.tenloaithethao}</Text>
                                    {maTT === item.maloaithethao && (
                                        <Icon name="check" size={18} color="#005CA9" />
                                    )}
                                </Pressable>
                            )}
                            ListEmptyComponent={
                                <Text style={styles.modalEmpty}>Chưa có loại thể thao nào.</Text>
                            }
                        />
                        <Pressable style={styles.modalCancelButton} onPress={() => setShowTTModal(false)}>
                            <Text style={styles.modalCancelButtonText}>Đóng</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F4F4F5',
    },
    flex: {
        flex: 1,
    },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: 'center',
        marginRight: 40,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '600',
        lineHeight: 28,
    },
    content: {
        paddingTop: 32,
        paddingHorizontal: 20,
        gap: 25,
    },
    formCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        gap: 24,
        borderWidth: 1,
        borderColor: '#F9FAFB',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 12,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    inputGroup: {
        gap: 4,
    },
    label: {
        color: '#414752',
        fontSize: 12,
        fontFamily: 'Lexend',
        fontWeight: '600',
        lineHeight: 16,
        letterSpacing: 0.6,
    },
    inputWrapper: {
        backgroundColor: '#F4F4F5',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === 'ios' ? 13 : 8,
    },
    input: {
        fontSize: 14,
        fontFamily: 'Lexend',
        fontWeight: '400',
        color: '#1A1C1E',
    },
    checkRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#C1C6D4',
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkboxChecked: {
        backgroundColor: '#005CA9',
        borderColor: '#005CA9',
    },
    checkTextWrap: { flex: 1 },
    checkLabel: {
        fontSize: 14,
        fontFamily: 'Lexend',
        fontWeight: '700',
        color: '#1A1C1E',
    },
    checkHint: {
        fontSize: 12,
        fontFamily: 'Lexend',
        color: '#717783',
        marginTop: 2,
    },
    selector: {
        backgroundColor: '#F4F4F5',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectorValue: { color: '#1A1C1E', fontSize: 14, fontFamily: 'Lexend' },
    selectorPlaceholder: { color: '#717783', fontSize: 14, fontFamily: 'Lexend' },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    modalCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        maxHeight: '70%',
        padding: 16,
    },
    modalTitle: { color: '#1f2937', fontSize: 18, fontWeight: '700', marginBottom: 12 },
    modalList: { maxHeight: 360 },
    modalOption: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eef1f5',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    modalOptionText: { color: '#1f2937', fontSize: 14 },
    modalEmpty: { color: '#717783', textAlign: 'center', paddingVertical: 16 },
    modalCancelButton: {
        marginTop: 12,
        alignSelf: 'flex-end',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#eef1f5',
    },
    modalCancelButtonText: { color: '#1f2937', fontWeight: '700' },
    actionContainer: {
        gap: 16,
        alignItems: 'center',
    },
    saveButton: {
        width: '100%',
        height: 42,
        backgroundColor: '#005CA9',
        borderRadius: 9999,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    iconSquare: {
        position: 'absolute',
        left: 20,
        width: 23,
        height: 26,
        backgroundColor: 'white',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButtonText: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cancelButton: {
        width: '100%',
        height: 42,
        backgroundColor: 'rgba(193, 198, 212, 0.84)',
        borderRadius: 9999,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#2D2F2F',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});

export default AdminSportEquipAdd;