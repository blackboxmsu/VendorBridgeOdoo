import baseApi from './baseApi';

export const purchaseOrderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPOs: builder.query({
      query: () => '/purchase-orders',
      providesTags: ['PurchaseOrders'],
    }),
    getPO: builder.query({
      query: (id) => `/purchase-orders/${id}`,
      providesTags: (r, e, id) => [{ type: 'PurchaseOrders', id }],
    }),
    createPO: builder.mutation({
      query: (body) => ({ url: '/purchase-orders', method: 'POST', body }),
      invalidatesTags: ['PurchaseOrders', 'Dashboard', 'Vendors'],
    }),
    updatePO: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/purchase-orders/${id}`, method: 'PUT', body }),
      invalidatesTags: ['PurchaseOrders'],
    }),
  }),
});

export const {
  useGetPOsQuery, useGetPOQuery, useCreatePOMutation, useUpdatePOMutation,
} = purchaseOrderApi;
