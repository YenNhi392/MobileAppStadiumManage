import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { managerPhieuNhapService, PhieuNhapHeader } from '../../services/manager/phieunhap.service';

const formatCurrency = (n: number | null | undefined) =>
  `${Number(n ?? 0).toLocaleString('vi-VN')} ₫`;

const ImportSlipList: React.FC = () => {
  const navigation = useNavigation<any>();
  const [list, setList] = useState<PhieuNhapHeader[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const data = await managerPhieuNhapService.getAll();
    setList(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handleDelete = (item: PhieuNhapHeader) => {
    Alert.alert('Xác nhận xóa', `Xóa phiếu nhập ${item.maphieunhap}?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          const { ok, error } = await managerPhieuNhapService.remove(item.maphieunhap);
          if (ok) fetchData();
          else Alert.alert('Lỗi', error ?? 'Không thể xóa.');
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: PhieuNhapHeader }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ImportSlipDetail', { maphieunhap: item.maphieunhap })}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.code}>{item.maphieunhap}</Text>
        <TouchableOpacity onPress={() => handleDelete(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Icon name="trash-2" size={18} color="#E75A5A" />
        </TouchableOpacity>
      </View>
      <Text style={styles.cosoText}>{item.coso?.tencs ?? item.macs ?? '—'}</Text>
      <View style={styles.row}>
        <Text style={styles.muted}>Ngày: {item.ngaynhap ?? '—'}</Text>
        <Text style={styles.amount}>{formatCurrency(item.tongtiennhap)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.headerTitle}>QUẢN LÝ PHIẾU NHẬP</Text>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.navigate('ImportSlipAdd')}
        >
          <Icon name="plus" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color="#59A2FF" />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.maphieunhap}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.empty}>Chưa có phiếu nhập nào.</Text>}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
  headerBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#59A2FF',
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  code: { fontSize: 16, fontWeight: '800', color: '#1A1C1E' },
  cosoText: { color: '#414752', fontSize: 14 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  muted: { color: '#717783', fontSize: 13 },
  amount: { color: '#008BFF', fontWeight: '700', fontSize: 15 },
  empty: { textAlign: 'center', marginTop: 40, color: '#717783' },
});

export default ImportSlipList;
