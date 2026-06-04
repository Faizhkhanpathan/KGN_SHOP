// client/src/pages/Dashboard/OrderHistory.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetMyOrdersQuery } from '../../redux/api/ordersApi';
import { formatPrice } from '../../utils/formatPrice';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';

const OrderHistory = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { data: orders, isLoading, error } = useGetMyOrdersQuery(undefined, {
    skip: !userInfo?.token,
  });

  if (isLoading) return <div>Loading orders...</div>;
  if (error) return <div className="text-red-500">Error loading orders</div>;

  if (orders?.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
        <p className="text-gray-500 mb-6">When you place an order, it will appear here.</p>
        <Link to="/products" className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition">
          Start Shopping
        </Link>
      </div>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'confirmed': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'shipped': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'delivered': return 'bg-green-50 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">Order History</h2>
      
      <div className="space-y-6">
        {orders?.map((order) => (
          <div key={order._id} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition">
            <div className="bg-gray-50 p-4 border-b border-gray-200 flex flex-wrap justify-between items-center gap-4 text-sm">
              <div>
                <p className="text-gray-500 mb-1">Order Placed</p>
                <p className="font-semibold text-gray-900">{order.createdAt.substring(0, 10)}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Total</p>
                <p className="font-semibold text-gray-900">{formatPrice(order.totalPrice)}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Order ID</p>
                <p className="font-mono font-medium text-gray-900">...{order._id.substring(18)}</p>
              </div>
              <div className="flex gap-2">
                 <Link to={`/order-confirmation?orderId=${order._id}`} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-50">
                    View Details
                 </Link>
                 {order.status === 'pending' && (
                    <button className="bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded text-xs font-medium hover:bg-red-100">
                       Cancel
                    </button>
                 )}
              </div>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="flex justify-between items-start mb-6">
                 <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
                   {getStatusIcon(order.status)}
                   {order.status}
                 </div>
                 
                 {order.isPaid ? (
                    <div className="text-sm font-medium text-green-600 flex items-center gap-1">
                       <CheckCircle className="w-4 h-4" /> Paid
                    </div>
                 ) : (
                    <div className="text-sm font-medium text-gray-500 flex items-center gap-1">
                       <Clock className="w-4 h-4" /> Unpaid
                    </div>
                 )}
              </div>

              {/* Timeline (simple) */}
              <div className="w-full bg-gray-100 h-2 rounded-full mb-6 relative mt-2 hidden sm:block">
                 <div className="absolute top-0 left-0 h-full rounded-full bg-green-500 transition-all" 
                      style={{ width: order.status === 'delivered' ? '100%' : order.status === 'shipped' ? '66%' : order.status === 'confirmed' ? '33%' : '0%' }}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 font-medium hidden sm:flex px-1 mb-8">
                 <span className={order.status === 'pending' || order.status !== 'cancelled' ? 'text-green-600' : ''}>Pending</span>
                 <span className={['confirmed', 'shipped', 'delivered'].includes(order.status) ? 'text-green-600' : ''}>Confirmed</span>
                 <span className={['shipped', 'delivered'].includes(order.status) ? 'text-green-600' : ''}>Shipped</span>
                 <span className={order.status === 'delivered' ? 'text-green-600' : ''}>Delivered</span>
              </div>

              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div key={item._id} className="flex gap-4 items-center">
                    <img src={item.image || 'https://via.placeholder.com/100'} alt={item.name} className="w-16 h-16 object-cover rounded border" />
                    <div className="flex-1">
                      <Link to={`/products/${item.product?.slug || item.product}`} className="font-semibold text-gray-900 hover:text-green-600 line-clamp-1 text-sm sm:text-base">
                        {item.name}
                      </Link>
                      <p className="text-gray-500 text-sm">Qty: {item.qty}</p>
                    </div>
                    <div className="font-bold text-gray-900 text-sm sm:text-base">
                      {formatPrice(item.price)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
