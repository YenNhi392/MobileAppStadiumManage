import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useBooking } from '../../context/BookingContext';
import { EquipmentItem } from '../../navigation/customer/types';
import { dungcuService } from '../../services/customer/dungcu.service';

export function CustomerEquipmentAddingScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { booking, setEquipment } = useBooking();

  const [dungcuList, setDungcuList] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]); // Thêm state cho danh mục
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL'); // Mặc định chọn tất cả

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Hàm tính toán thời gian của 1 slot bất kỳ
  const getSlotDuration = (slot: any) => {
    if (slot.giobd && slot.giokt) {
      const [hBd, mBd] = slot.giobd.split(':').map(Number);
      const [hKt, mKt] = slot.giokt.split(':').map(Number);
      return (hKt * 60 + mKt - (hBd * 60 + mBd)) / 60;
    }
    if (slot.time) {
      const [start, end] = slot.time.split('-').map((t: string) => t.trim());
      const [startH, startM] = start.split(':').map(Number);
      const [endH, endM] = end.split(':').map(Number);
      return (endH * 60 + (endM || 0) - (startH * 60 + (startM || 0))) / 60;
    }
    return 1;
  };

  // Hàm lấy số giờ chính xác cho từng loại dụng cụ (Dựa vào môn thể thao)
  const getSoGioForDungCu = (item: any) => {
    const maMonTheThao = item.maloaithethao || item.sportId;
    const tenMonTheThao =
      item.loaithethao?.tenloaithethao ||
      item.sportName ||
      item.tenloaithethao ||
      '';

    // Tìm theo Mã môn thể thao (Nếu giỏ hàng có lưu ID)
    let matchedSlots = booking.slots.filter(
      (slot: any) => (slot.maloaithethao || slot.sportId) === maMonTheThao,
    );

    // Nếu tìm theo ID thất bại, Cứu cánh bằng cách so sánh chuỗi (Tên sân)
    if (matchedSlots.length === 0 && tenMonTheThao) {
      matchedSlots = booking.slots.filter((slot: any) => {
        if (!slot.courtName) return false;
        // Chuyển cả 2 về chữ thường để so sánh
        return slot.courtName
          .toLowerCase()
          .includes(tenMonTheThao.toLowerCase());
      });
    }

    // Nếu đã tìm thấy sân khớp (theo ID hoặc theo Tên), tính tổng giờ các sân đó
    if (matchedSlots.length > 0) {
      return matchedSlots.reduce(
        (sum: number, slot: any) => sum + getSlotDuration(slot),
        0,
      );
    }

    // Không khớp bất kỳ cái gì -> Lấy số giờ của sân thuê lâu nhất
    const allDurations = booking.slots.map(getSlotDuration);
    return allDurations.length > 0 ? Math.max(...allDurations) : 1;
  };

  // Khoảng giờ thuê = [min giờ bắt đầu, max giờ kết thúc] của các slot -> để truy vết tồn theo giờ
  const getBookingSpan = () => {
    const toMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + (m || 0);
    };
    const toHHMM = (mins: number) =>
      `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    const ranges = booking.slots
      .map((slot: any) => {
        if (slot.giobd && slot.giokt) return [toMin(slot.giobd), toMin(slot.giokt)];
        if (slot.time) {
          const [a, b] = slot.time.split('-').map((t: string) => t.trim());
          return [toMin(a), toMin(b)];
        }
        return [0, 0];
      })
      .filter(([a, b]: number[]) => b > a);
    if (ranges.length === 0) return { gioBd: undefined, gioKt: undefined };
    return {
      gioBd: toHHMM(Math.min(...ranges.map((r: number[]) => r[0]))),
      gioKt: toHHMM(Math.max(...ranges.map((r: number[]) => r[1]))),
    };
  };

  useEffect(() => {
    const loadDungCu = async () => {
      try {
        // Truy vết tồn theo ngày + khung giờ khách đã chọn
        const { gioBd, gioKt } = getBookingSpan();
        const response = await dungcuService.getDungCuByCoSo(
          booking.macs,
          booking.date,
          gioBd,
          gioKt,
        );

        // Hứng đúng 2 mảng dữ liệu
        setDungcuList((response.equipments || []).filter((item: any) => Number(item.soluonghienco ?? 0) > 0));
        setCategories([
          { maloaithethao: 'ALL', tenloaithethao: 'Tất cả' },
          ...(response.categories || []),
        ]);

        const initQty: Record<string, number> = {};
        booking.equipment.forEach(e => {
          const soGioCuaItem = getSoGioForDungCu(e);
          const key =
            e.id || `${(e as any).maloaidc}_${e.price / soGioCuaItem}`;
          initQty[key] = e.quantity;
        });
        setQuantities(initQty);
      } catch (err) {
        console.error('Lỗi tải dụng cụ:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDungCu();
  }, [booking.macs, booking.date, JSON.stringify(booking.slots)]);

  const handleChange = (maloaidc: string, delta: number, max: number) => {
    setQuantities(prev => {
      const cur = prev[maloaidc] || 0;
      const next = Math.min(max, Math.max(0, cur + delta));
      if (next === 0) {
        const { [maloaidc]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [maloaidc]: next };
    });
  };

  const formatPrice = (p: number) => p.toLocaleString('vi-VN') + 'đ';

  const totalEquipmentCost = dungcuList.reduce((sum, dc) => {
    const qty = quantities[dc.id] || 0;
    return sum + dc.dongiachothue * qty; // tính theo LẦN, không nhân số giờ
  }, 0);

  const totalSelected = Object.values(quantities).reduce((s, v) => s + v, 0);

  // Nâng cấp bộ lọc: Lọc theo Tên (Search) VÀ Lọc theo Danh mục (Chips)
  const filteredList = dungcuList.filter(dc => {
    const matchSearch = dc.tenloaidc
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchCategory =
      selectedCategory === 'ALL' || dc.maloaithethao === selectedCategory;
    return matchSearch && matchCategory;
  });

  const handleAdd = () => {
    const result: EquipmentItem[] = [];
    for (const dc of dungcuList) {
      const qty = quantities[dc.id] || 0; 
      if (qty > 0) {
        result.push({
          id: dc.id, 
          name: dc.tenloaidc,
          equipmentId: dc.maloaidc, 
          sportId: dc.maloaithethao,
          sportName: dc.loaithethao?.tenloaithethao || 'Dụng cụ',
          slotIds: [],
          price: dc.dongiachothue, // giá theo LẦN cho 1 cái
          unit: 'lần',
          quantity: qty,
          maloaidc: dc.maloaidc,
          dongiachothue: dc.dongiachothue,
        } as any);
      }
    }
    setEquipment(result);
    navigation.goBack();
  };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>DỤNG CỤ CHO BẠN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={s.body}
        contentContainerStyle={s.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Search */}
        <View style={s.searchBox}>
          <Icon name="search" size={18} color="#717783" />
          <TextInput
            style={s.searchInput}
            placeholder="Tìm dụng cụ..."
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Thanh Category Chips */}
        {!isLoading && categories.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 16 }}
          >
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.maloaithethao}
                style={[
                  s.chipButton,
                  selectedCategory === cat.maloaithethao &&
                    s.chipButtonSelected,
                ]}
                onPress={() => setSelectedCategory(cat.maloaithethao)}
              >
                <Text
                  style={[
                    s.chipText,
                    selectedCategory === cat.maloaithethao &&
                      s.chipTextSelected,
                  ]}
                >
                  {cat.tenloaithethao}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Info banner giờ */}
        <View
          style={{
            backgroundColor: '#EBF4FF',
            borderRadius: 12,
            padding: 12,
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Icon name="info" size={16} color="#59A2FF" />
          <Text
            style={{
              fontFamily: 'Lexend',
              fontSize: 13,
              color: '#414752',
              marginLeft: 8,
            }}
          >
            Giá thuê tính theo lần (không theo giờ). Dụng cụ đi theo bạn suốt
            thời gian thuê sân.
          </Text>
        </View>

        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#59A2FF"
            style={{ marginTop: 40 }}
          />
        ) : filteredList.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Icon name="package" size={40} color="#C1C6D4" />
            <Text
              style={{
                fontFamily: 'Lexend',
                color: '#717783',
                marginTop: 12,
                fontSize: 14,
              }}
            >
              Không có dụng cụ khả dụng
            </Text>
          </View>
        ) : (
          filteredList.map(dc => {
            const qty = quantities[dc.id] || 0;
            const soGioDc = getSoGioForDungCu(dc); // số giờ dụng cụ đi theo (chỉ để hiển thị)
            const tongTien = dc.dongiachothue * qty; // theo lần
            const maxQty = dc.soluonghienco || 0;

            return (
              <View
                key={dc.id}
                style={[s.equipCard, qty > 0 && s.equipCardSelected]}
              >
                <View style={s.equipInfo}>
                  <Text style={s.equipName}>{dc.tenloaidc}</Text>
                  {/* Nếu UI cần hiển thị tên loại thể thao */}
                  <Text style={s.equipSport}>
                    {dc.loaithethao?.tenloaithethao || 'Dụng cụ'}
                  </Text>
                  <Text style={s.equipPrice}>
                    {formatPrice(dc.dongiachothue)}/lần · Còn {maxQty} cái
                  </Text>
                  {qty > 0 && (
                    <Text
                      style={{
                        fontFamily: 'Lexend',
                        fontSize: 12,
                        color: '#59A2FF',
                        marginTop: 4,
                      }}
                    >
                      = {formatPrice(tongTien)} ({qty} cái · đi theo {soGioDc}h)
                    </Text>
                  )}
                </View>
                <View style={s.qtyControl}>
                  <TouchableOpacity
                    style={[s.qtyBtn, qty === 0 && s.qtyBtnDisabled]}
                    onPress={() => handleChange(dc.id, -1, maxQty)}
                    disabled={qty === 0}
                  >
                    <Icon
                      name="minus"
                      size={16}
                      color={qty === 0 ? '#C1C6D4' : '#005FAF'}
                    />
                  </TouchableOpacity>
                  <Text style={s.qtyText}>{qty}</Text>
                  <TouchableOpacity
                    style={[s.qtyBtn, qty >= maxQty && s.qtyBtnDisabled]}
                    onPress={() => handleChange(dc.id, +1, maxQty)}
                    disabled={qty >= maxQty}
                  >
                    <Icon
                      name="plus"
                      size={16}
                      color={qty >= maxQty ? '#C1C6D4' : '#005FAF'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Sticky */}
      <View
        style={[s.bottomSticky, { paddingBottom: Math.max(insets.bottom, 16) }]}
      >
        <View style={s.bottomCard}>
          <View style={s.bottomInfo}>
            <Text style={s.bottomCountText}>
              {totalSelected} dụng cụ đã chọn
            </Text>
            <Text style={s.bottomPriceText}>
              {formatPrice(totalEquipmentCost)}
            </Text>
          </View>
          <TouchableOpacity
            style={[s.addBtn, totalSelected === 0 && s.addBtnDisabled]}
            onPress={handleAdd}
            activeOpacity={0.9}
          >
            <Text style={s.addBtnText}>THÊM DỤNG CỤ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#59A2FF' },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#59A2FF',
  },
  backBtn: { width: 32, height: 32, justifyContent: 'center' },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    fontFamily: 'Lexend',
    textTransform: 'uppercase',
  },
  body: { flex: 1, backgroundColor: '#F9F9FF' },
  bodyContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 140,
    gap: 12,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: 'rgba(193,198,212,0.3)',
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Lexend',
  },

  equipCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(193,198,212,0.2)',
    elevation: 2,
  },
  equipCardSelected: { borderColor: '#59A2FF', backgroundColor: '#F0F7FF' },
  equipInfo: { flex: 1, marginRight: 12 },
  equipName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  equipSport: {
    fontSize: 12,
    color: '#717783',
    fontFamily: 'Lexend',
    marginTop: 2,
  },
  equipPrice: {
    fontSize: 13,
    color: '#59A2FF',
    fontFamily: 'Lexend',
    marginTop: 4,
  },

  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnDisabled: { backgroundColor: '#F4F4F5' },
  qtyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    minWidth: 24,
    textAlign: 'center',
  },

  bottomSticky: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 16,
  },
  bottomCard: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 10,
  },
  bottomInfo: { flex: 1 },
  bottomCountText: {
    color: '#414752',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  bottomPriceText: {
    color: '#005FAF',
    fontSize: 20,
    fontWeight: '800',
    fontFamily: 'Lexend',
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: { backgroundColor: '#A1A1AA' },
  addBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },

  // Thanh phân loại (Chips)
  chipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipButtonSelected: {
    backgroundColor: '#EBF4FF',
    borderColor: '#59A2FF',
  },
  chipText: {
    fontFamily: 'Lexend',
    fontSize: 14,
    color: '#717783',
  },
  chipTextSelected: {
    color: '#005FAF',
    fontWeight: 'bold',
  },
});
