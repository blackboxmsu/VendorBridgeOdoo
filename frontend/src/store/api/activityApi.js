import baseApi from './baseApi';

export const activityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getActivityLogs: builder.query({
      query: (params = {}) => ({ url: '/activity-logs', params }),
      providesTags: ['ActivityLogs'],
    }),
  }),
});

export const { useGetActivityLogsQuery } = activityApi;
