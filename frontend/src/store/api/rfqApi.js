import baseApi from './baseApi';

export const rfqApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRFQs: builder.query({
      query: (params = {}) => ({ url: '/rfqs', params }),
      providesTags: ['RFQs'],
    }),
    getRFQ: builder.query({
      query: (id) => `/rfqs/${id}`,
      providesTags: (r, e, id) => [{ type: 'RFQs', id }],
    }),
    createRFQ: builder.mutation({
      query: (body) => ({ url: '/rfqs', method: 'POST', body }),
      invalidatesTags: ['RFQs', 'Dashboard'],
    }),
    updateRFQ: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/rfqs/${id}`, method: 'PUT', body }),
      invalidatesTags: ['RFQs'],
    }),
    deleteRFQ: builder.mutation({
      query: (id) => ({ url: `/rfqs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['RFQs', 'Dashboard'],
    }),
  }),
});

export const {
  useGetRFQsQuery, useGetRFQQuery,
  useCreateRFQMutation, useUpdateRFQMutation, useDeleteRFQMutation,
} = rfqApi;
