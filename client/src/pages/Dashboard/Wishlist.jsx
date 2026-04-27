// client/src/pages/Dashboard/Wishlist.jsx
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { removeFromWishlist } from '../../redux/slices/wishlistSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { formatPrice } from '../../utils/formatPrice';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();

  const handleRemove = (id) => {
    dispatch(removeFromWishlist(id));
    toast.success('Removed from wishlist');
  };

  const handleMoveToCart = (item) => {
    dispatch(addToCart({ ...item, product: item._id, qty: 1 }));
    dispatch(removeFromWishlist(item._id));
    toast.success('Moved to cart');
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
        <p className="text-gray-500 mb-6">Save items you love here to buy them later.</p>
        <Link to="/products" className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition">
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b pb-4">
         <h2 className="text-xl font-bold text-gray-900">My Wishlist</h2>
         <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
            {wishlistItems.length} Items
         </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {wishlistItems.map((item) => (
          <div key={item._id} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition bg-white flex flex-col">
            <Link to={`/products/${item.slug}`} className="relative h-48 bg-gray-100 block">
              <img 
                src={item.images?.[0] || 'https://via.placeholder.com/300'} 
                alt={item.name} 
                className="w-full h-full object-cover"
              />
            </Link>
            <div className="p-4 flex-1 flex flex-col">
              <Link to={`/products/${item.slug}`} className="font-semibold text-gray-900 hover:text-green-600 line-clamp-2 mb-2">
                {item.name}
              </Link>
              <div className="mt-auto">
                <div className="font-bold text-lg text-gray-900 mb-4">
                  {formatPrice(item.discountPrice || item.price)}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleRemove(item._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg border border-gray-200 transition"
                    title="Remove"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleMoveToCart(item)}
                    disabled={item.stock === 0}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:bg-gray-400"
                  >
                    <ShoppingBag className="w-4 h-4" /> 
                    {item.stock === 0 ? 'Out of Stock' : 'Move to Cart'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
