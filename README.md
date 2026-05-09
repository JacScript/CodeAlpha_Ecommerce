# 🛒 ShopFlow — Full-Stack E-Commerce App

A production-ready e-commerce store built with:
- **Frontend**: HTML5, CSS3 (custom design system), Vanilla JS (SPA)
- **Backend**: Express.js (Node.js)
- **Database**: MongoDB + Mongoose ODM
- **Auth**: JWT (JSON Web Tokens) + bcrypt

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

### 1. Install Dependencies
```bash
cd ecommerce
npm install
```

### 2. Configure Environment
Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce_store
JWT_SECRET=change_this_to_a_secure_secret
NODE_ENV=development
```

For MongoDB Atlas, replace `MONGODB_URI` with your connection string.

### 3. Seed the Database
```bash
npm run seed
```
This creates:
- 8 sample products
- Demo user: `demo@shopflow.com` / `password123`
- Admin user: `admin@shopflow.com` / `password123`

### 4. Start the Server
```bash
npm start          # production
npm run dev        # development (with nodemon auto-reload)
```

### 5. Open in Browser
```
http://localhost:5000
```

---

## 📁 Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   ├── db.js          # MongoDB connection
│   │   └── seed.js        # Database seeder
│   ├── middleware/
│   │   └── auth.js        # JWT auth middleware
│   ├── models/
│   │   ├── User.js        # User schema
│   │   ├── Product.js     # Product schema
│   │   └── Order.js       # Order schema
│   ├── routes/
│   │   ├── auth.js        # /api/auth/*
│   │   ├── products.js    # /api/products/*
│   │   └── orders.js      # /api/orders/*
│   └── server.js          # Express entry point
├── frontend/
│   ├── css/
│   │   └── style.css      # Complete design system
│   ├── js/
│   │   └── app.js         # SPA application logic
│   └── index.html         # Single-page app shell
├── .env                   # Environment config
└── package.json
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (🔒) |
| PUT | `/api/auth/profile` | Update profile (🔒) |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filters, search, pagination) |
| GET | `/api/products/categories` | Get all categories |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products/:id/reviews` | Add review (🔒) |
| POST | `/api/products` | Create product (🔒 Admin) |
| PUT | `/api/products/:id` | Update product (🔒 Admin) |
| DELETE | `/api/products/:id` | Delete product (🔒 Admin) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order (🔒) |
| GET | `/api/orders/my` | My orders (🔒) |
| GET | `/api/orders/:id` | Get order (🔒) |
| GET | `/api/orders` | All orders (🔒 Admin) |
| PATCH | `/api/orders/:id/status` | Update status (🔒 Admin) |

🔒 = Requires JWT Bearer token

---

## ✨ Features

- **Product Listings** — Grid with filters, search, sort, pagination
- **Product Details** — Full page with image, description, ratings, reviews
- **Shopping Cart** — Persistent sidebar cart with quantity controls
- **User Auth** — Register/login with JWT, persistent sessions
- **Checkout** — Address form + payment method selection
- **Order History** — View all past orders with status
- **Search** — Full-text search via MongoDB text index
- **Category Filters** — Dynamic category chips
- **Responsive** — Mobile-friendly layout

---

## 🎨 Design

Dark editorial theme with:
- Playfair Display (serif) + DM Sans + DM Mono
- Gold accent color (`#e8c547`)
- Custom CSS design system (no framework)
- Smooth transitions and hover effects
- Single-page app with view-based navigation
