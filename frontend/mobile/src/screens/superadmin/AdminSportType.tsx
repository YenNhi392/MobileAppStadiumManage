import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput,
    StatusBar,
    Alert,
    ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

interface SportType {
    maloaithethao: string;
    tenloaithethao: string;
    ghichu: string | null;
}

// Bảng màu tĩnh để thể hiện dù cho DB không lưu màu
const COLOR_PALETTE = [
    { color: '#FFBEB6', bgColor: '#FFE1E1' },
    { color: '#717783', bgColor: 'rgba(193, 198, 212, 0.62)' },
    { color: '#008BFF', bgColor: 'rgba(89, 162, 255, 0.33)' },
    { color: '#8DFC71', bgColor: '#C6FFCA' },
];

const AdminSportType = () => {
    const navigation = useNavigation();
    // State quản lý dữ liệu thực
    const [searchQuery, setSearchQuery] = useState('');
    const [sports, setSports] = useState<SportType[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const API_URL = 'http://10.0.2.2:3000/superadmin/loaithethao';

    // Hàm gọi API lấy danh sách
    const fetchSports = async (search = '') => {
        try {
            setIsLoading(true);
            const response = await fetch(`${API_URL}?search=${search}`);
            const data = await response.json();
            
            if (response.ok) {
                setSports(data);
            } else {
                Alert.alert('Lỗi', data.message || 'Không thể tải dữ liệu');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            Alert.alert('Lỗi mạng', 'Không thể kết nối đến Server');
        } finally {
            setIsLoading(false);
        }
    };

    // Hook kích hoạt lấy dữ liệu (Hỗ trợ Debounce Search để không gọi API liên tục khi đang gõ)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchSports(searchQuery);
        }, 500); // Đợi user ngừng gõ 0.5s mới gọi API

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    // Làm mới danh sách mỗi khi quay lại màn hình này từ màn hình Thêm/Sửa
    useFocusEffect(
        useCallback(() => {
            fetchSports(searchQuery);
        }, [])
    );

    // Hàm xử lý Xóa cứng có cảnh báo và hứng lỗi 400
    const handleDelete = (id: string) => {
        Alert.alert(
            'Cảnh báo xóa',
            'Bạn có chắc chắn muốn xóa môn thể thao này không?',
            [
                { text: 'Hủy', style: 'cancel' },
                { 
                    text: 'Xóa', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_URL}/${id}`, {
                                method: 'DELETE',
                            });
                            const result = await response.json();

                            if (response.ok) {
                                Alert.alert('Thành công', result.message);
                                fetchSports(searchQuery); // Load lại danh sách sau khi xóa
                            } else {
                                // Lỗi 400 khóa ngoại 23503
                                Alert.alert('Không thể xóa', result.message);
                            }
                        } catch (error) {
                            Alert.alert('Lỗi', 'Đã xảy ra lỗi khi xóa');
                        }
                    }
                }
            ]
        );
    };

    const renderSportItem = (item: SportType, index: number) => {
        // Lấy màu luân phiên từ bảng màu
        const theme = COLOR_PALETTE[index % COLOR_PALETTE.length];

        return (
            <View key={item.maloaithethao} style={[styles.card, { borderLeftColor: theme.color }]}>
                <View style={styles.cardContent}>
                    <View style={[styles.badge, { backgroundColor: theme.bgColor }]}>
                        <Text style={styles.sportName}>{item.tenloaithethao}</Text>
                    </View>
                    <Text style={styles.noteText}>{item.ghichu || 'Không có ghi chú'}</Text>
                </View>
                
                <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item.maloaithethao)}
                >
                    <Icon name="trash-2" size={20} color="#BA1A1A" />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="chevron-left" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>QUẢN LÝ LOẠI THỂ THAO</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Search Bar */}
                <View style={styles.searchSection}>
                    <View style={styles.searchContainer}>
                        <Icon name="search" size={18} color="#6B7C63" style={styles.searchIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Tìm kiếm loại thể thao..."
                            placeholderTextColor="#6B7280"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* List Header */}
                <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>Danh sách</Text>
                    <TouchableOpacity style={styles.addButton} onPress={() => {(navigation as any).navigate('AdminSportTypeAdd')}}>
                        <Icon name="plus" size={16} color="white" />
                        <Text style={styles.addButtonText}>Thêm</Text>
                    </TouchableOpacity>
                </View>

                {/* Sport List */}
                <View style={styles.listContainer}>
                    {isLoading ? (
                        <ActivityIndicator size="large" color="#008BFF" style={{ marginTop: 20 }} />
                    ) : sports.length > 0 ? (
                        sports.map((item, index) => renderSportItem(item, index))
                    ) : (
                        <Text style={{ textAlign: 'center', marginTop: 20, color: '#6B7280' }}>
                            Không tìm thấy loại thể thao nào.
                        </Text>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9F9FC',
    },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontFamily: 'Lexend',
        fontWeight: '700',
        marginLeft: 8,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 30,
    },
    searchSection: {
        marginBottom: 24,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 16,
        paddingHorizontal: 12,
        height: 50,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    searchIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'Plus Jakarta Sans',
        color: '#1A1C1E',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 1,
        borderLeftColor: '#F4F4F5',
        paddingLeft: 12,
        gap: 4,
    },
    filterText: {
        color: '#005CA9',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Plus Jakarta Sans',
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    listTitle: {
        fontSize: 20,
        fontWeight: '600',
        fontFamily: 'Lexend',
        color: '#1A1C1E',
    },
    addButton: {
        backgroundColor: '#005CA9',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 12,
        gap: 6,
    },
    addButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
        fontFamily: 'Lexend',
    },
    listContainer: {
        gap: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 5,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
    },
    cardContent: {
        flex: 1,
        alignItems: 'flex-start',
    },
    badge: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 15,
        marginBottom: 4,
    },
    sportName: {
        fontSize: 18,
        fontWeight: '600',
        fontFamily: 'Lexend',
        color: '#1A1C1E',
    },
    noteText: {
        fontSize: 16,
        color: '#717783',
        fontFamily: 'Lexend',
        marginLeft: 4,
    },
    deleteButton: {
        padding: 8,
    },
    viewAllButton: {
        alignItems: 'center',
        marginTop: 24,
        paddingBottom: 20,
    },
    viewAllText: {
        color: '#005CA9',
        fontSize: 12,
        fontWeight: '700',
        fontFamily: 'Plus Jakarta Sans',
    },
});

export default AdminSportType;