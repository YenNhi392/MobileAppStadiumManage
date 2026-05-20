import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
    StatusBar,
    Alert,
    ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const AdminSportTypeAdd = () => {
    const navigation = useNavigation();
    const [sportName, setSportName] = useState('');
    const [note, setNote] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const API_URL = 'http://10.0.2.2:3000/superadmin/loaithethao';

    const handleSave = async () => {
        // Kiểm tra không cho để trống tên
        if (!sportName.trim()) {
            Alert.alert('Lỗi nhập liệu', 'Vui lòng nhập tên loại thể thao!');
            return;
        }

        setIsLoading(true);

        try {
            // Tự động sinh Mã loại thể thao (VD: LT + 4 số ngẫu nhiên)
            const random4Digits = Math.floor(1000 + Math.random() * 9000);
            const generatedMaLoai = "LT" + random4Digits.toString();

            // Chuẩn bị dữ liệu gửi 
            const payload = {
                maloaithethao: generatedMaLoai,
                tenloaithethao: sportName.trim(),
                ghichu: note.trim() === '' ? null : note.trim() 
            };

            // Gọi API
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            // Xử lý kết quả
            if (response.ok) {
                Alert.alert('Thành công', 'Đã thêm loại thể thao mới!', [
                    { 
                        text: 'OK', 
                        onPress: () => navigation.goBack() 
                    }
                ]);
            } else {
                Alert.alert('Lỗi', data.message || 'Không thể thêm loại thể thao');
            }
        } catch (error) {
            console.error('Lỗi khi lưu:', error);
            Alert.alert('Lỗi mạng', 'Không thể kết nối đến Server');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={styles.backButton}
                    activeOpacity={0.7}
                >
                    <Icon name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>THÊM LOẠI THỂ THAO</Text>
                </View>
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Form Card */}
                    <View style={styles.card}>
                        {/* Input Tên loại thể thao */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>TÊN LOẠI THỂ THAO</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: Bóng đá"
                                    placeholderTextColor="#717783"
                                    value={sportName}
                                    onChangeText={setSportName}
                                />
                            </View>
                        </View>

                        {/* Input Ghi chú */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>GHI CHÚ</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: hong biec ghi gi"
                                    placeholderTextColor="#717783"
                                    value={note}
                                    onChangeText={setNote}
                                    multiline
                                />
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        {/* Lưu Button */}
                        <TouchableOpacity 
                            style={[styles.saveButton, isLoading && { opacity: 0.7 }]} 
                            onPress={handleSave}
                            activeOpacity={0.8}
                            disabled={isLoading} // Khóa nút khi đang gửi API
                        >
                            {isLoading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={styles.saveButtonText}>LƯU LOẠI THỂ THAO</Text>
                            )}
                        </TouchableOpacity>

                        {/* Hủy Button */}
                        <TouchableOpacity 
                            style={styles.cancelButton} 
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.8}
                            disabled={isLoading} // Khóa nút hủy nếu đang lưu
                        >
                            <Text style={styles.cancelButtonText}>HỦY</Text>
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
        marginRight: 40, // Để cân bằng với backButton
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '600',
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
    inputContainer: {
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
    iconBox: {
        position: 'absolute',
        left: 20,
        width: 26,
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
        letterSpacing: 0.5,
    },
});

export default AdminSportTypeAdd;