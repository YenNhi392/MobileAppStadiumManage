import React, { useState, useEffect, useCallback } from 'react';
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
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

interface CustomerType {
  mahtv: string;
  tenhtv: string;
  tilegiamgia: number;
}

// Bảng màu tĩnh luân phiên
const BG_COLORS = [
  '#FFE1E1',
  'rgba(193, 198, 212, 0.62)',
  'rgba(89, 162, 255, 0.33)',
  '#C6FFCA',
];

const AdminCustomerType = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const API_URL = 'http://10.0.2.2:3000/superadmin/hangkhachhang';

  // Gọi API lấy dữ liệu
  const fetchCustomerTypes = async (search = '') => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}?search=${search}`);
      const data = await response.json();

      if (response.ok) {
        setCustomerTypes(data);
      } else {
        Alert.alert('Lỗi', data.message || 'Không thể tải dữ liệu');
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load lại data khi quay về từ màn Thêm/Sửa
  useFocusEffect(
    useCallback(() => {
      fetchCustomerTypes(searchQuery);
    }, []),
  );

  // Debounce tìm kiếm
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCustomerTypes(searchQuery);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Xóa Hạng khách hàng
  const handleDelete = (id: string) => {
    Alert.alert(
      'Cảnh báo xóa',
      'Bạn có chắc chắn muốn xóa hạng khách hàng này không?',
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
                fetchCustomerTypes(searchQuery);
              } else {
                // Hứng lỗi 400 khóa ngoại
                Alert.alert('Không thể xóa', result.message);
              }
            } catch (error) {
              Alert.alert('Lỗi', 'Đã xảy ra lỗi khi xóa');
            }
          },
        },
      ],
    );
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: CustomerType;
    index: number;
  }) => {
    const bgColor = BG_COLORS[index % BG_COLORS.length];

    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.infoContainer}>
            <View style={[styles.badge, { backgroundColor: bgColor }]}>
              <Text style={styles.gradeName}>{item.tenhtv}</Text>
            </View>
            <View style={styles.discountRow}>
              <Text style={styles.discountText}>
                Tỉ lệ giảm giá: {item.tilegiamgia}%
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item.mahtv)}
          >
            <Icon name="trash-2" size={20} color="#BA1A1A" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>QUẢN LÝ HẠNG KHÁCH HÀNG</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* Thanh tìm kiếm */}
        <View style={styles.searchWrapper}>
          <View style={styles.searchContainer}>
            <Icon
              name="search"
              size={20}
              color="#6B7C63"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm hạng khách hàng..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Danh sách</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              (navigation as any).navigate('AdminCustomerTypeAdd');
            }}
          >
            <Icon name="plus" size={16} color="white" />
            <Text style={styles.addButtonText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {/* Danh sách */}
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#008BFF"
            style={{ marginTop: 20 }}
          />
        ) : (
          <FlatList
            data={customerTypes}
            renderItem={renderItem}
            keyExtractor={item => item.mahtv}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listPadding}
            ListFooterComponent={
              customerTypes.length > 0 ? (
                <TouchableOpacity 
                  style={styles.viewAllButton}
                  onPress={() => {
                  setSearchQuery(''); // Xóa trắng thanh tìm kiếm
                  // Không cần gọi fetchCustomerTypes() ở đây vì useEffect sẽ tự động làm việc đó
                    }}
                >
                    <Text style={styles.viewAllText}>Tất cả</Text>
                </TouchableOpacity>
              ) : (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>
                  Chưa có dữ liệu
                </Text>
              )
            }
          />
        )}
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
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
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
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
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
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
      },
      android: { elevation: 2 },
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
