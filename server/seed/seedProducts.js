import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

dotenv.config();

const sampleProducts = [
  { name: 'Kirloskar Submersible Pump 1HP', category: 'pumps', brand: 'Kirloskar', price: 9500, discountPrice: 8999, stock: 15, warranty: '2 Years', isFeatured: true, description: 'High-performance submersible pump for deep wells.' },
  { name: 'Crompton 2HP Centrifugal Pump', category: 'pumps', brand: 'Crompton', price: 12000, discountPrice: 11500, stock: 10, warranty: '1 Year', isFeatured: false, description: 'Reliable centrifugal pump for agricultural water supply.' },
  { name: 'Texmo Tari 0.5HP Pump', category: 'pumps', brand: 'Texmo', price: 4500, stock: 20, warranty: '1 Year', isFeatured: false, description: 'Compact water pump for small plots.' },
  { name: 'V-Guard 1.5HP Open Well Pump', category: 'pumps', brand: 'V-Guard', price: 10500, discountPrice: 10000, stock: 8, warranty: '2 Years', isFeatured: true, description: 'Efficient open well pump with high head.' },
  { name: 'Jain Drip Irrigation Kit 1 Acre', category: 'irrigation', brand: 'Jain Irrigation', price: 25000, stock: 5, warranty: '2 Years', isFeatured: true, description: 'Complete drip irrigation set for 1 acre.' },
  { name: 'Netafim Micro Irrigation Set', category: 'irrigation', brand: 'Netafim', price: 18000, stock: 12, warranty: '1 Year', isFeatured: false, description: 'Water-saving micro-irrigation system.' },
  { name: 'Finolex Sprinkler Pipes (20 pcs)', category: 'irrigation', brand: 'Finolex', price: 8000, stock: 30, warranty: '5 Years', isFeatured: false, description: 'Durable pipes for sprinkler systems.' },
  { name: 'Captain Impact Sprinkler Head', category: 'sprinklers', brand: 'Captain', price: 450, stock: 100, warranty: '6 Months', isFeatured: false, description: 'Brass impact sprinkler for large coverage.' },
  { name: 'Penguin Rain Gun Sprinkler', category: 'sprinklers', brand: 'Penguin', price: 4500, discountPrice: 4000, stock: 10, warranty: '1 Year', isFeatured: true, description: 'High-pressure rain gun for expansive fields.' },
  { name: 'Kisan Mini Sprinkler Set', category: 'sprinklers', brand: 'Kisan', price: 2500, stock: 25, warranty: '1 Year', isFeatured: false, description: 'Mini sprinkler set for horticulture.' },
  { name: 'Ashirvad PVC Pipe 10ft 2inch', category: 'pipes', brand: 'Ashirvad', price: 300, stock: 200, warranty: 'Lifelong', isFeatured: false, description: 'Heavy-duty agricultural PVC pipe.' },
  { name: 'Supreme HDPE Pipe Roll 100m', category: 'pipes', brand: 'Supreme', price: 3500, stock: 50, warranty: '10 Years', isFeatured: false, description: 'Flexible HDPE pipe for borewells.' },
  { name: 'Prince CPVC Farm Pipe 3inch', category: 'pipes', brand: 'Prince', price: 800, stock: 80, warranty: '5 Years', isFeatured: false, description: 'High-pressure transmission pipe.' },
  { name: 'Havells 3 Phase Induction Motor 5HP', category: 'motors', brand: 'Havells', price: 18500, stock: 6, warranty: '2 Years', isFeatured: true, description: 'Heavy-duty 5 horsepower induction motor.' },
  { name: 'L&T Starter for 5HP Motor', category: 'motors', brand: 'L&T', price: 2800, stock: 20, warranty: '1 Year', isFeatured: false, description: 'Motor starter with overload protection.' },
  { name: 'BCH Electric Farm Motor 3HP', category: 'motors', brand: 'BCH', price: 14000, discountPrice: 13500, stock: 10, warranty: '1 Year', isFeatured: false, description: 'Reliable 3HP electric motor.' },
  { name: 'Siemens Single Phase Motor 1HP', category: 'motors', brand: 'Siemens', price: 7500, stock: 15, warranty: '1 Year', isFeatured: false, description: 'Energy-efficient single phase motor.' },
  { name: 'Water Filter Screen 2 inch', category: 'accessories', brand: 'Generic', price: 1200, stock: 40, warranty: 'No Warranty', isFeatured: false, description: 'Screen filter for drip systems.' },
  { name: 'Teflon Tape Pack of 10', category: 'accessories', brand: 'Generic', price: 150, stock: 300, warranty: 'No Warranty', isFeatured: false, description: 'Plumbing thread seal tape.' },
  { name: 'Pressure Gauge 0-10 kg/cm2', category: 'accessories', brand: 'Wika', price: 650, stock: 25, warranty: '6 Months', isFeatured: false, description: 'Accurate pressure monitor for pump.' },
];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/kgn_agriculture');
    console.log('MongoDB connected for seeding');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    const createdUsers = await User.create([
      {
        name: 'Admin User',
        email: 'admin@kgn.com',
        password: hashedPassword,
        role: 'admin',
        isVerified: true
      }
    ]);

    const adminUser = createdUsers[0]._id;

    const modifiedProducts = sampleProducts.map((p) => {
      return {
        ...p,
        user: adminUser, // if product needs a creator
        images: ['https://picsum.photos/600/600'],
        tags: [p.category, p.brand],
        specifications: new Map([
          ['Brand', p.brand],
          ['Warranty', p.warranty]
        ])
      };
    });

    await Product.insertMany(modifiedProducts);

    console.log('✅ Seeded 20 products + 1 admin');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding: ${error.message}`);
    process.exit(1);
  }
};

importData();
