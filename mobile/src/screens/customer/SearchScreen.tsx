import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// IMPORT TỪ UTILS CỦA KHÔI
import { facilities } from '../../utils/mock-data';
import FacilityCard from '../../components/FacilityCard';

const SearchScreen = () => {
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Tất cả');

  const filters = ['Tất cả', 'Quận 7', 'Quận 9', 'Tân Bình'];

  // Logic lọc dữ liệu dựa trên searchQuery và filter
  const filteredFacilities = useMemo(() => {
    return facilities.filter(item => {
      const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = selectedFilter === 'Tất cả' || item.address.includes(selectedFilter);
      
      return matchesQuery && matchesFilter;
    });
  }, [searchQuery, selectedFilter]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* 1. Search Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#999" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Tìm tên sân, địa chỉ..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus={false}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="x-circle" size={18} color="#CCC" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Filter Tags */}
      <View style={styles.filterWrapper}>
        <FlatList 
          horizontal
          data={filters}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[
                styles.filterTag, 
                selectedFilter === item && styles.filterTagActive
              ]}
              onPress={() => setSelectedFilter(item)}
            >
              <Text style={[
                styles.filterText, 
                selectedFilter === item && styles.filterTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* 3. Results List */}
      <FlatList 
        data={filteredFacilities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.resultsList}
        renderItem={({ item }) => (
          <FacilityCard 
            facility={item} 
            onPress={() => navigation.navigate('FacilityDetail', { facilityId: item.id })} 
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="frown" size={50} color="#CCC" />
            <Text style={styles.emptyText}>Không tìm thấy sân nào phù hợp</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { 
    padding: 16, 
    backgroundColor: '#FFF', 
    borderBottomWidth: 1, 
    borderBottomColor: '#EEE' 
  },
  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F5F5F5', 
    borderRadius: 12, 
    paddingHorizontal: 12,
    height: 50
  },
  searchInput: { 
    flex: 1, 
    marginLeft: 10, 
    fontSize: 15, 
    color: '#333' 
  },
  filterWrapper: { 
    backgroundColor: '#FFF', 
    paddingVertical: 12 
  },
  filterList: { 
    paddingHorizontal: 16 
  },
  filterTag: { 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 20, 
    backgroundColor: '#F0F0F0', 
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#F0F0F0'
  },
  filterTagActive: { 
    backgroundColor: '#E3F2FD', 
    borderColor: '#2196F3' 
  },
  filterText: { 
    fontSize: 13, 
    color: '#666', 
    fontWeight: '500' 
  },
  filterTextActive: { 
    color: '#2196F3', 
    fontWeight: 'bold' 
  },
  resultsList: { 
    paddingBottom: 20,
    paddingTop: 10
  },
  emptyContainer: { 
    alignItems: 'center', 
    marginTop: 100 
  },
  emptyText: { 
    marginTop: 10, 
    color: '#999', 
    fontSize: 15 
  }
});

export default SearchScreen;