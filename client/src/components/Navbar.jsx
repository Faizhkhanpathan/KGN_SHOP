// client/src/components/Navbar.jsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, Heart, Search, Menu, X } from 'lucide-react';
import { logout } from '../redux/slices/authSlice';
import { useLogoutUserMutation } from '../redux/api/usersApi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const text = "KGN Agriculture";
  const [frame, setFrame] = useState(0);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems } = useSelector((state) => state.cart);
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const { userInfo } = useSelector((state) => state.auth);

  const [logoutApiCall] = useLogoutUserMutation();

  // -----------------------------
  // Prevent repeated toast popups
  // -----------------------------
  useEffect(() => {
    return () => {
      toast.dismiss();
    };
  }, []);
  // -----------------------------
  // Logo Animation Loop
  // -----------------------------
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame((prev) => prev + 1);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // -----------------------------
  // Avatar Initial
  // -----------------------------
  const getInitial = () => {
    if (userInfo?.name) {
      return userInfo.name.charAt(0).toUpperCase();
    }

    if (userInfo?.email) {
      return userInfo.email.charAt(0).toUpperCase();
    }

    return 'U';
  };

  // -----------------------------
  // Avatar Color
  // -----------------------------
  const getAvatarColor = () => {
    const colors = [
      'bg-green-600',
      'bg-blue-600',
      'bg-purple-600',
      'bg-red-600',
      'bg-yellow-600',
    ];

    const index =
      (userInfo?.email?.charCodeAt(0) || 0) % colors.length;

    return colors[index];
  };

  // -----------------------------
  // Search Handler
  // -----------------------------
  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    navigate(`/products?search=${searchQuery}`);
    setIsMobileOpen(false);
  };

  // -----------------------------
  // Logout Handler
  // -----------------------------
  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      await logoutApiCall().unwrap();

      dispatch(logout());

      localStorage.removeItem('token');

      toast.dismiss();

      toast.success('Logged out successfully', {
        id: 'logout-success',
      });

      navigate('/');
    } catch (error) {
      console.error(error);

      toast.dismiss();

      toast.error(
        error?.data?.message || 'Logout failed',
        {
          id: 'logout-error',
        }
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">

          {/* LOGO */}
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            {/* Logo Image */}
            <img
              src="/Kgnshoplogo.png"
              alt="KGN Agriculture Logo"
              className="h-12 w-auto object-contain"
            />

            {/* Animated Text */}
            <div className="flex gap-[2px]">
              {text.split("").map((char, i) => {
                const delay = i * 2;
                const progress = ((frame - delay + 3000) % 30) / 30;

                const scale =
                  progress < 0.5
                    ? 1 + progress * 0.4
                    : 1.2 - (progress - 0.5) * 0.4;

                const opacity =
                  progress < 0.5
                    ? 0.7 + progress * 0.6
                    : 1 - (progress - 0.5) * 0.6;

                return (
                  <span
                    key={i}
                    style={{
                      transform: `scale(${scale})`,
                      opacity,
                      display: "inline-block",
                      transition: "all 0.1s linear",
                    }}
                    className="text-2xl font-bold text-green-700"
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                );
              })}
            </div>
          </Link>

          {/* SEARCH */}
          <div className="hidden md:flex flex-1 justify-center px-8">
            <form
              onSubmit={handleSearch}
              className="w-full max-w-lg relative"
            >
              <input
                type="text"
                className="w-full border rounded-full px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
              />

              <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
            </form>
          </div>

          {/* DESKTOP MENU */}
          <div className="hidden md:flex items-center space-x-6">

            {/* Products */}
            <Link
              to="/products"
              className="hover:text-green-600 transition"
            >
              Products
            </Link>

            {/* Wishlist */}
            <Link
              to="/dashboard/wishlist"
              className="relative hover:text-green-600 transition"
            >
              <Heart />

              {wishlistItems?.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative hover:text-green-600 transition"
            >
              <ShoppingCart />

              {cartItems?.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cartItems.reduce(
                    (acc, item) => acc + item.qty,
                    0
                  )}
                </span>
              )}
            </Link>

            {/* USER */}
            {userInfo ? (
              <div
                className="relative"
                onMouseEnter={() => setIsUserOpen(true)}
                onMouseLeave={() => setIsUserOpen(false)}
              >
                <button className="flex items-center gap-2">

                  {/* User Photo */}
                  {userInfo?.photo ? (
                    <img
                      src={userInfo.photo}
                      alt="avatar"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-8 h-8 flex items-center justify-center text-white rounded-full font-bold ${getAvatarColor()}`}
                    >
                      {getInitial()}
                    </div>
                  )}

                  {/* User Name */}
                  <span className="font-medium">
                    {userInfo?.name?.split(' ')[0] ||
                      userInfo?.email}
                  </span>
                </button>

                <AnimatePresence>
                  {isUserOpen && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 10,
                        scale: 0.95,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: 10,
                        scale: 0.95,
                      }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-52 bg-white shadow-lg rounded-md overflow-hidden z-50 border"
                    >

                      {/* Admin */}
                      {userInfo?.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block px-4 py-3 hover:bg-gray-100"
                        >
                          Admin Dashboard
                        </Link>
                      )}

                      {/* Dashboard */}
                      <Link
                        to="/dashboard"
                        className="block px-4 py-3 hover:bg-gray-100"
                      >
                        Dashboard
                      </Link>

                      {/* Orders */}
                      <Link
                        to="/dashboard/orders"
                        className="block px-4 py-3 hover:bg-gray-100"
                      >
                        My Orders
                      </Link>

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="w-full text-left px-4 py-3 text-red-600 hover:bg-gray-100 disabled:opacity-50"
                      >
                        {isLoggingOut
                          ? 'Logging out...'
                          : 'Logout'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            className="md:hidden"
            onClick={() =>
              setIsMobileOpen(!isMobileOpen)
            }
          >
            {isMobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {isMobileOpen && (
        <div className="md:hidden p-4 space-y-4 border-t bg-white">

          <Link
            to="/products"
            onClick={() => setIsMobileOpen(false)}
            className="block"
          >
            Products
          </Link>

          <Link
            to="/cart"
            onClick={() => setIsMobileOpen(false)}
            className="block"
          >
            Cart
          </Link>

          <Link
            to="/dashboard/wishlist"
            onClick={() => setIsMobileOpen(false)}
            className="block"
          >
            Wishlist
          </Link>

          {userInfo ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setIsMobileOpen(false)}
                className="block"
              >
                Dashboard
              </Link>

              <Link
                to="/dashboard/orders"
                onClick={() => setIsMobileOpen(false)}
                className="block"
              >
                Orders
              </Link>

              {userInfo?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsMobileOpen(false)}
                  className="block"
                >
                  Admin
                </Link>
              )}

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-red-600 block"
              >
                {isLoggingOut
                  ? 'Logging out...'
                  : 'Logout'}
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsMobileOpen(false)}
              className="block"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;