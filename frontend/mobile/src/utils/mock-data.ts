import type { Facility, Field, Equipment, TimeSlot, User } from './types'

export const facilities: Facility[] = [
  {
    id: 'facility-1',
    name: 'Sân Bóng Thành Công',
    address: '123 Nguyễn Văn Linh, Quận 7, TP.HCM',
    phone: '0901234567',
    openTime: '06:00',
    closeTime: '23:00',
    image: '/images/facility-1.jpg',
    rating: 4.8,
    totalFields: 6
  },
  {
    id: 'facility-2',
    name: 'Sân Bóng Phú Mỹ',
    address: '456 Lê Văn Việt, Quận 9, TP.HCM',
    phone: '0909876543',
    openTime: '05:00',
    closeTime: '22:00',
    image: '/images/facility-2.jpg',
    rating: 4.5,
    totalFields: 4
  },
  {
    id: 'facility-3',
    name: 'Sân Bóng Tân Bình',
    address: '789 Cộng Hòa, Quận Tân Bình, TP.HCM',
    phone: '0912345678',
    openTime: '06:00',
    closeTime: '24:00',
    image: '/images/facility-3.jpg',
    rating: 4.6,
    totalFields: 5
  }
]

export const fields: Field[] = [
  // Facility 1
  {
    id: 'field-1-1',
    facilityId: 'facility-1',
    name: 'Sân A1',
    type: '5-a-side',
    pricePerHour: 300000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-1-2',
    facilityId: 'facility-1',
    name: 'Sân A2',
    type: '5-a-side',
    pricePerHour: 300000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-1-3',
    facilityId: 'facility-1',
    name: 'Sân B1',
    type: '7-a-side',
    pricePerHour: 500000,
    image: '/images/field-7.jpg',
    status: 'available'
  },
  {
    id: 'field-1-4',
    facilityId: 'facility-1',
    name: 'Sân B2',
    type: '7-a-side',
    pricePerHour: 500000,
    image: '/images/field-7.jpg',
    status: 'maintenance'
  },
  {
    id: 'field-1-5',
    facilityId: 'facility-1',
    name: 'Sân C1',
    type: '11-a-side',
    pricePerHour: 800000,
    image: '/images/field-11.jpg',
    status: 'available'
  },
  {
    id: 'field-1-6',
    facilityId: 'facility-1',
    name: 'Sân C2',
    type: '11-a-side',
    pricePerHour: 850000,
    image: '/images/field-11.jpg',
    status: 'available'
  },
  // Facility 2
  {
    id: 'field-2-1',
    facilityId: 'facility-2',
    name: 'Sân Mini 1',
    type: '5-a-side',
    pricePerHour: 280000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-2-2',
    facilityId: 'facility-2',
    name: 'Sân Mini 2',
    type: '5-a-side',
    pricePerHour: 280000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-2-3',
    facilityId: 'facility-2',
    name: 'Sân Lớn 1',
    type: '7-a-side',
    pricePerHour: 450000,
    image: '/images/field-7.jpg',
    status: 'available'
  },
  {
    id: 'field-2-4',
    facilityId: 'facility-2',
    name: 'Sân Lớn 2',
    type: '7-a-side',
    pricePerHour: 480000,
    image: '/images/field-7.jpg',
    status: 'available'
  },
  // Facility 3
  {
    id: 'field-3-1',
    facilityId: 'facility-3',
    name: 'Sân 5 Số 1',
    type: '5-a-side',
    pricePerHour: 320000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-3-2',
    facilityId: 'facility-3',
    name: 'Sân 5 Số 2',
    type: '5-a-side',
    pricePerHour: 320000,
    image: '/images/field-5.jpg',
    status: 'available'
  },
  {
    id: 'field-3-3',
    facilityId: 'facility-3',
    name: 'Sân 7 Số 1',
    type: '7-a-side',
    pricePerHour: 520000,
    image: '/images/field-7.jpg',
    status: 'available'
  },
  {
    id: 'field-3-4',
    facilityId: 'facility-3',
    name: 'Sân 11',
    type: '11-a-side',
    pricePerHour: 900000,
    image: '/images/field-11.jpg',
    status: 'available'
  },
  {
    id: 'field-3-5',
    facilityId: 'facility-3',
    name: 'Sân VIP',
    type: '7-a-side',
    pricePerHour: 600000,
    image: '/images/field-7.jpg',
    status: 'available'
  }
]

