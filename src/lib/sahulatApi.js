const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_BASE_URL = String(rawApiUrl).replace(/\/+$/, '');

// Session token lives strictly in JS memory; persistent auth sessions live in MongoDB + HttpOnly cookie.
let inMemoryToken = null;

export function getStoredToken() {
  return inMemoryToken;
}

export function setStoredToken(token) {
  inMemoryToken = token || null;
}

export function generateIdempotencyKey(prefix = 'sahulat') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    token = getStoredToken(),
    headers = {},
    isFormData = false,
  } = options;

  const reqHeaders = {
    'X-Requested-With': 'SahulatWebClient',
    ...headers,
  };
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }
  if (!isFormData && body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: reqHeaders,
      credentials: 'include',
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Cannot reach Sahulat Backend at ${API_BASE_URL}. Make sure your backend server is running.`
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(
      data.message || data.error || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

export const sahulatApi = {
  // Auth
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload, token: null }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload, token: null }),
  registerAdmin: (payload) =>
    apiRequest('/auth/admin/register', { method: 'POST', body: payload, token: null }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: (token) => apiRequest('/auth/me', { token }),

  // Reviews (MongoDB)
  listReviews: (filter) => {
    const query = filter && filter !== 'all' ? `?filter=${encodeURIComponent(filter)}` : '';
    return apiRequest(`/reviews${query}`, { token: null });
  },
  createReview: (payload, token) =>
    apiRequest('/reviews', { method: 'POST', body: payload, token }),

  // Bookings
  publicTrackBooking: (trackingNumber) =>
    apiRequest(`/bookings/track/${encodeURIComponent(trackingNumber)}`, { token: null }),
  createBooking: (payload, token) =>
    apiRequest('/bookings', { method: 'POST', body: payload, token }),
  listBookings: (token) => apiRequest('/bookings', { token }),
  availableBookings: (token) => apiRequest('/bookings/available', { token }),
  getBooking: (id, token) => apiRequest(`/bookings/${encodeURIComponent(id)}`, { token }),
  updateBookingStatus: (id, payload, token) =>
    apiRequest(`/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: payload,
      token,
    }),
  getBookingReceipt: (id, token) =>
    apiRequest(`/bookings/${encodeURIComponent(id)}/receipt`, { token }),

  // Provider
  getAvailableSlots: (date) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/providers/slots${query}`, { token: null });
  },
  getMyProviderProfile: (token) => apiRequest('/providers/me', { token }),
  applyAsProvider: (formData, token) =>
    apiRequest('/providers/apply', {
      method: 'POST',
      body: formData,
      token,
      isFormData: true,
    }),
  updateProviderAvailability: (payload, token) =>
    apiRequest('/providers/availability', {
      method: 'PATCH',
      body: payload,
      token,
    }),

  // Wallet (Customer)
  getWallet: (token) => apiRequest('/wallet', { token }),
  topUpWallet: (amount, idempotencyKey, token) =>
    apiRequest('/wallet/topup', {
      method: 'POST',
      body: { amount: Number(amount) },
      headers: { 'Idempotency-Key': idempotencyKey || generateIdempotencyKey('topup') },
      token,
    }),
  payBooking: (bookingId, idempotencyKey, token) =>
    apiRequest(`/wallet/pay/${encodeURIComponent(bookingId)}`, {
      method: 'POST',
      body: {},
      headers: { 'Idempotency-Key': idempotencyKey || generateIdempotencyKey('pay') },
      token,
    }),

  // Notifications
  listNotifications: (token) => apiRequest('/notifications', { token }),
  unreadNotificationCount: (token) => apiRequest('/notifications/unread-count', { token }),
  markNotificationRead: (id, token) =>
    apiRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH', token }),
  markAllNotificationsRead: (token) =>
    apiRequest('/notifications/read-all', { method: 'PATCH', token }),

  // Admin
  adminDashboard: (token) => apiRequest('/admin/dashboard', { token }),
  adminListProviders: (status, token) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/admin/providers${query}`, { token });
  },
  adminVerifyProvider: (id, payload, token) =>
    apiRequest(`/admin/providers/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body: payload,
      token,
    }),
};
