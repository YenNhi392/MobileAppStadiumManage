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

interface EquipmentType {
    id: string;
    name: string;
    quantity: number;
    category: string;
    borderColor: string;
    tagBg: string;
}

const AdminSportEquip = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');

    // Dữ liệu mẫu dựa trên thiết kế của bạn
    const [equipments, setEquipments] = useState<EquipmentType[]>([
        {
            id: '1',
            name: 'Găng tay bóng đá',
            quantity: 500,
            category: 'Bóng đá',
            borderColor: '#FFBEB6',
            tagBg: '#FFD3CE',
        },
        {
            id: '2',
            name: 'Bóng đá',
            quantity: 500,
            category: 'Bóng đá',
            borderColor: '#FFBEB6',
            tagBg: '#FFD3CE',
        },
        {
            id: '3',
            name: 'Bóng chuyền',
            quantity: 500,
            category: 'Bóng chuyền',
            borderColor: '#717783',
            tagBg: '#E0E2EA',
        },
        {
            id: '4',
            name: 'Vợt',
            quantity: 500,
            category: 'Cầu lông',
            borderColor: '#8DFC71',
            tagBg: '#C6FFCA',
        },
        {
            id: '5',
            name: 'Bóng rổ',
            quantity: 500,
            category: 'Bóng rổ',
            borderColor: '#008BFF',
            tagBg: '#C3E4FF',
        },
    ]);

    const renderItem = ({ item }: { item: EquipmentType }) => (
        <View style={[styles.card, { borderLeftColor: item.borderColor }]}>
            <View style={styles.cardHeader}>
                {/* Tên dụng cụ */}
                <View style={styles.titleContainer}>
                    <Text style={styles.equipName}>{item.name}</Text>
                </View>
                
                {/* Tag loại thể thao ở góc trên bên phải */}
                <View style={[styles.categoryTag, { backgroundColor: item.tagBg }]}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <View style={styles.quantityContainer}>
                    <Icon name="package" size={18} color="#717783" />
                    <Text style={styles.quantityText}>Số lượng: {item.quantity}</Text>
                </View>

                <TouchableOpacity style={styles.deleteButton}>
                    <Icon name="trash-2" size={18} color="#BA1A1A" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>QUẢN LÝ LOẠI DỤNG CỤ</Text>
            </View>

            <View style={styles.mainContent}>
                {/* Search Bar & Filter */}
                <View style={styles.searchRow}>
                    <View style={styles.searchContainer}>
                        <Icon name="search" size={18} color="#6B7C63" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Tìm kiếm loại thể thao..."
                            placeholderTextColor="#6B7280"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* Section Title & Add Button */}
                <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>Danh sách</Text>
                    <TouchableOpacity 
                        style={styles.addButton}
                        onPress={() => navigation.navigate('AdminSportEquipmentAdd' as never)}
                    >
                        <Icon name="plus" size={16} color="white" />
                        <Text style={styles.addButtonText}>Thêm</Text>
                    </TouchableOpacity>
                </View>

                {/* Equipment List */}
                <FlatList
                    data={equipments}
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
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
        padding: 8,
        marginRight: 8,
    },
    headerTitle: {
        color: 'white',
        fontSize: 20,
        fontFamily: 'Lexend',
        fontWeight: '700',
    },
    mainContent: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    searchRow: {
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
        boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
        elevation: 2,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'Plus Jakarta Sans',
        color: '#6B7280',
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
        paddingBottom: 30,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        borderLeftWidth: 5,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 20,
            },
            android: {
                elevation: 1,
            },
        }),
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    titleContainer: {
        flex: 1,
        paddingTop: 5,
    },
    equipName: {
        fontSize: 18,
        fontFamily: 'Lexend',
        fontWeight: '600',
        color: '#1A1C1E',
    },
    categoryTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 15,
        minWidth: 60,
        alignItems: 'center',
    },
    categoryText: {
        fontSize: 10,
        fontFamily: 'Lexend',
        fontWeight: '600',
        color: '#1A1C1E',
        lineHeight: 24,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    quantityText: {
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
    },
    viewAllText: {
        color: '#005CA9',
        fontSize: 12,
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
    },
});

export default AdminSportEquip;