import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const BranchFilter: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  // --- States quản lý lựa chọn ---
  const [selectedSport, setSelectedSport] = useState('Pickleball');
  const [selectedStatus, setSelectedStatus] = useState('Hoạt động');

  const sports = ['Pickleball', 'Cầu lông', 'Bóng đá', 'Tennis', 'Bóng rổ'];
  const statuses = ['Hoạt động', 'Bảo trì', 'Ngừng hoạt động'];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* 1. Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>TÌM KIẾM CƠ SỞ</Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Môn thể thao Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Môn thể thao</Text>
          <View style={styles.chipContainer}>
            {sports.map((sport) => (
              <TouchableOpacity
                key={sport}
                onPress={() => setSelectedSport(sport)}
                style={[
                  styles.chip,
                  selectedSport === sport ? styles.chipActive : styles.chipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedSport === sport ? styles.chipTextActive : styles.chipTextInactive,
                  ]}
                >
                  {sport}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 3. Khu vực Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Khu vực</Text>
          <View style={styles.dropdownGroup}>
            {/* Tỉnh/Thành */}
            <TouchableOpacity style={styles.dropdown}>
              <Text style={styles.dropdownText}>Hồ Chí Minh</Text>
              <Icon name="chevron-down" size={18} color="#414752" />
            </TouchableOpacity>

            {/* Quận/Huyện */}
            <TouchableOpacity style={styles.dropdown}>
              <Text style={styles.dropdownText}>Quận 1</Text>
              <Icon name="chevron-down" size={18} color="#414752" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. Từ khoá Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Từ khoá</Text>
          <View style={styles.keywordContainer}>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setSelectedStatus(status)}
                style={[
                  styles.keywordItem,
                  selectedStatus === status && { borderColor: '#59A2FF', borderWidth: 1 }
                ]}
              >
                <Text style={styles.keywordText}>{status}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Khoảng trống để không bị đè bởi nút Filter dưới cùng */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* 5. Bottom Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.filterBtn} activeOpacity={0.8}>
          <Text style={styles.filterBtnText}>LỌC</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#59A2FF',
  },
  // Header Styles
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    zIndex: 10,
  },
  backBtn: {
    padding: 4,
    marginRight: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  // Scroll Content
  scrollArea: {
    flex: 1,
    backgroundColor: '#F4F4F5',
  },
  scrollContent: {
    paddingTop: 24,
    paddingHorizontal: 20,
    gap: 24,
  },
  // Card Common Styles
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
    borderWidth: 1,
    borderColor: 'rgba(224, 226, 234, 0.5)',
  },
  cardTitle: {
    color: '#191C21',
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '600',
  },
  // Chips (Sports)
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: '#59A2FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  chipInactive: {
    backgroundColor: '#F2F3FB',
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 212, 0.3)',
  },
  chipText: {
    fontSize: 12,
    fontFamily: 'Lexend',
    fontWeight: '500',
  },
  chipTextActive: {
    color: 'white',
  },
  chipTextInactive: {
    color: '#414752',
  },
  // Dropdowns (Location)
  dropdownGroup: {
    gap: 12,
  },
  dropdown: {
    flexDirection: 'row',
    backgroundColor: '#F4F4F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 212, 0.3)',
  },
  dropdownText: {
    color: '#191C21',
    fontSize: 14,
    fontFamily: 'Lexend',
    fontWeight: '400',
  },
  // Keywords
  keywordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  keywordItem: {
    backgroundColor: '#F2F3FB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(193, 198, 212, 0.2)',
  },
  keywordText: {
    color: '#414752',
    fontSize: 11,
    fontFamily: 'Lexend',
    fontWeight: '400',
  },
  // Footer Button
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'white',
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20, // Xử lý cho iPhone đời mới
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E2EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 10,
  },
  filterBtn: {
    backgroundColor: '#005FAF',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  filterBtnText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Lexend',
    fontWeight: '700',
  },
});

export default BranchFilter;