import baseApi from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({ url: '/auth/login', method: 'POST', body: credentials }),
    }),
    register: builder.mutation({
      query: (formData) => ({
        url: '/auth/register',
        method: 'POST',
        body: formData,
        // Don't set Content-Type - let browser set it for FormData
        formData: true,
      }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation({
      query: ({ token, ...body }) => ({ url: `/auth/reset-password/${token}`, method: 'PUT', body }),
    }),
  }),
});

export const {
  useLoginMutation, useRegisterMutation, useGetMeQuery,
  useForgotPasswordMutation, useResetPasswordMutation,
} = authApi;
