import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  Platform
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';

// IMPORT TỪ UTILS CỦA KHÔI
import { facilities, fields } from '../../utils/mock-data';
import { FieldCard } from '../../components/FieldCard';

const FacilityDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  // Lấy ID từ trang Home truyền sang
  const { facilityId } = route.params || { facilityId: 'facility-1' };
  
  // Lọc dữ liệu chuẩn từ MockData
  const facility = facilities.find(f => f.id === facilityId) || facilities[0];
  const facilityFields = fields.filter(f => f.facilityId === facilityId);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 1. Header Image & Back Button */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: facility.image }} style={styles.coverImage} />
          <View style={styles.overlay} />
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* 2. Content Section */}
        <View style={styles.infoSection}>
          <View style={styles.titleRow}>
            <Text style={styles.facilityName}>{facility.name}</Text>
            <View style={styles.ratingBox}>
              <Icon name="star" size={14} color="#FFD700" />
              <Text style={styles.ratingText}>{facility.rating}</Text>
            </View>
          </View>
          
          <View style={styles.addressRow}>
            <Icon name="map-pin" size={16} color="#2196F3" />
            <Text style={styles.addressText}>{facility.address}</Text>
          </View>

          <View style={styles.detailsGrid}>
             <View style={styles.detailItem}>
                <Icon name="clock" size={18} color="#666" />
                <Text style={styles.detailValue}>{facility.openTime} - {facility.closeTime}</Text>
                <Text style={styles.detailLabel}>Giờ mở cửa</Text>
             </View>
             <View style={styles.detailItem}>
                <Icon name="phone" size={18} color="#666" />
                <Text style={styles.detailValue}>{facility.phone}</Text>
                <Text style={styles.detailLabel}>Liên hệ</Text>
             </View>
          </View>

          <View style={styles.divider} />

          {/* 3. Fields List */}
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Chọn sân đặt lịch</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{facilityFields.length} sân</Text>
            </View>
          </View>

          <View style={styles.fieldsContainer}>
            {facilityFields.map((field) => (
              <FieldCard 
                key={field.id} 
                field={field} 
                onPress={() => {
                    console.log("Chọn sân:", field.name);
                    // Chuyển sang màn hình chọn giờ (Booking)
                    navigation.navigate('Booking', { field: field });
                }} 
              />
            ))}
          </View>
        </View>
        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  imageContainer: { width: '100%', height: 280, position: 'relative' },
  coverImage: { width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  backButton: { 
    position: 'absolute', 
    top: Platform.OS === 'ios' ? 50 : 30, 
    left: 20, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    padding: 10, 
    borderRadius: 20 
  },
  infoSection: { 
    flex: 1, 
    backgroundColor: '#FFF', 
    marginTop: -30, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 24 
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  facilityName: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A', flex: 1 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF9C4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { marginLeft: 4, fontWeight: 'bold', color: '#FBC02D' },
  addressRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  addressText: { marginLeft: 6, color: '#666', fontSize: 14, flex: 1 },
  detailsGrid: { flexDirection: 'row', marginTop: 25, justifyContent: 'space-between' },
  detailItem: { flex: 1, alignItems: 'center', backgroundColor: '#F8F9FA', padding: 12, borderRadius: 15, marginHorizontal: 5 },
  detailValue: { fontSize: 13, fontWeight: 'bold', color: '#333', marginTop: 8 },
  detailLabel: { fontSize: 11, color: '#999', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 25 },
  listHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A' },
  badge: { backgroundColor: '#E3F2FD', marginLeft: 10, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { color: '#2196F3', fontSize: 12, fontWeight: 'bold' },
  fieldsContainer: { paddingBottom: 20 }
});

export default FacilityDetailScreen;