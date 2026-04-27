// client/src/pages/Dashboard/CustomerDashboard.jsx
import React from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { User, ShoppingBag, Heart, LogOut } from 'lucide-react';
import { useLogoutUserMutation } from '../../redux/api/usersApi';
import { logout } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

import Profile from './Profile';
import OrderHistory from './OrderHistory';
import Wishlist from './Wishlist';

const ADMIN_EMAIL = "pfaizkhan95@gmail.com";

const CustomerDashboard = () => {
  const { pathname } = useLocation();
  const { userInfo } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const [logoutApiCall] = useLogoutUserMutation();

  // 🔒 Customer protection
  if (!userInfo || userInfo.email === ADMIN_EMAIL) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const navLinks = [
    { name: 'My Profile', path: '/dashboard', icon: <User className="w-5 h-5" /> },
    { name: 'My Orders', path: '/dashboard/orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { name: 'Wishlist', path: '/dashboard/wishlist', icon: <Heart className="w-5 h-5" /> },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-heading text-gray-900">My Account</h1>
          <p className="text-gray-500 mt-1">Welcome back, {userInfo?.name}</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden sticky top-24">
              <div className="p-6 border-b border-gray-100 flex items-center gap-4">
                <img
                  src={userInfo?.photo || `https://ui-avatars.com/api/?name=${userInfo?.name}&background=16a34a&color=fff`}
                  alt={userInfo?.name}
                  className="w-12 h-12 rounded-full border-2 border-green-100 object-cover"
                />
                <div className="overflow-hidden">
                  <h3 className="font-bold text-gray-900 truncate">{userInfo?.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{userInfo?.email}</p>
                </div>
              </div>

              <nav className="p-4 space-y-1">
                {navLinks.map(link => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${pathname === link.path
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                  >
                    {link.icon} {link.name}
                  </Link>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors"
                >
                  <LogOut className="w-5 h-5" /> Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm p-6 lg:p-8 min-h-[500px]">
            <Routes>
              <Route path="/" element={<Profile />} />
              <Route path="/orders" element={<OrderHistory />} />
              <Route path="/wishlist" element={<Wishlist />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;