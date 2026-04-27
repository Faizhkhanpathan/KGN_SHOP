import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetProductsQuery } from '../redux/api/productsApi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import useDebounce from '../hooks/useDebounce';
import { CATEGORIES } from '../utils/constants';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const debouncedKeyword = useDebounce(keyword, 500);

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [rating, setRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('newest');
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    if (searchParams.get('search') !== keyword) {
      setKeyword(searchParams.get('search') || '');
    }
  }, [searchParams]);

  const { data, isLoading, isError } = useGetProductsQuery({
    keyword: debouncedKeyword,
    pageNumber,
    category,
    sort,
    maxPrice,
    rating,
    inStock
  });

  const clearFilters = () => {
    setCategory('');
    setMaxPrice('');
    setRating('');
    setInStock(false);
    setKeyword('');
    setSearchParams({});
    setPageNumber(1);
  };

  const handlePageChange = (newPage) => {
    setPageNumber(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-gray-50 flex-grow py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-heading">Our Products</h1>
            {data && (
              <p className="text-sm text-gray-500 mt-1">
                Showing {data.products.length} of {data.totalCount} products
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="md:hidden flex items-center justify-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-gray-700 w-full"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 w-full md:w-auto"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">

          <aside className={`fixed inset-0 z-50 md:static md:w-64 md:flex-shrink-0 bg-white md:bg-transparent h-full md:h-auto overflow-y-auto md:overflow-visible transition-transform duration-300 ${showMobileFilters ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
            <div className="p-4 md:p-0">

              <div className="flex justify-between items-center md:hidden mb-4">
                <h2 className="font-bold text-lg">Filters</h2>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <div className="space-y-6 md:pr-4">

                <div className="md:hidden">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={keyword}
                    onChange={(e) => {
                      setKeyword(e.target.value);
                      if (e.target.value) {
                        setSearchParams({ search: e.target.value });
                      } else {
                        setSearchParams({});
                      }
                    }}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 border-b pb-2">Category</h3>
                  <div className="space-y-2">

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        checked={category === ''}
                        onChange={() => {
                          setCategory('');
                          setPageNumber(1);
                        }}
                        className="text-green-600 focus:ring-green-500 rounded-full"
                      />
                      <span className="text-sm text-gray-700">All Categories</span>
                    </label>

                    {CATEGORIES.map((cat) => (
                      <label key={cat} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="category"
                          checked={category === cat}
                          onChange={() => {
                            setCategory(cat);
                            setPageNumber(1);
                          }}
                          className="text-green-600 focus:ring-green-500 rounded-full"
                        />
                        <span className="text-sm text-gray-700 capitalize">{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 border-b pb-2">Max Price</h3>
                  <input
                    type="range"
                    min="100"
                    max="50000"
                    step="100"
                    value={maxPrice || 50000}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPageNumber(1);
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>₹0</span>
                    <span>{maxPrice ? `₹${maxPrice}` : '₹50,000+'}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 border-b pb-2">Availability</h3>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStock}
                      onChange={(e) => {
                        setInStock(e.target.checked);
                        setPageNumber(1);
                      }}
                      className="text-green-600 focus:ring-green-500 rounded"
                    />
                    <span className="text-sm text-gray-700">In Stock Only</span>
                  </label>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 border-b pb-2">Minimum Rating</h3>
                  {[4, 3, 2, 1].map((star) => (
                    <label key={star} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        checked={rating === String(star)}
                        onChange={() => {
                          setRating(String(star));
                          setPageNumber(1);
                        }}
                        className="text-green-600 focus:ring-green-500 rounded-full"
                      />
                      <span className="text-sm text-gray-700">
                        {star} ★ & above
                      </span>
                    </label>
                  ))}
                </div>

                <button
                  onClick={clearFilters}
                  className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Clear All Filters
                </button>

              </div>
            </div>
          </aside>

          <div className="flex-1">
            {isError ? (
              <div className="bg-red-50 text-red-600 p-4 text-center">
                Failed to load products.
              </div>
            ) : isLoading ? (
              <SkeletonCard />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data?.products?.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Products;