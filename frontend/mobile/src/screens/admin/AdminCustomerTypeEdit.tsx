import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    SafeAreaView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { hangKhachHangService } from '../../services/admin/hangkhachhang.service';

const AdminCustomerTypeEdit = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { id } = route.params || {};

    const [name, setName] = useState('');
    const [discount, setDiscount] = useState('');
    const [condition, setCondition] = useState('');
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // 1. Lấy dữ liệu cũ đổ vào form khi vừa vào màn hình
    useEffect(() => {
        const fetchDetail = async () => {
            if (!id) {
                Alert.alert('Lỗi', 'Không tìm thấy ID hạng khách hàng!');
                navigation.goBack();
                return;
            }
            try {
                const data = await hangKhachHangService.getById(id);
                if (data) {
                    setName(data.tenhtv || '');
                    setDiscount(data.tilegiamgia != null ? String(data.tilegiamgia) : '0');
                    // Giả sử service của bạn có trường dieukienchitieu, nếu khác bạn nhớ đổi tên biến nhé
                    setCondition(data.dk_chitieu != null ? String(data.dk_chitieu) : '0');
                }
            } catch (error) {
                Alert.alert('Lỗi', 'Không thể tải thông tin hạng khách hàng.');
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [id]);

    // 2. Hàm xử lý lưu dữ liệu
    const handleSave = async () => {
        // Validation cơ bản
        if (!name.trim()) {
            Alert.alert('Thông báo', 'Vui lòng nhập tên hạng khách hàng!');
            return;
        }

        const discountNum = Number(discount);
        if (isNaN(discountNum) || discountNum < 0 || discountNum > 30) {
            Alert.alert('Thông báo', 'Tỉ lệ giảm giá phải là số từ 0 đến 30!');
            return;
        }

        const conditionNum = Number(condition);
        if (isNaN(conditionNum) || conditionNum < 0) {
            Alert.alert('Thông báo', 'Điều kiện chi tiêu không hợp lệ!');
            return;
        }

        setSaving(true);
        try {
            // Cập nhật lên Database
            const success = await hangKhachHangService.update(id, {
                tenhtv: name,
                tilegiamgia: discountNum,
                dk_chitieu: conditionNum
            });

            if (success) {
                Alert.alert('Thành công', 'Đã cập nhật hạng khách hàng!', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            } else {
                Alert.alert('Lỗi', 'Cập nhật thất bại, vui lòng thử lại.');
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Đã xảy ra lỗi trong quá trình lưu.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Icon name="arrow-left" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>SỬA HẠNG KHÁCH HÀNG</Text>
                    <View style={{ width: 40 }} />
                </View>
                <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 60 }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* Header giống hệt thiết kế */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Icon name="arrow-left" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>SỬA HẠNG KHÁCH HÀNG</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Thẻ chứa Form */}
                    <View style={styles.formCard}>
                        
                        <Text style={styles.label}>TÊN HẠNG KHÁCH HÀNG</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ví dụ: Hạng Vàng"
                            placeholderTextColor="#9CA3AF"
                            value={name}
                            onChangeText={setName}
                        />

                        <Text style={styles.label}>TỈ LỆ GIẢM GIÁ (%)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ví dụ: 5 hoặc 10"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            value={discount}
                            onChangeText={(text) => setDiscount(text.replace(/[^0-9]/g, ''))} // Chỉ cho nhập số
                        />
                        <Text style={styles.helperText}>* Tỉ lệ giảm giá cao nhất là 30%</Text>

                        <Text style={styles.label}>ĐIỀU KIỆN CHI TIÊU (VNĐ)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ví dụ: 1000000"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            value={condition}
                            onChangeText={(text) => setCondition(text.replace(/[^0-9]/g, ''))} // Chỉ cho nhập số
                        />
                    </View>

                    {/* Nút hành động */}
                    <View style={styles.actionContainer}>
                        <TouchableOpacity 
                            style={[styles.saveBtn, saving && { opacity: 0.7 }]} 
                            activeOpacity={0.8}
                            onPress={handleSave}
                            disabled={saving}
                        >
                            {saving ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={styles.saveBtnText}>LƯU HẠNG KHÁCH HÀNG</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.cancelBtn} 
                            activeOpacity={0.8}
                            onPress={() => navigation.goBack()}
                            disabled={saving}
                        >
                            <Text style={styles.cancelBtnText}>HỦY</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#59A2FF', // Màu xanh header
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        textTransform: 'uppercase',
    },
    scrollContent: {
        padding: 16,
    },
    formCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    label: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: '#1F2937',
        marginBottom: 16,
    },
    helperText: {
        color: '#EF4444', // Màu đỏ cảnh báo
        fontSize: 13,
        marginTop: -8, // Kéo gần lại input phía trên
        marginBottom: 16,
    },
    actionContainer: {
        gap: 12,
    },
    saveBtn: {
        backgroundColor: '#005FAF', // Xanh đậm giống ảnh
        borderRadius: 25,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveBtnText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelBtn: {
        backgroundColor: '#C1C6D4', // Xám xám giống ảnh
        borderRadius: 25,
        paddingVertical: 16,
        alignItems: 'center',
    },
    cancelBtnText: {
        color: '#414752',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default AdminCustomerTypeEdit;