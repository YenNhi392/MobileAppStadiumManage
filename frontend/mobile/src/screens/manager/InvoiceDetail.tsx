import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { managerDoanhThuService } from '../../services/manager/doanhthu.service';
import { managerHoatDongService } from '../../services/manager/hoatdong.service';

const getLocalDateStr = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getLocalTimeMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const suyRaStatus = (trangthai?: string): string => {
  const t = (trangthai ?? '').toLowerCase();
  if (t.includes('đang thuê')) return 'renting';
  if (t.includes('đã thanh toán') || t.includes('hoàn thành')) return 'completed';
  return 'pending_checkin';
};


/**
 * Các loại flow tương ứng với trạng thái của đơn hàng
 * CONFIRM_RENTAL: Chờ xác nhận thuê (Detail1)
 * CHECK_IN: Chờ check-in (Detail2)
 * RETURN_EQUIPMENT: Đang thuê, chờ trả dụng cụ (Detail3)
 * COMPLETED: Đã hoàn thành (Detail4)
 */
export type FlowType = 'CONFIRM_RENTAL' | 'CHECK_IN' | 'RETURN_EQUIPMENT' | 'COMPLETED';

const formatVND = (amount: number) => {
  return amount.toLocaleString('vi-VN') + ' VNĐ';
};

