import baseApi from './baseApi';

export const quotationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuotations: builder.query({
      query: (params = {}) => ({ url: '/quotations', params }),
      providesTags: ['Quotations'],
    }),
    createQuotation: builder.mutation({
      query: (body) => ({ url: '/quotations', method: 'POST', body }),
      invalidatesTags: ['Quotations'],
    }),
    updateQuotation: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/quotations/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Quotations'],
    }),
  }),
});

export const {
  useGetQuotationsQuery, useCreateQuotationMutation, useUpdateQuotationMutation,
} = quotationApi;
