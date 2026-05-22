/**
 * API Helper для фронтенда
 * Используйте эти функции для взаимодействия с backend API
 */

const API_URL = 'http://localhost:5000/api';

// Получить токен из localStorage
function getToken() {
  return localStorage.getItem('authToken');
}

// Сохранить токен
function saveToken(token) {
  localStorage.setItem('authToken', token);
}

// Удалить токен
function clearToken() {
  localStorage.removeItem('authToken');
}

// Получить заголовки с токеном
function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

// ==================== AUTH API ====================
const authAPI = {
  register: async (userData) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await response.json();
    if (data.token) saveToken(data.token);
    return data;
  },

  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.token) saveToken(data.token);
    return data;
  },

  logout: () => {
    clearToken();
  }
};

// ==================== KENNELS API ====================
const kennelsAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_URL}/kennels?${params}`);
    return response.json();
  },

  getById: async (id) => {
    const response = await fetch(`${API_URL}/kennels/${id}`);
    return response.json();
  },

  create: async (kennelData) => {
    const response = await fetch(`${API_URL}/kennels`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(kennelData)
    });
    return response.json();
  },

  update: async (id, kennelData) => {
    const response = await fetch(`${API_URL}/kennels/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(kennelData)
    });
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/kennels/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

// ==================== PUPPIES API ====================
const puppiesAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_URL}/puppies?${params}`);
    return response.json();
  },

  getById: async (id) => {
    const response = await fetch(`${API_URL}/puppies/${id}`);
    return response.json();
  },

  create: async (puppyData) => {
    const response = await fetch(`${API_URL}/puppies`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(puppyData)
    });
    return response.json();
  },

  update: async (id, puppyData) => {
    const response = await fetch(`${API_URL}/puppies/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(puppyData)
    });
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/puppies/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

// ==================== REVIEWS API ====================
const reviewsAPI = {
  getByKennel: async (kennelId) => {
    const response = await fetch(`${API_URL}/reviews/kennel/${kennelId}`);
    return response.json();
  },

  create: async (reviewData) => {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reviewData)
    });
    return response.json();
  }
};
