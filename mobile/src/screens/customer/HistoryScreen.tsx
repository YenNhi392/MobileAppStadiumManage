import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// GIẢ LẬP DỮ LIỆU LỊCH SỬ CHO ĐỒ ÁN SE104
const mockHistory = [
  { id: '1', fieldName: 'Sân 5 - Thành Công', date: '2026-04-07', time: '18:00 - 19:00', total: 250000, status: 'Completed' },
  { id: '2', fieldName: 'Sân 7 - Phú Mỹ', date: '2026-04-10', time: '20:00 - 21:00', total: 450000, status: 'Pending' },
  { id: '3', fieldName: 'Sân 5 - Tân Bình', date: '2026-04-01', time: '17:00 - 18:00', total: 200000, status: 'Cancelled' },
];

const HistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [filter, setFilter] = useState('Tất cả');

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'Completed': return { color: '#4CAF50', bg: '#E8F5E9', text: 'Đã xác nhận' };
      case 'Pending': return { color: '#FF9800', bg: '#FFF3E0', text: 'Chờ duyệt' };
      case 'Cancelled': return { color: '#FF5252', bg: '#FFEBEE', text: 'Đã hủy' };
      default: return { color: '#666', bg: '#F5F5F5', text: status };
    }
  };

  const renderItem = ({ item }: any) => {
    const status = getStatusStyle(item.status);
    return (
      <View style={styles.historyCard}>
        <View style={styles.cardHeader}>
          {/* PHẦN FIELD INFO KHÔI BỊ THIẾU STYLE ĐÂY NHÉ */}
          <View style={styles.fieldInfo}>
            <Text style={styles.fieldName}>{item.fieldName}</Text>
            <Text style={styles.dateTime}>{item.date} | {item.time}</Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
          <Text style={styles.totalValue}>{item.total.toLocaleString()}đ</Text>
        </View>
        
        {item.status === 'Pending' && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => {}}>
            <Text style={styles.cancelBtnText}>Hủy đặt sân</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lịch sử đặt sân</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs lọc */}
      <View style={styles.tabContainer}>
        {['Tất cả', 'Gần đây', 'Đã hủy'].map((tab) => (
          <TouchableOpacity 
            key={tab} 
            onPress={() => setFilter(tab)}
            style={[styles.tab, filter === tab && styles.tabActive]}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList 
        data={mockHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyView}>
            <Icon name="calendar" size={60} color="#DDD" />
            <Text style={styles.emptyText}>Bạn chưa có lịch đặt sân nào</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8F9FA' 
  },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    paddingTop: Platform.OS === 'ios' ? 10 : 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: 'bold',
    color: '#333'
  },
  tabContainer: { 
    flexDirection: 'row', 
    backgroundColor: '#FFF', 
    paddingVertical: 10, 
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE'
  },
  tab: { 
    paddingVertical: 8, 
    paddingHorizontal: 20, 
    borderRadius: 20 
  },
  tabActive: { 
    backgroundColor: '#E3F2FD' 
  },
  tabText: { 
    color: '#666', 
    fontWeight: '500',
    fontSize: 13
  },
  tabTextActive: { 
    color: '#2196F3', 
    fontWeight: 'bold' 
  },
  listContent: { 
    padding: 16,
    paddingBottom: 100 
  },
  historyCard: { 
    backgroundColor: '#FFF', 
    borderRadius: 15, 
    padding: 16, 
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  cardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start' 
  },
  fieldInfo: { 
    flex: 1 
  },
  fieldName: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  dateTime: { 
    fontSize: 13, 
    color: '#888', 
    marginTop: 4 
  },
  statusBadge: { 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8,
    marginLeft: 10
  },
  statusText: { 
    fontSize: 11, 
    fontWeight: 'bold' 
  },
  cardFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 15, 
    paddingTop: 15, 
    borderTopWidth: 1, 
    borderTopColor: '#F5F5F5',
    alignItems: 'center'
  },
  totalLabel: { 
    color: '#666', 
    fontSize: 14 
  },
  totalValue: { 
    fontWeight: 'bold', 
    color: '#333', 
    fontSize: 16 
  },
  cancelBtn: { 
    marginTop: 15, 
    padding: 12, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#FF5252', 
    alignItems: 'center' 
  },
  cancelBtnText: { 
    color: '#FF5252', 
    fontWeight: 'bold', 
    fontSize: 13 
  },
  emptyView: { 
    alignItems: 'center', 
    marginTop: 120 
  },
  emptyText: { 
    marginTop: 15, 
    color: '#AAA', 
    fontSize: 15 
  }
});

export default HistoryScreen;