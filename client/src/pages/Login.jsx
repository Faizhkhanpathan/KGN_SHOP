import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useLoginMutation, useGoogleLoginMutation } from '../redux/api/usersApi';
import { setCredentials } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const ADMIN_EMAIL = "pfaizkhan95@gmail.com";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { register, handleSubmit } = useForm();
  const { userInfo } = useSelector((state) => state.auth);
  const [login, { isLoading }] = useLoginMutation();
  const [googleLogin] = useGoogleLoginMutation();

  const safeRedirect = searchParams.get('redirect') || '/';

  // Already logged in? Redirect based on role
  useEffect(() => {
    if (userInfo) {
      if (userInfo.role === 'admin') navigate('/admin/analytics');
      else navigate('/dashboard');
    }
  }, [userInfo, navigate]);

  // Email/password login
  const onSubmit = async (data) => {
    try {
      const res = await login(data).unwrap();
      const role = res.email?.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase().trim() ? 'admin' : res.role;
      dispatch(setCredentials({ ...res, role, token: res.accessToken || res.token }));
      toast.success("Login successful");

      role === 'admin' ? navigate('/admin/analytics') : navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error(err?.data?.message || 'Login failed', { id: 'auth-error' });
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    if (isGoogleLoading) return;
    try {
      setIsGoogleLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const userData = {
        name: user.displayName,
        email: user.email,
        photo: user.photoURL,
        googleId: user.uid,
      };

      const res = await googleLogin(userData).unwrap();
      const role = res.email?.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase().trim() ? 'admin' : res.role;
      dispatch(setCredentials({ ...res, role, photo: user.photoURL, token: res.accessToken || res.token }));
      toast.success("Google login successful");

      role === 'admin' ? navigate('/admin/analytics') : navigate('/dashboard');
    } catch (error) {
      console.error(error);
      // Only show toast if error is not 'popup-closed-by-user'
      if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
        toast.error(error.message, { id: 'auth-error' });
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 flex items-center justify-center min-h-[calc(100vh-4rem)] py-12 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl">

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold">Welcome Back</h2>
          <p className="text-sm text-gray-500 mt-2">Sign in to continue</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Email */}
          <div>
            <label>Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-400" />
              <input type="email" {...register("email", { required: true })}
                className="w-full pl-10 py-2 border rounded-lg" placeholder="you@example.com" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label>Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" />
              <input type={showPassword ? "text" : "password"} {...register("password", { required: true })}
                className="w-full pl-10 pr-10 py-2 border rounded-lg" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2">{showPassword ? <EyeOff /> : <Eye />}</button>
            </div>
          </div>

          <button type="submit" disabled={isLoading || isGoogleLoading}
            className="w-full bg-green-600 text-white py-2 rounded-lg disabled:opacity-50">
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>

          <button type="button" onClick={handleGoogleLogin} disabled={isLoading || isGoogleLoading}
            className="w-full flex items-center justify-center gap-2 border py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50">
            <FcGoogle size={20} /> {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/signup" className="text-green-600">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;