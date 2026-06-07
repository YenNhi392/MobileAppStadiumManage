import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    Platform,
    StatusBar,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { hangKhachHangService, HangKhachHang } from '../../services/admin/hangkhachhang.service';
import { AdminHeader } from '../../components/AdminHeader'

interface CustomerType {
    id: string;
    name: string;
    discount: string;
    bgColor: string;
}

const GRADE_COLORS: Record<string, { bgColor: string }> = {
    'đồng': { bgColor: '#FFE1E1' },
    'bạc': { bgColor: 'rgba(193, 198, 212, 0.62)' },
    'vàng': { bgColor: 'rgba(89, 162, 255, 0.33)' },
    'kim cương': { bgColor: '#C6FFCA' },
};

function getGradeColor(name: string): string {
    const lower = name.toLowerCase();
    for (const [key, value] of Object.entries(GRADE_COLORS)) {
        if (lower.includes(key)) return value.bgColor;
    }
    return '#E8F2FF';
}

const AdminCustomerType = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');
    const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await hangKhachHangService.getAll();
            const mapped: CustomerType[] = data.map((item: HangKhachHang) => ({
                id: item.mahtv,
                name: item.tenhtv,
                discount: item.tilegiamgia != null ? `${item.tilegiamgia}%` : '0%',
                bgColor: getGradeColor(item.tenhtv),
            }));
            setCustomerTypes(mapped);
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể tải danh sách hạng khách hàng.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Refresh data when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [fetchData])
    );

    const handleDelete = (item: CustomerType) => {
        Alert.alert(
            'Xác nhận xóa',
            `Bạn có chắc muốn xóa "${item.name}"?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await hangKhachHangService.remove(item.id);
                        if (success) {
                            fetchData();
                        } else {
                            Alert.alert('Lỗi', 'Không thể xóa. Có thể dữ liệu đang bị ràng buộc.');
                        }
                    },
                },
            ],
        );
    };

    const filteredData = customerTypes.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderItem = ({ item }: { item: CustomerType }) => (
        <View style={styles.card}>
            <View style={styles.cardContent}>
                <View style={styles.infoContainer}>
                    {/* Badge Tên hạng */}
                    <View style={[styles.badge, { backgroundColor: item.bgColor }]}>
                        <Text style={styles.gradeName}>{item.name}</Text>
                    </View>
                    
                    {/* Tỉ lệ giảm giá */}
                    <View style={styles.discountRow}>
                        <Text style={styles.discountText}>Tỉ lệ giảm giá: {item.discount}</Text>
                    </View>
                </View>

                {/* Nhóm nút hành động (Sửa & Xóa) */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                    {/* Nút sửa */}
                    <TouchableOpacity 
                        style={styles.editButton} 
                        // Truyền ID sang màn hình Edit để biết đang sửa hạng nào
                        onPress={() => (navigation as any).navigate('AdminCustomerTypeEdit', { id: item.id })}
                    >
                        <Icon name="edit-3" size={20} color="#59A2FF" />
                    </TouchableOpacity>

                    {/* Nút xóa */}
                    <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
                        <Icon name="trash-2" size={20} color="#BA1A1A" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <AdminHeader title="QUẢN LÝ HẠNG KHÁCH HÀNG" />

            <View style={styles.body}>
                {/* Thanh tìm kiếm & Lọc */}
                <View style={styles.searchWrapper}>
                    <View style={styles.searchContainer}>
                        <Icon name="search" size={20} color="#6B7C63" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Tìm kiếm hạng khách hàng..."
                            placeholderTextColor="#6B7280"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* Tiêu đề Danh sách & Nút Thêm */}
                <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>Danh sách</Text>
                    <TouchableOpacity style={styles.addButton} onPress={() => {(navigation as any).navigate('AdminCustomerTypeAdd')}}>
                        <Icon name="plus" size={16} color="white" />
                        <Text style={styles.addButtonText}>Thêm</Text>
                    </TouchableOpacity>
                </View>

                {/* Danh sách hạng khách hàng */}
                {loading ? (
                    <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 40 }} />
                ) : (
                    <FlatList
                        data={filteredData}
                        renderItem={renderItem}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.listPadding}
                        ListEmptyComponent={
                            <Text style={{ textAlign: 'center', color: '#717783', marginTop: 40 }}>
                                {searchQuery ? 'Không tìm thấy kết quả' : 'Chưa có dữ liệu'}
                            </Text>
                        }
                    />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#59A2FF',
    },
    header: {
        height: 64,
        backgroundColor: '#59A2FF',
        justifyContent: 'center',
        paddingHorizontal: 20,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
            android: { elevation: 2 },
        }),
    },
    headerInner: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '700',
    },
    body: {
        flex: 1,
        backgroundColor: '#F9F9FC',
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    searchWrapper: {
        marginBottom: 24,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 16,
        paddingLeft: 12,
        paddingRight: 16,
        height: 50,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
            android: { elevation: 2 },
        }),
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'Plus Jakarta Sans',
        color: '#1A1C1E',
    },
    filterButton: {
        paddingLeft: 12,
        borderLeftWidth: 1,
        borderLeftColor: '#F4F4F5',
    },
    filterText: {
        color: '#005CA9',
        fontSize: 16,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    listTitle: {
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '600',
        color: '#1A1C1E',
    },
    addButton: {
        flexDirection: 'row',
        backgroundColor: '#005CA9',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        alignItems: 'center',
        gap: 4,
    },
    addButtonText: {
        color: 'white',
        fontSize: 14,
        fontFamily: 'Lexend',
        fontWeight: '500',
    },
    listPadding: {
        paddingBottom: 20,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 20 },
            android: { elevation: 2},
        }),
    },
    cardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    infoContainer: {
        flex: 1,
        alignItems: 'flex-start',
    },
    badge: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 15,
        marginBottom: 8,
    },
    gradeName: {
        fontSize: 18,
        fontFamily: 'Lexend',
        fontWeight: '600',
        color: '#1A1C1E',
    },
    discountRow: {
        height: 24,
        justifyContent: 'center',
    },
    discountText: {
        fontSize: 16,
        fontFamily: 'Lexend',
        fontWeight: '400',
        color: '#717783',
    },
    editButton: {
        padding: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteButton: {
        padding: 8,
    },
    viewAllButton: {
        alignItems: 'center',
        marginTop: 8,
        paddingVertical: 10,
    },
    viewAllText: {
        color: '#005CA9',
        fontSize: 12,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    },
});

export default AdminCustomerType;