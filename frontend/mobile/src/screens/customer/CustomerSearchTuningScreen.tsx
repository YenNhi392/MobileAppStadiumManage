import React, { useState, useEffect } from 'react'
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput,
  StatusBar, Modal, FlatList, Alert, KeyboardAvoidingView, Platform
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { PROVINCE_NAMES, getWardsByProvince, initProvincesData } from '../../data/vietnamLocations'
import { loaiTheThaoService, LoaiTheThaoItem } from '../../services/customer/loaithethao.service';

const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
const MINUTES = ['00']

const DAYS_IN_MONTH = [31,28,31,30,31,30,31,31,30,31,30,31]
const MONTH_NAMES = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12']
const DAY_NAMES = ['CN','T2','T3','T4','T5','T6','T7']

function getDaysInMonth(m: number, y: number) {
  if (m === 1 && ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0)) return 29
  return DAYS_IN_MONTH[m]
}
function getFirstDayOfMonth(m: number, y: number) { return new Date(y, m, 1).getDay() }

export function CustomerSearchTuningScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()

  const [selectedSports, setSelectedSports] = useState<string[]>([])
  const [dbSports, setDbSports] = useState<{maloaithethao: string, tenloaithethao: string}[]>([])
  const [dateText, setDateText] = useState('')
  const [timeFrom, setTimeFrom] = useState('')
  const [timeTo, setTimeTo] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedWard, setSelectedWard] = useState('')
  const [wards, setWards] = useState<string[]>([])

  // Modals
  const [calendarVisible, setCalendarVisible] = useState(false)
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear, setCalYear] = useState(new Date().getFullYear())
  const [tempSelectedDay, setTempSelectedDay] = useState<number | null>(null)

  const [timePickerVisible, setTimePickerVisible] = useState(false)
  const [timePickerTarget, setTimePickerTarget] = useState<'from'|'to'>('from')
  const [pickerHour, setPickerHour] = useState('08')
  const [pickerMinute, setPickerMinute] = useState('00')

  const [cityPickerVisible, setCityPickerVisible] = useState(false)
  const [wardPickerVisible, setWardPickerVisible] = useState(false)

  useEffect(() => {
    const fetchSports = async () => {
      try {
        const data = await loaiTheThaoService.layDanhSachLoaiTheThao();
        setDbSports(data || []); 
      } catch (error) {
        console.error('Lỗi khi tải danh sách môn thể thao:', error);
      }
    };
    const fetchAddressData = async () => {
      try {
        await initProvincesData();
      } catch (error) {
        console.warn('Không tải được dữ liệu địa chỉ, dùng dữ liệu tĩnh hiện tại', error);
      }
    }
    fetchSports();
    fetchAddressData();
  }, []);

  const handleDateChange = (text: string) => {
    // Remove non-digits
    let digits = text.replace(/\D/g, '')
    // Auto-insert slashes: dd/mm/yyyy
    if (digits.length > 4) {
      digits = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8)
    } else if (digits.length > 2) {
      digits = digits.slice(0, 2) + '/' + digits.slice(2, 4)
    }
    setDateText(digits)
  }

  const handleSearch = () => {
    const hasSport = selectedSports.length > 0; // Nhớ dùng mảng sports mới nhé
    const hasDate = dateText.trim() !== '';
    const hasTime = timeFrom.trim() !== '' || timeTo.trim() !== '';
    const hasLocation = selectedCity !== '' || selectedWard !== '';
    
    if (!hasSport && !hasDate && !hasTime && !hasLocation) {
      Alert.alert('Thông báo', 'Vui lòng chọn ít nhất 1 tiêu chí tra cứu để tìm kiếm.');
      return;
    }
    
    // Gói tất cả bộ lọc thành 1 cục params và đẩy sang màn Result
    (navigation as any).navigate('CustomerSearchResult', {
      sports: selectedSports,
      date: dateText,
      timeFrom: timeFrom,
      timeTo: timeTo,
      city: selectedCity,
      district: selectedWard
    });
  }

  const selectCalendarDay = (day: number) => {
    const d = day.toString().padStart(2, '0')
    const m = (calMonth + 1).toString()
    setDateText(`${d}/${m}/${calYear}`)
    setCalendarVisible(false)
  }

  const confirmCalendarDate = () => {
    if (tempSelectedDay) {
      const d = tempSelectedDay.toString().padStart(2, '0')
      const m = (calMonth + 1).toString().padStart(2, '0') // Ép luôn tháng thành 2 số (vd: 05)
      setDateText(`${d}/${m}/${calYear}`)
    }
    setCalendarVisible(false)
  }

  const openTimePicker = (target: 'from'|'to') => {
    setTimePickerTarget(target)
    setPickerHour('08')
    setPickerMinute('00')
    setTimePickerVisible(true)
  }
  const confirmTimePicker = () => {
    const val = `${pickerHour}:${pickerMinute}`
    if (timePickerTarget === 'from') {
      if (timeTo && val >= timeTo) {
        Alert.alert('Lỗi', 'Giờ bắt đầu phải nhỏ hơn giờ kết thúc')
        return
      }
      setTimeFrom(val)
    } else {
      if (timeFrom && val <= timeFrom) {
        Alert.alert('Lỗi', 'Giờ kết thúc phải lớn hơn giờ bắt đầu')
        return
      }
      setTimeTo(val)
    }
    setTimePickerVisible(false)
  }

  const selectCity = (city: string) => {
    setSelectedCity(city)
    setSelectedWard('')
    setWards(getWardsByProvince(city))
    setCityPickerVisible(false)
  }
  const selectWard = (ward: string) => {
    setSelectedWard(ward)
    setWardPickerVisible(false)
  }

  // Khi selectedCity thay đổi hoặc dữ liệu địa chỉ đã được init,
  // đảm bảo cập nhật lại danh sách phường/xã từ PROVINCES_DATA.
  useEffect(() => {
    if (!selectedCity) {
      setWards([])
      return
    }
    try {
      const list = getWardsByProvince(selectedCity)
      setWards(list)
    } catch (error) {
      console.warn('Lỗi khi lấy danh sách phường/xã cho', selectedCity, error)
      setWards([])
    }
  }, [selectedCity])

  // Calendar grid
  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(calMonth, calYear)
    const firstDay = getFirstDayOfMonth(calMonth, calYear)
    const cells: (number|null)[] = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let i = 1; i <= daysInMonth; i++) cells.push(i)
    const rows: (number|null)[][] = []
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
    if (rows.length > 0) {
      const last = rows[rows.length - 1]
      while (last.length < 7) last.push(null)
    }
    return rows
  }

  const wardsByCity = selectedCity ? wards : []

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>TÌM KIẾM SÂN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
        {/* Môn thể thao */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Môn thể thao</Text>
            <View style={s.chipRow}>
              {dbSports.map(sp => {
                // Vẫn dùng tenloaithethao để hiển thị và lưu vào mảng selectedSports
                const isSelected = selectedSports.includes(sp.tenloaithethao);
                
                return (
                  <TouchableOpacity key={sp.maloaithethao}
                    style={[s.chip, isSelected && s.chipActive]}
                    onPress={() => {
                      if (isSelected) {
                        // Rút ra nếu đã chọn
                        setSelectedSports(selectedSports.filter(item => item !== sp.tenloaithethao));
                      } else {
                        // Nhét vào nếu chưa chọn
                        setSelectedSports([...selectedSports, sp.tenloaithethao]);
                      }
                    }}>
                    <Text style={[s.chipText, isSelected && s.chipTextActive]}>{sp.tenloaithethao}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>

        {/* Chọn ngày */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Chọn ngày</Text>
          <View style={s.inputRow}>
            <TextInput 
              style={[s.textInput, { color: '#191C21' }]} 
              placeholder="dd/mm/yyyy" 
              placeholderTextColor="#6B7280"
              value={dateText} 
              onChangeText={handleDateChange} 
              keyboardType="number-pad" 
              maxLength={10}
              returnKeyType="done" 
            />
            <TouchableOpacity style={s.iconBtn} onPress={() => setCalendarVisible(true)}>
              <Icon name="calendar" size={20} color="#005FAF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Khung giờ (Chỉ hiện khi ĐÃ CHỌN NGÀY) */}
        {dateText.length === 10 && (
          <View style={s.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={s.cardTitle}>Khung giờ bạn muốn chơi</Text>
              <View style={{ backgroundColor: '#EBF4FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>
                <Text style={{ fontSize: 11, color: '#005FAF', fontWeight: 'bold' }}>Mới</Text>
              </View>
            </View>
            <Text style={{ fontSize: 13, color: '#717783', marginBottom: 12, fontStyle: 'italic' }}>
              Hệ thống sẽ quét các sân còn trống trong khung giờ này
            </Text>
            
            <View style={s.timeRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.timeLabel}>Từ</Text>
                <TouchableOpacity style={s.timeInputBtn} onPress={() => openTimePicker('from')}>
                  <Text style={[s.timeInputText, !timeFrom && { color: '#6B7280' }]}>
                    {timeFrom || '__:__'}
                  </Text>
                  <Icon name="clock" size={18} color="#717783" />
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.timeLabel}>Đến</Text>
                <TouchableOpacity style={s.timeInputBtn} onPress={() => openTimePicker('to')}>
                  <Text style={[s.timeInputText, !timeTo && { color: '#6B7280' }]}>
                    {timeTo || '__:__'}
                  </Text>
                  <Icon name="clock" size={18} color="#717783" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Khu vực */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Khu vực</Text>
          <Text style={s.fieldLabel}>Tỉnh / Thành phố</Text>
          <TouchableOpacity style={s.selectBtn} onPress={() => setCityPickerVisible(true)}>
            <Text style={[s.selectBtnText, !selectedCity && { color: '#6B7280' }]}>
              {selectedCity || 'Chọn tỉnh / thành phố'}
            </Text>
            <Icon name="chevron-down" size={18} color="#414752" />
          </TouchableOpacity>

          <Text style={[s.fieldLabel, { marginTop: 16 }]}>Phường / Xã</Text>
          <TouchableOpacity style={[s.selectBtn, !selectedCity && s.selectBtnDisabled]}
            disabled={!selectedCity}
            onPress={() => setWardPickerVisible(true)}>
            <Text style={[s.selectBtnText, (!selectedWard || !selectedCity) && { color: '#6B7280' }]}> 
              {!selectedCity ? 'Chọn tỉnh/thành phố trước' : (selectedWard || 'Chọn phường / xã')}
            </Text>
            <Icon name="chevron-down" size={18} color={selectedCity ? '#414752' : '#C1C6D4'} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[s.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity style={s.searchBtn} onPress={handleSearch}>
          <Text style={s.searchBtnText}>TÌM KIẾM</Text>
        </TouchableOpacity>
      </View>

      {/* Calendar Modal */}
      <Modal visible={calendarVisible} transparent animationType="fade" onRequestClose={() => setCalendarVisible(false)}>
        <View style={s.modalOverlay}>
          <View style={s.calendarModal}>
            <View style={s.calHeader}>
              <TouchableOpacity onPress={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1) } else setCalMonth(calMonth - 1) }}>
                <Icon name="chevron-left" size={24} color="#191C21" />
              </TouchableOpacity>
              <Text style={s.calHeaderText}>{MONTH_NAMES[calMonth]} {calYear}</Text>
              <TouchableOpacity onPress={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1) } else setCalMonth(calMonth + 1) }}>
                <Icon name="chevron-right" size={24} color="#191C21" />
              </TouchableOpacity>
            </View>
            <View style={s.calDayNamesRow}>
              {DAY_NAMES.map(d => <Text key={d} style={s.calDayName}>{d}</Text>)}
            </View>
            
            {/* Lưới lịch */}
            {renderCalendar().map((row, ri) => (
              <View key={ri} style={s.calRow}>
                {row.map((day, ci) => {
                  let isPast = false;
                  let isSelected = false;

                  if (day) {
                    const cellDate = new Date(calYear, calMonth, day);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0); 
                    isPast = cellDate < today;

                    // Chỉ tô xanh nếu ngày này là ngày ĐANG ĐƯỢC BẤM CHỌN (temp)
                    isSelected = (day === tempSelectedDay);
                  }

                  return (
                    <TouchableOpacity 
                      key={ci} 
                      style={[
                        s.calCell, 
                        isSelected && { backgroundColor: '#59A2FF', borderRadius: 20 } 
                      ]} 
                      disabled={!day || isPast} 
                      onPress={() => day && setTempSelectedDay(day)} // Bấm vào chỉ lưu nháp, chưa đóng
                    >
                      <Text style={[
                        s.calCellText, 
                        !day && { color: 'transparent' },
                        isPast && { color: '#C1C6D4' }, 
                        isSelected && { color: '#FFF', fontWeight: 'bold' } // Chữ trắng nổi bật
                      ]}>
                        {day || ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            {/* Cụm nút Hủy / Xác nhận (Dùng chung style của TimePicker cho đẹp) */}
            <View style={s.pickerActions}>
              <TouchableOpacity style={s.pickerCancelBtn} onPress={() => {
                setTempSelectedDay(null); // Xóa nháp
                setCalendarVisible(false);
              }}>
                <Text style={s.pickerCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.pickerConfirmBtn} onPress={confirmCalendarDate}>
                <Text style={s.pickerConfirmText}>Xác nhận</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={timePickerVisible} transparent animationType="fade" onRequestClose={() => setTimePickerVisible(false)}>
        <View style={s.modalOverlay}>
          <View style={s.timePickerModal}>
            <Text style={s.timePickerTitle}>Chọn giờ ({timePickerTarget === 'from' ? 'Từ' : 'Đến'})</Text>
            <View style={s.pickerRow}>
              <View style={s.pickerCol}>
                <Text style={s.pickerLabel}>Giờ</Text>
                <ScrollView style={s.pickerScroll} showsVerticalScrollIndicator={false}>
                  {HOURS.map(h => (
                    <TouchableOpacity key={h} style={[s.pickerItem, pickerHour === h && s.pickerItemActive]}
                      onPress={() => setPickerHour(h)}>
                      <Text style={[s.pickerItemText, pickerHour === h && s.pickerItemTextActive]}>{h}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <Text style={s.pickerSep}>:</Text>
              <View style={s.pickerCol}>
                <Text style={s.pickerLabel}>Phút</Text>
                <ScrollView style={s.pickerScroll} showsVerticalScrollIndicator={false}>
                  {MINUTES.map(m => (
                    <TouchableOpacity key={m} style={[s.pickerItem, pickerMinute === m && s.pickerItemActive]}
                      onPress={() => setPickerMinute(m)}>
                      <Text style={[s.pickerItemText, pickerMinute === m && s.pickerItemTextActive]}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <View style={s.pickerActions}>
              <TouchableOpacity style={s.pickerCancelBtn} onPress={() => setTimePickerVisible(false)}>
                <Text style={s.pickerCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.pickerConfirmBtn} onPress={confirmTimePicker}>
                <Text style={s.pickerConfirmText}>Xác nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* City Picker Modal */}
      <Modal visible={cityPickerVisible} transparent animationType="slide" onRequestClose={() => setCityPickerVisible(false)}>
        <View style={s.listModalOverlay}>
          <View style={s.listModal}>
            <View style={s.listModalHeader}>
              <Text style={s.listModalTitle}>Chọn Tỉnh / Thành phố</Text>
              <TouchableOpacity onPress={() => setCityPickerVisible(false)}>
                <Icon name="x" size={22} color="#191C21" />
              </TouchableOpacity>
            </View>
            <FlatList data={PROVINCE_NAMES} keyExtractor={i => i}
              renderItem={({ item }) => (
                <TouchableOpacity style={s.listItem} onPress={() => selectCity(item)}>
                  <Text style={[s.listItemText, selectedCity === item && { color: '#59A2FF', fontWeight: '700' }]}>{item}</Text>
                  {selectedCity === item && <Icon name="check" size={18} color="#59A2FF" />}
                </TouchableOpacity>
              )} />
          </View>
        </View>
      </Modal>

      {/* Ward Picker Modal */}
      <Modal visible={wardPickerVisible} transparent animationType="slide" onRequestClose={() => setWardPickerVisible(false)}>
        <View style={s.listModalOverlay}>
          <View style={s.listModal}>
            <View style={s.listModalHeader}>
              <Text style={s.listModalTitle}>Chọn Phường / Xã</Text>
              <TouchableOpacity onPress={() => setWardPickerVisible(false)}>
                <Icon name="x" size={22} color="#191C21" />
              </TouchableOpacity>
            </View>
            <FlatList data={wardsByCity} keyExtractor={i => i}
              ListEmptyComponent={
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <Icon name="info" size={24} color="#C1C6D4" />
                  <Text style={{ color: '#717783', marginTop: 8, fontFamily: 'Lexend', fontSize: 14 }}>Chưa có dữ liệu phường/xã cho tỉnh/thành phố này</Text>
                </View>
              }
              renderItem={({ item }) => (
                <TouchableOpacity style={s.listItem} onPress={() => selectWard(item)}>
                  <Text style={[s.listItemText, selectedWard === item && { color: '#59A2FF', fontWeight: '700' }]}>{item}</Text>
                  {selectedWard === item && <Icon name="check" size={18} color="#59A2FF" />}
                </TouchableOpacity>
              )} />
          </View>
        </View>
      </Modal>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#59A2FF' },
  header: { backgroundColor: '#59A2FF', height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFF', fontFamily: 'Plus Jakarta Sans', textAlign: 'center', textTransform: 'uppercase' },
  body: { flex: 1, backgroundColor: '#F5F7FA' },
  bodyContent: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', marginBottom: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { backgroundColor: '#F2F3FB', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 99 },
  chipActive: { backgroundColor: '#59A2FF' },
  chipText: { fontSize: 14, fontWeight: '500', color: '#414752', fontFamily: 'Lexend' },
  chipTextActive: { color: '#FFF', fontWeight: '600' },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  textInput: { flex: 1, borderWidth: 1, borderColor: '#E0E2EA', borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 15, color: '#005FAF', fontFamily: 'Lexend', fontWeight: '600' },
  iconBtn: { marginLeft: 12, padding: 8 },
  timeRow: { flexDirection: 'row', gap: 16 },
  timeLabel: { fontSize: 14, color: '#414752', fontFamily: 'Lexend', marginBottom: 8, fontWeight: '500' },
  timeInputBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#E0E2EA', borderRadius: 12, paddingHorizontal: 16, height: 48 },
  timeInputText: { fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
  fieldLabel: { fontSize: 14, color: '#414752', fontFamily: 'Lexend', marginBottom: 8, fontWeight: '500' },
  selectBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#E0E2EA', borderRadius: 12, paddingHorizontal: 16, height: 48, backgroundColor: '#FFF' },
  selectBtnDisabled: { backgroundColor: '#F4F4F5', borderColor: '#E8E8E8' },
  selectBtnText: { fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
  bottomCta: { backgroundColor: '#FFF', paddingTop: 16, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: '#F0F0F0', elevation: 8 },
  searchBtn: { backgroundColor: '#005FAF', borderRadius: 16, height: 54, alignItems: 'center', justifyContent: 'center' },
  searchBtnText: { color: '#FFF', fontSize: 20, fontWeight: '600', fontFamily: 'Lexend' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  // Calendar
  calendarModal: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, width: '100%' },
  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  calHeaderText: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  calDayNamesRow: { flexDirection: 'row', marginBottom: 8 },
  calDayName: { flex: 1, textAlign: 'center', fontSize: 13, color: '#717783', fontWeight: '600', fontFamily: 'Lexend' },
  calRow: { flexDirection: 'row', marginBottom: 4 },
  calCell: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  calCellText: { fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
  calCloseBtn: { marginTop: 12, alignItems: 'center', padding: 12 },
  calCloseBtnText: { fontSize: 15, color: '#59A2FF', fontWeight: '600', fontFamily: 'Lexend' },
  // Time Picker
  timePickerModal: { backgroundColor: '#FFF', borderRadius: 16, padding: 24, width: '100%' },
  timePickerTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend', textAlign: 'center', marginBottom: 20 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  pickerCol: { alignItems: 'center', width: 80 },
  pickerLabel: { fontSize: 13, color: '#717783', fontFamily: 'Lexend', marginBottom: 8 },
  pickerScroll: { height: 180 },
  pickerItem: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, marginBottom: 4, alignItems: 'center' },
  pickerItemActive: { backgroundColor: '#59A2FF' },
  pickerItemText: { fontSize: 18, color: '#191C21', fontFamily: 'Lexend' },
  pickerItemTextActive: { color: '#FFF', fontWeight: '700' },
  pickerSep: { fontSize: 24, fontWeight: '700', color: '#191C21', marginHorizontal: 16 },
  pickerActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  pickerCancelBtn: { flex: 1, height: 48, backgroundColor: '#F4F4F5', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pickerCancelText: { color: '#414752', fontWeight: '600', fontSize: 15, fontFamily: 'Lexend' },
  pickerConfirmBtn: { flex: 1, height: 48, backgroundColor: '#005FAF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pickerConfirmText: { color: '#FFF', fontWeight: '600', fontSize: 15, fontFamily: 'Lexend' },
  // List Picker
  listModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  listModal: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%', paddingBottom: 30 },
  listModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  listModalTitle: { fontSize: 16, fontWeight: '700', color: '#191C21', fontFamily: 'Lexend' },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8F8F8' },
  listItemText: { fontSize: 15, color: '#191C21', fontFamily: 'Lexend' },
})
