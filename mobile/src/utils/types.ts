// Facility - Cơ sở bóng đá
export interface Facility {
  id: string
  name: string
  address: string
  phone: string
  openTime: string
  closeTime: string
  image: string
  rating: number
  totalFields: number
}

// Field - Sân bóng
export interface Field {
  id: string
  facilityId: string
  name: string
  type: '5-a-side' | '7-a-side' | '11-a-side'
  pricePerHour: number
  image: string
  status: 'available' | 'maintenance'
}

// Time Slot - Khung giờ
export interface TimeSlot {
  id: string
  fieldId: string
  date: string
  startTime: string
  endTime: string
  status: 'available' | 'booked' | 'pending'
}

// Equipment - Dụng cụ
export interface Equipment {
  id: string
  facilityId: string
  name: string
  category: 'ball' | 'jersey' | 'shoes' | 'accessory'
  pricePerHour: number
  totalQuantity: number
  image: string
}

// Equipment Availability - Dụng cụ khả dụng theo khung giờ
export interface EquipmentAvailability {
  equipmentId: string
  timeSlotId: string
  availableQuantity: number
}

// Booking Item - Chi tiết đặt sân
export interface BookingItem {
  field: Field
  timeSlots: TimeSlot[]
  date: string
}

// Equipment Rental Item - Chi tiết thuê dụng cụ
export interface EquipmentRentalItem {
  equipment: Equipment
  quantity: number
  timeSlots: TimeSlot[]
}

// Cart - Giỏ hàng
export interface Cart {
  bookingItems: BookingItem[]
  equipmentItems: EquipmentRentalItem[]
}

// Booking - Đơn đặt
export interface Booking {
  id: string
  customerId: string
  facilityId: string
  items: BookingItem[]
  equipmentRentals: EquipmentRentalItem[]
  totalAmount: number
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  createdAt: string
}

// User
export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'staff' | 'admin'
  avatar?: string
}
