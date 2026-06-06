import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { managerPhieuTraService, PhieuTraHeader } from '../../services/manager/phieutra.service';

const formatCurrency = (n: number | null | undefined) =>
  `${Number(n ?? 0).toLocaleString('vi-VN')} ₫`;

const ReturnSlipList: React.FC = () => {
  const navigation = useNavigation<any>();
  const [list, setList] = useState<PhieuTraHeader[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const data = await managerPhieuTraService.getAll();
    setList(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const renderItem = ({ item }: { item: PhieuTraHeader }) => {
    const hasPhatSinh = Number(item.tongtienphatsinh ?? 0) > 0;
    return (
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: hasPhatSinh ? '#E08600' : '#4D9A53' }]}
        onPress={() => navigation.navigate('ReturnSlipDetail', { maphieutradc: item.maphieutradc })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.code}>{item.maphieutradc}</Text>
          <Icon name="chevron-right" size={20} color="#94A3B8" />
        </View>
        <Text style={styles.muted}>Phiếu thuê: {item.maphieuthue ?? '—'}</Text>
        <View style={styles.row}>
          <Text style={styles.muted}>Ngày: {item.ngaylap ?? '—'}</Text>
          <Text style={[styles.amount, { color: hasPhatSinh ? '#E08600' : '#4D9A53' }]}>
            {hasPhatSinh ? `Phát sinh: ${formatCurrency(item.tongtienphatsinh)}` : 'Không phát sinh'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN LÝ PHIẾU TRẢ</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.maphieutradc}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.empty}>Chưa có phiếu trả nào.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 },
      android: { elevation: 3 },
    }),
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
  },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#4D9A53',
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  code: { fontSize: 16, fontWeight: '800', color: '#1A1C1E' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  muted: { color: '#717783', fontSize: 13 },
  amount: { fontWeight: '700', fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 40, color: '#717783' },
});

export default ReturnSlipList;
