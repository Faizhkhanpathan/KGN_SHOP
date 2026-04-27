// client/src/components/Navbar.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, Heart, Search, Menu, X } from 'lucide-react';
import { logout } from '../redux/slices/authSlice';
import { useLogoutUserMutation } from '../redux/api/usersApi';
import toast from 'react-hot-toast';
import useDebounce from '../hooks/useDebounce';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { cartItems } = useSelector((state) => state.cart);
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const { userInfo } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutApiCall] = useLogoutUserMutation();

  const getInitial = () => {
    if (userInfo?.name) return userInfo.name.charAt(0).toUpperCase();
    if (userInfo?.email) return userInfo.email.charAt(0).toUpperCase();
    return "U";
  };

  const getAvatarColor = () => {
    const colors = ["bg-green-600", "bg-blue-600", "bg-purple-600", "bg-red-600", "bg-yellow-600"];
    const index = (userInfo?.email?.charCodeAt(0) || 0) % colors.length;
    return colors[index];
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setIsMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      navigate('/');
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">

          {/* LOGO */}
          <Link to="/" className="text-2xl font-bold text-green-700">
            KGN Agriculture
          </Link>

          {/* SEARCH */}
          <div className="hidden md:flex flex-1 justify-center px-8">
            <form onSubmit={handleSearch} className="w-full max-w-lg relative">
              <input
                className="w-full border rounded-full px-4 py-2 pl-10"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
            </form>
          </div>

          {/* DESKTOP MENU */}
          <div className="hidden md:flex items-center space-x-6">

            <Link to="/products">Products</Link>

            <Link to="/dashboard/wishlist" className="relative">
              <Heart />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative">
              <ShoppingCart />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cartItems.reduce((a, c) => a + c.qty, 0)}
                </span>
              )}
            </Link>

            {/* USER DROPDOWN */}
            {userInfo ? (
              <div
                className="relative"
                onMouseEnter={() => setIsUserOpen(true)}
                onMouseLeave={() => setIsUserOpen(false)}
              >
                <button className="flex items-center gap-2">

                  {userInfo?.photo ? (
                    <img src={userInfo.photo} className="w-8 h-8 rounded-full" alt="avatar" />
                  ) : (
                    <div className={`w-8 h-8 flex items-center justify-center text-white rounded-full font-bold ${getAvatarColor()}`}>
                      {getInitial()}
                    </div>
                  )}

                  <span>{userInfo?.name?.split(" ")[0] || userInfo?.email}</span>
                </button>

                <AnimatePresence>
                  {isUserOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md overflow-hidden z-50"
                    >
                      {userInfo.role === "admin" && (
                        <Link to="/admin" className="block px-4 py-2 hover:bg-gray-100">
                          Admin Dashboard
                        </Link>
                      )}

                      <Link to="/dashboard" className="block px-4 py-2 hover:bg-gray-100">
                        Dashboard
                      </Link>

                      <Link to="/dashboard/orders" className="block px-4 py-2 hover:bg-gray-100">
                        My Orders
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="bg-green-600 text-white px-4 py-2 rounded-md">
                Sign In
              </Link>
            )}
          </div>

          {/* MOBILE BUTTON */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            {isMobileOpen ? <X /> : <Menu />}
          </button>

        </div>
      </div>

      {/* MOBILE MENU */}
      {isMobileOpen && (
        <div className="md:hidden p-4 space-y-3 border-t">

          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/dashboard/wishlist">Wishlist</Link>

          {userInfo ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/dashboard/orders">Orders</Link>
              {userInfo.role === "admin" && <Link to="/admin">Admin</Link>}
              <button onClick={handleLogout} className="text-red-600">Logout</button>
            </>
          ) : (
            <Link to="/login">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;