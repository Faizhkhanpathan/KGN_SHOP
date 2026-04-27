// client/src/components/ProductCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, ShieldCheck } from 'lucide-react';
import { addToCart } from '../redux/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice';
import { formatPrice } from '../utils/formatPrice';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const isWishlisted = wishlistItems.find((item) => item._id === product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    dispatch(addToCart({ ...product, product: product._id, qty: 1 }));
    toast.success('Added to cart');
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (isWishlisted) {
      dispatch(removeFromWishlist(product._id));
      toast.success('Removed from wishlist');
    } else {
      dispatch(addToWishlist(product));
      toast.success('Added to wishlist');
    }
  };

  return (
    <Link to={`/products/${product.slug}`} className="group block bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden relative">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.discountPrice && (
          <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
            Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
          </span>
        )}
        <span className="bg-gray-900/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
          {product.category}
        </span>
      </div>

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-gray-400 hover:text-red-500 transition-colors shadow-sm"
      >
        <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
      </button>

      {/* Image */}
      <div className="relative w-full h-48 bg-gray-100 overflow-hidden border-b border-gray-100">
        <img
          src={product.imageUrl || product.images?.[0] || 'https://via.placeholder.com/300?text=No+Image'}
          alt={product.name}
          className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500 bg-white"
          loading="lazy"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-600 text-white font-bold px-4 py-2 rounded shadow-lg uppercase tracking-wider text-sm">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
            {product.brand || 'Generic'}
          </p>
          <div className="flex items-center text-xs font-medium text-amber-500">
            ★ <span className="ml-1 text-gray-600">{product.ratings?.toFixed(1) || '0.0'} ({product.numReviews || 0})</span>
          </div>
        </div>

        <h3 className="text-gray-900 font-semibold mb-1 line-clamp-2 min-h-[3rem] group-hover:text-green-600 transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
          {product.description || 'No description available'}
        </p>

        {/* Warranty */}
        {product.warranty && (
          <div className="flex items-center text-xs text-green-700 mb-3 bg-green-50 w-fit px-2 py-1 rounded">
            <ShieldCheck className="w-3 h-3 mr-1" />
            {product.warranty}
          </div>
        )}

        {/* Price & Action */}
        <div className="flex items-end justify-between mt-auto">
          <div>
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-lg font-bold text-gray-900">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
              product.stock === 0 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-green-100 text-green-600 hover:bg-green-600 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
