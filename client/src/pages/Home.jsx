// client/src/pages/Home.jsx
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, Headphones, ThumbsUp, ChevronRight } from 'lucide-react';
import { useGetProductsQuery } from '../redux/api/productsApi';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import { motion, useScroll, useTransform } from "framer-motion";
import RotatingText from '../components/RotatingText';
import TextType from "../components/TextType/TextType.jsx";
import ProductShowcaseGrid from "../components/ProductShowcaseGrid";
import MagicBento from "../components/MagicBento";
import SplitText from "../components/SplitText.jsx";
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
    { id: 1, label: "Tractor", image: "/machinery1.avif" },
    { id: 2, label: "Harvester", image: "/machinery2.jpg" },
    { id: 3, label: "Plough Machine", image: "/machinery3.jpg" },
    { id: 4, label: "Sprayer", image: "/machinery4.webp" },
    { id: 5, label: "Seeder", image: "/machinery5.jpg" },
    { id: 6, label: "Rotavator", image: "/machinery6.jpg" },
    { id: 3, label: "Plough Machine", image: "/machinery3.jpg" },
    { id: 4, label: "Sprayer", image: "/machinery4.webp" },
    { id: 5, label: "Seeder", image: "/machinery5.jpg" },
    { id: 6, label: "Rotavator", image: "/machinery6.jpg" },
    { id: 1, label: "Tractor", image: "/machinery1.avif" },
    { id: 2, label: "Harvester", image: "/machinery2.jpg" },
    { id: 3, label: "Plough Machine", image: "/machinery3.jpg" },
    { id: 4, label: "Sprayer", image: "/machinery4.webp" },
    { id: 5, label: "Seeder", image: "/machinery5.jpg" },
    { id: 6, label: "Rotavator", image: "/machinery6.jpg" },
    { id: 3, label: "Plough Machine", image: "/machinery3.jpg" },
    { id: 4, label: "Sprayer", image: "/machinery4.webp" },
    { id: 5, label: "Seeder", image: "/machinery5.jpg" },
    { id: 6, label: "Rotavator", image: "/machinery6.jpg" },
  ];

  const containerRef = useRef(null);
  const bentoRef = useRef(null);

  const ITEM_WIDTH = 300;
  const GAP = 20;

  // total scroll distance for horizontal animation
  const totalDistance = items.length * (ITEM_WIDTH + GAP);

  // main scroll progress (for horizontal grid)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // separate scroll (for bento vertical effect)
  const { scrollYProgress: bentoScroll } = useScroll({
    target: bentoRef,
    offset: ["start start", "end start"],
  });

  // horizontal scroll animation
  const x = useTransform(scrollYProgress, [0, 1], [0, -totalDistance]);

  // vertical floating animation (for MagicBento)
  const y = useTransform(bentoScroll, [0, 1], [80, -80]);

  // gallery images
  const galleryImages = [
    "/gallery/tractor1.jpg",
    "/gallery/tractor2.jpg",
    "/gallery/tractor3.webp",
    "/gallery/tractor4.webp",
    "/gallery/tractor5.jpg",
    "/gallery/tractor6.webp",
    "/gallery/tractor7.webp",
    "/gallery/tractor8.webp",
    "/gallery/tractor9.webp",
    "/gallery/tractor10.webp",
  ];
  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.12,
      },
    },
  }

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 80,
      scale: 0.9,
    },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.7,
        ease: "easeOut",
      },
    },
  }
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
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  <RotatingText
                    texts={['Our Products', 'Fresh Picks', 'Top Quality', 'Best Deals']}
                    mainClassName="inline-flex px-2 sm:px-2 md:px-3 bg-transparent text-gray-900 overflow-hidden py-0.5 sm:py-1 md:py-2 rounded-lg"
                    staggerFrom="last"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-120%" }}
                    staggerDuration={0.025}
                    splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                    transition={{ type: "spring", damping: 30, stiffness: 400 }}
                    rotationInterval={2000}
                    splitBy="characters"
                    auto
                    loop
                  />
                </h2>
                <p className="text-gray-600">
                  Top quality equipment for your farming needs
                </p>
              </div>
              <Link
                to="/products"
                className="text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
              >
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
        {/* M images */}
        <section className="bg-gray-50 py-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="relative text-5xl font-bold text-center mb-12">
              {/* Glow background layer */}
              <span className="absolute inset-0 flex justify-center blur-3xl opacity-40 text-green-400 animate-pulse">
                <TextType
                  text={["Our Machinery", "Modern Equipment", "Industrial Power"]}
                  typingSpeed={80}
                  deletingSpeed={40}
                  pauseDuration={1500}
                  showCursor={false}
                />
              </span>

              {/* Main animated text */}
              <span className="relative inline-block min-h-[60px] bg-gradient-to-r from-green-500 via-green-600 to-green-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(34,197,94,0.6)]">
                <TextType
                  text={["Our Machinery", "Modern Equipment", "Industrial Power"]}
                  typingSpeed={80}
                  deletingSpeed={40}
                  pauseDuration={1500}
                  showCursor
                  cursorCharacter="|"
                />
              </span>
            </h2>

            <div ref={containerRef} className="relative py-10">
              <div className="flex items-center overflow-x-auto scrollbar-hide">
                <motion.div
                  style={{ x }}
                  className="flex gap-6 px-6 items-start"
                >
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -10 }}
                      className="
        relative overflow-hidden rounded-3xl
        h-[420px]
        w-[320px]
        flex-shrink-0
        group cursor-pointer
        shadow-2xl
      "
                    >

                      {/* IMAGE */}
                      <img
                        src={item.image}
                        alt={item.label}
                        className="
          absolute inset-0
          w-full h-full
          object-cover
          transition duration-700
          group-hover:scale-110
        "
                      />

                      {/* OVERLAY */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                      {/* CONTENT */}
                      <div className="absolute bottom-0 left-0 p-6 z-10">

                        <h3 className="text-2xl font-bold text-white mb-2">
                          {item.label}
                        </h3>

                        <p className="text-gray-300 text-sm">
                          Premium agriculture machinery
                        </p>

                      </div>

                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Circular + Bento Showcase Section */}
        <section ref={bentoRef} className="py-24 bg-[#0b0b10] text-white overflow-hidden">
          <div className="mb-14 flex justify-center px-4">

            <SplitText
              text="Repairing Services Available"
              className="
      text-4xl md:text-5xl
      font-bold
      text-center
      text-green-400
      drop-shadow-[0_0_25px_rgba(34,197,94,0.5)]
      leading-tight
    "
              delay={40}
              duration={0.8}
              textAlign="center"
            />

          </div>


          {/* 📦 GRID PARALLAX ANIMATION */}
          <motion.div
            style={{ x }}
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="max-w-6xl mx-auto columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 px-6 space-y-6"
          >
            {galleryImages.slice(0, 8).map((img, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                whileHover={{
                  scale: 1.05,
                  y: -8,
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                }}
                className="overflow-hidden rounded-2xl border border-purple-500/20 break-inside-avoid cursor-pointer"
              >
                <motion.img
                  src={img}
                  alt={`gallery-${i}`}
                  className="w-full object-cover"
                  whileHover={{
                    scale: 1.1,
                  }}
                  transition={{
                    duration: 0.4,
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        </section>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <ProductShowcaseGrid products={products} />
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
