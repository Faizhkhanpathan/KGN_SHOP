// client/src/redux/api/usersApi.js
import { baseApi } from './baseApi';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/api/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    googleLogin: builder.mutation({
      query: (userData) => ({
        url: '/api/auth/google',
        method: 'POST',
        body: userData,
      }),
    }),
    signup: builder.mutation({
      query: (userData) => ({
        url: '/api/auth/signup',
        method: 'POST',
        body: userData,
      }),
    }),
    verifyOtp: builder.mutation({
      query: (data) => ({
        url: '/api/auth/verify-otp',
        method: 'POST',
        body: data,
      }),
    }),
    logoutUser: builder.mutation({
      query: () => ({
        url: '/api/auth/logout',
        method: 'POST',
      }),
    }),
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: '/api/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),
    resetPassword: builder.mutation({
      query: (data) => ({
        url: '/api/auth/reset-password',
        method: 'PUT',
        body: data,
      }),
    }),
    getProfile: builder.query({
      query: () => '/api/users/profile',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/api/users/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    toggleWishlist: builder.mutation({
      query: (productId) => ({
        url: '/api/users/wishlist',
        method: 'PUT',
        body: { productId },
      }),
      invalidatesTags: ['User'],
    }),
    getAllUsers: builder.query({
      query: (page = 1) => `/api/users?page=${page}`,
      providesTags: ['User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/api/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
    getAnalytics: builder.query({
      query: () => '/api/admin/analytics',
      providesTags: ['User', 'Order', 'Product'],
    }),
  }),
});

export const {
  useLoginMutation,
  useGoogleLoginMutation,
  useSignupMutation,
  useVerifyOtpMutation,
  useLogoutUserMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useToggleWishlistMutation,
  useGetAllUsersQuery,
  useDeleteUserMutation,
  useGetAnalyticsQuery,
} = usersApi;
