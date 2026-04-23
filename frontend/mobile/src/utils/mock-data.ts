type Facility = {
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

type Field = {
  id: string
  facilityId: string
  name: string
  type: '5-a-side' | '7-a-side' | '11-a-side'
  pricePerHour: number
  image: string
  status: 'available' | 'maintenance'
}

type Equipment = {
  id: string
  facilityId: string
  name: string
  category: 'ball' | 'jersey' | 'shoes' | 'accessory'
  pricePerHour: number
  totalQuantity: number
  image: string
}

type TimeSlot = {
  id: string
  fieldId: string
  date: string
  startTime: string
  endTime: string
  status: 'available' | 'booked' | 'pending'
}

type User = {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'staff' | 'admin'
  avatar?: string
}

export const facilities: Facility[] = [
  {
    id: 'CS001',
    name: 'Cơ Sở Bóng Đá Thống Nhất WeSport',
    address: '20/93 tổ 10, Khu Phố 6, Linh Xuân, Hồ Chí Minh',
    phone: '19001234',
    openTime: '05:30',
    closeTime: '22:00',
    image: '/resrc/pic/CS001_SAN001.png',
    rating: 4.8,
    totalFields: 3
  },
  {
    id: 'CS002',
    name: 'Cơ Sở Bóng Chuyền Cà Phê Tre',
    address: '218 Vườn Lài, Khu phố 2, An Phú Đông, Hồ Chí Minh.',
    phone: '19001235',
    openTime: '06:00',
    closeTime: '22:00',
    image: '/resrc/pic/CS002_SAN004.png',
    rating: 4.6,
    totalFields: 1
  },
  {
    id: 'CS003',
    name: 'Cơ Sở Cầu Lông Tường Anh',
    address: '56/1 Đ. Số 2, Trường Thọ, Thủ Đức, Hồ Chí Minh.',
    phone: '19001236',
    openTime: '06:00',
    closeTime: '22:00',
    image: '/resrc/pic/CS003_SAN005.png',
    rating: 4.7,
    totalFields: 2
  },
  {
    id: 'CS004',
    name: 'Cơ Sở KTX Liên Hợp',
    address: 'Đ. Thánh Gióng, Bình An, Đông Hòa, Hồ Chí Minh.',
    phone: '19001237',
    openTime: '05:30',
    closeTime: '22:00',
    image: '/resrc/pic/CS004_SAN007.png',
    rating: 4.9,
    totalFields: 8
  },
  {
    id: 'CS005',
    name: 'Cơ Sở Pickleball Dĩ An Thức Sports',
    address: 'Đông Hòa, Hồ Chí Minh.',
    phone: '19001238',
    openTime: '06:00',
    closeTime: '22:00',
    image: '/resrc/pic/CS005_SAN015.png',
    rating: 4.8,
    totalFields: 4
  }
]

export const fields: Field[] = [
  {
    id: 'SAN001',
    facilityId: 'CS001',
    name: 'Sân Bóng Đá Mini 1',
    type: '5-a-side',
    pricePerHour: 200000,
    image: '/resrc/pic/CS001_SAN001.png',
    status: 'available'
  },
  {
    id: 'SAN002',
    facilityId: 'CS001',
    name: 'Sân Bóng Đá Mini 2',
    type: '5-a-side',
    pricePerHour: 220000,
    image: '/resrc/pic/CS001_SAN002.png',
    status: 'available'
  },
  {
    id: 'SAN003',
    facilityId: 'CS001',
    name: 'Sân Bóng Đá Mini 3',
    type: '5-a-side',
    pricePerHour: 200000,
    image: '/resrc/pic/CS001_SAN003.png',
    status: 'available'
  },
  {
    id: 'SAN004',
    facilityId: 'CS002',
    name: 'Sân Bóng Chuyền 1',
    type: '5-a-side',
    pricePerHour: 150000,
    image: '/resrc/pic/CS002_SAN004.png',
    status: 'available'
  },
  {
    id: 'SAN005',
    facilityId: 'CS003',
    name: 'Sân Cầu Lông 1',
    type: '5-a-side',
    pricePerHour: 100000,
    image: '/resrc/pic/CS003_SAN005.png',
    status: 'available'
  },
  {
    id: 'SAN006',
    facilityId: 'CS003',
    name: 'Sân Cầu Lông 2',
    type: '5-a-side',
    pricePerHour: 100000,
    image: '/resrc/pic/CS003_SAN006.png',
    status: 'available'
  },
  {
    id: 'SAN007',
    facilityId: 'CS004',
    name: 'Sân Bóng Đá Mini 1',
    type: '11-a-side',
    pricePerHour: 250000,
    image: '/resrc/pic/CS004_SAN007.png',
    status: 'available'
  },
  {
    id: 'SAN008',
    facilityId: 'CS004',
    name: 'Sân Bóng Đá Mini 2',
    type: '11-a-side',
    pricePerHour: 280000,
    image: '/resrc/pic/CS004_SAN008.png',
    status: 'available'
  },
  {
    id: 'SAN009',
    facilityId: 'CS004',
    name: 'Sân Bóng Chuyền 1',
    type: '5-a-side',
    pricePerHour: 150000,
    image: '/resrc/pic/CS004_SAN009.png',
    status: 'maintenance'
  },
  {
    id: 'SAN010',
    facilityId: 'CS004',
    name: 'Sân Bóng Chuyền 2',
    type: '11-a-side',
    pricePerHour: 150000,
    image: '/resrc/pic/CS004_SAN010.png',
    status: 'available'
  },
  {
    id: 'SAN011',
    facilityId: 'CS004',
    name: 'Sân Bóng Chuyền 3',
    type: '7-a-side',
    pricePerHour: 150000,
    image: '/resrc/pic/CS004_SAN011.png',
    status: 'available'
  },
  {
    id: 'SAN012',
    facilityId: 'CS004',
    name: 'Sân Bóng Rổ',
    type: '5-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS004_SAN012.png',
    status: 'available'
  },
  {
    id: 'SAN013',
    facilityId: 'CS004',
    name: 'Sân Pickleball 1',
    type: '7-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS004_SAN012.png',
    status: 'available'
  },
  {
    id: 'SAN014',
    facilityId: 'CS004',
    name: 'Sân Pickleball 2',
    type: '5-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS004_SAN012.png',
    status: 'available'
  },
  {
    id: 'SAN015',
    facilityId: 'CS005',
    name: 'Sân Pickleball 1',
    type: '7-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS005_SAN015.png',
    status: 'available'
  },
  {
    id: 'SAN016',
    facilityId: 'CS005',
    name: 'Sân Pickleball 2',
    type: '5-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS005_SAN016.png',
    status: 'available'
  },
  {
    id: 'SAN017',
    facilityId: 'CS005',
    name: 'Sân Pickleball 3',
    type: '7-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS005_SAN017.png',
    status: 'maintenance'
  },
  {
    id: 'SAN018',
    facilityId: 'CS005',
    name: 'Sân Pickleball 4',
    type: '5-a-side',
    pricePerHour: 120000,
    image: '/resrc/pic/CS005_SAN018.png',
    status: 'available'
  }
]

export const equipment: Equipment[] = [
  {
    id: 'DC001',
    facilityId: 'CS001',
    name: 'Bóng Đá Select Numero 10',
    category: 'ball',
    pricePerHour: 150000,
    totalQuantity: 10,
    image: '/resrc/pic/CS001_SAN001.png'
  },
  {
    id: 'DC002',
    facilityId: 'CS001',
    name: 'Bóng Đá Tập Adidas WC',
    category: 'ball',
    pricePerHour: 80000,
    totalQuantity: 15,
    image: '/resrc/pic/CS001_SAN002.png'
  },
  {
    id: 'DC003',
    facilityId: 'CS001',
    name: 'Áo Thi Đấu Nike Đỏ',
    category: 'accessory',
    pricePerHour: 50000,
    totalQuantity: 8,
    image: '/resrc/pic/CS001_SAN003.png'
  },
  {
    id: 'DC004',
    facilityId: 'CS002',
    name: 'Bóng Chuyền Mikasa MVA200',
    category: 'ball',
    pricePerHour: 200000,
    totalQuantity: 12,
    image: '/resrc/pic/CS002_SAN004.png'
  },
  {
    id: 'DC005',
    facilityId: 'CS002',
    name: 'Bóng Chuyền Tập Tachikara',
    category: 'ball',
    pricePerHour: 100000,
    totalQuantity: 15,
    image: '/resrc/pic/CS002_SAN004.png'
  },
  {
    id: 'DC006',
    facilityId: 'CS003',
    name: 'Vợt Yonex Astrox 99 Pro',
    category: 'accessory',
    pricePerHour: 500000,
    totalQuantity: 10,
    image: '/resrc/pic/CS003_SAN005.png'
  },
  {
    id: 'DC007',
    facilityId: 'CS003',
    name: 'Vợt Victor Thruster K9900',
    category: 'accessory',
    pricePerHour: 350000,
    totalQuantity: 8,
    image: '/resrc/pic/CS003_SAN006.png'
  },
  {
    id: 'DC008',
    facilityId: 'CS003',
    name: 'Cầu RSL Gold (hộp 12 cái)',
    category: 'accessory',
    pricePerHour: 120000,
    totalQuantity: 24,
    image: '/resrc/pic/CS003_SAN005.png'
  },
  {
    id: 'DC009',
    facilityId: 'CS004',
    name: 'Bóng Đá Động Lực HS5',
    category: 'ball',
    pricePerHour: 120000,
    totalQuantity: 15,
    image: '/resrc/pic/CS004_SAN007.png'
  },
  {
    id: 'DC010',
    facilityId: 'CS004',
    name: 'Bóng Chuyền Mikasa VLS300',
    category: 'ball',
    pricePerHour: 180000,
    totalQuantity: 10,
    image: '/resrc/pic/CS004_SAN010.png'
  },
  {
    id: 'DC011',
    facilityId: 'CS004',
    name: 'Bóng Rổ Spalding NBA',
    category: 'ball',
    pricePerHour: 300000,
    totalQuantity: 12,
    image: '/resrc/pic/CS004_SAN012.png'
  },
  {
    id: 'DC012',
    facilityId: 'CS005',
    name: 'Vợt Joola Ben Johns Hyperion',
    category: 'accessory',
    pricePerHour: 600000,
    totalQuantity: 15,
    image: '/resrc/pic/CS005_SAN015.png'
  },
  {
    id: 'DC013',
    facilityId: 'CS005',
    name: 'Vợt Selkirk Amped S2',
    category: 'accessory',
    pricePerHour: 400000,
    totalQuantity: 15,
    image: '/resrc/pic/CS005_SAN016.png'
  },
  {
    id: 'DC014',
    facilityId: 'CS005',
    name: 'Bóng Pickleball Dura Fast 40 (hộp)',
    category: 'accessory',
    pricePerHour: 80000,
    totalQuantity: 20,
    image: '/resrc/pic/CS005_SAN018.png'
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
  name: 'Cao Đăng Khôi',
  email: 'cao.dang.khoi@example.com',
  phone: '0901234567',
  role: 'customer',
  avatar: '/resrc/pic/CS001_SAN001.png'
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
