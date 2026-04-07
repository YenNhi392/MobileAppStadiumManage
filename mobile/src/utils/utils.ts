/**
 * FORMAT GIÁ TIỀN (VND)
 * Chuyển số 300000 thành "300.000 đ"
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price).replace('₫', 'đ');
}

/**
 * FORMAT NGÀY TIẾNG VIỆT
 * Chuyển "2026-04-08" thành "Thứ Tư, 8 tháng 4, 2026"
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * LẤY DANH SÁCH N NGÀY TIẾP THEO
 * Dùng để hiển thị thanh chọn ngày trong BookingScreen
 */
export function getNextDays(n: number): string[] {
  const days: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < n; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    days.push(date.toISOString().split('T')[0]); // Trả về "2026-04-07"
  }
  
  return days;
}

/**
 * TÍNH TỔNG SỐ GIỜ TỪ TIME SLOTS
 * Giúp tính tiền dụng cụ dựa trên thời gian đá sân
 */
export function calculateTotalHours(timeSlots: any[]): number {
  return timeSlots.length; // Giả định mỗi slot là 1 tiếng theo logic v0
}