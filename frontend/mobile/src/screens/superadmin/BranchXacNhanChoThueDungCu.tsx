import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  StatusBar,
  } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { hoatDongService } from '../../services/superadmin/hoatdong.service';
import { SuperAdminHeader } from '../../components/SuperAdminHeader'

const BranchXacNhanChoThueDungCu: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const maphieuthue = route.params?.maphieuthue ?? route.params?.invoiceId;
  const invoiceId = maphieuthue;
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    if (!maphieuthue) {
      Alert.alert('Lỗi', 'Thiếu mã phiếu thuê.');
      return;
    }
    setSaving(true);
    try {
      const ok = await hoatDongService.choThueDungCu(maphieuthue);
      if (ok) {
        Alert.alert('Thành công', 'Đã xác nhận cho thuê dụng cụ.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Lỗi', 'Không thể xác nhận. Vui lòng thử lại.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Không thể xác nhận. Vui lòng thử lại.';
      Alert.alert('Lỗi', msg);
    } finally {
      setSaving(false);
    }
  };

  const equipmentList = [
    { id: 1, name: 'Training Ball (x2)', qty: 2, price: '10.000 VND', icon: 'target', iconColor: '#59A2FF' },
    { id: 2, name: 'Team Bibs', qty: 10, price: '20.000 VND', icon: 'shield', iconColor: '#59A2FF' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <SuperAdminHeader title="XÁC NHẬN CHO THUÊ DỤNG CỤ" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* 1. Booking Card */}
        <View style={styles.bookingCard}>
          <Text style={styles.orderId}>MÃ ĐƠN {invoiceId || '#88219'}</Text>
          <View style={styles.dateTimeRow}>
            <Icon name="calendar" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>12/10/2023</Text>
            <View style={styles.dateTimeSpacer} />
            <Icon name="clock" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>18:00 - 19:30</Text>
          </View>
        </View>

        {/* 2. Equipment List */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>DANH SÁCH DỤNG CỤ</Text>
          <View style={styles.equipCard}>
            {equipmentList.map((item, index) => (
              <View key={item.id}>
                {index > 0 && <View style={styles.equipDivider} />}
                <View style={styles.equipRow}>
                  <View style={styles.equipLeft}>
                    <View style={styles.equipIconBg}>
                      <Icon name={item.icon} size={20} color={item.iconColor} />
                    </View>
                    <View>
                      <Text style={styles.equipName}>{item.name}</Text>
                      <Text style={styles.equipQty}>Quantity: {item.qty}</Text>
                    </View>
                  </View>
                  <Text style={styles.equipPrice}>{item.price}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* 3. Staff Section */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>NHÂN VIÊN TRỰC CA</Text>
          <View style={styles.staffCard}>
            <View style={styles.staffAvatar}>
              <Icon name="user" size={24} color="#59A2FF" />
            </View>
            <View style={styles.staffInfo}>
              <Text style={styles.staffName}>Nguyễn Văn A</Text>
              <Text style={styles.staffRole}>Nhân viên</Text>
            </View>
            <TouchableOpacity style={styles.phoneBtn}>
              <Icon name="phone" size={18} color="#59A2FF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. Renter Info */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>THÔNG TIN NGƯỜI THUÊ</Text>
          <View style={styles.renterCard}>
            <View style={styles.renterRow}>
              <Text style={styles.renterLabel}>Họ và tên</Text>
              <Text style={styles.renterValue}>Trần Thị B</Text>
            </View>
            <View style={styles.renterDivider} />
            <View style={styles.renterRow}>
              <Text style={styles.renterLabel}>Số điện thoại</Text>
              <Text style={styles.renterValue}>093636363636</Text>
            </View>
          </View>
        </View>

        {/* 5. ID Photos */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>ẢNH CCCD/CMND</Text>
          <View style={styles.idPhotosRow}>
            <TouchableOpacity style={styles.idPhotoBox}>
              <Icon name="camera" size={28} color="#59A2FF" />
              <Text style={styles.idPhotoText}>Mặt trước</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.idPhotoBox}>
              <Icon name="credit-card" size={28} color="#59A2FF" />
              <Text style={styles.idPhotoText}>Mặt sau</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 6. Price Summary */}
        <View style={styles.priceSummaryCard}>
          <Text style={styles.priceLabel}>Phí thuê dụng cụ</Text>
          <Text style={styles.priceValue}>150.000 VNĐ</Text>
        </View>

      </ScrollView>

      {/* Footer Action */}
      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity style={[styles.confirmBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={handleConfirm} disabled={saving}>
          <Text style={styles.confirmBtnText}>{saving ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN CHO THUÊ'}</Text>
        </TouchableOpacity>
      </View>
    </View>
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
    color: '#414752', // rgba(65,71,82,1)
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
    backgroundColor: '#F2F3FB', // rgba(242,243,251,1)
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  equipName: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#191C21', // rgba(25,28,33,1)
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

  // --- 3. Staff Section ---
  staffCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  staffAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ECEDF6', // rgba(236,237,246,1)
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  staffInfo: {
    flex: 1,
  },
  staffName: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '500',
    color: '#191C21',
  },
  staffRole: {
    fontSize: 16,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    color: '#414752',
    marginTop: 2,
  },
  phoneBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#D4E3FF', // rgba(212,227,255,1)
    justifyContent: 'center',
    alignItems: 'center',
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

export default BranchXacNhanChoThueDungCu;
