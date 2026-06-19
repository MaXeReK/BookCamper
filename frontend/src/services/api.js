const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('token');

  const headers = { ...options.headers };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Błąd serwera');
  }

  return response.json();
};

export const auth = {
  login: (email, password) =>
    apiCall('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (email, password, firstName, lastName, phoneNumber) =>
    apiCall('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, firstName, lastName, phoneNumber }) }),
  me: () => apiCall('/auth/me'),
  updateMe: (data) => apiCall('/auth/me', { method: 'PATCH', body: JSON.stringify(data) }),
};

export const vehicles = {
  list: (startDate, endDate) => {
    const params = startDate && endDate ? `?startDate=${startDate}&endDate=${endDate}` : '';
    return apiCall(`/vehicles${params}`);
  },
  listAll: () => apiCall('/vehicles/all'),
  get: (id) => apiCall(`/vehicles/${id}`),
  create: (data) => apiCall('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiCall(`/vehicles/${id}`, { method: 'DELETE' }),
  uploadImages: (id, fd) => apiCall(`/vehicles/${id}/images`, { method: 'POST', body: fd }),
  removeImage: (id, imgPath) => apiCall(`/vehicles/${id}/images`, { method: 'DELETE', body: JSON.stringify({ imagePath: imgPath }) }),
  availability: (id) => apiCall(`/vehicles/${id}/availability`),
};

export const bookings = {
  myBookings: () => apiCall('/bookings/me'),
  all: () => apiCall('/bookings'),
  get: (id) => apiCall(`/bookings/${id}`),
  create: (data) => apiCall('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createGuest: (data) => apiCall('/bookings/guest', { method: 'POST', body: JSON.stringify(data) }),
  cancel: (id, reason) => apiCall(`/bookings/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ cancelationReason: reason }) }),
  setStatus: (id, status) => apiCall(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const users = {
  list: () => apiCall('/users'),
  get: (id) => apiCall(`/users/${id}`),
  create: (data) => apiCall('/users', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiCall(`/users/${id}`, { method: 'DELETE' }),
};

export const pricingRules = {
  list: () => apiCall('/pricing-rules'),
  calculate: (startDate, endDate, vehicleId = null) =>
    apiCall('/pricing-rules/calculate', { method: 'POST', body: JSON.stringify({ startDate, endDate, vehicleId }) }),
  create: (data) => apiCall('/pricing-rules', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/pricing-rules/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiCall(`/pricing-rules/${id}`, { method: 'DELETE' }),
};
