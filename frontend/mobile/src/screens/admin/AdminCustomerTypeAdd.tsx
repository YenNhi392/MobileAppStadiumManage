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
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { hangKhachHangService } from '../../services/admin/hangkhachhang.service';
import { AdminHeader } from '../../components/AdminHeader';
import { http } from '../../services/http';

const AdminCustomerTypeAdd = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [typeName, setTypeName] = useState('');
    const [discountRate, setDiscountRate] = useState('');
    const [spendingCondition, setSpendingCondition] = useState('');
    const [saving, setSaving] = useState(false);
    const [maxAllowedDiscount, setMaxAllowedDiscount] = useState(40);

    useEffect(() => {
        (async () => {
            try {
                const res = await http.get('/admin/thamso');
                if (res.data && res.data.maxDiscount) {
                    setMaxAllowedDiscount(res.data.maxDiscount);
                }
            } catch (error) {
                // Ignore error, fallback to 40
            }
        })();
    }, []);

    const handleSave = async () => {
        if (!typeName.trim()) {
            Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên hạng.');
            return;
        }

        const rate = parseFloat(discountRate.replace('%', '').trim());
        if (!isNaN(rate) && rate > maxAllowedDiscount) {
            Alert.alert('Lỗi', `Tỉ lệ giảm giá không được vượt quá ${maxAllowedDiscount}%.`);
            return;
        }

        const spending = parseFloat(spendingCondition.replace(/\D/g, '').trim());

        try {
            setSaving(true);
            const success = await hangKhachHangService.create({
                tenhtv: typeName.trim(),
                tilegiamgia: isNaN(rate) ? 0 : rate,
                dk_chitieu: isNaN(spending) ? 0 : spending,
            });

            if (success) {
                Alert.alert('Thành công', 'Thêm hạng khách hàng thành công!', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            } else {
                Alert.alert('Lỗi', 'Không thể thêm hạng khách hàng.');
            }
        } catch {
            Alert.alert('Lỗi', 'Có lỗi xảy ra khi thêm hạng khách hàng.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <AdminHeader title="THÊM HẠNG KHÁCH HÀNG" />

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Form Input Card */}
                    <View style={styles.card}>
                        {/* Tên hạng khách hàng */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>TÊN HẠNG KHÁCH HÀNG</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: Hạng Vàng"
                                    placeholderTextColor="#717783"
                                    value={typeName}
                                    onChangeText={setTypeName}
                                />
                            </View>
                        </View>

                        {/* Tỉ lệ giảm giá */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>TỈ LỆ GIẢM GIÁ (%)</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: 5 hoặc 10"
                                    placeholderTextColor="#717783"
                                    value={discountRate}
                                    onChangeText={setDiscountRate}
                                    keyboardType="numeric"
                                />
                            </View>
                            <Text style={styles.noteText}>* Tỉ lệ giảm giá cao nhất là {maxAllowedDiscount}%</Text>
                        </View>

                        {/* Điều kiện chi tiêu */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>ĐIỀU KIỆN CHI TIÊU (VNĐ)</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: 1000000"
                                    placeholderTextColor="#717783"
                                    value={spendingCondition}
                                    onChangeText={(text) => {
                                        // Chỉ cho phép nhập số và định dạng có dấu phẩy
                                        const numericValue = text.replace(/\D/g, '');
                                        if (numericValue) {
                                            setSpendingCondition(parseInt(numericValue).toLocaleString('vi-VN'));
                                        } else {
                                            setSpendingCondition('');
                                        }
                                    }}
                                    keyboardType="numeric"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        {/* Nút Lưu */}
                        <TouchableOpacity 
                            style={[styles.saveButton, saving && { opacity: 0.7 }]} 
                            onPress={handleSave}
                            activeOpacity={0.8}
                            disabled={saving}
                        >
                            <Text style={styles.saveButtonText}>{saving ? 'ĐANG LƯU...' : 'LƯU HẠNG KHÁCH HÀNG'}</Text>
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#59A2FF',
    },
    flex: {
        flex: 1,
        backgroundColor: '#F4F4F5',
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
                elevation: 3,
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
        marginRight: 40, // Để cân bằng với backButton
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '700',
        lineHeight: 28,
    },
    scrollContent: {
        paddingTop: 32,
        paddingHorizontal: 20,
        gap: 25,
    },
    card: {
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
    noteText: {
        color: '#DC2626',
        fontSize: 12,
        fontFamily: 'Lexend',
        marginTop: 4,
        marginLeft: 4,
    },
    buttonContainer: {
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
        left: 21,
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

export default AdminCustomerTypeAdd;