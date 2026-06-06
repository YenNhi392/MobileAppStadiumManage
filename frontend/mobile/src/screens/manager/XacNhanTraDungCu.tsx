import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { managerHoatDongService, PhieuThueChiTiet } from '../../services/manager/hoatdong.service';
import { pickImageFromGallery, pickImageFromCamera, uploadImage } from '../../services/upload.service';

const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');

interface ReturnItem {
  madc: string;
  name: string;
  soluong: number;
  status: 'normal' | 'damaged';
  description: string;
  cost: string;
  photoUri?: string;
  photoUrl?: string;
  uploading: boolean;
}

const XacNhanTraDungCu: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { invoiceId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<PhieuThueChiTiet | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState<ReturnItem[]>([]);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!invoiceId) {
        setLoading(false);
        return;
      }
      const data = await managerHoatDongService.getChiTietPhieuThue(invoiceId);
      setDetail(data);
      setItems(
        (data?.ct_thuedungcu ?? []).map((dc) => ({
          madc: dc.madc,
          name: dc.dungcu?.loaidungcu?.tenloaidc || 'Dụng cụ',
          soluong: dc.soluong,
          status: 'normal' as const,
          description: '',
          cost: '',
          uploading: false,
        })),
      );
      setLoading(false);
    };
    fetchDetail();
  }, [invoiceId]);

  const updateItem = (madc: string, patch: Partial<ReturnItem>) =>
    setItems((prev) => prev.map((it) => (it.madc === madc ? { ...it, ...patch } : it)));

  const setStatus = (madc: string, status: 'normal' | 'damaged') =>
    updateItem(
      madc,
      status === 'normal'
        ? { status, description: '', cost: '', photoUri: undefined, photoUrl: undefined }
        : { status },
    );

  const pickDamagePhoto = (madc: string) => {
    const doUpload = async (picker: () => Promise<any>) => {
      const asset = await picker();
      if (!asset) return;
      updateItem(madc, { photoUri: asset.uri, uploading: true });
      const result = await uploadImage('huhong', asset);
      if (result.success) {
        updateItem(madc, { photoUrl: result.url, uploading: false });
      } else {
        updateItem(madc, { uploading: false });
        Alert.alert('Lỗi upload', result.error || 'Không thể tải ảnh lên.');
      }
    };
    Alert.alert('Ảnh hư hỏng', 'Bạn muốn lấy ảnh từ đâu?', [
      { text: 'Thư viện ảnh', onPress: () => doUpload(pickImageFromGallery) },
      { text: 'Chụp ảnh', onPress: () => doUpload(pickImageFromCamera) },
      { text: 'Hủy', style: 'cancel' },
    ]);
  };

  const hasDamaged = items.some((i) => i.status === 'damaged');
  const totalDamageCost = items.reduce(
    (s, i) => s + (i.status === 'damaged' ? parseInt(i.cost, 10) || 0 : 0),
    0,
  );

  const handleConfirm = async () => {
    if (items.some((i) => i.uploading)) {
      Alert.alert('Thông báo', 'Vui lòng đợi ảnh tải lên xong.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = items.map((it) => ({
        madc: it.madc,
        ghichuhuhong: it.status === 'damaged' ? it.description || undefined : undefined,
        tienphatsinh: it.status === 'damaged' ? parseInt(it.cost, 10) || 0 : 0,
        anhhuhong: it.status === 'damaged' ? it.photoUrl : undefined,
      }));
      const res = await managerHoatDongService.traDungCu(invoiceId, payload);
      if (!res.success) {
        Alert.alert('Lỗi', 'Không thể xác nhận trả dụng cụ.');
        return;
      }

      if (totalDamageCost > 0) {
        navigation.navigate('ThanhToanPhatSinh', {
          invoiceId,
          tongPhatSinh: totalDamageCost,
          phatSinhItems: items
            .filter((i) => i.status === 'damaged')
            .map((i) => ({ label: i.name, value: parseInt(i.cost, 10) || 0 })),
          customerName: detail?.khachhang?.hovaten || '',
          customerPhone: detail?.khachhang?.sdt || '',
        });
      } else {
        Alert.alert('Thành công', 'Đã xác nhận trả dụng cụ thành công!', [
          {
            text: 'OK',
            onPress: () =>
              navigation.navigate('InvoiceDetail', {
                invoiceId,
                flowType: 'COMPLETED',
                hasEquipment: true,
                hasExtraFee: false,
                returnToActivityOnBack: true,
              }),
          },
        ]);
      }
    } catch {
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi xác nhận.');
    } finally {
      setSubmitting(false);
    }
  };

  const ctSan = detail?.ct_thuesan?.[0];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>XÁC NHẬN TRẢ DỤNG CỤ</Text>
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
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>XÁC NHẬN TRẢ DỤNG CỤ</Text>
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
            <View style={{ width: 20 }} />
            <Icon name="clock" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>
              {ctSan ? `${fmtGio(ctSan.giobd)} - ${fmtGio(ctSan.giokt)}` : '—'}
            </Text>
          </View>
        </View>

        {/* 2. Equipment List Section */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>DANH SÁCH DỤNG CỤ</Text>

          {items.length === 0 ? (
            <View style={styles.equipCard}>
              <Text style={styles.emptyText}>Không có dụng cụ trong phiếu này.</Text>
            </View>
          ) : (
            items.map((it) => (
                <View key={it.madc} style={styles.equipCard}>
                  {/* Equipment Header */}
                  <View style={styles.equipHeader}>
                    <View style={styles.equipIconBg}>
                      <Icon name="target" size={20} color="#59A2FF" />
                    </View>
                    <View style={{ flex: 1 }}>
                      {/* Thêm [Số thứ tự] vào tên để dễ phân biệt các món giống nhau */}
                      <Text style={styles.equipName}>{it.name}</Text>
                      
                      {/* Đổi cách hiển thị: Bỏ chữ "Số lượng", chỉ hiển thị Mã ID */}
                      <Text style={styles.equipQty}>
                        Mã định danh: {it.madc}
                      </Text>
                    </View>
                  </View>

                {/* Status toggle */}
                <View style={styles.subItemContainer}>
                  <View style={styles.subItemHeader}>
                    <Text style={styles.subItemNum}>Tình trạng</Text>
                    <View style={styles.statusToggle}>
                      <TouchableOpacity
                        style={[styles.statusBtn, it.status === 'normal' && styles.statusBtnNormalActive]}
                        onPress={() => setStatus(it.madc, 'normal')}
                      >
                        <Text style={[styles.statusBtnText, it.status === 'normal' && styles.statusBtnTextNormalActive]}>
                          Bình thường
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.statusBtn, it.status === 'damaged' && styles.statusBtnDamagedActive]}
                        onPress={() => setStatus(it.madc, 'damaged')}
                      >
                        <Text style={[styles.statusBtnText, it.status === 'damaged' && styles.statusBtnTextDamagedActive]}>
                          Hư hỏng
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Damaged: Detail fields */}
                  {it.status === 'damaged' && (
                    <View style={styles.damagedFields}>
                      <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Miêu tả chi tiết hư hỏng</Text>
                        <View style={styles.textareaBox}>
                          <TextInput
                            style={styles.textareaInput}
                            placeholder="Nhập mô tả..."
                            placeholderTextColor="#6B7280"
                            multiline
                            value={it.description}
                            onChangeText={(v) => updateItem(it.madc, { description: v })}
                          />
                        </View>
                      </View>
                      <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Phí phát sinh (đ)</Text>
                        <View style={styles.costInputBox}>
                          <TextInput
                            style={styles.costInput}
                            placeholder="0"
                            placeholderTextColor="#6B7280"
                            keyboardType="numeric"
                            value={it.cost}
                            onChangeText={(v) => updateItem(it.madc, { cost: v.replace(/[^0-9]/g, '') })}
                          />
                        </View>
                      </View>
                      <TouchableOpacity style={styles.imgUploadDamaged} onPress={() => pickDamagePhoto(it.madc)}>
                        {it.photoUri || it.photoUrl ? (
                          <>
                            <Image source={{ uri: it.photoUrl || it.photoUri }} style={styles.damagePreview} resizeMode="cover" />
                            {it.uploading ? (
                              <View style={styles.damageOverlay}>
                                <ActivityIndicator color="#fff" />
                              </View>
                            ) : (
                              <View style={styles.damageBadge}>
                                <Icon name="check" size={14} color="white" />
                              </View>
                            )}
                          </>
                        ) : (
                          <View style={styles.damageUploadInner}>
                            <Icon name="camera" size={18} color="white" />
                            <Text style={styles.imgUploadDamagedText}>Ảnh xác nhận hư hỏng</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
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

        {/* 4. ID Photos (read-only) */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>ẢNH CCCD/CMND</Text>
          <View style={styles.idPhotosRow}>
            <View style={styles.idPhotoWrapper}>
              <View style={styles.idPhotoBox}>
                {detail?.anhcccdmattruoc ? (
                  <Image source={{ uri: detail.anhcccdmattruoc }} style={styles.idPhotoImg} resizeMode="cover" />
                ) : (
                  <Icon name="image" size={32} color="#94A3B8" />
                )}
              </View>
              <Text style={styles.idPhotoLabel}>Mặt trước</Text>
            </View>
            <View style={styles.idPhotoWrapper}>
              <View style={styles.idPhotoBox}>
                {detail?.anhcccdmatsau ? (
                  <Image source={{ uri: detail.anhcccdmatsau }} style={styles.idPhotoImg} resizeMode="cover" />
                ) : (
                  <Icon name="image" size={32} color="#94A3B8" />
                )}
              </View>
              <Text style={styles.idPhotoLabel}>Mặt sau</Text>
            </View>
          </View>
        </View>

        {/* 5. Total Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>Phí phát sinh</Text>
            <Text style={styles.totalRowValue}>{totalDamageCost.toLocaleString('vi-VN')}đ</Text>
          </View>
          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>Tổng tiền</Text>
            <Text style={styles.grandTotalValue}>{totalDamageCost.toLocaleString('vi-VN')}đ</Text>
          </View>
        </View>

      </ScrollView>

      {/* Footer */}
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
            <Text style={styles.confirmBtnText}>
              {hasDamaged ? 'XÁC NHẬN & THANH TOÁN PHÁT SINH' : 'XÁC NHẬN TRẢ DỤNG CỤ'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: { height: 64, backgroundColor: '#59A2FF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '700' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 100 },

  bookingCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, marginBottom: 28, borderWidth: 1, borderColor: '#D1D5DB' },
  orderId: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#59A2FF', marginBottom: 12 },
  dateTimeRow: { flexDirection: 'row', alignItems: 'center' },
  dateTimeText: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752', marginLeft: 8 },

  sectionWrapper: { marginBottom: 24 },
  sectionLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#717783', marginBottom: 12, letterSpacing: 1 },

  equipCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#D1D5DB' },
  equipHeader: { flexDirection: 'row', alignItems: 'center' },
  equipIconBg: { width: 44, height: 44, backgroundColor: '#F2F3FB', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  equipName: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#191C21' },
  equipQty: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783', marginTop: 2 },
  emptyText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#717783', textAlign: 'center' },

  subItemContainer: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#ECEDF6' },
  subItemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  subItemNum: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '600', color: '#414752' },
  statusToggle: { flexDirection: 'row', backgroundColor: '#F2F3FB', borderRadius: 8, padding: 3 },
  statusBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  statusBtnNormalActive: { backgroundColor: 'white' },
  statusBtnDamagedActive: { backgroundColor: '#BA1A1A' },
  statusBtnText: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783' },
  statusBtnTextNormalActive: { color: '#59A2FF' },
  statusBtnTextDamagedActive: { color: 'white' },

  damagedFields: { gap: 12 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#414752' },
  textareaBox: { backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', padding: 12, minHeight: 60 },
  textareaInput: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#191C21', padding: 0 },
  costInputBox: { backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', padding: 12 },
  costInput: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#191C21', padding: 0 },
  imgUploadDamaged: { height: 120, backgroundColor: '#BA1A1A', borderRadius: 8, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  damageUploadInner: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' },
  imgUploadDamagedText: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: 'white' },
  damagePreview: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  damageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  damageBadge: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: '#22C55E', justifyContent: 'center', alignItems: 'center' },

  renterCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#D1D5DB' },
  renterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  renterDivider: { height: 1, backgroundColor: '#E0E2EA', marginVertical: 12 },
  renterLabel: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752' },
  renterValue: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#191C21' },

  idPhotosRow: { flexDirection: 'row', gap: 16 },
  idPhotoWrapper: { flex: 1, alignItems: 'center', gap: 6 },
  idPhotoBox: { width: '100%', height: 100, backgroundColor: '#F2F3FB', borderRadius: 12, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  idPhotoImg: { width: '100%', height: '100%' },
  idPhotoLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783' },

  totalCard: { backgroundColor: 'white', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#D1D5DB' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalDivider: { height: 1, backgroundColor: '#E0E2EA', marginVertical: 12 },
  totalRowLabel: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752' },
  totalRowValue: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#191C21' },
  grandTotalValue: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#59A2FF' },

  bottomBtnContainer: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 32 : 20, paddingTop: 12, backgroundColor: 'white' },
  confirmBtn: { backgroundColor: '#005FAF', borderRadius: 9999, height: 56, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: {
    color: 'white',
    fontSize: 18,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});

export default XacNhanTraDungCu;
