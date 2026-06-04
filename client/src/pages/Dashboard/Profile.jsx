// client/src/pages/Dashboard/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useUpdateProfileMutation, useGetProfileQuery } from '../../redux/api/usersApi';
import { setCredentials } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

const Profile = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const { data: profile, isLoading: isProfileLoading, refetch } = useGetProfileQuery(undefined, {
    skip: !userInfo?.token,
  });
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  
  // Password form
  const { register: registerPwd, handleSubmit: handleSubmitPwd, watch, reset: resetPwd, formState: { errors: errorsPwd } } = useForm();
  const newPassword = watch('newPassword');

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        email: profile.email,
        phone: profile.phone || '',
        avatar: profile.avatar || '',
        street: profile.address?.street || '',
        city: profile.address?.city || '',
        state: profile.address?.state || '',
        pincode: profile.address?.pincode || '',
      });
    }
  }, [profile, reset]);

  const onUpdateProfile = async (data) => {
    try {
      const payload = {
        name: data.name,
        phone: data.phone,
        avatar: data.avatar,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          pincode: data.pincode
        }
      };
      
      const res = await updateProfile(payload).unwrap();
      dispatch(setCredentials({ ...userInfo, ...res })); // keep old token
      toast.success('Profile updated successfully');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update profile');
    }
  };

  const onUpdatePassword = async (data) => {
    try {
       // Since the api is PUT /profile, we can send password
       await updateProfile({ oldPassword: data.oldPassword, password: data.newPassword }).unwrap();
       toast.success('Password updated successfully');
       resetPwd();
    } catch (err) {
       toast.error(err?.data?.message || 'Failed to update password');
    }
  };

  if (isProfileLoading) return <div>Loading profile...</div>;

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">Personal Information</h2>
        <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-6 max-w-2xl">
          <div className="flex items-center gap-6 mb-6">
            <img 
              src={profile?.avatar || `https://ui-avatars.com/api/?name=${profile?.name}&background=16a34a&color=fff`} 
              alt="Avatar" 
              className="w-20 h-20 rounded-full border border-gray-200 object-cover"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
              <input 
                type="text" 
                {...register('avatar')}
                placeholder="https://..."
                className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50 text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">In dev mode, paste an image URL</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" {...register('name', { required: 'Name is required' })} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" {...register('email')} disabled className="w-full border-gray-300 rounded-lg p-2 bg-gray-100 border text-gray-500 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="text" {...register('phone', { pattern: { value: /^[0-9]{10}$/, message: 'Must be 10 digits' }})} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
          </div>

          <h3 className="text-md font-semibold text-gray-900 mt-8 mb-4">Address Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
              <input type="text" {...register('street')} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" {...register('city')} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input type="text" {...register('state')} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
              <input type="text" {...register('pincode')} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isUpdating}
            className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
          >
            {isUpdating ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4 mt-12">Change Password</h2>
        <form onSubmit={handleSubmitPwd(onUpdatePassword)} className="space-y-6 max-w-md">
           <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" {...registerPwd('oldPassword', { required: 'Current password is required' })} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
              {errorsPwd.oldPassword && <p className="text-red-500 text-xs mt-1">{errorsPwd.oldPassword.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" {...registerPwd('newPassword', { required: 'New password is required', minLength: { value: 6, message: 'Min 6 chars' } })} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
              {errorsPwd.newPassword && <p className="text-red-500 text-xs mt-1">{errorsPwd.newPassword.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input type="password" {...registerPwd('confirmPassword', { required: 'Confirm new password', validate: value => value === newPassword || 'Passwords do not match' })} className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500 border bg-gray-50" />
              {errorsPwd.confirmPassword && <p className="text-red-500 text-xs mt-1">{errorsPwd.confirmPassword.message}</p>}
            </div>
            <button 
              type="submit" 
              disabled={isUpdating}
              className="bg-gray-900 text-white font-bold py-2 px-6 rounded-lg hover:bg-black transition disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Update Password'}
            </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
