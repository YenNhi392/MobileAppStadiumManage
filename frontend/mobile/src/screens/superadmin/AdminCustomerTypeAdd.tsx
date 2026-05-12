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
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const AdminCustomerTypeAdd = () => {
    const navigation = useNavigation();
    const [typeName, setTypeName] = useState('');
    const [discountRate, setDiscountRate] = useState('');

    const handleSave = () => {
        // Xử lý logic lưu hạng khách hàng ở đây
        console.log('Lưu hạng:', { typeName, discountRate });
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={styles.backButton}
                >
                    <Icon name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>THÊM HẠNG KHÁCH HÀNG</Text>
                </View>
            </View>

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
                                    placeholder="Ví dụ: SanVui123"
                                    placeholderTextColor="#717783"
                                    value={typeName}
                                    onChangeText={setTypeName}
                                />
                            </View>
                        </View>

                        {/* Tỉ lệ giảm giá */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>TỈ LỆ GIẢM GIÁ</Text>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Ví dụ: 5% hoặc 10"
                                    placeholderTextColor="#717783"
                                    value={discountRate}
                                    onChangeText={setDiscountRate}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        {/* Nút Lưu */}
                        <TouchableOpacity 
                            style={styles.saveButton} 
                            onPress={handleSave}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.saveButtonText}>LƯU HẠNG KHÁCH HÀNG</Text>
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