const InvoiceDetail: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { 
    invoiceId, 
    flowType = 'COMPLETED',
    hasEquipment: hasEquipmentProp = true, 
    hasExtraFee = false,
    returnToActivityOnBack = false,
  } = route.params || {};

  const handleBack = () => {
    if (returnToActivityOnBack) {
      navigation.popToTop();
      return;
    }
    navigation.goBack();
  };

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!invoiceId) {
        setLoading(false);
        return;
      }
      try {
        const data = await managerDoanhThuService.getHoaDonDetail(invoiceId);
        setDetail(data);
      } catch (e) {
        console.error('Lỗi khi tải chi tiết hóa đơn:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [invoiceId]);

  // Load detail and dynamically override flowType if expired
  let activeFlowType = flowType;
  if (detail) {
    const status = suyRaStatus(detail.trangthai);
    if (status === 'completed') {
      activeFlowType = 'COMPLETED';
    } else if (status === 'pending_checkin') {
      const todayStr = getLocalDateStr();
      const dateStr = String(detail.ngaylap ?? '').slice(0, 10);
      const ct = detail.ct_thuesan?.[0];
      if (ct) {
        if (dateStr < todayStr) {
          activeFlowType = 'COMPLETED';
        } else if (dateStr === todayStr) {
          const currentMin = getLocalTimeMinutes();
          const endMin = toMinutes(ct.giokt);
          if (currentMin > endMin) {
            activeFlowType = 'COMPLETED';
          }
        }
      }
    }
  }

  // Cấu hình linh hoạt dựa trên flowType
  const getConfig = () => {
    switch (activeFlowType as FlowType) {
      case 'CONFIRM_RENTAL':
        return {
          buttonLabel: 'XÁC NHẬN CHO THUÊ',
          buttonAction: () => navigation.navigate('XacNhanChoThueDungCu', { invoiceId }),
          statusText: 'CHỜ XÁC NHẬN',
          equipLabel: 'DỤNG CỤ THUÊ',
          buttonColor: '#005FAF',
          buttonTextColor: 'white'
        };
      case 'CHECK_IN':
        return {
          buttonLabel: 'CHECK IN',
          buttonAction: async () => {
            setLoading(true);
            try {
              const success = await managerHoatDongService.choThueDungCu(invoiceId, {});
              if (success) {
                Alert.alert('Thành công', 'Đã check-in thành công!', [
                  { text: 'OK', onPress: () => navigation.navigate('InvoiceDetail', { invoiceId, flowType: 'COMPLETED' }) }
                ]);
              } else {
                Alert.alert('Lỗi', 'Không thể thực hiện check-in.');
              }
            } catch (err: any) {
              const msg = err.response?.data?.error || 'Đã xảy ra lỗi khi check-in.';
              Alert.alert('Lỗi', msg);
            } finally {
              setLoading(false);
            }
          },
          statusText: 'CHỜ CHECK-IN',
          equipLabel: 'DỤNG CỤ THUÊ',
          buttonColor: '#005FAF',
          buttonTextColor: 'white'
        };
      case 'RETURN_EQUIPMENT':
        return {
          buttonLabel: 'TRẢ DỤNG CỤ',
          buttonAction: () => navigation.navigate('XacNhanTraDungCu', { invoiceId }),
          statusText: 'ĐÃ NHẬN SÂN',
          equipLabel: 'DỤNG CỤ ĐANG THUÊ',
          buttonColor: '#005FAF',
          buttonTextColor: 'white'
        };
      case 'COMPLETED':
      default:
        let displayStatus = 'ĐÃ HOÀN THÀNH';
        if (detail) {
          const status = suyRaStatus(detail.trangthai);
          if (status === 'pending_checkin') {
            displayStatus = 'ĐÃ QUÁ HẠN';
          }
        }
        return {
          buttonLabel: 'TRỞ VỀ',
          buttonAction: handleBack,
          statusText: displayStatus,
          equipLabel: 'DỤNG CỤ ĐÃ TRẢ',
          buttonColor: '#C1C6D4',
          buttonTextColor: '#2D2F2F'
        };
    }
  };

  const config = getConfig();

  // Dùng data thật nếu có
  const ctSan = detail?.ct_thuesan?.[0];
  const ctDungCu = detail?.ct_thuedungcu ?? [];
  const groupedEquipment = Object.values(
    ctDungCu.reduce((acc: any, curr: any) => {
      const name = curr.dungcu?.loaidungcu?.tenloaidc || 'Dụng cụ';
      const price = Number(curr.dongiachothue ?? 0);

      if (!acc[name]) {
        acc[name] = { name: name, qty: 1, totalPrice: price };
      } else {
        acc[name].qty += 1;
        acc[name].totalPrice += price;
      }
      return acc;
    }, {})
  );
  const hasEquipment = groupedEquipment.length > 0 || hasEquipmentProp;
  const tongtienthuesan = Number(detail?.tongtienthuesan ?? 0);
  const tongtienthuedc = Number(detail?.tongtienthuedc ?? 0);
  const tongtienthechandc = Number(detail?.tongtienthechandc ?? 0);
  const tongtienphieuthue = Number(detail?.tongtienphieuthue ?? 0);
  const discountAmount = (detail?.ct_thuesan ?? []).reduce(
    (sum: number, slot: any) => sum + Number(slot?.giamgia ?? 0),
    0,
  );
  const courtAmountBeforeDiscount = tongtienthuesan + discountAmount;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Icon name="chevron-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>CHI TIẾT HÓA ĐƠN</Text>
          <View style={{ width: 40 }} />
        </View>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
        >
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT HÓA ĐƠN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Status & Identity */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>MÃ ĐƠN {invoiceId || '#88219'}</Text>
          <Text style={styles.paymentDate}>Trạng thái: {config.statusText}</Text>
        </View>

        {/* Venue Hero Card */}
        <View style={styles.venueCard}>
          <Image
            source={{ uri: ctSan?.san?.hinhanh || 'https://placehold.co/600x300' }}
            style={styles.venueHeroImg}
          />
          <View style={styles.venueInfoPadding}>
            <View style={styles.venueNameRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.venueTitle}>{ctSan?.san?.tensan || 'Tên sân con'}</Text>
                <Text style={styles.venueSubTitle}>
                  {ctSan?.san?.loaithethao?.tenloaithethao || 'Chưa phân loại'}
                </Text>
                <View style={styles.addressRow}>
                  <Icon name="map-pin" size={14} color="#5A5C5C" />
                  <Text style={styles.addressText}>
                    {detail?.coso?.diachi || 'Địa chỉ cơ sở'}
                  </Text>
                </View>
                <View style={styles.addressRow}>
                  <Icon name="user" size={14} color="#5A5C5C" />
                  <Text style={styles.addressText}>
                    Khách: {detail?.khachhang?.hovaten || 'Khách lẻ'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.blueIconCircle}>
                <Icon name="user" size={20} color="#59A2FF" />
              </TouchableOpacity>
            </View>

            <View style={styles.dateTimeRow}>
              <View style={styles.dateTimeItem}>
                <Text style={styles.dateTimeLabel}>DATE</Text>
                <View style={styles.valIconRow}>
                  <Icon name="calendar" size={14} color="#59A2FF" />
                  <Text style={styles.dateTimeValue}>
                    {detail?.ngaylap
                      ? new Date(detail.ngaylap).toLocaleDateString('vi-VN')
                      : '—'}
                  </Text>
                </View>
              </View>
              <View style={styles.dateTimeItem}>
                <Text style={styles.dateTimeLabel}>TIME</Text>
                <View style={styles.valIconRow}>
                  <Icon name="clock" size={14} color="#59A2FF" />
                  <Text style={styles.dateTimeValue}>
                    {ctSan
                      ? `${String(ctSan.giobd ?? '').slice(0, 5)} - ${String(ctSan.giokt ?? '').slice(0, 5)}`
                      : '—'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Equipment Section */}
        {hasEquipment && groupedEquipment.length > 0 && (
          <>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>{config.equipLabel}</Text>
            </View>
            <View style={styles.equipmentCard}>
              {groupedEquipment.map((item: any, i: number) => (
                <EquipmentItem
                  key={i}
                  name={item.name}
                  qty={item.qty}
                  price={formatVND(item.totalPrice)}
                  icon="target"
                  iconColor="#794E6B"
                />
              ))}
            </View>
          </>
        )}

        {/* Payment Summary */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabelText}>Phí thuê sân</Text>
            <Text style={styles.totalValueText}>{formatVND(courtAmountBeforeDiscount)}</Text>
          </View>
          {discountAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Chiết khấu hạng</Text>
              <Text style={styles.discountValueText}>-{formatVND(discountAmount)}</Text>
            </View>
          )}
          {tongtienthuedc > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Phí thuê dụng cụ</Text>
              <Text style={styles.totalValueText}>{formatVND(tongtienthuedc)}</Text>
            </View>
          )}
          {tongtienthechandc > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Phát sinh</Text>
              <Text style={styles.totalValueText}>{formatVND(tongtienthechandc)}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Tổng tiền</Text>
            <Text style={styles.grandTotalValue}>{formatVND(tongtienphieuthue)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity
          style={[styles.confirmBtn, { backgroundColor: config.buttonColor }]}
          activeOpacity={0.8}
          onPress={config.buttonAction}
        >
          <Text style={[styles.confirmBtnText, { color: config.buttonTextColor }]}>
            {config.buttonLabel}
          </Text>
        </TouchableOpacity>
        
        {flowType === 'RETURN_EQUIPMENT' && (
          <TouchableOpacity 
            style={[styles.confirmBtn, { backgroundColor: '#C1C6D4', marginTop: 12 }]} 
            onPress={() => navigation.popToTop()}
          >
            <Text style={[styles.confirmBtnText, { color: '#2D2F2F' }]}>TRỞ VỀ</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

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
    <Text style={styles.equipPrice}>{price}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: { height: 64, backgroundColor: '#59A2FF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 100 },
  orderHeader: { marginBottom: 28, alignItems: 'center' },
  orderId: { fontSize: 36, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' },
  paymentDate: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#5A5C5C', marginTop: 4 },
  venueCard: { backgroundColor: 'white', borderRadius: 48, overflow: 'hidden', marginBottom: 24, borderWidth: 1.5, borderColor: '#C1C6D4' },
  venueHeroImg: { width: '100%', height: 192, resizeMode: 'cover' },
  venueInfoPadding: { padding: 24 },
  venueNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  venueTitle: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' },
  venueSubTitle: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#5A5C5C', marginTop: 4 },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  addressText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#5A5C5C' },
  blueIconCircle: { padding: 12, backgroundColor: 'rgba(89, 162, 255, 0.1)', borderRadius: 9999 },
  dateTimeRow: { flexDirection: 'row', gap: 32, marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F1F1' },
  dateTimeItem: { flex: 1 },
  dateTimeLabel: { fontSize: 10, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#5A5C5C', letterSpacing: 1 },
  valIconRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  dateTimeValue: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#2D2F2F' },
  sectionHeaderRow: { marginBottom: 16, paddingHorizontal: 8 },
  sectionLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#5A5C5C', letterSpacing: 2 },
  equipmentCard: { backgroundColor: '#F0F1F1', borderRadius: 48, padding: 24, gap: 20, marginBottom: 24 },
  equipItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  equipLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  equipIconBg: { width: 48, height: 48, backgroundColor: 'white', borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  equipName: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' },
  equipQty: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#5A5C5C', marginTop: 2 },
  equipPrice: { fontSize: 15, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F', textAlign: 'right' },
  totalCard: { backgroundColor: 'white', borderRadius: 48, padding: 32, gap: 16, borderWidth: 1, borderColor: '#D1D5DB' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabelText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#5A5C5C' },
  totalValueText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#5A5C5C' },
  discountValueText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#117500' },
  divider: { height: 1, backgroundColor: '#E7E8E8', marginVertical: 4 },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  grandTotalLabel: { fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#2D2F2F' },
  grandTotalValue: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '900', color: '#59A2FF' },
  bottomBtnContainer: { paddingHorizontal: 24, paddingBottom: Platform.OS === 'ios' ? 32 : 20, paddingTop: 12, backgroundColor: '#F6F6F6' },
  confirmBtn: { borderRadius: 9999, height: 56, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', textTransform: 'uppercase' },
});

export default InvoiceDetail;
