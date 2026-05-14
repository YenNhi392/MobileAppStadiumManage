import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  TextInput,
  Platform,
  Dimensions,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const BranchEquipmentChange: React.FC = () => {
  const navigation = useNavigation();

  // --- 1. State quản lý dữ liệu chỉnh sửa ---
  const [brand, setBrand] = useState('Apex Sports');
  const [name, setName] = useState('Premium Soccer Ball');
  const [quantity, setQuantity] = useState(42);
  const [description, setDescription] = useState(
    'Bóng đá liên kết nhiệt độ cao, độ bền cao, đạt chứng nhận FIFA Quality Pro. Được thiết kế để đạt độ chính xác và hiệu suất bay ổn định trong mọi điều kiện thời tiết.'
  );
  const [imageUri, setImageUri] = useState('https://placehold.co/246x246');

  // Hàm xử lý tăng/giảm số lượng 
  const updateQuantity = (type: 'plus' | 'minus') => {
    if (type === 'plus') setQuantity(quantity + 1);
    else if (type === 'minus' && quantity > 0) setQuantity(quantity - 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Bar: Đổi tiêu đề thành SỬA THÔNG TIN */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="chevron-left" size={26} color="white" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>SỬA THÔNG TIN DỤNG CỤ</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 2. Khung ảnh dụng cụ - Có thể chạm để đổi ảnh */}
        <TouchableOpacity style={styles.imageCard} activeOpacity={0.9}>
          <Image 
            source={{ uri: imageUri }} 
            style={styles.equipmentImg} 
            resizeMode="cover"
          />
          <View style={styles.imageOverlay}>
            <Icon name="camera" size={24} color="white" />
            <Text style={styles.overlayText}>ĐỔI ẢNH</Text>
          </View>
        </TouchableOpacity>

        {/* 3. Thông tin cơ bản - Chuyển sang TextInput */}
        <View style={styles.infoSection}>
          <TextInput
            style={styles.brandInput}
            value={brand}
            onChangeText={setBrand}
            placeholder="Hãng sản xuất"
          />
          <TextInput
            style={styles.nameInput}
            value={name}
            onChangeText={setName}
            multiline
            placeholder="Tên dụng cụ"
          />
        </View>

        {/* 4. Thẻ thông số (Số lượng) - Logic +/- giống CourtChange [cite: 3801, 3815] */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>SỐ LƯỢNG TỒN</Text>
            <View style={styles.statValueRow}>
              <TouchableOpacity style={styles.qtyControl} onPress={() => updateQuantity('minus')}>
                <Icon name="minus-circle" size={24} color="#047800" />
              </TouchableOpacity>
              
              <View style={styles.iconBox}>
                <Icon name="archive" size={25} color="white" />
              </View>
              <Text style={styles.statValue}>{quantity}</Text>

              <TouchableOpacity style={styles.qtyControl} onPress={() => updateQuantity('plus')}>
                <Icon name="plus-circle" size={24} color="#047800" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* 5. Phần mô tả - Chuyển sang TextInput multiline */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Mô tả</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            placeholder="Nhập mô tả chi tiết..."
          />
        </View>

        {/* 6. Nhóm nút hành động - Đã thay thành Lưu và Hủy theo style bạn gửi */}
        <View style={styles.buttonGroup}>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => { /* Logic lưu thông tin */ }}
            activeOpacity={0.8}
          >
            <Icon name="check" size={20} color="white" />
            <Text style={styles.btnText}>LƯU THÔNG TIN</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.deleteBtn} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Icon name="x" size={20} color="white" />
            <Text style={styles.btnText}>HỦY THAY ĐỔI</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F6' },
  header: {
    height: 64,
    backgroundColor: '#59A2FF',
    justifyContent: 'center',
    paddingHorizontal: 24,
  } as ViewStyle,
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: 8, borderRadius: 9999 },
  titleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontFamily: 'Plus Jakarta Sans', fontWeight: '800' } as TextStyle,
  scrollContent: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 60 },

  // Image Card
  imageCard: {
    alignSelf: 'stretch',
    height: width - 48,
    backgroundColor: 'white',
    borderRadius: 48,
    overflow: 'hidden',
    marginBottom: 48,
    elevation: 4,
  } as ViewStyle,
  equipmentImg: { width: '100%', height: '100%' } as ImageStyle,
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.4)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  overlayText: { color: 'white', fontFamily: 'Lexend', fontWeight: '600' },

  // Info Section (Inputs)
  infoSection: { marginBottom: 32, gap: 10 },
  brandInput: { 
    fontSize: 20, 
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#005CA9',
    backgroundColor: '#F0F1F1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  } as TextStyle,
  nameInput: { 
    fontSize: 32, // Giảm nhẹ từ 48 để nhập liệu dễ hơn
    fontFamily: 'Space Grotesk', 
    fontWeight: '700', 
    color: '#2D2F2F',
    backgroundColor: '#F0F1F1',
    borderRadius: 12,
    paddingHorizontal: 12,
  } as TextStyle,

  // Stats
  statsContainer: { width: '100%', marginBottom: 32 },
  statCard: {
    backgroundColor: '#F0F1F1',
    borderRadius: 32,
    padding: 24,
    gap: 8,
  },
  statLabel: { fontSize: 15, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#047800', textTransform: 'uppercase' } as TextStyle,
  statValueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyControl: { padding: 5 },
  iconBox: { width: 50, height: 50, borderRadius: 10, backgroundColor: '#33663D', justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 30, fontFamily: 'Be Vietnam Pro', fontWeight: '700', color: '#2D2F2F' } as TextStyle,

  // Description
  descriptionSection: { gap: 16, marginBottom: 48 },
  sectionTitle: { fontSize: 18, fontFamily: 'Space Grotesk', fontWeight: '700', color: '#2D2F2F' } as TextStyle,
  descriptionInput: { 
    fontSize: 16, 
    fontFamily: 'Be Vietnam Pro', 
    fontWeight: '300', 
    color: '#5A5C5C',
    lineHeight: 24,
    backgroundColor: '#F0F1F1',
    borderRadius: 20,
    padding: 16,
    minHeight: 120,
  } as TextStyle,

  // Buttons chuẩn style "Court" bạn gửi
  buttonGroup: { marginTop: 40, gap: 12 },
  editBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#59A2FF',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  deleteBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#BA1A1A',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  btnText: { color: 'white', fontSize: 16, fontFamily: 'Lexend', fontWeight: '700', letterSpacing: 0.5 } as TextStyle,
});

export default BranchEquipmentChange;