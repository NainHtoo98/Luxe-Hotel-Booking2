import { Room, Booking, RoomType, HotelSettings, AnalyticsStats, UserProfile, Payment, ConciergeRequest } from '../types';

export interface AdminStatus {
  configured: boolean;
  envManaged: boolean;
  adminEmail: string;
}

let authToken: string | null = null;

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    ...(extra || {}),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
  };
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

export const api = {
  setAuthToken(token: string | null) {
    authToken = token;
  },

  async getSettings(): Promise<HotelSettings> {
    const res = await fetch('/api/settings');
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(data: Partial<HotelSettings>): Promise<HotelSettings> {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to update settings'));
    return res.json();
  },

  async getRoomTypes(): Promise<RoomType[]> {
    const res = await fetch('/api/room-types');
    if (!res.ok) throw new Error('Failed to fetch room types');
    return res.json();
  },

  async getRooms(filters?: { type?: string; min_price?: number; max_price?: number; adults?: number; featured?: boolean; search?: string; check_in?: string; check_out?: string }): Promise<Room[]> {
    const params = new URLSearchParams();
    if (filters) {
      if (filters.type) params.append('type', filters.type);
      if (filters.min_price) params.append('min_price', String(filters.min_price));
      if (filters.max_price) params.append('max_price', String(filters.max_price));
      if (filters.adults) params.append('adults', String(filters.adults));
      if (filters.featured) params.append('featured', String(filters.featured));
      if (filters.search) params.append('search', filters.search);
      if (filters.check_in) params.append('check_in', filters.check_in);
      if (filters.check_out) params.append('check_out', filters.check_out);
    }
    const res = await fetch(`/api/rooms?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch rooms');
    return res.json();
  },

  async getRoomById(id: string): Promise<Room> {
    const res = await fetch(`/api/rooms/${id}`);
    if (!res.ok) throw new Error('Failed to fetch room details');
    return res.json();
  },

  async createRoom(data: Partial<Room>): Promise<Room> {
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to create room'));
    }
    return res.json();
  },

  async updateRoom(id: string, data: Partial<Room>): Promise<Room> {
    const res = await fetch(`/api/rooms/${id}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to update room'));
    return res.json();
  },

  async deleteRoom(id: string): Promise<void> {
    const res = await fetch(`/api/rooms/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to delete room'));
  },

  async getBookings(userId?: string, status?: string): Promise<Booking[]> {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (status) params.append('status', status);
    const res = await fetch(`/api/bookings?${params.toString()}`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch bookings'));
    return res.json();
  },

  async getBookingById(id: string): Promise<Booking> {
    const res = await fetch(`/api/bookings/${id}`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch booking'));
    return res.json();
  },

  async createBooking(data: {
    room_id: string;
    check_in_date: string;
    check_out_date: string;
    adults: number;
    children: number;
    guest_full_name: string;
    guest_email: string;
    guest_phone: string;
    special_requests?: string;
    user_id?: string;
  }): Promise<Booking> {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Booking failed'));
    }
    return res.json();
  },

  async updateBookingStatus(id: string, status: string, payment_status?: string): Promise<Booking> {
    const res = await fetch(`/api/bookings/${id}/status`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status, payment_status })
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to update booking status'));
    return res.json();
  },

  async createStripeCheckout(bookingId: string): Promise<{ url: string; session_id: string }> {
    const origin = window.location.origin;
    const res = await fetch('/api/payments/create-checkout-session', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        booking_id: bookingId,
        success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
        cancel_url: `${origin}/rooms`
      })
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to create payment session'));
    }
    return res.json();
  },

  async verifyPayment(bookingId: string, sessionId: string): Promise<Booking> {
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ booking_id: bookingId, session_id: sessionId })
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to verify payment'));
    const data = await res.json();
    return data.booking;
  },

  async getAnalytics(): Promise<AnalyticsStats> {
    const res = await fetch('/api/analytics', {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch analytics'));
    return res.json();
  },

  async getCustomers(): Promise<UserProfile[]> {
    const res = await fetch('/api/customers', {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch customers'));
    return res.json();
  },

  async getPayments(): Promise<Payment[]> {
    const res = await fetch('/api/payments', {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch payments'));
    return res.json();
  },

  async getAdminStatus(): Promise<AdminStatus> {
    const res = await fetch('/api/auth/admin-status');
    if (!res.ok) throw new Error('Failed to check admin configuration');
    return res.json();
  },

  async setupAdminPassword(password: string): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch('/api/auth/admin-setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Admin setup failed'));
    }
    return res.json();
  },

  async changeAdminPassword(current_password: string, new_password: string): Promise<{ success: boolean }> {
    const res = await fetch('/api/auth/change-admin-password', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ current_password, new_password })
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to change admin password'));
    }
    return res.json();
  },

  async getMe(): Promise<{ user: UserProfile }> {
    const res = await fetch('/api/auth/me', {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error('Session invalid');
    return res.json();
  },

  async demoCustomerLogin(): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch('/api/auth/demo-customer', {
      method: 'POST'
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Demo login unavailable'));
    return res.json();
  },

  async login(email: string, password: string): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      let errData: any = {};
      try {
        errData = await res.json();
      } catch {
        errData = {};
      }
      const error = new Error(errData.error || 'Login failed');
      (error as any).needsAdminSetup = Boolean(errData.needsAdminSetup);
      (error as any).needsRegistration = Boolean(errData.needsRegistration);
      throw error;
    }
    return res.json();
  },

  async register(data: { email: string; full_name: string; phone?: string; password: string }): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Registration failed'));
    }
    return res.json();
  },

  async getConciergeRequests(userId?: string): Promise<ConciergeRequest[]> {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    const res = await fetch(`/api/concierge-requests?${params.toString()}`, {
      headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to fetch concierge requests'));
    return res.json();
  },

  async createConciergeRequest(data: {
    experience_id: string;
    experience_title: string;
    package_option: string;
    preferred_date: string;
    preferred_time: string;
    guests: number;
    guest_name: string;
    guest_email: string;
    notes?: string;
    user_id?: string;
  }): Promise<ConciergeRequest> {
    const res = await fetch('/api/concierge-requests', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to submit reservation'));
    }
    return res.json();
  },

  async updateConciergeRequestStatus(id: string, status: string): Promise<ConciergeRequest> {
    const res = await fetch(`/api/concierge-requests/${id}/status`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, 'Failed to update concierge request'));
    return res.json();
  }
};
