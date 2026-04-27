// client/src/pages/Dashboard/AdminDashboard.jsx
import React from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart3, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useLogoutUserMutation } from '../../redux/api/usersApi';
import { logout } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

import Analytics from './Analytics';
import ManageProducts from './ManageProducts';
import ManageOrders from './ManageOrders';
import ManageUsers from './ManageUsers';

const ADMIN_EMAIL = "pfaizkhan95@gmail.com";

const AdminDashboard = () => {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const [logoutApiCall] = useLogoutUserMutation();
  const { userInfo } = useSelector(state => state.auth);

  if (!userInfo || userInfo.email !== ADMIN_EMAIL) return <Navigate to="/" replace />;

  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      toast.success('Admin logged out');
    } catch { toast.error('Logout failed'); }
  };

  const navLinks = [
    { name: 'Analytics', path: '/admin/analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'Products', path: '/admin/products', icon: <Package className="w-5 h-5" /> },
    { name: 'Orders', path: '/admin/orders', icon: <ShoppingCart className="w-5 h-5" /> },
    { name: 'Users', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
  ];

  return (
    <div className="bg-gray-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto flex gap-8">
        <div className="w-64 bg-gray-900 text-gray-300 rounded-2xl p-4">
          <div className="flex items-center gap-3 text-white mb-6">
            <LayoutDashboard className="text-green-500" />
            <h2 className="text-xl font-bold">Admin Panel</h2>
          </div>

          {navLinks.map(link => (
            <Link key={link.name} to={link.path} className={`flex items-center gap-3 p-3 rounded-lg ${pathname === link.path ? 'bg-green-600 text-white' : 'hover:bg-gray-800'}`}>{link.icon} {link.name}</Link>
          ))}

          <button onClick={handleLogout} className="mt-6 w-full flex items-center gap-3 text-red-400 p-3 rounded-lg hover:bg-gray-800"><LogOut /> Logout</button>
        </div>

        <div className="flex-1 bg-white rounded-2xl p-6">
          <Routes>
            <Route path="/" element={<Analytics />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/products" element={<ManageProducts />} />
            <Route path="/orders" element={<ManageOrders />} />
            <Route path="/users" element={<ManageUsers />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;