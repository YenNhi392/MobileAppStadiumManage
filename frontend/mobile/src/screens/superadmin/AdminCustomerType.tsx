import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    FlatList,
    Platform,
    StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

interface CustomerType {
    id: string;
    name: string;
    discount: string;
    bgColor: string;
}

const AdminCustomerType = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');

    // Dữ liệu mẫu dựa trên thiết kế
    const customerTypes: CustomerType[] = [
        { id: '1', name: 'Hạng Đồng', discount: '5%', bgColor: '#FFE1E1' },
        { id: '2', name: 'Hạng Bạc', discount: '10%', bgColor: 'rgba(193, 198, 212, 0.62)' },
        { id: '3', name: 'Hạng Vàng', discount: '15%', bgColor: 'rgba(89, 162, 255, 0.33)' },
        { id: '4', name: 'Hạng Kim Cương', discount: '20%', bgColor: '#C6FFCA' },
    ];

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

                {/* Nút xóa */}
                <TouchableOpacity style={styles.deleteButton}>
                    <Icon name="trash-2" size={20} color="#BA1A1A" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerInner}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-left" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>QUẢN LÝ HẠNG KHÁCH HÀNG</Text>
                </View>
            </View>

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
                <FlatList
                    data={customerTypes}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listPadding}
                    ListFooterComponent={
                        <TouchableOpacity style={styles.viewAllButton}>
                            <Text style={styles.viewAllText}>Tất cả</Text>
                        </TouchableOpacity>
                    }
                />
            </View>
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