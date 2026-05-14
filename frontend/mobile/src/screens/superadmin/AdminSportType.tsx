import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput,
    StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

interface SportType {
    id: string;
    name: string;
    note: string;
    color: string;
    bgColor: string;
}

const AdminSportType = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');

    // Dữ liệu mẫu dựa trên thiết kế của bạn
    const sportData: SportType[] = [
        { id: '1', name: 'Bóng đá', note: 'Ghi chú 1', color: '#FFBEB6', bgColor: '#FFE1E1' },
        { id: '2', name: 'Bóng chuyền', note: 'Ghi chú 2', color: '#717783', bgColor: 'rgba(193, 198, 212, 0.62)' },
        { id: '3', name: 'Bóng rổ', note: 'Ghi chú 3', color: '#008BFF', bgColor: 'rgba(89, 162, 255, 0.33)' },
        { id: '4', name: 'Cầu lông', note: 'Ghi chú 4', color: '#8DFC71', bgColor: '#C6FFCA' },
    ];

    const renderSportItem = (item: SportType) => (
        <View key={item.id} style={[styles.card, { borderLeftColor: item.color }]}>
            <View style={styles.cardContent}>
                <View style={[styles.badge, { backgroundColor: item.bgColor }]}>
                    <Text style={styles.sportName}>{item.name}</Text>
                </View>
                <Text style={styles.noteText}>{item.note}</Text>
            </View>
            
            <TouchableOpacity style={styles.deleteButton}>
                <Icon name="trash-2" size={20} color="#BA1A1A" />
            </TouchableOpacity>
        </View>
    );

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
                    {sportData.map(renderSportItem)}
                </View>

                {/* View All */}
                <TouchableOpacity style={styles.viewAllButton}>
                    <Text style={styles.viewAllText}>Tất cả</Text>
                </TouchableOpacity>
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