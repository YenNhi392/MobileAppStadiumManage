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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { loaiTheThaoService } from '../../services/superadmin/loai.service';

const AdminSportTypeAdd = () => {
    const navigation = useNavigation();
    const [sportName, setSportName] = useState('');
    const [note, setNote] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!sportName.trim()) {
            Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên loại thể thao.');
            return;
        }
        try {
            setSaving(true);
            const ok = await loaiTheThaoService.create({
                tenloaithethao: sportName.trim(),
                ghichu: note.trim() || undefined,
            });
            if (ok) {
                Alert.alert('Thành công', 'Thêm loại thể thao thành công!', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            } else {
                Alert.alert('Lỗi', 'Không thể thêm loại thể thao.');
            }
        } catch {
            Alert.alert('Lỗi', 'Có lỗi xảy ra.');
        } finally {
            setSaving(false);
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
                            style={[styles.saveButton, saving && { opacity: 0.7 }]}
                            onPress={handleSave}
                            activeOpacity={0.8}
                            disabled={saving}
                        >
                            <Text style={styles.saveButtonText}>{saving ? 'ĐANG LƯU...' : 'LƯU LOẠI THỂ THAO'}</Text>
                        </TouchableOpacity>

                        {/* Hủy Button */}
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