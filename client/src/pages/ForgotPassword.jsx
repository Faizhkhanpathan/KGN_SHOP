// client/src/pages/ForgotPassword.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft } from 'lucide-react';
import { useForgotPasswordMutation } from '../redux/api/usersApi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [isSent, setIsSent] = useState(false);

  const onSubmit = async (data) => {
    try {
      await forgotPassword(data).unwrap();
      setIsSent(true);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to process request');
    }
  };

  return (
    <div className="bg-gray-50 flex items-center justify-center min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl">
        <Link to="/login" className="flex items-center text-sm text-gray-500 hover:text-green-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to login
        </Link>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 font-heading">Reset Password</h2>
          <p className="text-sm text-gray-500 mt-2">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        {isSent ? (
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 text-center">
             <p className="font-medium mb-2">Check your email</p>
             <p className="text-sm">We have sent a password reset link to your email address. (In dev mode, check your server console).</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
                  className={`block w-full pl-10 pr-3 py-3 border ${errors.email ? 'border-red-500 ring-red-500' : 'border-gray-300 focus:ring-green-500 focus:border-green-500'} rounded-lg focus:outline-none focus:ring-2`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 rounded-lg shadow-sm font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
