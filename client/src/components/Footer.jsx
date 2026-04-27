// client/src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold font-heading text-white mb-4">KGN Agriculture</h3>
          <p className="text-sm">
            India's trusted source for water pumps, irrigation systems, and agricultural equipment.
          </p>
        </div>
        
        <div>
          <h4 className="text-lg font-bold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-green-400">Shop All</Link></li>
            <li><Link to="/about" className="hover:text-green-400">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-green-400">Contact</Link></li>
            <li><Link to="/faq" className="hover:text-green-400">FAQ</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-lg font-bold text-white mb-4">Categories</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products?category=pumps" className="hover:text-green-400">Pumps</Link></li>
            <li><Link to="/products?category=irrigation" className="hover:text-green-400">Irrigation</Link></li>
            <li><Link to="/products?category=sprinklers" className="hover:text-green-400">Sprinklers</Link></li>
            <li><Link to="/products?category=motors" className="hover:text-green-400">Motors</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-lg font-bold text-white mb-4">Contact Us</h4>
          <ul className="space-y-2 text-sm">
            <li>Phone: +91 9876543210</li>
            <li>Email: support@kgnagriculture.com</li>
            <li>Address: KGN Main Office, Nagpur, India</li>
          </ul>
        </div>
      </div>
      
      <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} KGN Agriculture. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
