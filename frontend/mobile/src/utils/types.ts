export interface Facility {
  id: string;
  name: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  image: string;
  rating: number;
  totalFields: number;
}

export interface Field {
  id: string;
  facilityId: string;
  name: string;
  type: '5-a-side' | '7-a-side' | '11-a-side';
  pricePerHour: number;
  image: string;
  status: 'available' | 'maintenance';
}

export interface TimeSlot {
  id: string;
  fieldId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'pending';
}

export interface Equipment {
  id: string;
  facilityId: string;
  name: string;
  category: 'ball' | 'jersey' | 'shoes' | 'accessory';
  pricePerHour: number;
  totalQuantity: number;
  image: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'staff' | 'admin';
  avatar?: string;
}
