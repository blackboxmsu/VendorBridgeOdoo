import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import baseApi from './api/baseApi';

// Import all injected APIs so their reducers are registered
import './api/authApi';
import './api/vendorApi';
import './api/rfqApi';
import './api/quotationApi';
import './api/approvalApi';
import './api/purchaseOrderApi';
import './api/invoiceApi';
import './api/notificationApi';
import './api/activityApi';
import './api/reportApi';
import './api/dashboardApi';

// Rehydrate auth state from localStorage on load
const preloadedAuth = (() => {
  try {
    const token = localStorage.getItem('vb_token');
    const user = JSON.parse(localStorage.getItem('vb_user') || 'null');
    if (token && user) return { user, token, isAuthenticated: true };
  } catch {}
  return { user: null, token: null, isAuthenticated: false };
})();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  preloadedState: {
    auth: preloadedAuth,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

// Persist user to localStorage whenever it changes
store.subscribe(() => {
  const { user, token } = store.getState().auth;
  if (token) {
    localStorage.setItem('vb_token', token);
    localStorage.setItem('vb_user', JSON.stringify(user));
  }
});

export default store;
