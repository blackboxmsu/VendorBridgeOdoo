import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      // First try Redux state, then localStorage fallback
      const token = getState().auth?.token || localStorage.getItem('vb_token');
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    'Auth', 'Users', 'Vendors', 'RFQs', 'Quotations',
    'Approvals', 'PurchaseOrders', 'Invoices',
    'Notifications', 'ActivityLogs', 'Reports', 'Dashboard'
  ],
  endpoints: () => ({}),
});

export default baseApi;
