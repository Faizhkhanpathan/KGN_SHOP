// client/src/pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, Headphones, ThumbsUp, ChevronRight } from 'lucide-react';
import { useGetProductsQuery } from '../redux/api/productsApi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"

const Home = () => {
  const { data, isLoading } = useGetProductsQuery({ pageNumber: 1, keyword: '' });
  const products = data?.products || [];

  const categories = [
    { name: 'Pumps', icon: '💧', path: '/products?category=pumps' },
    { name: 'Irrigation', icon: '🚿', path: '/products?category=irrigation' },
    { name: 'Sprinklers', icon: '💦', path: '/products?category=sprinklers' },
    { name: 'Pipes', icon: '🚰', path: '/products?category=pipes' },
    { name: 'Motors', icon: '⚙️', path: '/products?category=motors' },
    { name: 'Accessories', icon: '🔧', path: '/products?category=accessories' },
  ];
  const items = [
    { id: 1, label: "Tractor", image: "/machinery1.jpg" },
    { id: 2, label: "Harvester", image: "/machinery2.jpg" },
    { id: 3, label: "Plough Machine", image: "/machinery3.jpg" },
    { id: 4, label: "Sprayer", image: "/machinery4.jpg" },
    { id: 5, label: "Seeder", image: "/machinery5.jpg" },
    { id: 6, label: "Rotavator", image: "/machinery6.jpg" },
  ]

  const containerRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  const ITEM_WIDTH = 300
  const GAP = 20

  const totalDistance = items.length * (ITEM_WIDTH + GAP)
  const x = useTransform(scrollYProgress, [0, 1], [0, -totalDistance])
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-green-800 to-green-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>


        {/* Featured Products */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Products</h2>
                <p className="text-gray-600">Top quality equipment for your farming needs</p>
              </div>
              <Link to="/products" className="text-green-600 font-medium hover:text-green-700 flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
        {/* Wave bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto text-gray-50">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" />
          </svg>
        </div>
      </section>
      {/* M images */}
      <section className="bg-gray-50 py-12 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">

          <h2 className="text-3xl font-bold text-center text-green-700 mb-12">
            Our Machinery
          </h2>

          <div ref={containerRef} className="h-[250vh] relative">

            <div className="sticky top-0 h-screen flex items-center overflow-hidden">

              <motion.div style={{ x }} className="flex gap-5 px-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow hover:shadow-lg transition p-4 flex-shrink-0"
                    style={{ width: ITEM_WIDTH }}
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <h3 className="text-lg font-semibold mt-4 text-center">
                      {item.label}
                    </h3>
                  </div>
                ))}
              </motion.div>

            </div>
          </div>
        </div>
      </section>
      {/* Stats Bar */}
      <section className="bg-gray-50 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 -mt-8 relative z-20">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-x divide-gray-100">
              <div>
                <p className="text-3xl font-bold text-green-600 mb-1">500+</p>
                <p className="text-sm text-gray-500 font-medium">Products</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-600 mb-1">10k+</p>
                <p className="text-sm text-gray-500 font-medium">Happy Customers</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-600 mb-1">2 Year</p>
                <p className="text-sm text-gray-500 font-medium">Standard Warranty</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-600 mb-1">Free</p>
                <p className="text-sm text-gray-500 font-medium">Delivery ₹5000</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Find the perfect equipment for your farming needs from our curated categories.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((cat, idx) => (
              <Link key={idx} to={cat.path} className="group bg-gray-50 rounded-2xl p-6 text-center hover:bg-green-50 hover:shadow-md transition-all">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</div>
                <h3 className="font-semibold text-gray-800 group-hover:text-green-700">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose KGN Agriculture?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">We are committed to providing the best equipment and service to empower farmers across India.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <ThumbsUp className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-gray-900">Quality Products</h3>
              <p className="text-gray-600">Only the best brands and thoroughly tested agricultural equipment.</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Headphones className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-gray-900">Expert Support</h3>
              <p className="text-gray-600">Our agricultural experts are ready to guide you to the right purchase.</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Truck className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-gray-900">Fast Delivery</h3>
              <p className="text-gray-600">Quick dispatch and reliable tracking for delivery across India.</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-gray-900">2-Year Warranty</h3>
              <p className="text-gray-600">Peace of mind with standard warranty on most equipment sold.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-green-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">What Our Farmers Say</h2>
            <p className="text-green-100">Trusted by thousands of agricultural professionals.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { text: "The submersible pump I bought has been running flawlessly for a year now. Exceptional quality and fast delivery to my village.", name: "Ramesh Patel", location: "Gujarat", stars: 5 },
              { text: "KGN's drip irrigation kit saved my crop during the dry season. The setup was intuitive and the WhatsApp support was very helpful.", name: "Suresh Kumar", location: "Maharashtra", stars: 5 },
              { text: "Best prices on authentic branded motors. I compared local markets and KGN gave me a better deal with warranty included.", name: "Amit Singh", location: "Punjab", stars: 4 }
            ].map((test, i) => (
              <div key={i} className="bg-green-800 p-8 rounded-2xl relative">
                <div className="text-yellow-400 mb-4 flex">
                  {[...Array(5)].map((_, j) => (
                    <span key={j}>{j < test.stars ? '★' : '☆'}</span>
                  ))}
                </div>
                <p className="text-green-50 mb-6 italic">"{test.text}"</p>
                <div>
                  <h4 className="font-bold">{test.name}</h4>
                  <p className="text-sm text-green-300">{test.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Join Our Community</h2>
          <p className="text-gray-600 mb-8">Subscribe to get special offers, free giveaways, and farming tips.</p>

          <form
            className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              console.log('Newsletter subscribe:', e.target.email.value);
              e.target.reset();
              alert('Subscribed successfully! (Mocked)');
            }}
          >
            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              required
              className="flex-1 px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
            />
            <button type="submit" className="bg-green-600 text-white px-8 py-4 rounded-full font-bold hover:bg-green-700 transition-colors">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;
