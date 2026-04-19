import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  StatusBar,
  Platform,
  FlatList
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// Import từ hệ thống móng chúng ta vừa xây
import { facilities } from '../../utils/mock-data';
import FacilityCard from '../../components/FacilityCard';

const HomeScreen = () => {
  const navigation = useNavigation<any>();

  // Header Component để dùng trong FlatList
  const renderHeader = () => (
    <View style={styles.headerContent}>
      <Text style={styles.welcomeText}>Chào mừng trở lại! 👋</Text>
      <Text style={styles.headerTitle}>Tìm sân bóng gần bạn</Text>
      
      {/* Search Bar giả lập - Bấm vào sẽ nhảy sang Tab Tìm kiếm */}
      <TouchableOpacity 
        style={styles.searchBar}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('SearchTab')}
      >
        <Icon name="search" size={20} color="#999" />
        <Text style={styles.searchPlaceholder}>Nhập tên sân hoặc khu vực...</Text>
      </TouchableOpacity>

      {/* Quick Filter Tags */}
      <View style={styles.filterRow}>
        <Text style={styles.sectionTitle}>Cơ sở nổi bật</Text>
        <TouchableOpacity onPress={() => navigation.navigate('SearchTab')}>
          <Text style={styles.seeAll}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      <FlatList
        data={facilities}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listPadding}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <FacilityCard 
            facility={item} 
            onPress={() => {
              console.log("Chuyển sang chi tiết cơ sở:", item.id);
              navigation.navigate('FacilityDetail', { facilityId: item.id });
            }} 
          />
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8F9FA' 
  },
  listPadding: {
    paddingBottom: 20,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  welcomeText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 15,
    paddingHorizontal: 15,
    alignItems: 'center',
    height: 55,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    marginBottom: 30,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    color: '#999',
    fontSize: 15,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAll: {
    color: '#2196F3',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default HomeScreen;