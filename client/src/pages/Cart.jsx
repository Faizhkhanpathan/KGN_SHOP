// client/src/pages/Cart.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart, clearCartItems } from '../redux/slices/cartSlice';
import { Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { cartItems } = cart;

  const addToCartHandler = (product, qty) => {
    dispatch(addToCart({ ...product, qty }));
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    navigate('/login?redirect=/checkout');
  };

  // Calculate prices
  const itemsPrice = cartItems.reduce((acc, item) => acc + (item.discountPrice || item.price) * item.qty, 0);
  const shippingPrice = itemsPrice > 5000 ? 0 : 150;
  const taxPrice = Number((0.18 * itemsPrice).toFixed(2));
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold font-heading text-gray-900 mb-8 flex items-center gap-2">
          <ShoppingBag className="w-8 h-8 text-green-600" /> Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Looks like you haven't added any items to your cart yet.</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition"
            >
              Start Shopping <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 hidden sm:grid grid-cols-12 gap-4 text-sm font-bold text-gray-500 uppercase tracking-wider">
                  <div className="col-span-6">Product</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-3 text-right">Total</div>
                </div>

                <ul className="divide-y divide-gray-100">
                  {cartItems.map((item) => (
                    <li key={item.product} className="p-6 flex flex-col sm:grid sm:grid-cols-12 gap-4 items-center">
                      <div className="col-span-6 flex items-center gap-4 w-full">
                        <Link to={`/products/${item.slug}`} className="shrink-0">
                          <img
                            src={item.images?.[0] || 'https://via.placeholder.com/150'}
                            alt={item.name}
                            className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg border border-gray-200"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link to={`/products/${item.slug}`} className="text-gray-900 font-semibold hover:text-green-600 line-clamp-2">
                            {item.name}
                          </Link>
                          <div className="text-sm text-gray-500 mt-1">{item.brand}</div>
                          <div className="text-sm font-bold text-gray-900 mt-1 sm:hidden">
                            {formatPrice(item.discountPrice || item.price)}
                          </div>
                        </div>
                      </div>

                      <div className="col-span-3 flex items-center justify-between sm:justify-center w-full sm:w-auto mt-4 sm:mt-0">
                        <span className="sm:hidden text-sm text-gray-500">Qty:</span>
                        <select
                          value={item.qty}
                          onChange={(e) => addToCartHandler(item, Number(e.target.value))}
                          className="border border-gray-300 rounded px-2 py-1 text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-green-500"
                        >
                          {[...Array(item.stock).keys()].map((x) => (
                            <option key={x + 1} value={x + 1}>
                              {x + 1}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-3 flex items-center justify-between sm:justify-end w-full sm:w-auto mt-4 sm:mt-0">
                        <span className="sm:hidden text-sm text-gray-500">Total:</span>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-gray-900">
                            {formatPrice((item.discountPrice || item.price) * item.qty)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCartHandler(item.product)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-full transition"
                            title="Remove item"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="p-6 border-t border-gray-100 flex justify-between items-center bg-gray-50">
                  <button 
                    onClick={() => dispatch(clearCartItems())}
                    className="text-gray-500 hover:text-red-600 font-medium text-sm transition"
                  >
                    Clear Cart
                  </button>
                  <Link to="/products" className="text-green-600 font-medium text-sm hover:underline">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4">Order Summary</h2>
                
                <div className="space-y-3 text-sm text-gray-600 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.qty, 0)} items)</span>
                    <span className="font-medium text-gray-900">{formatPrice(itemsPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-medium text-gray-900">
                      {shippingPrice === 0 ? <span className="text-green-600">Free</span> : formatPrice(shippingPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span className="font-medium text-gray-900">{formatPrice(taxPrice)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between items-end">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-black text-green-600">{formatPrice(totalPrice)}</span>
                  </div>
                  <p className="text-xs text-gray-500 text-right mt-1">Inclusive of all taxes</p>
                </div>

                <button
                  type="button"
                  disabled={cartItems.length === 0}
                  onClick={checkoutHandler}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-4 px-4 rounded-xl shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-5 h-5" />
                </button>

                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
                  <ShieldCheck className="w-5 h-5" /> Safe and Secure Checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
