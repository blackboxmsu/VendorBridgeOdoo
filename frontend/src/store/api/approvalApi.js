import baseApi from './baseApi';

export const approvalApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getApprovals: builder.query({
      query: () => '/approvals',
      providesTags: ['Approvals'],
    }),
    createApproval: builder.mutation({
      query: (body) => ({ url: '/approvals', method: 'POST', body }),
      invalidatesTags: ['Approvals', 'Dashboard'],
    }),
    approveStage: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/approvals/${id}/stage`, method: 'PUT', body }),
      invalidatesTags: ['Approvals', 'Dashboard'],
    }),
  }),
});

export const {
  useGetApprovalsQuery, useCreateApprovalMutation, useApproveStageMutation,
} = approvalApi;
