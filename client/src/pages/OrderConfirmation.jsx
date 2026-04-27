// client/src/pages/OrderConfirmation.jsx
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home } from 'lucide-react';

const OrderConfirmation = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  // Estimate delivery 3-5 days from now
  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);
  const deliveryDateString = estimatedDelivery.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="bg-gray-50 min-h-screen py-16 flex items-center justify-center">
      <div className="max-w-xl w-full mx-4">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl text-center">
          
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2 font-heading">Order Successful!</h1>
          <p className="text-gray-500 mb-8 text-lg">Thank you for your purchase.</p>

          <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
            <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
              <Package className="w-5 h-5" /> 
              <span className="font-medium">Order ID:</span> 
            </div>
            <p className="font-mono text-gray-900 font-bold mb-4">{orderId || 'ORD-UNKNOWN'}</p>
            
            <div className="border-t border-gray-200 pt-4">
              <p className="text-sm text-gray-500 mb-1">Estimated Delivery</p>
              <p className="font-bold text-green-700">{deliveryDateString}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/dashboard/orders" 
              className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition flex items-center justify-center gap-2"
            >
              View Orders <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              to="/" 
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" /> Back to Home
            </Link>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
