export interface RoomType {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface RoomImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}

export interface RoomAmenity {
  id: string;
  amenity_name: string;
  icon: string;
}

export interface Room {
  id: string;
  room_number: string;
  name: string;
  room_type_id: string;
  description: string;
  price_per_night: number;
  max_adults: number;
  max_children: number;
  size_sqm: number;
  bed_type: string;
  status: 'available' | 'maintenance' | 'cleaning';
  featured: boolean;
  images: RoomImage[];
  amenities: RoomAmenity[];
  room_type?: RoomType;
}

export interface Booking {
  id: string;
  booking_reference: string;
  user_id?: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  total_nights: number;
  price_per_night: number;
  tax_amount: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  payment_status: 'unpaid' | 'paid' | 'refunded' | 'failed';
  special_requests?: string;
  guest_full_name: string;
  guest_email: string;
  guest_phone: string;
  created_at: string;
  room?: Room;
  payment?: Payment;
}

export interface Payment {
  id: string;
  booking_id: string;
  stripe_session_id?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  created_at: string;
  booking?: Booking;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'customer' | 'admin' | 'staff';
  created_at: string;
}

export interface HotelSettings {
  id: string;
  hotel_name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  check_in_time: string;
  check_out_time: string;
  cancellation_policy: string;
  currency: string;
  currency_symbol: string;
}

export interface AnalyticsStats {
  total_rooms: number;
  available_rooms: number;
  occupied_rooms: number;
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  total_revenue: number;
  occupancy_rate: number;
}

export interface ConciergeRequest {
  id: string;
  reference: string;
  user_id?: string;
  experience_id: string;
  experience_title: string;
  package_option: string;
  preferred_date: string;
  preferred_time: string;
  guests: number;
  guest_name: string;
  guest_email: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}
