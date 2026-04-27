// client/src/pages/Checkout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { saveShippingAddress, savePaymentMethod, clearCartItems } from '../redux/slices/cartSlice';
import { useCreateOrderMutation, usePayOrderMutation } from '../redux/api/ordersApi';
import { formatPrice } from '../utils/formatPrice';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, CheckCircle } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login?redirect=/checkout');
    } else if (cart.cartItems.length === 0) {
      navigate('/cart');
    }
  }, [userInfo, navigate, cart.cartItems.length]);

  const [step, setStep] = useState(1);
  const [address, setAddress] = useState(cart.shippingAddress.street || '');
  const [city, setCity] = useState(cart.shippingAddress.city || '');
  const [stateName, setStateName] = useState(cart.shippingAddress.state || '');
  const [pincode, setPincode] = useState(cart.shippingAddress.pincode || '');
  const [paymentMethod, setPaymentMethodState] = useState(cart.paymentMethod || 'cod');

  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [payOrder, { isLoading: isPayLoading }] = usePayOrderMutation();

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!address || !city || !stateName || !pincode) {
      toast.error('Please fill all address fields');
      return;
    }
    dispatch(saveShippingAddress({ street: address, city, state: stateName, pincode }));
    setStep(2);
  };

  const handlePaymentMethodSubmit = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    setStep(3);
  };

  // Calculate prices
  const itemsPrice = cart.cartItems.reduce((acc, item) => acc + (item.discountPrice || item.price) * item.qty, 0);
  const shippingPrice = itemsPrice > 5000 ? 0 : 150;
  const taxPrice = Number((0.18 * itemsPrice).toFixed(2));
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const placeOrderHandler = async () => {
    try {
      const orderData = {
        orderItems: cart.cartItems.map(item => ({
          name: item.name,
          qty: item.qty,
          image: item.images?.[0] || 'https://via.placeholder.com/150',
          price: item.discountPrice || item.price,
          product: item.product
        })),
        shippingAddress: cart.shippingAddress,
        paymentMethod: cart.paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
      };

      const res = await createOrder(orderData).unwrap();
      
      if (paymentMethod === 'razorpay') {
        // Mock Razorpay payment
        toast.loading('Processing Test Payment...', { id: 'payment' });
        setTimeout(async () => {
           try {
              await payOrder({
                orderId: res._id,
                details: {
                  id: 'mock_razorpay_payment_id_' + Date.now(),
                  status: 'completed',
                  update_time: new Date().toISOString(),
                  email_address: userInfo.email
                }
              }).unwrap();
              toast.success('Payment successful!', { id: 'payment' });
              dispatch(clearCartItems());
              navigate(`/order-confirmation?orderId=${res._id}`);
           } catch (err) {
              toast.error('Payment verification failed', { id: 'payment' });
           }
        }, 2000);
      } else {
        // COD
        dispatch(clearCartItems());
        navigate(`/order-confirmation?orderId=${res._id}`);
        toast.success('Order placed successfully!');
      }

    } catch (err) {
      toast.error(err?.data?.message || err.error || 'Failed to place order');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -mt-px w-full h-0.5 bg-gray-200 -z-10"></div>
            <div className={`absolute left-0 top-1/2 -mt-px h-0.5 bg-green-600 -z-10 transition-all duration-500`} style={{ width: `${(step - 1) * 50}%` }}></div>
            
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step >= 1 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'} shadow-sm`}>1</div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step >= 2 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'} shadow-sm`}>2</div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step >= 3 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'} shadow-sm`}>3</div>
          </div>
          <div className="flex justify-between text-xs font-semibold text-gray-500 mt-2 uppercase tracking-wide px-1">
            <span className={step >= 1 ? 'text-green-600' : ''}>Shipping</span>
            <span className={step >= 2 ? 'text-green-600' : ''}>Payment</span>
            <span className={step >= 3 ? 'text-green-600' : ''}>Confirm</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          {/* STEP 1: SHIPPING */}
          {step === 1 && (
            <div className="p-6 md:p-8">
              <h2 className="text-2xl font-bold font-heading mb-6 flex items-center gap-2">
                <MapPin className="text-green-600" /> Shipping Address
              </h2>
              <form onSubmit={handleAddressSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                    placeholder="House No, Street, Landmark"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                </div>
                <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition mt-6">
                  Continue to Payment
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: PAYMENT */}
          {step === 2 && (
            <div className="p-6 md:p-8">
              <h2 className="text-2xl font-bold font-heading mb-6 flex items-center gap-2">
                <CreditCard className="text-green-600" /> Payment Method
              </h2>
              <form onSubmit={handlePaymentMethodSubmit}>
                <div className="space-y-4 mb-8">
                  <label className={`block flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'razorpay' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === 'razorpay'}
                      onChange={(e) => setPaymentMethodState(e.target.value)}
                      className="w-5 h-5 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-gray-900 block">Online Payment (Razorpay)</span>
                      <span className="text-sm text-gray-500">Credit Card, Debit Card, UPI, Net Banking</span>
                    </div>
                  </label>
                  
                  <label className={`block flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition ${paymentMethod === 'cod' ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethodState(e.target.value)}
                      className="w-5 h-5 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-gray-900 block">Cash on Delivery</span>
                      <span className="text-sm text-gray-500">Pay when your order arrives</span>
                    </div>
                  </label>
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 border-2 border-gray-300 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-50 transition">
                    Back
                  </button>
                  <button type="submit" className="flex-[2] bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition">
                    Review Order
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: CONFIRMATION */}
          {step === 3 && (
            <div className="p-6 md:p-8 bg-gray-50">
              <h2 className="text-2xl font-bold font-heading mb-6 flex items-center gap-2">
                <CheckCircle className="text-green-600" /> Review Order
              </h2>
              
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                  {/* Shipping Info */}
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-gray-900">Shipping To</h3>
                      <button onClick={() => setStep(1)} className="text-sm text-green-600 font-medium hover:underline">Edit</button>
                    </div>
                    <p className="text-gray-600 text-sm">
                      {cart.shippingAddress.street}, {cart.shippingAddress.city},<br/>
                      {cart.shippingAddress.state} - {cart.shippingAddress.pincode}
                    </p>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-gray-900">Payment Method</h3>
                      <button onClick={() => setStep(2)} className="text-sm text-green-600 font-medium hover:underline">Edit</button>
                    </div>
                    <p className="text-gray-600 text-sm capitalize font-medium">
                      {cart.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment (Razorpay)'}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4">Order Items</h3>
                    <ul className="divide-y divide-gray-100">
                      {cart.cartItems.map((item, index) => (
                        <li key={index} className="py-3 flex items-center gap-4">
                          <img src={item.images?.[0] || 'https://via.placeholder.com/50'} alt={item.name} className="w-12 h-12 object-cover rounded border" />
                          <div className="flex-1">
                            <p className="font-semibold text-sm line-clamp-1">{item.name}</p>
                            <p className="text-sm text-gray-500">{item.qty} x {formatPrice(item.discountPrice || item.price)}</p>
                          </div>
                          <div className="font-bold text-sm">
                            {formatPrice(item.qty * (item.discountPrice || item.price))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Vertical Summary */}
                <div className="md:col-span-1">
                  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm sticky top-24">
                    <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Order Summary</h3>
                    
                    <div className="space-y-3 text-sm text-gray-600 mb-6">
                      <div className="flex justify-between">
                        <span>Items</span>
                        <span>{formatPrice(itemsPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>{shippingPrice === 0 ? 'Free' : formatPrice(shippingPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax</span>
                        <span>{formatPrice(taxPrice)}</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center border-t pt-4 mb-6">
                      <span className="font-bold">Total</span>
                      <span className="text-xl font-black text-green-600">{formatPrice(totalPrice)}</span>
                    </div>

                    <button
                      onClick={placeOrderHandler}
                      disabled={isLoading || isPayLoading}
                      className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 rounded-xl transition disabled:opacity-50"
                    >
                      {isLoading ? 'Processing...' : (cart.paymentMethod === 'razorpay' ? 'Pay Now (Mock)' : 'Place Order')}
                    </button>
                    {cart.paymentMethod === 'razorpay' && (
                       <p className="text-xs text-center text-gray-400 mt-2">This will simulate a successful Razorpay payment.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
