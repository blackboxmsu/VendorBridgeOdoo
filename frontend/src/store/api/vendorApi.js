import baseApi from './baseApi';

export const vendorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVendors: builder.query({
      query: (params = {}) => ({ url: '/vendors', params }),
      providesTags: ['Vendors'],
    }),
    getVendor: builder.query({
      query: (id) => `/vendors/${id}`,
      providesTags: (r, e, id) => [{ type: 'Vendors', id }],
    }),
    createVendor: builder.mutation({
      query: (body) => ({ url: '/vendors', method: 'POST', body }),
      invalidatesTags: ['Vendors', 'Dashboard'],
    }),
    updateVendor: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/vendors/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Vendors'],
    }),
    deleteVendor: builder.mutation({
      query: (id) => ({ url: `/vendors/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Vendors', 'Dashboard'],
    }),
  }),
});

export const {
  useGetVendorsQuery, useGetVendorQuery,
  useCreateVendorMutation, useUpdateVendorMutation, useDeleteVendorMutation,
} = vendorApi;
