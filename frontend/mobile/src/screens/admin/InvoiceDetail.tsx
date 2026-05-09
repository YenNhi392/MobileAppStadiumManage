import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Platform,
  Dimensions,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const TempInvoiceDetail: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT HÓA ĐƠN TẠM</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Mã đơn & Ngày thanh toán */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>MÃ ĐƠN #88219</Text>
          <Text style={styles.paymentDate}>Ngày thanh toán: 23/10/2023</Text>
        </View>

        {/* 3. Card Thông tin sân */}
        <View style={styles.mainCard}>
          <Image 
            source={{ uri: 'https://placehold.co/600x400' }} 
            style={styles.courtHeroImg} 
          />
          <View style={styles.cardInfoPadding}>
            <View style={styles.courtNameRow}>
              <View>
                <Text style={styles.courtTitle}>Sân Pickleball 1</Text>
                <Text style={styles.courtSubTitle}>Đơn giá: 150.000 VNĐ/ 1 giờ</Text>
              </View>
              <View style={styles.blueIconBg}>
                <Icon name="info" size={20} color="#59A2FF" />
              </View>
            </View>

            {/* Thông tin ngày giờ đặt */}
            <View style={styles.dateTimeRow}>
              <View style={styles.dateTimeItem}>
                <Text style={styles.dateTimeLabel}>NGÀY</Text>
                <View style={styles.valIconRow}>
                  <Icon name="calendar" size={15} color="#59A2FF" />
                  <Text style={styles.dateTimeValue}>25/10/2023</Text>
                </View>
              </View>
              <View style={styles.dateTimeItem}>
                <Text style={styles.dateTimeLabel}>GIỜ</Text>
                <View style={styles.valIconRow}>
                  <Icon name="clock" size={15} color="#59A2FF" />
                  <Text style={styles.dateTimeValue}>12:00 - 13:00</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* 4. Dụng cụ đã thuê & Nút thao tác phiếu trả */}
        <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>DỤNG CỤ ĐÃ THUÊ</Text>
        </View>

        <View style={styles.equipmentCard}>
          <EquipmentItem 
            name="Training Ball (x2)" 
            qty={2} price="100.000 VNĐ" 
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
          
          {/* Nút Thêm/Xem phiếu trả dụng cụ (MỚI THÊM) */}
          <TouchableOpacity 
            style={styles.returnSlipBtn}
            activeOpacity={0.8}
            onPress={() => {/* Điều hướng sang màn hình Phiếu trả */}}
          >
            <Icon name="file-text" size={18} color="white" />
            <Text style={styles.returnSlipBtnText}>THÊM/XEM PHIẾU TRẢ DỤNG CỤ</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Phương thức thanh toán */}
        <View style={styles.paymentMethodCard}>
          <View style={styles.paymentLeft}>
            <View style={styles.goIconBg}>
              <Text style={styles.goText}>GO</Text>
            </View>
            <View>
              <Text style={styles.paymentLabel}>PHƯƠNG THỨC THANH TOÁN</Text>
              <Text style={styles.paymentValue}>E-wallet (GoPay)</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color="#5A5C5C" />
        </View>

        {/* 6. Tổng kết tiền */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Phí dịch vụ</Text>
            <Text style={styles.totalValueText}>300.000 VNĐ</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Phí phát sinh</Text>
            <Text style={styles.totalValueText}>30.000 VNĐ</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Thuế</Text>
            <Text style={styles.totalValueText}>6.500 VNĐ</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Tổng tiền</Text>
            <Text style={styles.grandTotalValue}>336.500 VNĐ</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

/** Component con cho từng dụng cụ */
const EquipmentItem = ({ name, qty, price, icon, iconColor }: any) => (
  <View style={styles.equipItem}>
    <View style={styles.equipLeft}>
      <View style={styles.equipIconBg}>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9FC' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  } as ViewStyle,
  backBtn: { padding: 8 },
  headerTitle: { color: 'white', fontSize: 18, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' } as TextStyle,
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60 },

  orderHeader: { alignItems: 'center', marginBottom: 32 },
  orderId: { fontSize: 32, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  paymentDate: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C', marginTop: 4 } as TextStyle,

  mainCard: {
    backgroundColor: 'white',
    borderRadius: 48,
    overflow: 'hidden',
    marginBottom: 24,
    ...Platform.select({ ios: { shadowOpacity: 0.1, shadowRadius: 10 }, android: { elevation: 4 } }),
  } as ViewStyle,
  courtHeroImg: { width: '100%', height: 192 } as ImageStyle,
  cardInfoPadding: { padding: 24 },
  courtNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  courtTitle: { fontSize: 24, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  courtSubTitle: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C', marginVertical: 4 } as TextStyle,
  blueIconBg: { padding: 12, backgroundColor: 'rgba(89, 162, 255, 0.10)', borderRadius: 9999 },

  dateTimeRow: { flexDirection: 'row', gap: 32, marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F1F1' },
  dateTimeItem: { flex: 1 },
  dateTimeLabel: { fontSize: 10, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#5A5C5C', letterSpacing: 1 },
  valIconRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  dateTimeValue: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,

  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 8 },
  sectionLabel: { fontSize: 12, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#5A5C5C', letterSpacing: 2 },
  
  equipmentCard: {
    backgroundColor: '#F0F1F1',
    borderRadius: 48,
    padding: 24,
    gap: 16,
    marginBottom: 24,
  } as ViewStyle,
  equipItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  equipLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  equipIconBg: { width: 48, height: 48, backgroundColor: 'white', borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  equipName: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  equipQty: { fontSize: 12, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C' } as TextStyle,
  equipPrice: { fontSize: 15, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F', textAlign: 'right' } as TextStyle,

  // Style cho nút Phiếu trả (MỚI)
  returnSlipBtn: {
    flexDirection: 'row',
    backgroundColor: '#59A2FF',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  } as ViewStyle,
  returnSlipBtnText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '800',
    letterSpacing: 0.5,
  } as TextStyle,

  paymentMethodCard: {
    backgroundColor: '#E7E8E8',
    borderRadius: 48,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  } as ViewStyle,
  paymentLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goIconBg: { width: 40, height: 40, backgroundColor: '#59A2FF', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  goText: { color: 'white', fontSize: 12, fontFamily: 'Be Vietnam Pro', fontWeight: '900' } as TextStyle,
  paymentLabel: { fontSize: 11, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#5A5C5C', textTransform: 'uppercase' } as TextStyle,
  paymentValue: { fontSize: 16, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,

  totalCard: {
    backgroundColor: 'white',
    borderRadius: 48,
    padding: 32,
    gap: 16,
    ...Platform.select({ ios: { shadowOpacity: 0.1, shadowRadius: 10 }, android: { elevation: 3 } }),
  } as ViewStyle,
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C' } as TextStyle,
  totalValueText: { fontSize: 16, fontFamily: 'Be Vietnam Pro', color: '#5A5C5C' } as TextStyle,
  divider: { height: 1, backgroundColor: '#E7E8E8', marginVertical: 8 },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  grandTotalLabel: { fontSize: 20, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  grandTotalValue: { fontSize: 24, fontFamily: 'Be Vietnam Pro', fontWeight: '900', color: '#59A2FF' } as TextStyle,
});

export default TempInvoiceDetail;