import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import { hoatDongService } from '../../services/superadmin/hoatdong.service';

const BranchXacNhanTraDungCu: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const maphieuthue = route.params?.maphieuthue ?? route.params?.invoiceId;
  const invoiceId = maphieuthue;
  const [saving, setSaving] = useState(false);

  // State for equipment items with sub-item statuses
  const [equipmentList, setEquipmentList] = useState([
    {
      id: 1, name: 'Training Ball', qty: 3, icon: 'target', expanded: true,
      items: [
        { num: 1, status: 'normal' as 'normal' | 'damaged', description: '', cost: '' },
        { num: 2, status: 'normal' as 'normal' | 'damaged', description: '', cost: '' },
        { num: 3, status: 'normal' as 'normal' | 'damaged', description: '', cost: '' },
      ],
    },
    {
      id: 2, name: 'Team Bibs', qty: 10, icon: 'shield', expanded: false,
      items: [
        { num: 1, status: 'normal' as 'normal' | 'damaged', description: '', cost: '' },
      ],
    },
  ]);

  const toggleExpand = (equipId: number) => {
    setEquipmentList(prev => prev.map(e =>
      e.id === equipId ? { ...e, expanded: !e.expanded } : e
    ));
  };

  const setItemStatus = (equipId: number, itemNum: number, status: 'normal' | 'damaged') => {
    setEquipmentList(prev => prev.map(e =>
      e.id === equipId
        ? { ...e, items: e.items.map(i => i.num === itemNum ? { ...i, status, description: status === 'normal' ? '' : i.description, cost: status === 'normal' ? '' : i.cost } : i) }
        : e
    ));
  };

  const setItemField = (equipId: number, itemNum: number, field: 'description' | 'cost', value: string) => {
    setEquipmentList(prev => prev.map(e =>
      e.id === equipId
        ? { ...e, items: e.items.map(i => i.num === itemNum ? { ...i, [field]: value } : i) }
        : e
    ));
  };

  // Check if any item is damaged
  const hasDamaged = equipmentList.some(e => e.items.some(i => i.status === 'damaged'));

  // Calculate total damage cost
  const totalDamageCost = equipmentList.reduce((sum, e) =>
    sum + e.items.reduce((s, i) => s + (i.status === 'damaged' ? (parseInt(i.cost) || 0) : 0), 0), 0
  );

  const handleConfirm = async () => {
    if (!maphieuthue) {
      Alert.alert('Lỗi', 'Thiếu mã phiếu thuê.');
      return;
    }
    if (hasDamaged) {
      // Có hư hỏng -> sang màn thanh toán phát sinh, kèm số tiền đền bù
      navigation.navigate('BranchThanhToanPhatSinh', {
        maphieuthue,
        soTien: totalDamageCost,
      });
      return;
    }
    setSaving(true);
    const ok = await hoatDongService.traDungCu(maphieuthue);
    setSaving(false);
    if (ok) {
      Alert.alert('Thành công', 'Đã xác nhận trả dụng cụ thành công!', [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('AdminInvoiceDetail', {
              maphieuthue,
              flowType: 'COMPLETED',
            }),
        },
      ]);
    } else {
      Alert.alert('Lỗi', 'Không thể xác nhận trả dụng cụ.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>XÁC NHẬN TRẢ DỤNG CỤ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* 1. Booking Card */}
        <View style={styles.bookingCard}>
          <Text style={styles.orderId}>MÃ ĐƠN {invoiceId || '#88219'}</Text>
          <View style={styles.dateTimeRow}>
            <Icon name="calendar" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>12/10/2023</Text>
            <View style={{ width: 20 }} />
            <Icon name="clock" size={16} color="#59A2FF" />
            <Text style={styles.dateTimeText}>18:00 - 19:30</Text>
          </View>
        </View>

        {/* 2. Equipment List Section */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>DANH SÁCH DỤNG CỤ</Text>

          {equipmentList.map((equip) => (
            <View key={equip.id} style={styles.equipCard}>
              {/* Equipment Header */}
              <TouchableOpacity style={styles.equipHeader} onPress={() => toggleExpand(equip.id)}>
                <View style={styles.equipIconBg}>
                  <Icon name={equip.icon} size={20} color="#59A2FF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.equipName}>{equip.name}</Text>
                  <Text style={styles.equipQty}>Số lượng: {equip.qty}</Text>
                </View>
                <Icon name={equip.expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#717783" />
              </TouchableOpacity>

              {/* Sub-items */}
              {equip.expanded && equip.items.map((sub) => (
                <View key={sub.num} style={styles.subItemContainer}>
                  {/* Status toggle */}
                  <View style={styles.subItemHeader}>
                    <Text style={styles.subItemNum}>#{sub.num}</Text>
                    <View style={styles.statusToggle}>
                      <TouchableOpacity
                        style={[styles.statusBtn, sub.status === 'normal' && styles.statusBtnNormalActive]}
                        onPress={() => setItemStatus(equip.id, sub.num, 'normal')}
                      >
                        <Text style={[styles.statusBtnText, sub.status === 'normal' && styles.statusBtnTextNormalActive]}>Bình thường</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.statusBtn, sub.status === 'damaged' && styles.statusBtnDamagedActive]}
                        onPress={() => setItemStatus(equip.id, sub.num, 'damaged')}
                      >
                        <Text style={[styles.statusBtnText, sub.status === 'damaged' && styles.statusBtnTextDamagedActive]}>Hư hỏng</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Normal: Photo upload */}
                  {sub.status === 'normal' && (
                    <TouchableOpacity style={styles.imgUploadNormal}>
                      <Icon name="camera" size={18} color="#717783" />
                      <Text style={styles.imgUploadNormalText}>Ảnh xác nhận</Text>
                    </TouchableOpacity>
                  )}

                  {/* Damaged: Detail fields */}
                  {sub.status === 'damaged' && (
                    <View style={styles.damagedFields}>
                      <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Miêu tả chi tiết hư hỏng</Text>
                        <View style={styles.textareaBox}>
                          <TextInput
                            style={styles.textareaInput}
                            placeholder="Nhập mô tả..."
                            placeholderTextColor="#6B7280"
                            multiline
                            value={sub.description}
                            onChangeText={(v) => setItemField(equip.id, sub.num, 'description', v)}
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
                            value={sub.cost}
                            onChangeText={(v) => setItemField(equip.id, sub.num, 'cost', v)}
                          />
                        </View>
                      </View>
                      <TouchableOpacity style={styles.imgUploadDamaged}>
                        <Icon name="camera" size={18} color="white" />
                        <Text style={styles.imgUploadDamagedText}>Ảnh xác nhận hư hỏng</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* 3. Staff */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>NHÂN VIÊN TRỰC CA</Text>
          <View style={styles.staffCard}>
            <View style={styles.staffAvatar}><Icon name="user" size={24} color="#59A2FF" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.staffName}>Nguyễn Văn A</Text>
              <Text style={styles.staffRole}>Nhân viên</Text>
            </View>
            <TouchableOpacity style={styles.phoneBtn}><Icon name="phone" size={18} color="white" /></TouchableOpacity>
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
              <Text style={styles.renterValue}>079192038475</Text>
            </View>
          </View>
        </View>

        {/* 5. ID Photos */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionLabel}>ẢNH CCCD/CMND</Text>
          <View style={styles.idPhotosRow}>
            <View style={styles.idPhotoWrapper}>
              <View style={styles.idPhotoBox}><Icon name="image" size={32} color="#94A3B8" /></View>
              <Text style={styles.idPhotoLabel}>Mặt trước</Text>
            </View>
            <View style={styles.idPhotoWrapper}>
              <View style={styles.idPhotoBox}><Icon name="image" size={32} color="#94A3B8" /></View>
              <Text style={styles.idPhotoLabel}>Mặt sau</Text>
            </View>
          </View>
        </View>

        {/* 6. Total Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>Phí phát sinh</Text>
            <Text style={styles.totalRowValue}>{totalDamageCost > 0 ? totalDamageCost.toLocaleString() + 'đ' : '0đ'}</Text>
          </View>
          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalRowLabel}>Tổng tiền</Text>
            <Text style={styles.grandTotalValue}>{totalDamageCost > 0 ? totalDamageCost.toLocaleString() + 'đ' : '0đ'}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Footer */}
      <View style={styles.bottomBtnContainer}>
        <TouchableOpacity style={[styles.confirmBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={handleConfirm} disabled={saving}>
          <Text style={styles.confirmBtnText}>
            {saving ? 'ĐANG XỬ LÝ...' : hasDamaged ? 'THANH TOÁN PHÁT SINH' : 'XÁC NHẬN TRẢ DỤNG CỤ'}
          </Text>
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

  imgUploadNormal: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', padding: 12, gap: 8 },
  imgUploadNormalText: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#717783' },

  damagedFields: { gap: 12 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#414752' },
  textareaBox: { backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', padding: 12, minHeight: 60 },
  textareaInput: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#191C21', padding: 0 },
  costInputBox: { backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', padding: 12 },
  costInput: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', color: '#191C21', padding: 0 },
  imgUploadDamaged: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#BA1A1A', borderRadius: 8, padding: 12, gap: 8, justifyContent: 'center' },
  imgUploadDamagedText: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: 'white' },

  staffCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB' },
  staffAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E0E2EA', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  staffName: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#191C21' },
  staffRole: { fontSize: 12, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#717783', marginTop: 2 },
  phoneBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#59A2FF', justifyContent: 'center', alignItems: 'center' },

  renterCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#D1D5DB' },
  renterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  renterDivider: { height: 1, backgroundColor: '#E0E2EA', marginVertical: 12 },
  renterLabel: { fontSize: 14, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#414752' },
  renterValue: { fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#191C21' },

  idPhotosRow: { flexDirection: 'row', gap: 16 },
  idPhotoWrapper: { flex: 1, alignItems: 'center', gap: 6 },
  idPhotoBox: { width: '100%', height: 100, backgroundColor: '#F2F3FB', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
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
    fontSize: 20,
    fontFamily: 'Lexend',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});

export default BranchXacNhanTraDungCu;
