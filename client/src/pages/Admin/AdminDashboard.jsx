// client/src/pages/Dashboard/AdminDashboard.jsx

import React from 'react';
import {
  Link,
  useLocation,
  Navigate,
  Outlet,
} from 'react-router-dom';

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  LogOut,
} from 'lucide-react';

import { useDispatch, useSelector } from 'react-redux';

import { useLogoutUserMutation } from '../../redux/api/usersApi';

import { logout } from '../../redux/slices/authSlice';

import toast from 'react-hot-toast';

const ADMIN_EMAIL = 'pfaizkhan95@gmail.com';

const AdminDashboard = () => {
  const { pathname } = useLocation();

  const dispatch = useDispatch();

  const [logoutApiCall] =
    useLogoutUserMutation();

  const { userInfo } = useSelector(
    (state) => state.auth
  );

  // ---------------------------
  // PROTECT ADMIN ROUTE
  // ---------------------------
  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  if (
    userInfo.email !== ADMIN_EMAIL &&
    userInfo.role !== 'admin'
  ) {
    return <Navigate to="/" replace />;
  }

  // ---------------------------
  // LOGOUT
  // ---------------------------
  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();

      dispatch(logout());

      localStorage.removeItem('token');

      toast.success('Admin logged out', {
        id: 'admin-logout',
      });

      window.location.href = '/';
    } catch (error) {
      console.error(error);

      toast.error('Logout failed', {
        id: 'logout-error',
      });
    }
  };

  // ---------------------------
  // SIDEBAR LINKS
  // ---------------------------
  const navLinks = [
    {
      name: 'Analytics',
      path: '/admin/analytics',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: <Package className="w-5 h-5" />,
    },
    {
      name: 'Orders',
      path: '/admin/orders',
      icon: (
        <ShoppingCart className="w-5 h-5" />
      ),
    },
    {
      name: 'Users',
      path: '/admin/users',
      icon: <Users className="w-5 h-5" />,
    },
  ];

  return (
    <div className="bg-gray-100 min-h-screen">

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 p-4 md:p-8">

        {/* SIDEBAR */}
        <aside className="w-full md:w-64 bg-gray-900 text-gray-300 rounded-2xl p-5 shadow-lg">

          {/* HEADER */}
          <div className="flex items-center gap-3 text-white mb-8">
            <LayoutDashboard className="text-green-500" />

            <h2 className="text-2xl font-bold">
              Admin Panel
            </h2>
          </div>

          {/* NAVIGATION */}
          <nav className="space-y-2">

            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${pathname === link.path
                  ? 'bg-green-600 text-white shadow'
                  : 'hover:bg-gray-800 hover:text-white'
                  }`}
              >
                {link.icon}

                <span>{link.name}</span>
              </Link>
            ))}

          </nav>

          {/* LOGOUT */}
          <button
            onClick={handleLogout}
            className="mt-8 w-full flex items-center gap-3 text-red-400 p-3 rounded-xl hover:bg-gray-800 transition"
          >
            <LogOut className="w-5 h-5" />

            <span>Logout</span>
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 bg-white rounded-2xl shadow-lg p-6 min-h-[80vh]">

          <Outlet />

        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;