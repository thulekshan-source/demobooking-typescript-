export interface User {
  id: string | number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface Booking {
  id?: string | number;
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
  createdAt?: string;
}

export interface BookingFormData {
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
}

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'customer';
  category: 'Haircut' | 'Styling' | 'Spa' | 'Massage';
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiMessage {
  message: string;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  color: string;
}

export interface AltBookingFormData {
  customerName: string;
  email: string;
  phone: string;
  bookingDate: string;
  productName: string;
}

export interface Notification {
  id: string | number;
  status: 'sent' | 'failed';
  message: string;
  recipient: string;
  sentAt: string;
  emailPreview?: string;
}
