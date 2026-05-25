export interface Room {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  price_per_night: number;
  max_guests: number;
  amenities: string[];
  images: string[];
  is_active: boolean;
}

export interface GuestInfo {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface Booking {
  id: string;
  room_id: string;
  room_name: string;
  guest_info: GuestInfo;
  check_in: string;
  check_out: string;
  num_guests: number;
  nights: number;
  total_amount: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  reference: string;
}

export interface Testimonial {
  id: string;
  guest_name: string;
  title: string;
  quote: string;
  rating: number;
}

export interface GalleryImage {
  id: string;
  image_url: string;
  category: string;
  alt_text: string;
}

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface DashboardStats {
  total_bookings: number;
  confirmed_bookings: number;
  pending_bookings: number;
  cancelled_bookings: number;
  new_enquiries: number;
  total_rooms: number;
  active_rooms: number;
  revenue_total: number;
  recent_bookings: Booking[];
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export type RoomInput = Omit<Room, 'id'>;
