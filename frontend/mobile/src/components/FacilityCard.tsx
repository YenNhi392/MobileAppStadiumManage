import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Dimensions 
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Facility } from '../utils/types';

const { width } = Dimensions.get('window');

interface FacilityCardProps {
  facility: Facility;
  onPress: () => void;
}

const FacilityCard = ({ facility, onPress }: FacilityCardProps) => {
  return (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.9} 
      onPress={onPress}
    >
      {/* Ảnh sân bóng */}
      <Image source={{ uri: facility.image }} style={styles.image} />
      
      {/* Badge Rating - Góc trên phải */}
      <View style={styles.ratingBadge}>
        <Icon name="star" size={12} color="#FFD700" />
        <Text style={styles.ratingText}>{facility.rating}</Text>
      </View>

      {/* Nội dung thông tin */}
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>{facility.name}</Text>
        
        <View style={styles.infoRow}>
          <Icon name="map-pin" size={14} color="#666" />
          <Text style={styles.address} numberOfLines={1}>{facility.address}</Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{facility.totalFields} sân</Text>
          </View>
          <View style={styles.timeRow}>
            <Icon name="clock" size={14} color="#2196F3" />
            <Text style={styles.timeText}>{facility.openTime} - {facility.closeTime}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 20,
    width: width - 40, 
    alignSelf: 'center',
    // Shadow cho Android
    elevation: 4,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: 160,
  },
  ratingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
    color: '#333',
  },
  details: {
    padding: 15,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  address: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    color: '#2196F3',
    fontSize: 12,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '500',
    marginLeft: 6,
  },
});

export default FacilityCard;