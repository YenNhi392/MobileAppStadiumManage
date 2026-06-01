import React, { useState, useCallback } from 'react';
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
    ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { loaiTheThaoService, LoaiTheThao } from '../../services/superadmin/loai.service';

const PALETTE = [
    { color: '#FFBEB6', bgColor: '#FFE1E1' },
    { color: '#717783', bgColor: 'rgba(193, 198, 212, 0.62)' },
    { color: '#008BFF', bgColor: 'rgba(89, 162, 255, 0.33)' },
    { color: '#8DFC71', bgColor: '#C6FFCA' },
];

interface SportType {
    id: string;
    name: string;
    note: string;
    color: string;
    bgColor: string;
}

const AdminSportType = () => {
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = useState('');
    const [list, setList] = useState<LoaiTheThao[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        const data = await loaiTheThaoService.getAll();
        setList(data);
        setLoading(false);
    }, []);

    useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

    const handleDelete = (item: LoaiTheThao) => {
        Alert.alert('Xác nhận xóa', `Xóa loại thể thao "${item.tenloaithethao}"?`, [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa', style: 'destructive',
                onPress: async () => {
                    const ok = await loaiTheThaoService.remove(item.maloaithethao);
                    if (ok) fetchData();
                    else Alert.alert('Lỗi', 'Không thể xóa (có thể đang được sử dụng).');
                },
            },
        ]);
    };

    const filtered = list.filter(i =>
        (i.tenloaithethao ?? '').toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const renderSportItem = (item: LoaiTheThao, index: number) => {
        const c = PALETTE[index % PALETTE.length];
        return (
            <View key={item.maloaithethao} style={[styles.card, { borderLeftColor: c.color }]}>
                <View style={styles.cardContent}>
                    <View style={[styles.badge, { backgroundColor: c.bgColor }]}>
                        <Text style={styles.sportName}>{item.tenloaithethao}</Text>
                    </View>
                    <Text style={styles.noteText}>{item.ghichu || 'Không có ghi chú'}</Text>
                </View>

                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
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
                    <Icon name="arrow-left" size={24} color="white" />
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
                    {loading ? (
                        <ActivityIndicator size="large" color="#59A2FF" style={{ marginTop: 20 }} />
                    ) : filtered.length === 0 ? (
                        <Text style={{ textAlign: 'center', color: '#717783', marginTop: 20 }}>
                            {searchQuery ? 'Không tìm thấy' : 'Chưa có loại thể thao nào'}
                        </Text>
                    ) : (
                        filtered.map(renderSportItem)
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