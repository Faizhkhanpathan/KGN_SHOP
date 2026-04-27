// client/src/pages/ProductDetail.jsx
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useGetProductDetailsQuery, useCreateReviewMutation, useGetProductsQuery } from '../redux/api/productsApi';
import { addToCart } from '../redux/slices/cartSlice';
import { Heart, Truck, ShieldCheck, MapPin, Share2, Info } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);

  const { data: product, isLoading, error } = useGetProductDetailsQuery(slug);
  const [createReview, { isLoading: isReviewLoading }] = useCreateReviewMutation();

  // Fetch related products from the same category
  const { data: relatedData } = useGetProductsQuery({ category: product?.category }, { skip: !product?.category });
  const relatedProducts = relatedData?.products?.filter(p => p._id !== product?._id).slice(0, 4) || [];

  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [pincode, setPincode] = useState('');
  const [deliveryEstimate, setDeliveryEstimate] = useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (isLoading) return <div className="flex justify-center items-center h-screen">Loading product details...</div>;
  if (error) return <div className="text-center py-20 text-red-500">Error loading product</div>;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const handleAddToCart = () => {
    dispatch(addToCart({ ...product, product: product._id, qty }));
    toast.success('Added to cart');
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) {
      toast.error("Please enter a valid 6 digit pincode");
      return;
    }
    if (pincode.startsWith('440')) {
      setDeliveryEstimate("Delivery in 1-2 days");
    } else if (pincode.startsWith('4') || pincode.startsWith('40') || pincode.startsWith('41') || pincode.startsWith('42') || pincode.startsWith('43')) {
      // rough logic for MH
      setDeliveryEstimate("Delivery in 2-3 days");
    } else {
      setDeliveryEstimate("Delivery in 3-5 days");
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await createReview({ productId: product._id, rating, comment }).unwrap();
      toast.success('Review submitted successfully');
      setRating(5);
      setComment('');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit review');
    }
  };

  const calculateSavings = () => {
    if (!product.discountPrice) return 0;
    return Math.round(((product.price - product.discountPrice) / product.price) * 100);
  };

  const whatsappMessage = encodeURIComponent(`Hi, I want to order ${product.name} (${formatPrice(product.discountPrice || product.price)}). Please confirm.`);
  const whatsappUrl = `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210'}?text=${whatsappMessage}`;

  return (
    <div className="bg-white min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category}`} className="hover:text-green-600 capitalize">{product.category}</Link>
          <span>/</span>
          <span className="text-gray-900 truncate max-w-[200px] sm:max-w-none">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div className="space-y-4">
            <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50 aspect-square flex items-center justify-center p-4">
              <img
                src={product.images?.[activeImage] || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            {product.images?.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`border rounded-lg overflow-hidden aspect-square ${activeImage === idx ? 'border-green-600 ring-1 ring-green-600' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="mb-2">
              <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">{product.brand}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 font-heading">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center text-yellow-400 text-sm">
                {[...Array(5)].map((_, i) => (
                  <span key={i}>{i < Math.round(product.ratings || 0) ? '★' : '☆'}</span>
                ))}
                <span className="text-gray-600 ml-2">({product.numReviews} Reviews)</span>
              </div>
              <div className="text-sm text-gray-500">SKU: {product._id.substring(18).toUpperCase()}</div>
            </div>

            <div className="mb-6 pb-6 border-b border-gray-100">
              {product.discountPrice ? (
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-gray-900">{formatPrice(product.discountPrice)}</span>
                  <span className="text-lg text-gray-400 line-through mb-1">{formatPrice(product.price)}</span>
                  <span className="text-sm font-bold text-green-600 bg-green-100 px-2 py-1 rounded mb-1">
                    Save {calculateSavings()}%
                  </span>
                </div>
              ) : (
                <span className="text-4xl font-bold text-gray-900">{formatPrice(product.price)}</span>
              )}
              <p className="text-sm text-gray-500 mt-1">Inclusive of all taxes</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-600 w-24">Availability:</span>
                {product.stock > 10 ? (
                  <span className="font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">In Stock ({product.stock})</span>
                ) : product.stock > 0 ? (
                  <span className="font-semibold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">Low Stock ({product.stock})</span>
                ) : (
                  <span className="font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded">Out of Stock</span>
                )}
              </div>

              {product.warranty && (
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-gray-600 w-24">Warranty:</span>
                  <span className="font-medium flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-green-600" /> {product.warranty}
                  </span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center border border-gray-300 rounded-lg h-12 w-32">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-50 rounded-l-lg"
                    disabled={qty <= 1}
                  >-</button>
                  <span className="flex-1 text-center font-medium">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-50 rounded-r-lg"
                    disabled={qty >= product.stock}
                  >+</button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 bg-green-600 text-white h-12 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add to Cart
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 border-2 border-green-500 text-green-600 h-12 rounded-lg font-bold hover:bg-green-50 transition"
                >
                  Order on WhatsApp
                </a>
                <button className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 h-12 rounded-lg hover:bg-gray-50 transition font-medium">
                  <Heart className="w-5 h-5" /> Wishlist
                </button>
              </div>
            </div>

            {/* Delivery Estimate */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-gray-600" /> Check Delivery Estimate
              </h4>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter 6 digit pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                </div>
                <button type="submit" className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800">Check</button>
              </form>
              {deliveryEstimate && (
                <p className="mt-2 text-sm font-medium text-green-700 bg-green-100 p-2 rounded">{deliveryEstimate}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-16">
          <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar">
            {['description', 'specifications', 'reviews'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-8 font-medium text-sm whitespace-nowrap uppercase tracking-wider transition-colors ${activeTab === tab ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none text-gray-600">
                {product.richDescription ? (
                  <div dangerouslySetInnerHTML={{ __html: product.richDescription }} />
                ) : (
                  <p>{product.description}</p>
                )}
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="max-w-3xl">
                {product.specifications && Object.keys(product.specifications).length > 0 ? (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <tbody>
                        {Object.entries(product.specifications).map(([key, value], idx) => (
                          <tr key={key} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                            <th className="py-3 px-4 font-medium text-gray-900 border-b border-gray-200 w-1/3">{key}</th>
                            <td className="py-3 px-4 text-gray-600 border-b border-gray-200">{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No specifications provided.</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-xl font-bold mb-6">Customer Reviews</h3>
                  {product.reviews?.length === 0 ? (
                    <div className="bg-gray-50 p-6 rounded-lg text-center">
                      <p className="text-gray-600">No reviews yet. Be the first to review!</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {product.reviews?.map((review) => (
                        <div key={review._id} className="border-b pb-6">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="text-yellow-400 text-sm">
                              {[...Array(5)].map((_, i) => (
                                <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                              ))}
                            </div>
                            <span className="font-bold text-gray-900">{review.name}</span>
                            <span className="text-xs text-gray-400 ml-auto">
                              {review.createdAt?.substring(0, 10)}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <h3 className="font-bold text-lg mb-4">Write a Review</h3>
                    {userInfo ? (
                      <form onSubmit={submitReview}>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                          <select
                            value={rating}
                            onChange={(e) => setRating(Number(e.target.value))}
                            className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500"
                          >
                            <option value="5">5 - Excellent</option>
                            <option value="4">4 - Very Good</option>
                            <option value="3">3 - Good</option>
                            <option value="2">2 - Fair</option>
                            <option value="1">1 - Poor</option>
                          </select>
                        </div>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                          <textarea
                            rows="4"
                            required
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="w-full border-gray-300 rounded-lg p-2 focus:ring-green-500 focus:border-green-500"
                            placeholder="Share your experience with this product..."
                          ></textarea>
                        </div>
                        <button
                          type="submit"
                          disabled={isReviewLoading}
                          className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
                        >
                          {isReviewLoading ? 'Submitting...' : 'Submit Review'}
                        </button>
                      </form>
                    ) : (
                      <div className="text-center p-4 bg-white rounded border">
                        <p className="mb-4 text-gray-600">Please sign in to write a review.</p>
                        <Link to="/login" className="inline-block bg-gray-900 text-white px-6 py-2 rounded font-medium hover:bg-black">
                          Sign In
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-heading">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(rp => (
                <div key={rp._id} className="border rounded-xl p-4 hover:shadow-lg transition bg-white group block">
                  <Link to={`/products/${rp.slug}`}>
                    <div className="aspect-square bg-gray-100 mb-4 rounded-lg overflow-hidden relative">
                      <img src={rp.images?.[0] || 'https://via.placeholder.com/300'} alt={rp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm">{rp.name}</h3>
                    <p className="text-green-600 font-bold mt-2">{formatPrice(rp.discountPrice || rp.price)}</p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
