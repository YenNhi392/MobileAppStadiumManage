export interface MockBooking {
  id: string;
  stadiumName: string;
  address: string;
  date: string;
  timeRange: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  statusText: string;
  statusColor: string;
  statusTextColor: string;
  courtName: string;
  totalPrice: string;
  customerName: string;
  customerPhone: string;
  duration: string;
  pricePerSlot: string;
}

export const MOCK_BOOKINGS: MockBooking[] = [
  {
    id: '#123456',
    stadiumName: 'Sân Pickleball Thụy Khuê',
    address: '20 Thụy Khuê, Tây Hồ, Hà Nội',
    date: '25/04/2026',
    timeRange: '18:00 - 20:00',
    status: 'confirmed',
    statusText: 'Đã xác nhận',
    statusColor: '#8DFC71',
    statusTextColor: '#2D5A24',
    courtName: 'Sân 1',
    totalPrice: '300.000đ',
    customerName: 'Nguyễn Văn An',
    customerPhone: '090 123 4567',
    duration: '2 giờ',
    pricePerSlot: '150k /h',
  },
  {
    id: '#123489',
    stadiumName: 'Cụm sân Tennis Bách Khoa',
    address: '42 Tạ Quang Bửu, Hai Bà Trưng, Hà Nội',
    date: '27/04/2026',
    timeRange: '06:00 - 08:00',
    status: 'pending',
    statusText: 'Chờ xác nhận',
    statusColor: '#D99200',
    statusTextColor: '#4E3200',
    courtName: 'Sân A',
    totalPrice: '400.000đ',
    customerName: 'Nguyễn Văn An',
    customerPhone: '090 123 4567',
    duration: '2 giờ',
    pricePerSlot: '200k /h',
  },
  {
    id: '#123500',
    stadiumName: 'Sân bóng đá Chảo Lửa',
    address: '30 Phan Thúc Duyện, Tân Bình, TP.HCM',
    date: '30/04/2026',
    timeRange: '19:00 - 20:30',
    status: 'confirmed',
    statusText: 'Đã xác nhận',
    statusColor: '#8DFC71',
    statusTextColor: '#2D5A24',
    courtName: 'Sân 5',
    totalPrice: '525.000đ',
    customerName: 'Nguyễn Văn An',
    customerPhone: '090 123 4567',
    duration: '1.5 giờ',
    pricePerSlot: '350k /h',
  },
  {
    id: '#123412',
    stadiumName: 'Sân bóng đá cỏ nhân tạo',
    address: 'Phan Thúc Duyện, Tân Bình, TP.HCM',
    date: '15/04/2026',
    timeRange: '17:00 - 18:30',
    status: 'cancelled',
    statusText: 'Đã hủy',
    statusColor: '#FFD3CE',
    statusTextColor: '#93000A',
    courtName: 'Sân 5',
    totalPrice: '525.000đ',
    customerName: 'Nguyễn Văn An',
    customerPhone: '090 123 4567',
    duration: '1.5 giờ',
    pricePerSlot: '350k /h',
  }
];
