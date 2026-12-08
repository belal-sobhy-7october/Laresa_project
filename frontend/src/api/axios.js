import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('laresa_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) delete config.headers['Content-Type'];
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('laresa_token');
      localStorage.removeItem('laresa_user');
      window.dispatchEvent(new Event('storage'));
    }
    return Promise.reject(err);
  }
);

export const endpoints = {
  auth: {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    forgotPassword: (data) => api.post('/auth/forgotPassword', data),
    verifyResetCode: (data) => api.post('/auth/verifyResetCode', data),
    resetPassword: (data) => api.put('/auth/resetPassword', data),
  },
  categories: {
    list: (params) => api.get('/categories', { params }),
    get: (id) => api.get(`/categories/${id}`),
    subcategories: (categoryId) => api.get(`/categories/${categoryId}/subcategories`),
    create: (data) => api.post('/categories', data),
    update: (id, data) => api.put(`/categories/${id}`, data),
    delete: (id) => api.delete(`/categories/${id}`),
  },
  subcategories: {
    list: (params) => api.get('/subcategories', { params }),
    get: (id) => api.get(`/subcategories/${id}`),
    create: (data) => api.post('/subcategories', data),
    update: (id, data) => api.put(`/subcategories/${id}`, data),
    delete: (id) => api.delete(`/subcategories/${id}`),
  },
  brands: {
    list: (params) => api.get('/brands', { params }),
    create: (data) => api.post('/brands', data),
    update: (id, data) => api.put(`/brands/${id}`, data),
    delete: (id) => api.delete(`/brands/${id}`),
  },
  coupons: {
    list: (params) => api.get('/coupons', { params }),
    create: (data) => api.post('/coupons', data),
    update: (id, data) => api.put(`/coupons/${id}`, data),
    delete: (id) => api.delete(`/coupons/${id}`),
  },
  adminUsers: {
    list: (params) => api.get('/users', { params }),
    create: (data) => api.post('/users', data),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
  },
  products: {
    list: (params) => api.get('/products', { params }),
    get: (id) => api.get(`/products/${id}`),
    create: (formData) => api.post('/products', formData),
    update: (id, formData) => api.put(`/products/${id}`, formData),
    delete: (id) => api.delete(`/products/${id}`),
    reviews: (productId) => api.get(`/products/${productId}/reviews`),
    addReview: (productId, data) => api.post(`/products/${productId}/reviews`, data),
  },
  users: {
    getMe: () => api.get('/users/getMe'),
    updateMe: (data) => api.put('/users/updateMe', data),
    changePassword: (data) => api.put('/users/changeMyPassword', data),
  },
  addresses: {
    list: () => api.get('/addresses'),
    add: (data) => api.post('/addresses', data),
    remove: (id) => api.delete(`/addresses/${id}`),
  },
  wishlist: {
    list: () => api.get('/wishlist'),
    add: (productId) => api.post('/wishlist', { productId }),
    remove: (productId) => api.delete(`/wishlist/${productId}`),
  },
  cart: {
    get: () => api.get('/cart'),
    add: (data) => api.post('/cart', data),
    clear: () => api.delete('/cart'),
    updateItem: (itemId, data) => api.put(`/cart/${itemId}`, data),
    removeItem: (itemId) => api.delete(`/cart/${itemId}`),
    applyCoupon: (coupon) => api.put('/cart/applyCoupon', { coupon }),
  },
  orders: {
    list: (params) => api.get('/orders', { params }),
    get: (id) => api.get(`/orders/${id}`),
    markPaid: (id) => api.put(`/orders/${id}/pay`),
    markDelivered: (id) => api.put(`/orders/${id}/deliver`),
    create: (cartId, data) => api.post(`/orders/${cartId}`, data),
    checkoutSession: (cartId) => api.get(`/orders/checkout-session/${cartId}`),
  },
};