export const equipment: Equipment[] = [
  // Facility 1
  {
    id: 'equip-1-1',
    facilityId: 'facility-1',
    name: 'Bóng Molten',
    category: 'ball',
    pricePerHour: 30000,
    totalQuantity: 10,
    image: '/images/ball.jpg'
  },
  {
    id: 'equip-1-2',
    facilityId: 'facility-1',
    name: 'Bóng Nike',
    category: 'ball',
    pricePerHour: 50000,
    totalQuantity: 5,
    image: '/images/ball.jpg'
  },
  {
    id: 'equip-1-3',
    facilityId: 'facility-1',
    name: 'Áo Bib Xanh (Bộ 10)',
    category: 'jersey',
    pricePerHour: 50000,
    totalQuantity: 8,
    image: '/images/jersey.jpg'
  },
  {
    id: 'equip-1-4',
    facilityId: 'facility-1',
    name: 'Áo Bib Đỏ (Bộ 10)',
    category: 'jersey',
    pricePerHour: 50000,
    totalQuantity: 8,
    image: '/images/jersey.jpg'
  },
  {
    id: 'equip-1-5',
    facilityId: 'facility-1',
    name: 'Giày Size 40-42',
    category: 'shoes',
    pricePerHour: 40000,
    totalQuantity: 15,
    image: '/images/shoes.jpg'
  },
  {
    id: 'equip-1-6',
    facilityId: 'facility-1',
    name: 'Giày Size 43-45',
    category: 'shoes',
    pricePerHour: 40000,
    totalQuantity: 10,
    image: '/images/shoes.jpg'
  },
  {
    id: 'equip-1-7',
    facilityId: 'facility-1',
    name: 'Băng Đội Trưởng',
    category: 'accessory',
    pricePerHour: 10000,
    totalQuantity: 5,
    image: '/images/accessory.jpg'
  },
  {
    id: 'equip-1-8',
    facilityId: 'facility-1',
    name: 'Găng Tay Thủ Môn',
    category: 'accessory',
    pricePerHour: 25000,
    totalQuantity: 4,
    image: '/images/accessory.jpg'
  },
  // Facility 2
  {
    id: 'equip-2-1',
    facilityId: 'facility-2',
    name: 'Bóng Adidas',
    category: 'ball',
    pricePerHour: 40000,
    totalQuantity: 8,
    image: '/images/ball.jpg'
  },
  {
    id: 'equip-2-2',
    facilityId: 'facility-2',
    name: 'Áo Bib Vàng (Bộ 10)',
    category: 'jersey',
    pricePerHour: 45000,
    totalQuantity: 6,
    image: '/images/jersey.jpg'
  },
  {
    id: 'equip-2-3',
    facilityId: 'facility-2',
    name: 'Giày Size 38-40',
    category: 'shoes',
    pricePerHour: 35000,
    totalQuantity: 12,
    image: '/images/shoes.jpg'
  },
  // Facility 3
  {
    id: 'equip-3-1',
    facilityId: 'facility-3',
    name: 'Bóng Premier League',
    category: 'ball',
    pricePerHour: 60000,
    totalQuantity: 6,
    image: '/images/ball.jpg'
  },
  {
    id: 'equip-3-2',
    facilityId: 'facility-3',
    name: 'Áo Bib Trắng (Bộ 10)',
    category: 'jersey',
    pricePerHour: 55000,
    totalQuantity: 10,
    image: '/images/jersey.jpg'
  },
  {
    id: 'equip-3-3',
    facilityId: 'facility-3',
    name: 'Ống Đồng',
    category: 'accessory',
    pricePerHour: 15000,
    totalQuantity: 20,
    image: '/images/accessory.jpg'
  }
]

// Generate time slots for today and next 7 days
export function generateTimeSlots(fieldId: string, date: string): TimeSlot[] {
  const slots: TimeSlot[] = []
  const hours = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00']
  
  hours.forEach((startTime, index) => {
    const endTime = hours[index + 1] || '23:00'
    // Randomly mark some slots as booked for demo
    const random = Math.random()
    let status: 'available' | 'booked' | 'pending' = 'available'
    if (random < 0.2) status = 'booked'
    else if (random < 0.25) status = 'pending'
    
    slots.push({
      id: `slot-${fieldId}-${date}-${startTime}`,
      fieldId,
      date,
      startTime,
      endTime,
      status
    })
  })
  
  return slots
}

export const mockUser: User = {
  id: 'user-1',
  name: 'Nguyễn Văn A',
  email: 'nguyenvana@email.com',
  phone: '0901234567',
  role: 'customer',
  avatar: '/images/avatar.jpg'
}

// Format price to VND
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

// Format date to Vietnamese
export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  }).format(date)
}

// Get next N days
export function getNextDays(n: number): string[] {
  const days: string[] = []
  const today = new Date()
  
  for (let i = 0; i < n; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    days.push(date.toISOString().split('T')[0])
  }
  
  return days
}
