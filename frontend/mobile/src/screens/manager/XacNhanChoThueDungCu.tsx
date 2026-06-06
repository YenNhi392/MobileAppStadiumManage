import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { managerHoatDongService, PhieuThueChiTiet } from '../../services/manager/hoatdong.service';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';

const fmtVND = (n: number) => n.toLocaleString('vi-VN') + ' VNĐ';
const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');

type PhotoState = { uri?: string; url?: string; uploading: boolean };

const XacNhanChoThueDungCu: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { invoiceId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<PhieuThueChiTiet | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [front, setFront] = useState<PhotoState>({ uploading: false });
  const [back, setBack] = useState<PhotoState>({ uploading: false });

  useEffect(() => {
    const fetchDetail = async () => {
      if (!invoiceId) {
        setLoading(false);
        return;
      }
      const data = await managerHoatDongService.getChiTietPhieuThue(invoiceId);
      setDetail(data);
      if (data?.anhcccdmattruoc) setFront({ url: data.anhcccdmattruoc, uploading: false });
      if (data?.anhcccdmatsau) setBack({ url: data.anhcccdmatsau, uploading: false });
      setLoading(false);
    };
    fetchDetail();
  }, [invoiceId]);

  const pickPhoto = useCallback(
    (side: 'front' | 'back') => {
      const setState = side === 'front' ? setFront : setBack;
      const doUpload = async (picker: () => Promise<any>) => {
        const asset = await picker();
        if (!asset) return;
        setState({ uri: asset.uri, uploading: true });
        const result = await uploadImage('cccd', asset);
        if (result.success) {
          setState({ uri: asset.uri, url: result.url, uploading: false });
        } else {
          setState({ uri: asset.uri, uploading: false });
          Alert.alert('Lỗi upload', result.error || 'Không thể tải ảnh lên.');
        }
      };
      Alert.alert('Chọn ảnh CCCD', 'Bạn muốn lấy ảnh từ đâu?', [
        { text: 'Thư viện ảnh', onPress: () => doUpload(pickImageFromGallery) },
        { text: 'Chụp ảnh', onPress: () => doUpload(pickImageFromCamera) },
        { text: 'Hủy', style: 'cancel' },
      ]);
    },
    [],
  );

  const handleConfirm = async () => {
    if (front.uploading || back.uploading) {
      Alert.alert('Thông báo', 'Vui lòng đợi ảnh tải lên xong.');
      return;
    }
    setSubmitting(true);
    try {
      const success = await managerHoatDongService.choThueDungCu(invoiceId, {
        anhcccdmattruoc: front.url,
        anhcccdmatsau: back.url,
      });
      if (success) {
        Alert.alert('Thành công', 'Đã xác nhận cho thuê dụng cụ!', [
          { text: 'OK', onPress: () => navigation.navigate('InvoiceDetail', { invoiceId, flowType: 'RETURN_EQUIPMENT' }) },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể xác nhận cho thuê dụng cụ.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Đã xảy ra lỗi khi xác nhận.';
      Alert.alert('Lỗi', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const ctSan = detail?.ct_thuesan?.[0];
  const equipmentRaw = detail?.ct_thuedungcu ?? [];

  // Gom nhóm dụng cụ cùng tên lại với nhau
  const equipmentList = Object.values(
    equipmentRaw.reduce((acc: any, curr: any) => {
      const name = curr.dungcu?.loaidungcu?.tenloaidc || 'Dụng cụ';
      const price = Number(curr.dongiachothue ?? 0);
      
      const qty = curr.soluong ? Number(curr.soluong) : 1; 

      if (!acc[name]) {
        acc[name] = { madc: curr.madc, name: name, qty: qty, totalPrice: price };
      } else {
        acc[name].qty += qty;
        acc[name].totalPrice += price;
      }
      return acc;
    }, {})
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>XÁC NHẬN CHO THUÊ DỤNG CỤ</Text>
          <View style={{ width: 40 }} />
        </View>
        <ActivityIndicator size="large" color="#59A2FF" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  const renderPhotoBox = (side: 'front' | 'back', state: PhotoState, label: string, icon: string) => (
    <TouchableOpacity style={styles.idPhotoBox} onPress={() => pickPhoto(side)} activeOpacity={0.8}>
      {state.url || state.uri ? (
        <>
          <Image source={{ uri: state.url || state.uri }} style={styles.idPhotoImg} resizeMode="cover" />
          {state.uploading && (
            <View style={styles.idPhotoOverlay}>
              <ActivityIndicator color="#fff" />
            </View>
          )}
        </>
      ) : (
        <>
          <Icon name={icon} size={28} color="#59A2FF" />
          <Text style={styles.idPhotoText}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>XÁC NHẬN CHO THUÊ DỤNG CỤ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* 1. Booking Card */}
        <View style={styles.bookingCard}>
          <Text style={styles.orderId}>MÃ ĐƠN {detail?.maphieuthue || invoiceId}</Text>
          <View style={styles.dateTimeRow}>
            <Icon name="calendar" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>
              {detail?.ngaylap ? new Date(detail.ngaylap).toLocaleDateString('vi-VN') : '—'}
            </Text>
            <View style={styles.dateTimeSpacer} />
            <Icon name="clock" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>
              {ctSan ? `${fmtGio(ctSan.giobd)} - ${fmtGio(ctSan.giokt)}` : '—'}
            </Text>
          </View>
        </View>

        {/* 2. Equipment List */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>DANH SÁCH DỤNG CỤ</Text>
          <View style={styles.equipCard}>
            {equipmentList.length === 0 ? (
              <Text style={styles.emptyText}>Không có dụng cụ trong phiếu này.</Text>
            ) : (
              equipmentList.map((item: any, index) => (
                <View key={item.madc + index}>
                  {index > 0 && <View style={styles.equipDivider} />}
                  <View style={styles.equipRow}>
                    <View style={styles.equipLeft}>
                      <View style={styles.equipIconBg}>
                        <Icon name="target" size={20} color="#59A2FF" />
                      </View>
                      <View>
                        {/* Gọi đúng tên thuộc tính item.name đã được gom ở Bước 1 */}
                        <Text style={styles.equipName}>{item.name}</Text>
                        <Text style={styles.equipQty}>Số lượng: {item.qty}</Text>
                      </View>
                    </View>
                    {/* Hiển thị tổng tiền đã cộng dồn */}
                    <Text style={styles.equipPrice}>{fmtVND(item.totalPrice)}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* 3. Renter Info */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>THÔNG TIN NGƯỜI THUÊ</Text>
          <View style={styles.renterCard}>
            <View style={styles.renterRow}>
              <Text style={styles.renterLabel}>Họ và tên</Text>
              <Text style={styles.renterValue}>{detail?.khachhang?.hovaten || '—'}</Text>
            </View>
            <View style={styles.renterDivider} />
            <View style={styles.renterRow}>
              <Text style={styles.renterLabel}>Số điện thoại</Text>
              <Text style={styles.renterValue}>{detail?.khachhang?.sdt || '—'}</Text>
            </View>
          </View>
        </View>

        {/* 4. ID Photos */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>ẢNH CCCD/CMND</Text>
          <View style={styles.idPhotosRow}>
            {renderPhotoBox('front', front, 'Mặt trước', 'camera')}
            {renderPhotoBox('back', back, 'Mặt sau', 'credit-card')}
          </View>
        </View>

        {/* 5. Price Summary */}
        <View style={styles.priceSummaryCard}>
          <Text style={styles.priceLabel}>Phí thuê dụng cụ</Text>
          <Text style={styles.priceValue}>{fmtVND(Number(detail?.tongtienthuedc ?? 0))}</Text>
        </View>

      </ScrollView>

      {/* Footer Action */}
      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity
          style={[styles.confirmBtn, submitting && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleConfirm}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.confirmBtnText}>CHECK IN</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },

  // --- Header ---
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 100,
  },

  // --- 1. Booking Card ---
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  orderId: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#59A2FF',
    marginBottom: 12,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateTimeText: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
    marginLeft: 8,
  },
  dateTimeSpacer: {
    width: 20,
  },

  // --- Section Wrapper ---
  sectionWrapper: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
    marginBottom: 12,
    letterSpacing: 1,
  },

  // --- 2. Equipment List ---
  equipCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  equipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  equipDivider: {
    height: 1,
    backgroundColor: '#ECEDF6',
    marginVertical: 16,
  },
  equipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  equipIconBg: {
    width: 48,
    height: 48,
    backgroundColor: '#F2F3FB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  equipName: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#191C21',
  },
  equipQty: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
    marginTop: 2,
  },
  equipPrice: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#191C21',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Plus Jakarta Sans',
    color: '#717783',
    textAlign: 'center',
  },

  // --- 4. Renter Info ---
  renterCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  renterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  renterDivider: {
    height: 1,
    backgroundColor: '#ECEDF6',
    marginVertical: 14,
  },
  renterLabel: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
  },
  renterValue: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#191C21',
  },

  // --- 5. ID Photos ---
  idPhotosRow: {
    flexDirection: 'row',
    gap: 16,
  },
  idPhotoBox: {
    flex: 1,
    height: 120,
    backgroundColor: '#F2F3FB',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#59A2FF',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  idPhotoImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  idPhotoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  idPhotoText: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#59A2FF',
  },

  // --- 6. Price Summary ---
  priceSummaryCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  priceLabel: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
  },
  priceValue: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#5A5C5C',
  },

  // --- Footer Button ---
  bottomBtnContainer: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    paddingTop: 12,
    backgroundColor: 'white',
  },
  confirmBtn: {
    backgroundColor: '#005FAF',
    borderRadius: 9999,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    color: 'white',
    fontSize: 20,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});

export default XacNhanChoThueDungCu;
