// client/src/pages/Admin/ManageOrders.jsx
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation, useDeliverOrderMutation } from '../../redux/api/ordersApi';
import { formatPrice } from '../../utils/formatPrice';
import toast from 'react-hot-toast';
import { Eye, CheckCircle } from 'lucide-react';

const ManageOrders = () => {
  const { userInfo } = useSelector(state => state.auth);
  const { data: orders, isLoading, refetch } = useGetAllOrdersQuery(undefined, {
    skip: !userInfo?.token || userInfo?.role !== 'admin',
  });
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const [deliverOrder, { isLoading: isDelivering }] = useDeliverOrderMutation();

  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateStatus({ orderId, status: newStatus }).unwrap();
      toast.success('Order status updated');
      refetch();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await deliverOrder(orderId).unwrap();
      toast.success('Order marked as delivered');
      refetch();
    } catch (err) {
      toast.error('Failed to update delivery status');
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold font-heading text-gray-900 mb-6 border-b pb-4">Manage Orders</h2>

      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-900">Order ID</th>
              <th className="px-6 py-4 font-bold text-gray-900">Customer</th>
              <th className="px-6 py-4 font-bold text-gray-900">Date</th>
              <th className="px-6 py-4 font-bold text-gray-900">Total</th>
              <th className="px-6 py-4 font-bold text-gray-900">Paid</th>
              <th className="px-6 py-4 font-bold text-gray-900">Status</th>
              <th className="px-6 py-4 font-bold text-gray-900 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
               <tr><td colSpan="7" className="text-center py-8">Loading...</td></tr>
            ) : orders?.map((order) => (
              <tr key={order._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono font-medium text-gray-600">...{order._id.substring(18)}</td>
                <td className="px-6 py-4 font-medium text-gray-900">{order.user?.name || 'Unknown'}</td>
                <td className="px-6 py-4 text-gray-500">{order.createdAt.substring(0, 10)}</td>
                <td className="px-6 py-4 font-bold">{formatPrice(order.totalPrice)}</td>
                <td className="px-6 py-4">
                  {order.isPaid ? (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">Yes</span>
                  ) : (
                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">No</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    disabled={isUpdating}
                    className="border border-gray-300 rounded px-2 py-1 text-sm bg-white focus:outline-none focus:border-green-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    {order.status === 'shipped' && !order.isDelivered && (
                       <button 
                         onClick={() => handleMarkDelivered(order._id)} 
                         disabled={isDelivering}
                         className="p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded transition flex items-center justify-center"
                         title="Mark Delivered"
                       >
                          <CheckCircle className="w-4 h-4" />
                       </button>
                    )}
                    <button 
                       onClick={() => setSelectedOrder(order)} 
                       className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded transition"
                       title="View Details"
                    >
                       <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6">
               <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-bold font-heading">Order Details</h2>
                 <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-900 text-sm font-bold">Close X</button>
               </div>
               
               <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-bold text-gray-900 border-b pb-2 mb-2">Customer Info</h3>
                    <p className="text-sm"><span className="text-gray-500">Name:</span> {selectedOrder.user?.name}</p>
                    <p className="text-sm"><span className="text-gray-500">Email:</span> {selectedOrder.user?.email}</p>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 border-b pb-2 mb-2">Shipping Address</h3>
                    <p className="text-sm">{selectedOrder.shippingAddress?.street}</p>
                    <p className="text-sm">{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}</p>
                  </div>
               </div>

               <div>
                 <h3 className="font-bold text-gray-900 border-b pb-2 mb-4">Items Ordered</h3>
                 <div className="space-y-3">
                   {selectedOrder.items?.map((item) => (
                     <div key={item._id} className="flex gap-4 items-center bg-gray-50 p-2 rounded">
                       <img src={item.image} alt={item.name} className="w-12 h-12 rounded object-cover border" />
                       <div className="flex-1">
                          <p className="text-sm font-bold">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.qty} x {formatPrice(item.price)}</p>
                       </div>
                       <p className="font-bold">{formatPrice(item.qty * item.price)}</p>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default ManageOrders;
