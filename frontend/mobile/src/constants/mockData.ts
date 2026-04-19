export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'pending';
}

export interface Field {
  id: string;
  facilityId: string;
  name: string;
  type: '5-a-side' | '7-a-side' | '11-a-side';
  pricePerHour: number;
  status: 'available' | 'maintenance';
}

export interface Facility {
  id: string;
  name: string;
  address: string;
  image: string;
  rating: number;
  reviews: number;
  phone: string;
}

export const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price).replace('₫', 'đ');
};

// --- CÁC HÀM LOGIC CẦN THIẾT CHO BOOKING SCREEN ---

export const getNextDays = () => {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    days.push(date.toISOString().split('T')[0]);
  }
  return days;
};

export const generateTimeSlots = (date: string): TimeSlot[] => {
  return [
    { id: `${date}-1`, startTime: '17:00', endTime: '18:00', status: 'available' },
    { id: `${date}-2`, startTime: '18:00', endTime: '19:00', status: 'available' },
    { id: `${date}-3`, startTime: '19:00', endTime: '20:00', status: 'booked' },
    { id: `${date}-4`, startTime: '20:00', endTime: '21:00', status: 'available' },
  ];
};

// --- DỮ LIỆU MẪU ---

export const facilities: Facility[] = [
  {
    id: 'fac1',
    name: 'Sân Bóng Thành Công',
    address: '123 Nguyễn Văn Linh, Quận 7, TP.HCM',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1000',
    rating: 4.8,
    reviews: 124,
    phone: '0901234567'
  }
];

export const fields: Field[] = [
  { id: 'f1', facilityId: 'fac1', name: 'Sân A1', type: '5-a-side', pricePerHour: 300000, status: 'available' },
  { id: 'f2', facilityId: 'fac1', name: 'Sân B1', type: '7-a-side', pricePerHour: 500000, status: 'available' },
  { id: 'f3', facilityId: 'fac1', name: 'Sân C1', type: '11-a-side', pricePerHour: 1200000, status: 'maintenance' },
];