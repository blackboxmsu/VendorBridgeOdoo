import baseApi from './baseApi';

export const invoiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query({
      query: (params = {}) => ({ url: '/invoices', params }),
      providesTags: ['Invoices'],
    }),
    getInvoice: builder.query({
      query: (id) => `/invoices/${id}`,
      providesTags: (r, e, id) => [{ type: 'Invoices', id }],
    }),
    createInvoice: builder.mutation({
      query: (body) => ({ url: '/invoices', method: 'POST', body }),
      invalidatesTags: ['Invoices', 'Dashboard'],
    }),
    updateInvoice: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/invoices/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Invoices', 'Dashboard'],
    }),
    emailInvoice: builder.mutation({
      query: (id) => ({ url: `/invoices/${id}/email`, method: 'POST' }),
    }),
  }),
});

export const {
  useGetInvoicesQuery, useGetInvoiceQuery,
  useCreateInvoiceMutation, useUpdateInvoiceMutation, useEmailInvoiceMutation,
} = invoiceApi;
