require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('../models/Product');
const User = require('../models/User');

const products = [
  {
    name: 'Premium Wireless Headphones',
    description: 'Studio-quality sound with 40-hour battery life and active noise cancellation. Experience music the way artists intended.',
    price: 299.99,
    originalPrice: 399.99,
    category: 'Electronics',
    stock: 45,
    rating: 4.8,
    reviewCount: 1243,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80'],
    tags: ['wireless', 'audio', 'noise-cancelling'],
    featured: true
  },
  {
    name: 'Minimalist Watch Pro',
    description: 'Swiss-inspired design meets modern engineering. Sapphire crystal, 50m water resistance, automatic movement.',
    price: 449.00,
    originalPrice: 449.00,
    category: 'Accessories',
    stock: 20,
    rating: 4.9,
    reviewCount: 867,
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'],
    tags: ['watch', 'luxury', 'minimalist'],
    featured: true
  },
  {
    name: 'Leather Messenger Bag',
    description: 'Full-grain leather construction with padded laptop compartment. Fits 15" laptops. Ages beautifully.',
    price: 189.00,
    originalPrice: 220.00,
    category: 'Bags',
    stock: 34,
    rating: 4.7,
    reviewCount: 512,
    images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80'],
    tags: ['leather', 'laptop bag', 'everyday carry'],
    featured: false
  },
  {
    name: 'Mechanical Keyboard TKL',
    description: 'Tenkeyless layout with Cherry MX Brown switches. PBT keycaps, RGB backlight, USB-C detachable cable.',
    price: 149.99,
    originalPrice: 179.99,
    category: 'Electronics',
    stock: 67,
    rating: 4.6,
    reviewCount: 2109,
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80'],
    tags: ['keyboard', 'mechanical', 'gaming'],
    featured: true
  },
  {
    name: 'Ceramic Pour-Over Set',
    description: 'Japanese-inspired coffee ritual. Hand-thrown ceramic dripper, carafe, and serving cups. For the discerning coffee lover.',
    price: 89.00,
    originalPrice: 89.00,
    category: 'Kitchen',
    stock: 28,
    rating: 4.8,
    reviewCount: 345,
    images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80'],
    tags: ['coffee', 'ceramic', 'pour-over'],
    featured: false
  },
  {
    name: 'Ultralight Running Shoes',
    description: 'Carbon fiber plate + responsive foam stack. Race-day performance, daily training durability. Used by elite athletes.',
    price: 239.00,
    originalPrice: 260.00,
    category: 'Footwear',
    stock: 52,
    rating: 4.7,
    reviewCount: 789,
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'],
    tags: ['running', 'shoes', 'carbon'],
    featured: true
  },
  {
    name: 'Smart Home Hub',
    description: 'Control all your smart devices from one central hub. Works with Alexa, Google Home, Apple HomeKit.',
    price: 129.99,
    originalPrice: 149.99,
    category: 'Electronics',
    stock: 89,
    rating: 4.4,
    reviewCount: 1567,
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80'],
    tags: ['smart home', 'IoT', 'automation'],
    featured: false
  },
  {
    name: 'Merino Wool Crewneck',
    description: '100% superfine merino wool. Temperature-regulating, odor-resistant, machine washable. The only sweater you need.',
    price: 115.00,
    originalPrice: 115.00,
    category: 'Clothing',
    stock: 103,
    rating: 4.9,
    reviewCount: 634,
    images: ['https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80'],
    tags: ['merino', 'wool', 'sweater'],
    featured: false
  }
];

const seedDB = async () => {
  await connectDB();

  console.log('🌱 Seeding database...');

  await Product.deleteMany({});
  await User.deleteMany({});

  await Product.insertMany(products);
  console.log(`✅ Inserted ${products.length} products`);

  // Let the User model's pre('save') hook hash the password automatically
  await User.create({
    name: 'Demo User',
    email: 'demo@shopflow.com',
    password: 'password123',
    role: 'user'
  });
  await User.create({
    name: 'Admin User',
    email: 'admin@shopflow.com',
    password: 'password123',
    role: 'admin'
  });
  console.log('✅ Created demo users (demo@shopflow.com / password123)');

  mongoose.connection.close();
  console.log('🎉 Seeding complete!');
};

seedDB().catch(console.error);