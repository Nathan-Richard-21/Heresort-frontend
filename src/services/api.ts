import axios from 'axios';
import type {
  Admin,
  Booking,
  DashboardStats,
  Enquiry,
  GalleryImage,
  GuestInfo,
  Room,
  RoomInput,
  Testimonial,
} from '../types';

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

const TOKEN_KEY = 'he_admin_token';

export function setAdminToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

api.interceptors.request.use(config => {
  const token = getAdminToken();
  if (token && config.url?.includes('/admin/') && !config.url?.includes('/admin/login')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err?.response?.status === 401 && err?.config?.url?.includes('/admin/') && !err?.config?.url?.includes('/admin/login')) {
      setAdminToken(null);
      if (location.pathname.startsWith('/admin') && location.pathname !== '/admin/login') {
        location.href = '/admin/login';
      }
    }
    return Promise.reject(err);
  },
);

export const roomsApi = {
  list: () => api.get<Room[]>('/rooms').then(r => r.data),
  get: (idOrSlug: string) => api.get<Room>(`/rooms/${idOrSlug}`).then(r => r.data),
  availability: (id: string, checkIn: string, checkOut: string) =>
    api
      .get<{ available: boolean }>(`/rooms/${id}/availability`, { params: { check_in: checkIn, check_out: checkOut } })
      .then(r => r.data),
};

export interface CreateBookingPayload {
  room_id: string;
  guest_info: GuestInfo;
  check_in: string;
  check_out: string;
  num_guests: number;
}

export const bookingsApi = {
  create: (payload: CreateBookingPayload) => api.post<Booking>('/bookings', payload).then(r => r.data),
  get: (id: string) => api.get<Booking>(`/bookings/${id}`).then(r => r.data),
};

export const paymentsApi = {
  checkout: (bookingId: string) =>
    api.post<{ redirect_url: string; dev?: boolean }>('/payments/checkout', { booking_id: bookingId }).then(r => r.data),
};

export const galleryApi = {
  list: (category?: string) =>
    api.get<GalleryImage[]>('/gallery', { params: category ? { category } : {} }).then(r => r.data),
};

export const testimonialsApi = {
  list: () => api.get<Testimonial[]>('/testimonials').then(r => r.data),
};

export const contactApi = {
  send: (payload: { name: string; email: string; phone?: string; message: string }) =>
    api.post<{ message: string }>('/contact', payload).then(r => r.data),
};

export const adminApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; admin: Admin }>('/admin/login', { email, password }).then(r => r.data),
  dashboard: () => api.get<DashboardStats>('/admin/dashboard').then(r => r.data),
  listRooms: () => api.get<Room[]>('/admin/rooms').then(r => r.data),
  createRoom: (payload: RoomInput) => api.post<Room>('/admin/rooms', payload).then(r => r.data),
  updateRoom: (id: string, payload: RoomInput) => api.put<Room>(`/admin/rooms/${id}`, payload).then(r => r.data),
  deleteRoom: (id: string) => api.delete<{ deleted: boolean }>(`/admin/rooms/${id}`).then(r => r.data),
  listBookings: () => api.get<Booking[]>('/admin/bookings').then(r => r.data),
  listEnquiries: () => api.get<Enquiry[]>('/admin/enquiries').then(r => r.data),
};
