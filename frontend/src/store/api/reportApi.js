import baseApi from './baseApi';

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query({
      query: (params = {}) => ({ url: '/reports', params }),
      providesTags: ['Reports'],
    }),
  }),
});

export const { useGetReportsQuery } = reportApi;
