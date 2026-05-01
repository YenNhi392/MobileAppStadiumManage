import React, { useState } from 'react'
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native'
import Icon from 'react-native-vector-icons/Feather'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useBooking } from '../../context/BookingContext'

export function CustomerBookingScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { setDate, setSlots } = useBooking()

  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  // Store selected slots as { courtId: [time1, time2] }
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string[]>>({})

  // Generate 7 days
  const getDates = () => {
    const dates = []
    const today = new Date()
    for (let i = 0; i < 7; i++) {
      const d = new Date()
      d.setDate(today.getDate() + i)
      dates.push(d)
    }
    return dates
  }
  const dates = getDates()

  const formatDayName = (date: Date, isToday: boolean) => {
    if (isToday) return 'Hôm nay'
    const days = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
    return days[date.getDay()]
  }

  const formatMonthYear = (date: Date) => {
    return `Tháng ${date.getMonth() + 1} năm ${date.getFullYear()}`
  }

  // Mock courts
  const courts = [
    { id: 'c1', name: 'Sân Pickleball 1', type: 'Pickleball', size: '10m x 20m' },
    { id: 'c2', name: 'Sân Pickleball 2', type: 'Pickleball', size: '10m x 20m' },
    { id: 'c3', name: 'Sân Pickleball 3', type: 'Pickleball', size: '10m x 20m' },
  ]

  const timeSlots = [
    '00:00', '01:00', '02:00', '03:00', '04:00', '05:00',
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
  ]

  const handleSelectDate = (date: Date) => {
    if (date.toDateString() !== selectedDate.toDateString()) {
      setSelectedDate(date)
      setSelectedSlots({}) // Clear slots when date changes
    }
  }

  const handleSelectSlot = (courtId: string, time: string) => {
    setSelectedSlots(prev => {
      const courtSlots = prev[courtId] || []
      if (courtSlots.includes(time)) {
        // Deselect
        return { ...prev, [courtId]: courtSlots.filter(t => t !== time) }
      } else {
        // Select
        return { ...prev, [courtId]: [...courtSlots, time] }
      }
    })
  }

  const getTotalSelected = () => {
    let count = 0
    Object.values(selectedSlots).forEach(slots => {
      count += slots.length
    })
    return count
  }

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#59A2FF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ĐẶT SÂN</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Date Selector */}
        <View style={styles.dateSection}>
          <View style={styles.dateHeader}>
            <Text style={styles.dateSectionTitle}>Chọn ngày</Text>
            <Text style={styles.dateMonthYear}>{formatMonthYear(selectedDate)}</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateList}>
            {dates.map((date, index) => {
              const isToday = index === 0
              const isActive = date.toDateString() === selectedDate.toDateString()
              
              return (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.dateItem, isActive && styles.dateItemActive]}
                  onPress={() => handleSelectDate(date)}
                >
                  <Text style={[styles.dayName, isActive && styles.dayNameActive]}>
                    {formatDayName(date, isToday)}
                  </Text>
                  <View style={[styles.dayCircle, isActive && styles.dayCircleActive]}>
                    <Text style={[styles.dayNumber, isActive && styles.dayNumberActive]}>
                      {date.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>

        {/* Legend */}
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#59A2FF' }]} />
            <Text style={styles.legendText}>Đang chọn</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#FFFFFF', borderColor: '#E0E0E0', borderWidth: 1 }]} />
            <Text style={styles.legendText}>Đang trống</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#FFD3CE' }]} />
            <Text style={styles.legendText}>Đã được đặt</Text>
          </View>
        </View>

        {/* Courts List */}
        {courts.map((court) => (
          <View key={court.id} style={styles.courtCard}>
            
            {/* Field Information Card */}
            <View style={styles.fieldInfoContainer}>
              <View style={styles.fieldImagePlaceholder}>
                <Icon name="image" size={30} color="#A1A1AA" />
              </View>
              <View style={styles.fieldDetails}>
                <Text style={styles.fieldName}>{court.name}</Text>
                <View style={styles.fieldTags}>
                  <View style={styles.tag}>
                    <Icon name="check-circle" size={12} color="#414752" />
                    <Text style={styles.tagText}>{court.type}</Text>
                  </View>
                  <View style={styles.tag}>
                    <Icon name="maximize" size={12} color="#414752" />
                    <Text style={styles.tagText}>{court.size}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Booking Schedule Section */}
            <View style={styles.scheduleSection}>
              <Text style={styles.scheduleTitle}>Lịch đặt sân</Text>
              
              <View style={styles.gridContainer}>
                {timeSlots.map((time) => {
                  const isSelected = selectedSlots[court.id]?.includes(time)
                  // Randomly mock some booked slots for demonstration
                  const isBooked = time === '14:00' && court.id === 'c1'

                  return (
                    <TouchableOpacity 
                      key={time}
                      style={[
                        styles.slotItem, 
                        isSelected && styles.slotItemActive,
                        isBooked && styles.slotItemBooked
                      ]}
                      onPress={() => !isBooked && handleSelectSlot(court.id, time)}
                      disabled={isBooked}
                    >
                      <Text style={[styles.slotTime, isSelected && styles.slotTimeActive, isBooked && styles.slotTimeBooked]}>
                        {time}
                      </Text>
                      <Text style={[styles.slotPrice, isSelected && styles.slotPriceActive, isBooked && styles.slotPriceBooked]}>
                        150.000đ
                      </Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
            </View>

          </View>
        ))}

      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCta, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity 
          style={[styles.ctaButton, getTotalSelected() === 0 && styles.ctaButtonDisabled]} 
          disabled={getTotalSelected() === 0}
          onPress={() => {
            // Build slots array for context
            const bookingSlots = Object.entries(selectedSlots).flatMap(([courtId, times]) => {
              const court = courts.find(c => c.id === courtId)
              return times.map(time => ({
                courtId,
                courtName: court?.name || courtId,
                time: `${time} - ${(parseInt(time) + 1).toString().padStart(2, '0')}:00`,
                price: 150000,
              }))
            })
            const dateStr = `${selectedDate.getDate()}/${selectedDate.getMonth() + 1}/${selectedDate.getFullYear()}`
            setDate(dateStr)
            setSlots(bookingSlots)
            navigation.navigate('CustomerBookingConfirm' as never)
          }}
        >
          <Text style={styles.ctaButtonText}>
            TIẾP THEO {getTotalSelected() > 0 ? `(${getTotalSelected()} slot)` : ''}
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  )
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
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#414752',
    fontFamily: 'Lexend',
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
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  fieldImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E0E2EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  fieldDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  fieldName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191C21',
    marginBottom: 10,
    fontFamily: 'Lexend',
  },
  fieldTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F3FB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    color: '#414752',
    marginLeft: 4,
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
    justifyContent: 'space-between',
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
})
