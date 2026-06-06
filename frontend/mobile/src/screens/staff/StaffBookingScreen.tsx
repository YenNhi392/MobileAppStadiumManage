import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useBooking } from '../../context/BookingContext';
import { datSanService } from '../../services/customer/datsan.service';
import { SanHienThi } from '../../types/customer';

export function StaffBookingScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { setDate, setSlots, setField, setCustomer, setEquipment } = useBooking();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // Store selected slots as { courtId: [time1, time2] }
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string[]>>(
    {},
  );
  const route = useRoute();

  const { macs = 'CS01', phone = '', customerName = '' } = (route.params || {}) as { macs?: string; phone?: string; customerName?: string };

  const [inputName, setInputName] = useState(customerName);
  const [inputPhone, setInputPhone] = useState(phone);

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
        // Format ngày thành YYYY-MM-DD để gửi lên Backend
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const data = await datSanService.layDanhSachSanTheoNgay(
          `${formattedDate}&macs=${macs}`,
        );
        setCourtsData(data);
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
        // Deselect
        return { ...prev, [courtId]: courtSlots.filter(t => t !== time) };
      } else {
        // Select
        return { ...prev, [courtId]: [...courtSlots, time] };
      }
    });
  };

  const getTotalSelected = () => {
    let count = 0;
    Object.values(selectedSlots).forEach(slots => {
      count += slots.length;
    });
    return count;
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
        {/* Thông tin khách hàng */}
        <View style={styles.customerInfoSection}>
          <Text style={styles.customerInfoTitle}>THÔNG TIN KHÁCH HÀNG</Text>

          <Text style={styles.inputLabel}>Tên khách hàng</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Nhập tên khách hàng"
            placeholderTextColor="#9CA3AF"
            value={inputName}
            onChangeText={setInputName}
            editable={!customerName} // Không cho sửa nếu đã có thông tin khách hàng cũ
          />

          <Text style={styles.inputLabel}>Số điện thoại</Text>
          <TextInput
            style={[styles.textInput, styles.textInputDisabled]}
            value={inputPhone}
            editable={false}
          />
        </View>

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
          <View style={[styles.legendPill, styles.legendPillActive]}>
            <Text style={[styles.legendText, styles.legendTextActive]}>
              Đang chọn
            </Text>
          </View>
          <View style={[styles.legendPill, styles.legendPillEmpty]}>
            <Text style={[styles.legendText, styles.legendTextEmpty]}>
              Đang trống
            </Text>
          </View>
          <View style={[styles.legendPill, styles.legendPillBooked]}>
            <Text style={[styles.legendText, styles.legendTextBooked]}>
              Đã được đặt
            </Text>
          </View>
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
                {/* Vòng lặp lấy khung giờ thật từ Backend */}
                {court.khunggio?.map(kg => {
                  // Format giờ từ 18:00:00 thành 18:00
                  const timeDisplay = kg.giobatdau.slice(0, 5);
                  const isSelected = selectedSlots[court.masan]?.includes(
                    kg.giobatdau,
                  );
                  const isBooked = kg.isBooked;

                  return (
                    <TouchableOpacity
                      key={kg.makhunggio}
                      style={[
                        styles.slotItem,
                        isSelected && styles.slotItemActive,
                        isBooked && styles.slotItemBooked,
                      ]}
                      onPress={() =>
                        !isBooked && handleSelectSlot(court.masan, kg.giobatdau)
                      }
                      disabled={isBooked}
                    >
                      <Text
                        style={[
                          styles.slotTime,
                          isSelected && styles.slotTimeActive,
                          isBooked && styles.slotTimeBooked,
                        ]}
                      >
                        {timeDisplay}
                      </Text>
                      <Text
                        style={[
                          styles.slotPrice,
                          isSelected && styles.slotPriceActive,
                          isBooked && styles.slotPriceBooked,
                        ]}
                      >
                        {kg.giathue.toLocaleString('vi-VN')}đ
                      </Text>
                    </TouchableOpacity>
                  );
                })}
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
            // Ngày ISO YYYY-MM-DD để gửi backend
            const year = selectedDate.getFullYear();
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const isoDate = `${year}-${month}-${day}`;

            // Build slots: mỗi sân gộp các khung giờ liên tiếp thành 1 entry
            const bookingSlots = Object.entries(selectedSlots).flatMap(
              ([courtId, times]) => {
                if (!times.length) return [];
                const court = courtsData.find(c => c.masan === courtId);
                const sorted = [...times].sort();

                const result: any[] = [];
                let currentBlock: any = null;

                for (const time of sorted) {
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
                    currentBlock = {
                      courtId,
                      courtName: court?.tensan || courtId,
                      masan: courtId,
                      giobd: startTime,
                      giokt: endTime,
                      price: realPrice,
                      time: `${startTime} - ${endTime}`,
                    };
                  } else if (currentBlock.giokt === startTime) {
                    currentBlock.giokt = endTime;
                    currentBlock.price += realPrice;
                    currentBlock.time = `${currentBlock.giobd} - ${currentBlock.giokt}`;
                  } else {
                    result.push(currentBlock);
                    currentBlock = {
                      courtId,
                      courtName: court?.tensan || courtId,
                      masan: courtId,
                      giobd: startTime,
                      giokt: endTime,
                      price: realPrice,
                      time: `${startTime} - ${endTime}`,
                    };
                  }
                }
                if (currentBlock) result.push(currentBlock);
                return result;
              },
            );

            // Tên các sân đã chọn (hiển thị ở màn xác nhận)
            const courtNames = Array.from(
              new Set(bookingSlots.map(s => s.courtName)),
            ).join(', ');

            setField(macs, courtNames, '');
            setCustomer(inputName.trim(), inputPhone.trim());
            setDate(isoDate);
            setSlots(bookingSlots as any);
            setEquipment([]);
            navigation.navigate('StaffBookingConfirm' as never);
          }}
        >
          <Text style={styles.ctaButtonText}>
            {getTotalSelected() > 0
              ? `TIẾP THEO (${getTotalSelected()} SLOT)`
              : 'TIẾP THEO'}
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
    fontFamily: 'PlusJakartaSans-Bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  customerInfoSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  customerInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191C21',
    fontFamily: 'Lexend',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#414752',
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E2EA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: 'PlusJakartaSans-Regular',
    color: '#191C21',
    marginBottom: 16,
  },
  textInputDisabled: {
    backgroundColor: '#F5F7FA',
    color: '#A1A1AA',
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
    gap: 12,
  },
  legendPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 100,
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
    borderColor: '#C2C9D6',
  },
  legendPillBooked: {
    backgroundColor: '#FFD3CE',
    borderColor: '#E8BDB8',
  },
  legendText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Lexend',
  },
  legendTextActive: {
    color: '#FFFFFF',
  },
  legendTextEmpty: {
    color: '#414752',
  },
  legendTextBooked: {
    color: '#414752',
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
    height: 180,
  },
  fieldImagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#E0E2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldDetails: {
    padding: 16,
  },
  fieldName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 10,
    fontFamily: 'Lexend',
  },
  fieldTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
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
    paddingHorizontal: 20,
  },
  ctaButtonDisabled: {
    backgroundColor: '#A1A1AA',
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Lexend',
    textTransform: 'uppercase',
  },
});
