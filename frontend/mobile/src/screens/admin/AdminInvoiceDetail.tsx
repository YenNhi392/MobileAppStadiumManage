import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { doanhThuService } from '../../services/admin/doanhthu.service';
import { hoatDongService } from '../../services/admin/hoatdong.service';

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

import { AdminHeader } from '../../components/AdminHeader'

const fmtVND = (n: number) => `${Number(n || 0).toLocaleString('vi-VN')} VNĐ`;
const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');

/**
 * Các loại flow tương ứng với trạng thái của đơn hàng
 * CONFIRM_RENTAL: Chờ xác nhận thuê (Detail1)
 * CHECK_IN: Chờ check-in (Detail2)
 * RETURN_EQUIPMENT: Đang thuê, chờ trả dụng cụ (Detail3)
 * COMPLETED: Đã hoàn thành (Detail4)
 */
export type FlowType = 'CONFIRM_RENTAL' | 'CHECK_IN' | 'RETURN_EQUIPMENT' | 'COMPLETED';

const AdminInvoiceDetail: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { flowType = 'COMPLETED' } = route.params || {};
  const viewOnly = route.params?.viewOnly === true;
  const maphieuthue = route.params?.maphieuthue ?? route.params?.invoiceId;

  const [loading, setLoading] = useState(true);
  const [hd, setHd] = useState<any>(null);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('AdminHome');
  };

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!maphieuthue) {
          setLoading(false);
          return;
        }
        setLoading(true);
        const data = await doanhThuService.getHoaDonDetail(maphieuthue);
        if (active) {
          setHd(data);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [maphieuthue]),
  );

  const ctSanList: any[] = hd?.ct_thuesan ?? [];
  const ctSan = ctSanList[0];
  const ctDungCu: any[] = hd?.ct_thuedungcu ?? [];
  const hasEquipment = ctDungCu.length > 0;
  const hasExtraFee = Number(hd?.tongtienthechandc ?? 0) > 0;
  const invoiceId = maphieuthue;

  // Load detail and dynamically override flowType if expired
  let activeFlowType = flowType;
  if (hd) {
    const status = suyRaStatus(hd.trangthai);
    if (status === 'completed') {
      activeFlowType = 'COMPLETED';
    } else if (status === 'pending_checkin') {
      const todayStr = getLocalDateStr();
      const dateStr = String(hd.ngaylap ?? '').slice(0, 10);
      const ct = hd.ct_thuesan?.[0];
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
          buttonAction: () => navigation.navigate('XacNhanChoThueDungCu', { maphieuthue }),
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
              const success = await hoatDongService.choThueDungCu(maphieuthue);
              if (success) {
                Alert.alert('Thành công', 'Đã check-in thành công!', [
                  { text: 'OK', onPress: () => navigation.navigate('AdminInvoiceDetail', { maphieuthue, flowType: 'COMPLETED' }) }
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
          buttonAction: () => navigation.navigate('XacNhanTraDungCu', { maphieuthue }),
          statusText: 'ĐÃ NHẬN SÂN',
          equipLabel: 'DỤNG CỤ ĐANG THUÊ',
          buttonColor: '#005FAF',
          buttonTextColor: 'white'
        };
      case 'COMPLETED':
      default:
        let displayStatus = 'ĐÃ HOÀN THÀNH';
        if (hd) {
          const status = suyRaStatus(hd.trangthai);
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

  // Bug #11: ẩn nút hành động khi đơn đã ở trạng thái kết thúc (đã xác nhận / đã hủy)
  const trangthai = String(hd?.trangthai ?? '').toUpperCase();
  const isStatusFinal = trangthai === 'ĐÃ XÁC NHẬN' || trangthai === 'ĐÃ HỦY';

  // Bug #13: tổng tiền sân = cộng thành tiền của tất cả sân trong hóa đơn
  const tienSan = ctSanList.reduce(
    (sum, cs) => sum + Number(cs?.thanhtien ?? 0),
    0,
  );
  const tienGiamGia = ctSanList.reduce(
    (sum, cs) => sum + Number(cs?.giamgia ?? 0),
    0,
  );
  const tienSanTruocGiam = tienSan + tienGiamGia;
  // Bug #12: tổng tiền dụng cụ = cộng đơn giá cho thuê của từng dụng cụ
  const tienDC = ctDungCu.reduce(
    (sum, dc) => sum + Number(dc?.dongiachothue ?? 0),
    0,
  );
  const tienPhatSinh = Number(hd?.tongtienthechandc ?? 0);
  // Bug #12: tổng tiền = phí sân + phí dụng cụ + phí phát sinh
  const totalAmount = tienSan + tienDC + tienPhatSinh;

  if (loading) {
    return (
      <View style={styles.container}>
        <AdminHeader title="CHI TIẾT HÓA ĐƠN" />
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CHI TIẾT HÓA ĐƠN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Status & Identity */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>MÃ ĐƠN {invoiceId || '—'}</Text>
          <Text style={styles.paymentDate}>Trạng thái: {hd?.trangthai || config.statusText}</Text>
        </View>

        {/* Venue Hero Card */}
        <View style={styles.venueCard}>
          <Image
            source={{ uri: 'https://placehold.co/600x300' }}
            style={styles.venueHeroImg}
          />
          <View style={styles.venueInfoPadding}>
            <View style={styles.venueNameRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.venueTitle}>{hd?.coso?.tencs || 'Cơ sở'}</Text>
                <View style={styles.addressRow}>
                  <Icon name="map-pin" size={14} color="#5A5C5C" />
                  <Text style={styles.addressText}>{hd?.coso?.diachi || 'Chưa có địa chỉ'}</Text>
                </View>
                <View style={styles.addressRow}>
                  <Icon name="calendar" size={14} color="#59A2FF" />
                  <Text style={styles.addressText}>
                    {String(hd?.ngaylap ?? '').slice(0, 10) || '—'}
                  </Text>
                </View>
                <View style={styles.addressRow}>
                  <Icon name="user" size={14} color="#5A5C5C" />
                  <Text style={styles.addressText}>
                    Khách: {hd?.khachhang?.hovaten || 'Khách lẻ'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.blueIconCircle}>
                <Icon name="user" size={20} color="#59A2FF" />
              </TouchableOpacity>
            </View>

            {/* Bug #13: hiển thị tất cả sân trong hóa đơn */}
            {ctSanList.length === 0 ? (
              <Text style={[styles.venueSubTitle, { marginTop: 12 }]}>Không có sân</Text>
            ) : (
              ctSanList.map((cs, idx) => (
                <View key={cs?.masan ?? cs?.san?.masan ?? idx} style={styles.courtRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.venueSubTitle}>{cs?.san?.tensan || 'Sân'}</Text>
                    <Text style={styles.courtSubText}>
                      {cs?.san?.loaithethao?.tenloaithethao || 'Chung'}
                    </Text>
                  </View>
                  <View style={styles.valIconRow}>
                    <Icon name="clock" size={14} color="#59A2FF" />
                    <Text style={styles.dateTimeValue}>
                      {`${fmtGio(cs.giobd)} - ${fmtGio(cs.giokt)}`}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Services & Equipment Section */}
        {hasEquipment && (
          <>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>{config.equipLabel}</Text>
            </View>
            <View style={styles.equipmentCard}>
              {ctDungCu.map((dc, idx) => (
                <EquipmentItem
                  key={dc.madc ?? idx}
                  name={dc.dungcu?.loaidungcu?.tenloaidc || dc.madc || 'Dụng cụ'}
                  qty={dc.madc || ''}
                  price={fmtVND(Number(dc.dongiachothue ?? 0))}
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
            <Text style={styles.totalValueText}>{fmtVND(tienSanTruocGiam)}</Text>
          </View>
          {tienGiamGia > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Chiết khấu hạng</Text>
              <Text style={styles.discountValueText}>-{fmtVND(tienGiamGia)}</Text>
            </View>
          )}
          {hasEquipment && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Phí thuê dụng cụ</Text>
              <Text style={styles.totalValueText}>{fmtVND(tienDC)}</Text>
            </View>
          )}
          {hasExtraFee && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelText}>Phí phát sinh</Text>
              <Text style={styles.totalValueText}>{fmtVND(tienPhatSinh)}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Tổng tiền</Text>
            <Text style={styles.grandTotalValue}>{totalAmount.toLocaleString('vi-VN')} VNĐ</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions — Bug #26: ẩn khi chỉ xem (viewOnly) */}
      {!viewOnly && (
        <View style={styles.bottomBtnContainer}>
          {/* Bug #11: ẩn nút chính khi đơn đã xác nhận / đã hủy */}
          {!isStatusFinal && (
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: config.buttonColor }]}
              activeOpacity={0.8}
              onPress={config.buttonAction}
            >
              <Text style={[styles.confirmBtnText, { color: config.buttonTextColor }]}>
                {config.buttonLabel}
              </Text>
            </TouchableOpacity>
          )}

          {/* Nút trở về phụ cho flow Detail3 */}
          {flowType === 'RETURN_EQUIPMENT' && (
            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: '#C1C6D4', marginTop: 12 }]}
              onPress={handleBack}
            >
              <Text style={[styles.confirmBtnText, { color: '#2D2F2F' }]}>TRỞ VỀ</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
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
        <Text style={styles.equipQty}>Mã: {qty}</Text>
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
  courtRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F0F1F1' },
  courtSubText: { fontSize: 13, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#5A5C5C', marginTop: 2 },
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

export default AdminInvoiceDetail;
