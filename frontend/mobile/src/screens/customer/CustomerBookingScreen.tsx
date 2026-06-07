import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useBooking } from '../../context/BookingContext';
import { datSanService } from '../../services/customer/datsan.service';
import { coSoService } from '../../services/customer/coso.service';
import { SanHienThi } from '../../types/customer';

export function CustomerBookingScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { setDate, setSlots, setField, setEquipment } = useBooking();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string[]>>(
    {},
  );
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'available' | 'booked'
  >('all');
  const route = useRoute();

  // Lấy macs từ màn hình trước gửi sang
  const { macs } = route.params as { macs: string };

  // Thông tin cơ sở để lưu vào context
  const [cosoInfo, setCosoInfo] = useState<{
    tencs: string;
    diachi: string;
  } | null>(null);

  const [courtsData, setCourtsData] = useState<SanHienThi[]>([]);
  const [_isLoading, setIsLoading] = useState(false);

  // Generate 7 days
  const getDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    return dates;
  };
  const dates = getDates();

  const formatDayName = (date: Date, isToday: boolean) => {
    if (isToday) return 'Hôm nay';
    const days = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    return days[date.getDay()];
  };

  const formatMonthYear = (date: Date) => {
    return `Tháng ${date.getMonth() + 1} năm ${date.getFullYear()}`;
  };

  const handleSelectDate = (date: Date) => {
    if (date.toDateString() !== selectedDate.toDateString()) {
      setSelectedDate(date);
      setSelectedSlots({}); // Clear slots when date changes
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const [courtsResult, cosoList] = await Promise.all([
          datSanService.layDanhSachSanTheoNgay(`${formattedDate}&macs=${macs}`),
          cosoInfo === null
            ? coSoService.layDanhSachCoSo()
            : Promise.resolve([]),
        ]);

        setCourtsData(courtsResult);

        if (cosoInfo === null && cosoList.length > 0) {
          const cs = cosoList.find((c: any) => c.macs === macs);
          if (cs) {
            setCosoInfo({ tencs: cs.tencs, diachi: cs.diachi });
            setField(macs, cs.tencs, cs.diachi);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        // setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, macs]); // Mỗi lần selectedDate đổi, nó tự động chạy lại hàm này

  const handleSelectSlot = (courtId: string, time: string) => {
    setSelectedSlots(prev => {
      const courtSlots = prev[courtId] || [];

      if (courtSlots.includes(time)) {
        return {
          ...prev,
          [courtId]: courtSlots.filter(t => t !== time),
        };
      }

      return {
        ...prev,
        [courtId]: [...courtSlots, time],
      };
    });
  };

  const getTotalSelected = () => {
    let count = 0;
    Object.values(selectedSlots).forEach(slots => {
      count += slots.length;
    });
    return count;
  };

  const getVisibleSlots = (court: any) => {
    const isToday = selectedDate.toDateString() === new Date().toDateString();
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const processedSlots = (court.khunggio || []).map((kg: any) => {
      const [slotHour, slotMinute] = kg.giobatdau.split(':').map(Number);
      const isPassed = isToday && (slotHour < currentHour || (slotHour === currentHour && slotMinute <= currentMinute));
      return {
        ...kg,
        isBooked: kg.isBooked,
        isPassed: isPassed,
      };
    });

    if (statusFilter === 'all') {
      return processedSlots;
    }
    return processedSlots.filter((kg: any) => {
      if (statusFilter === 'available') {
        return !kg.isBooked && !kg.isPassed;
      }
      if (statusFilter === 'booked') {
        return kg.isBooked;
      }
      return true;
    });
  };

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ĐẶT SÂN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Date Selector */}
        <View style={styles.dateSection}>
          <View style={styles.dateHeader}>
            <Text style={styles.dateSectionTitle}>Chọn ngày</Text>
            <Text style={styles.dateMonthYear}>
              {formatMonthYear(selectedDate)}
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateList}
          >
            {dates.map((date, index) => {
              const isToday = index === 0;
              const isActive =
                date.toDateString() === selectedDate.toDateString();

              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.dateItem, isActive && styles.dateItemActive]}
                  onPress={() => handleSelectDate(date)}
                >
                  <Text
                    style={[styles.dayName, isActive && styles.dayNameActive]}
                  >
                    {formatDayName(date, isToday)}
                  </Text>
                  <View
                    style={[
                      styles.dayCircle,
                      isActive && styles.dayCircleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        isActive && styles.dayNumberActive,
                      ]}
                    >
                      {date.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Legend */}
        <View style={styles.legendContainer}>
          {[
            { key: 'all', label: 'Tất cả', style: styles.legendPillEmpty },
            { key: 'available', label: 'Đang trống', style: styles.legendPillEmpty },
            { key: 'booked', label: 'Đã được đặt', style: styles.legendPillBooked },
          ].map(item => {
            const active = statusFilter === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.legendPill,
                  item.style,
                  active && styles.legendPillActive,
                ]}
                onPress={() => setStatusFilter(item.key as any)}
              >
                <Text
                  style={[
                    styles.legendText,
                    active ? styles.legendTextActive :
                      item.key === 'booked'
                      ? styles.legendTextBooked
                      : styles.legendTextEmpty,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Courts List */}
        {courtsData.map(court => (
          <View key={court.masan} style={styles.courtCard}>
            {/* Field Information Card */}
            <View style={styles.fieldInfoContainer}>
              {/* Phần hình ảnh tràn viền */}
              {court.hinhanh ? (
                <Image
                  source={{ uri: court.hinhanh }}
                  style={styles.fieldImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.fieldImagePlaceholder}>
                  <Icon name="image" size={40} color="#A1A1AA" />
                </View>
              )}

              {/* Phần chi tiết tên và Tag nằm bên dưới */}
              <View style={styles.fieldDetails}>
                <Text style={styles.fieldName}>{court.tensan}</Text>

                <View style={styles.fieldTags}>
                  <View style={styles.tag}>
                    {/* Icon này bạn có thể đổi tên icon khác tùy thuộc vào bộ Icon Feather */}
                    <Icon name="aperture" size={14} color="#414752" />
                    <Text style={styles.tagText}>
                      {court.loaithethao?.tenloaithethao || 'Pickleball'}
                    </Text>
                  </View>

                  <View style={styles.tag}>
                    <Icon name="maximize" size={14} color="#414752" />
                    <Text style={styles.tagText}>10m x 20m</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Booking Schedule Section */}
            <View style={styles.scheduleSection}>
              <Text style={styles.scheduleTitle}>Lịch đặt sân</Text>

              <View style={styles.gridContainer}>
                {getVisibleSlots(court).length === 0 ? (
                  <Text style={styles.noSlotsText}>
                    Không có khung giờ phù hợp với bộ lọc hiện tại.
                  </Text>
                ) : (
                  getVisibleSlots(court).map((kg: any) => {
                    const timeDisplay = kg.giobatdau.slice(0, 5);
                    const isSelected = selectedSlots[court.masan]?.includes(
                      kg.giobatdau,
                    );
                    const isBooked = kg.isBooked;
                    const isPassed = kg.isPassed;
                    const isDisabled = isBooked || isPassed;

                    return (
                      <TouchableOpacity
                        key={kg.makhunggio}
                        style={[
                          styles.slotItem,
                          isSelected && styles.slotItemActive,
                          isBooked && styles.slotItemBooked,
                          isPassed && !isBooked && styles.slotItemPassed,
                        ]}
                        onPress={() =>
                          !isDisabled && handleSelectSlot(court.masan, kg.giobatdau)
                        }
                        disabled={isDisabled}
                      >
                        <Text
                          style={[
                            styles.slotTime,
                            isSelected && styles.slotTimeActive,
                            isBooked && styles.slotTimeBooked,
                            isPassed && !isBooked && styles.slotTimePassed,
                          ]}
                        >
                          {timeDisplay}
                        </Text>
                        <Text
                          style={[
                            styles.slotPrice,
                            isSelected && styles.slotPriceActive,
                            isBooked && styles.slotPriceBooked,
                            isPassed && !isBooked && styles.slotPricePassed,
                          ]}
                        >
                          {kg.giathue.toLocaleString('vi-VN')}đ
                        </Text>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom CTA */}
      <View
        style={[
          styles.bottomCta,
          { paddingBottom: Math.max(insets.bottom, 20) },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.ctaButton,
            getTotalSelected() === 0 && styles.ctaButtonDisabled,
          ]}
          disabled={getTotalSelected() === 0}
          onPress={() => {
            // Tính ISO date string YYYY-MM-DD
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const isoDate = `${year}-${month}-${day}`;
            const displayDate = `${selectedDate.getDate()}/${
              selectedDate.getMonth() + 1
            }/${year}`;

            // Build slots: mỗi court, gịm slot liên tiếp thành 1 entry
            const bookingSlots = Object.entries(selectedSlots).flatMap(
              ([courtId, times]) => {
                if (!times.length) return [];

                const court = courtsData.find(c => c.masan === courtId);
                // Sắp xếp giờ từ bé đến lớn
                const sorted = [...times].sort();

                const result = [];
                let currentBlock: any = null;

                for (const time of sorted) {
                  // Tìm thông tin giá và giờ kết thúc của slot này
                  const kg = court?.khunggio?.find(k =>
                    k.giobatdau.startsWith(time),
                  );
                  const realPrice = kg?.giathue || 0;

                  const startTime = time.slice(0, 5);
                  const endTime =
                    kg?.gioketthuc?.slice(0, 5) ||
                    `${(parseInt(startTime.slice(0, 2)) + 1)
                      .toString()
                      .padStart(2, '0')}:00`;

                  if (!currentBlock) {
                    // Khởi tạo khối thời gian đầu tiên
                    currentBlock = {
                      courtId,
                      courtName: court?.tensan || courtId,
                      giobd: startTime,
                      giokt: endTime,
                      price: realPrice,
                      time: `${startTime} - ${endTime}`,
                      masan: courtId,
                      maloaithethao: court?.maloaithethao || '',
                    };
                  } else {
                    // Kiểm tra xem slot này có nối tiếp ngay sau slot trước không?
                    if (currentBlock.giokt === startTime) {
                      // Gộp chung vào khối hiện tại
                      currentBlock.giokt = endTime;
                      currentBlock.price += realPrice;
                      currentBlock.time = `${currentBlock.giobd} - ${currentBlock.giokt}`;
                    } else {
                      // Bị đứt quãng -> Đẩy khối cũ vào mảng và bắt đầu khối mới
                      result.push(currentBlock);
                      currentBlock = {
                        courtId,
                        courtName: court?.tensan || courtId,
                        giobd: startTime,
                        giokt: endTime,
                        price: realPrice,
                        time: `${startTime} - ${endTime}`,
                        masan: courtId,
                        maloaithethao: court?.maloaithethao || '',
                      };
                    }
                  }
                }

                // Đừng quên đẩy khối cuối cùng vào mảng
                if (currentBlock) {
                  result.push(currentBlock);
                }

                return result;
              },
            );

            setDate(isoDate);
            setSlots(bookingSlots as any);
            setEquipment([]);
            navigation.navigate('CustomerBookingConfirm' as never);
          }}
        >
          <Text style={styles.ctaButtonText}>
            TIẾP THEO{' '}
            {getTotalSelected() > 0 ? `(${getTotalSelected()} slot)` : ''}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#59A2FF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#59A2FF',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Plus Jakarta Sans',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  dateSection: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingBottom: 20,
    marginBottom: 8,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  dateSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  dateMonthYear: {
    fontSize: 14,
    fontWeight: '600',
    color: '#005CA9',
    fontFamily: 'Lexend',
  },
  dateList: {
    paddingHorizontal: 16,
  },
  dateItem: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  dateItemActive: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  dayName: {
    fontSize: 12,
    color: '#A1A1AA',
    marginBottom: 8,
    fontFamily: 'Lexend',
  },
  dayNameActive: {
    color: '#EBF4FF',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: '#FFFFFF',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
  },
  dayNumberActive: {
    color: '#59A2FF',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#F5F7FA',
    gap: 12, // Tạo khoảng cách đều giữa các oval
  },
  legendPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 100, // Số cực lớn để ép nó thành hình Oval
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legendPillActive: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
  },
  legendPillEmpty: {
    backgroundColor: '#FFFFFF',
    borderColor: '#C2C9D6', // Màu viền xám nhạt theo hình
  },
  legendPillBooked: {
    backgroundColor: '#FFD3CE',
    borderColor: '#E8BDB8', // Màu viền hồng đậm hơn nền một chút
  },
  legendText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  legendTextActive: {
    color: '#FFFFFF', // Chữ trắng
  },
  legendTextEmpty: {
    color: '#414752', // Chữ xám đen
  },
  legendTextBooked: {
    color: '#414752', // Chữ xám đen
  },
  courtCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  fieldInfoContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  fieldImage: {
    width: '100%',
    height: 180, // Chiều cao ảnh, bạn có thể tăng giảm cho vừa mắt
  },
  fieldImagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#E0E2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldDetails: {
    padding: 16, // Đẩy phần chữ cách xa viền
  },
  fieldName: {
    fontSize: 20, // Cho tên sân to lên chút
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 10,
    fontFamily: 'Lexend',
  },
  fieldTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10, // Khoảng cách giữa 2 thẻ tag
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F5F9', // Màu nền nhạt theo hình
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100, // Bo tròn dạng Oval
  },
  tagText: {
    fontSize: 13,
    color: '#414752',
    marginLeft: 6,
    fontWeight: '500',
    fontFamily: 'Lexend',
  },
  scheduleSection: {
    padding: 16,
  },
  scheduleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 16,
    fontFamily: 'Lexend',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 12,
  },
  slotItem: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E2EA',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  slotItemActive: {
    backgroundColor: '#59A2FF',
    borderColor: '#59A2FF',
    shadowColor: '#59A2FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  slotItemBooked: {
    backgroundColor: '#FFD3CE',
    borderColor: '#FFD3CE',
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 4,
    fontFamily: 'Lexend',
  },
  slotTimeActive: {
    color: '#FFFFFF',
  },
  slotTimeBooked: {
    color: '#93000A',
  },
  slotPrice: {
    fontSize: 12,
    color: '#59A2FF',
    fontFamily: 'Lexend',
  },
  slotPriceActive: {
    color: '#FFFFFF',
  },
  slotPriceBooked: {
    color: '#93000A',
  },
  slotItemPassed: {
    backgroundColor: '#F0F0F0',
    borderColor: '#E0E2EA',
  },
  slotTimePassed: {
    color: '#A1A1AA',
  },
  slotPricePassed: {
    color: '#A1A1AA',
  },
  noSlotsText: {
    width: '100%',
    color: '#414752',
    fontSize: 14,
    paddingVertical: 16,
    textAlign: 'center',
    fontFamily: 'Lexend',
  },
  bottomCta: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  ctaButton: {
    backgroundColor: '#005FAF',
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonDisabled: {
    backgroundColor: '#A1A1AA',
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
});
