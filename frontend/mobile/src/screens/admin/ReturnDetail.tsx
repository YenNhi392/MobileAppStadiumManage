import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Platform,
  Dimensions,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const ReturnDetail: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar: Blur và Xanh thương hiệu */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="chevron-left" size={28} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>CHI TIẾT PHIẾU TRẢ</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Mã phiếu & Ngày tạo */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>MÃ PHIẾU #88219</Text>
          <Text style={styles.paymentDate}>Ngày thanh toán: 23/10/2023</Text>
        </View>

        {/* 3. Dụng cụ đã thuê */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>DỤNG CỤ ĐÃ THUÊ</Text>
        </View>
        <View style={styles.equipmentCard}>
          <EquipmentItem 
            name="Training Ball (x2)" 
            qty={2} 
            price="100.000 VNĐ" 
            icon="target" 
            iconColor="#794E6B" 
          />
          <EquipmentItem 
            name="Team Bibs" 
            qty={10} 
            price="50.000 VNĐ" 
            icon="shield" 
            iconColor="#33663D" 
          />
        </View>

        {/* 4. Bảng Phí Thế Chân */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>PHÍ THẾ CHÂN</Text>
        </View>
        <View style={styles.tableCard}>
          <View style={styles.tableRowHeader}>
            <Text style={[styles.colHeader, { width: '40%' }]}>Dụng cụ</Text>
            <Text style={[styles.colHeader, { width: '25%', textAlign: 'center' }]}>Số lượng</Text>
            <Text style={[styles.colHeader, { width: '35%', textAlign: 'right' }]}>Thế chân</Text>
          </View>
          <TableRow label="Training Ball" val1="2" val2="200.000 VNĐ" />
          <TableRow label="Team Bibs" val1="10" val2="200.000 VNĐ" />
        </View>

        {/* 5. Bảng Phí Phát Sinh */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>PHÍ PHÁT SINH</Text>
        </View>
        <View style={styles.tableCard}>
          <View style={styles.tableRowHeader}>
            <Text style={[styles.colHeader, { width: '40%' }]}>Dụng cụ</Text>
            <Text style={[styles.colHeader, { width: '25%', textAlign: 'center' }]}>Lý do</Text>
            <Text style={[styles.colHeader, { width: '35%', textAlign: 'right' }]}>Phát sinh</Text>
          </View>
          <TableRow label="TNB001" val1="Làm mất" val2="100.000 VNĐ" />
          <TableRow label="TB001" val1="Rách" val2="20.000 VNĐ" />
        </View>

        {/* 6. Phương thức thanh toán */}
        <View style={styles.paymentCard}>
          <View style={styles.paymentLeft}>
            <View style={styles.goIconBg}><Text style={styles.goText}>GO</Text></View>
            <View>
              <Text style={styles.paymentLabel}>PHƯƠNG THỨC THANH TOÁN</Text>
              <Text style={styles.paymentValue}>E-wallet (GoPay)</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color="#5A5C5C" />
        </View>

        {/* 7. Tổng kết hoàn tiền */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng phí thế chân</Text>
            <Text style={styles.totalValue}>400.000 VNĐ</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng phí phát sinh</Text>
            <Text style={styles.totalValue}>120.000 VNĐ</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.refundRow}>
            <Text style={styles.refundLabel}>Tổng tiền{"\n"}hoàn lại</Text>
            <Text style={styles.refundValue}>280.000 VNĐ</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

/** Sub-component: Dụng cụ trong danh sách thuê */
const EquipmentItem = ({ name, qty, price, icon, iconColor }: any) => (
  <View style={styles.equipItem}>
    <View style={styles.equipLeft}>
      <View style={styles.iconCircle}>
        <Icon name={icon} size={20} color={iconColor} />
      </View>
      <View>
        <Text style={styles.equipName}>{name}</Text>
        <Text style={styles.equipQty}>SL: {qty}</Text>
      </View>
    </View>
    <Text style={styles.equipPrice}>{price.replace(' ', '\n')}</Text>
  </View>
);

/** Sub-component: Dòng trong bảng chi tiết phí */
const TableRow = ({ label, val1, val2 }: any) => (
  <View style={styles.tableRow}>
    <Text style={[styles.tableCell, { width: '40%', fontWeight: '400' }]}>{label}</Text>
    <Text style={[styles.tableCell, { width: '25%', textAlign: 'center' }]}>{val1}</Text>
    <Text style={[styles.tableCell, { width: '35%', textAlign: 'right', fontSize: 13 }]}>{val2}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
  } as ViewStyle,
  backBtn: { padding: 8, borderRadius: 9999 },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,

  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  orderHeader: { alignItems: 'center', marginBottom: 48 },
  orderId: { fontSize: 36, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  paymentDate: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '500', color: '#5A5C5C', marginTop: 4 } as TextStyle,

  sectionHeader: { marginBottom: 16, alignItems: 'flex-start' },
  sectionLabel: { 
    fontSize: 15, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#5A5C5C', 
    textTransform: 'uppercase',
    letterSpacing: 1 
  } as TextStyle,

  equipmentCard: {
    backgroundColor: '#F0F1F1',
    borderRadius: 15,
    padding: 24,
    gap: 16,
    marginBottom: 48,
  } as ViewStyle,
  equipItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  equipLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconCircle: { width: 48, height: 48, backgroundColor: 'white', borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  equipName: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  equipQty: { fontSize: 12, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C' } as TextStyle,
  equipPrice: { fontSize: 15, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F', textAlign: 'right' } as TextStyle,

  tableCard: {
    backgroundColor: '#F0F1F1',
    borderRadius: 15,
    padding: 24,
    gap: 8,
    marginBottom: 48,
  } as ViewStyle,
  tableRowHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  colHeader: { fontSize: 15, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  tableCell: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#2D2F2F' } as TextStyle,

  paymentCard: {
    backgroundColor: '#E7E8E8',
    borderRadius: 15,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 48,
  } as ViewStyle,
  paymentLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goIconBg: { width: 40, height: 40, backgroundColor: '#59A2FF', borderRadius: 32, justifyContent: 'center', alignItems: 'center' },
  goText: { color: 'white', fontSize: 12, fontFamily: 'Be Vietnam Pro', fontWeight: '900' } as TextStyle,
  paymentLabel: { fontSize: 12, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#5A5C5C', textTransform: 'uppercase', letterSpacing: 0.6 } as TextStyle,
  paymentValue: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,

  totalCard: {
    backgroundColor: 'white',
    borderRadius: 48,
    padding: 32,
    gap: 16,
    ...Platform.select({ ios: { shadowOpacity: 0.1, shadowRadius: 10 }, android: { elevation: 3 } }),
  } as ViewStyle,
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '500', color: '#5A5C5C' } as TextStyle,
  totalValue: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '500', color: '#5A5C5C' } as TextStyle,
  divider: { height: 1, backgroundColor: '#E7E8E8', marginVertical: 8 },
  refundRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  refundLabel: { fontSize: 20, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  refundValue: { fontSize: 24, fontFamily: 'Be Vietnam Pro', fontWeight: '900', color: '#59A2FF' } as TextStyle,
});

export default ReturnDetail;