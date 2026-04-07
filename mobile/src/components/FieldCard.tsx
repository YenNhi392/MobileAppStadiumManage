import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Field } from '../utils/types'; 
import { formatPrice } from '../utils/utils';

interface FieldCardProps {
  field: Field;
  onPress: () => void;
}

const fieldTypeLabels = {
  '5-a-side': { label: 'Sân 5', players: '5 vs 5', color: '#E3F2FD' },
  '7-a-side': { label: 'Sân 7', players: '7 vs 7', color: '#E8F5E9' },
  '11-a-side': { label: 'Sân 11', players: '11 vs 11', color: '#FFF3E0' },
};

export const FieldCard = ({ field, onPress }: FieldCardProps) => {
  const typeInfo = fieldTypeLabels[field.type];
  const isAvailable = field.status === 'available';

  return (
    <TouchableOpacity 
      style={[styles.card, !isAvailable && styles.disabledCard]} 
      onPress={isAvailable ? onPress : undefined}
      activeOpacity={0.8}
    >
      {/* Phần Icon/Ảnh minh họa bên trái */}
      <View style={[styles.imageBox, { backgroundColor: typeInfo.color }]}>
        <Icon name="users" size={30} color="rgba(0,0,0,0.2)" />
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>{typeInfo.players}</Text>
        </View>
      </View>

      {/* Thông tin sân bên phải */}
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{field.name}</Text>
          <View style={[
            styles.statusTag, 
            { backgroundColor: isAvailable ? '#4CAF50' : '#999' }
          ]}>
            <Text style={styles.statusText}>
              {isAvailable ? 'Sẵn sàng' : 'Bảo trì'}
            </Text>
          </View>
        </View>

        <Text style={styles.typeLabel}>{typeInfo.label}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(field.pricePerHour)}</Text>
          <Text style={styles.unit}>/giờ</Text>
        </View>
      </View>

      {isAvailable && (
        <View style={styles.arrowIcon}>
          <Icon name="chevron-right" size={20} color="#CCC" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  disabledCard: {
    opacity: 0.6,
    backgroundColor: '#FAFAFA',
  },
  imageBox: {
    width: 80,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  typeBadge: {
    position: 'absolute',
    bottom: 4,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#333',
  },
  info: {
    flex: 1,
    marginLeft: 15,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  typeLabel: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  unit: {
    fontSize: 12,
    color: '#999',
    marginLeft: 2,
  },
  arrowIcon: {
    marginLeft: 10,
  }
});