const API_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
function resolveApiUrl(path) {
  if (!API_BASE || /^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
let inMemoryAuthToken = null;
function setAuthToken(token) {
  inMemoryAuthToken = token;
}
function getAuthToken() {
  return inMemoryAuthToken;
}
async function request(path, init = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (inMemoryAuthToken) {
    headers.set("Authorization", `Bearer ${inMemoryAuthToken}`);
  }
  const res = await fetch(resolveApiUrl(path), { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
const api = {
  getBootstrapStatus: () => request("/api/auth/bootstrap-status"),
  bootstrapAdmin: (payload) => request("/api/auth/bootstrap-admin", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  register: (payload) => {
    if (payload.role === "provider" && payload.documents && payload.documents.length > 0) {
      const form = new FormData();
      form.append("role", payload.role);
      form.append("name", payload.name);
      form.append("email", payload.email);
      form.append("password", payload.password);
      if (payload.city) form.append("city", payload.city);
      if (payload.specialty) form.append("specialty", payload.specialty);
      if (payload.bio) form.append("bio", payload.bio);
      if (payload.licenseId) form.append("licenseId", payload.licenseId);
      if (payload.publicKeyJwk) form.append("publicKeyJwk", JSON.stringify(payload.publicKeyJwk));
      for (const file of payload.documents) {
        form.append("documents", file);
      }
      return request("/api/auth/register", {
        method: "POST",
        body: form
      });
    }
    const { documents: _ignored, ...jsonPayload } = payload;
    return request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(jsonPayload)
    });
  },
  uploadProviderDocuments: (documents, licenseId) => {
    const form = new FormData();
    if (licenseId && licenseId.trim()) {
      form.append("licenseId", licenseId.trim());
    }
    for (const file of documents) {
      form.append("documents", file);
    }
    return request("/api/providers/documents", {
      method: "POST",
      body: form
    });
  },
  getCloudinaryStatus: () => request("/api/storage/cloudinary-status"),
  updateMyProfile: (payload) => request("/api/users/me/profile", {
    method: "PUT",
    body: JSON.stringify(payload)
  }),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return request("/api/users/me/avatar", {
      method: "POST",
      body: form
    });
  },
  uploadMyDocuments: (documents, licenseId) => {
    const form = new FormData();
    if (licenseId && licenseId.trim()) {
      form.append("licenseId", licenseId.trim());
    }
    for (const file of documents) {
      form.append("documents", file);
    }
    return request("/api/users/me/documents", {
      method: "POST",
      body: form
    });
  },
  fetchDocumentBlobUrl: async (userId, docId) => {
    const headers = new Headers();
    if (inMemoryAuthToken) {
      headers.set("Authorization", `Bearer ${inMemoryAuthToken}`);
    }
    const res = await fetch(
      resolveApiUrl(`/api/users/${encodeURIComponent(userId)}/documents/${encodeURIComponent(docId)}`),
      { headers }
    );
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `Unable to load document (${res.status})`);
    }
    const blob = await res.blob();
    return {
      blobUrl: URL.createObjectURL(blob),
      mimeType: blob.type || "application/octet-stream"
    };
  },
  login: (payload) => request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  me: () => request("/api/auth/me"),
  publishPublicKey: (publicKeyJwk) => request("/api/auth/public-key", {
    method: "PUT",
    body: JSON.stringify({ publicKeyJwk })
  }),
  getPeerKey: (userId) => request(`/api/keys/${encodeURIComponent(userId)}`),
  listServices: () => request("/api/services"),
  listProviders: () => request("/api/providers"),
  getProviderAvailability: (providerId, dateKey, durationMinutes = 60) => request(
    `/api/providers/${encodeURIComponent(providerId)}/availability?date=${encodeURIComponent(
      dateKey
    )}&durationMinutes=${encodeURIComponent(String(durationMinutes))}`
  ),
  updateMyAvailability: (availability) => request(
    "/api/providers/me/availability",
    {
      method: "PUT",
      body: JSON.stringify({ availability })
    }
  ),
  getReviewReport: () => request("/api/reviews/report"),
  listBookings: () => request("/api/bookings"),
  createBooking: (payload) => request("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  acceptBooking: (bookingId) => request(`/api/bookings/${encodeURIComponent(bookingId)}/accept`, {
    method: "PATCH"
  }),
  updateBookingStatus: (bookingId, status, note) => request(`/api/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, note })
  }),
  submitReview: (bookingId, rating, comment) => request(`/api/bookings/${encodeURIComponent(bookingId)}/review`, {
    method: "POST",
    body: JSON.stringify({ rating, comment })
  }),
  listMessages: (bookingId) => request(`/api/bookings/${encodeURIComponent(bookingId)}/messages`),
  sendEncryptedMessage: (bookingId, payload) => request(`/api/bookings/${encodeURIComponent(bookingId)}/messages`, {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  adminOverview: () => request("/api/admin/overview"),
  adminVerifyProvider: (providerId, decision, note) => request(`/api/admin/providers/${encodeURIComponent(providerId)}/verify`, {
    method: "PATCH",
    body: JSON.stringify({ decision, note })
  }),
  adminSetUserStatus: (userId, suspended) => request(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ suspended })
  }),
  adminCreateService: (payload) => request("/api/admin/services", {
    method: "POST",
    body: JSON.stringify(payload)
  }),
  adminUpdateService: (serviceId, payload) => request(`/api/admin/services/${encodeURIComponent(serviceId)}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  }),
  listNotifications: () => request("/api/notifications"),
  markNotificationRead: (notificationId) => request(
    `/api/notifications/${encodeURIComponent(notificationId)}/read`,
    { method: "PATCH" }
  ),
  markAllNotificationsRead: () => request("/api/notifications/read-all", {
    method: "PATCH"
  }),
  getPublicTracking: (code) => request(`/api/track/${encodeURIComponent(code.trim())}`),
  askAssistant: (payload) => request("/api/ai/assistant", {
    method: "POST",
    body: JSON.stringify(payload)
  })
};
export {
  api,
  getAuthToken,
  resolveApiUrl,
  setAuthToken
};
