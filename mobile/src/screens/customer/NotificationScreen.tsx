import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

const mockNotifications = [
  {
    id: '1',
    title: 'Đặt sân thành công!',
    body: 'Sân A1 tại Sân Bóng Thành Công đã được xác nhận cho bạn vào 18:00 hôm nay.',
    time: '5 phút trước',
    type: 'success',
    isRead: false
  },
  {
    id: '2',
    title: 'Nhắc nhở lịch đá',
    body: 'Bạn có hẹn tại Sân Bóng Phú Mỹ vào lúc 20:00 tối nay. Đừng quên nhé!',
    time: '2 giờ trước',
    type: 'info',
    isRead: true
  },
  {
    id: '3',
    title: 'Khuyến mãi cực hời',
    body: 'Giảm ngay 20% khi đặt sân vào khung giờ sáng từ 6:00 - 9:00 hàng ngày.',
    time: '1 ngày trước',
    type: 'promo',
    isRead: true
  }
];

const NotificationScreen = () => {
  const navigation = useNavigation<any>();

  const getIcon = (type: string) => {
    switch(type) {
      case 'success': return { name: 'check-circle', color: '#4CAF50' };
      case 'info': return { name: 'clock', color: '#2196F3' };
      case 'promo': return { name: 'tag', color: '#FF9800' };
      default: return { name: 'bell', color: '#666' };
    }
  };

  const renderItem = ({ item }: any) => {
    const icon = getIcon(item.type);
    return (
      <TouchableOpacity style={[styles.notiCard, !item.isRead && styles.unreadCard]}>
        <View style={[styles.iconBox, { backgroundColor: icon.color + '15' }]}>
          <Icon name={icon.name} size={20} color={icon.color} />
        </View>
        <View style={styles.notiContent}>
          <View style={styles.notiHeader}>
            <Text style={[styles.notiTitle, !item.isRead && styles.boldText]}>{item.title}</Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notiBody} numberOfLines={2}>{item.body}</Text>
          <Text style={styles.notiTime}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông báo</Text>
        <TouchableOpacity>
          <Text style={styles.readAll}>Đọc tất cả</Text>
        </TouchableOpacity>
      </View>

      <FlatList 
        data={mockNotifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyView}>
            <Icon name="bell-off" size={60} color="#DDD" />
            <Text style={styles.emptyText}>Bạn chưa có thông báo nào</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 16, 
    backgroundColor: '#FFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  readAll: { color: '#2196F3', fontSize: 13, fontWeight: '500' },
  listContent: { paddingVertical: 10 },
  notiCard: { 
    flexDirection: 'row', 
    padding: 16, 
    backgroundColor: '#FFF', 
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0' 
  },
  unreadCard: { backgroundColor: '#F0F7FF' },
  iconBox: { 
    width: 45, 
    height: 45, 
    borderRadius: 22.5, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 15
  },
  notiContent: { flex: 1 },
  notiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notiTitle: { fontSize: 15, color: '#333', marginBottom: 4 },
  boldText: { fontWeight: 'bold' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2196F3' },
  notiBody: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 6 },
  notiTime: { fontSize: 11, color: '#AAA' },
  emptyView: { alignItems: 'center', marginTop: 150 },
  emptyText: { marginTop: 15, color: '#AAA', fontSize: 16 }
});

export default NotificationScreen;
