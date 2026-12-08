# Foodie — Full-Stack Food Delivery Platform

A full-stack food delivery web application built with the MERN stack (**React + Vite**, **Node.js**, **Express**, **MongoDB Atlas + Mongoose**) featuring **JWT authentication**, **role-based access control**, **server-side order pricing**, and **real-time order status tracking with Socket.IO**.

## Features

### Customer
- User registration and login with **bcryptjs** password hashing and **JWT** authentication
- Browse restaurants, food categories (Pizza, Burger, Biryani, Chinese, Desserts, Drinks), and real-time search
- Shopping cart with add, remove, quantity update, and live order summary
- Checkout with 10-digit phone and 6-digit pincode validation and payment options (`COD`, `Card`, `UPI`)
- **My Orders** page with **real-time Socket.IO** order status tracking (`Order Placed` -> `Preparing` -> `Out for Delivery` -> `Delivered` / `Cancelled`)

### Admin
- Dedicated Admin Dashboard (`/admin`), Order Management (`/admin/orders`), and Food Management (`/admin/foods`)
- View all customer orders and update order status in real time (broadcasts live updates via Socket.IO)
- Add, edit, and delete menu items and restaurants (protected by `verifyToken` + `requireAdmin`)

### Security & Server-Side Pricing Rules
- Client-supplied food prices are ignored; the backend fetches authoritative prices and availability (`isAvailable: true`) from MongoDB
- Delivery fee: **₹40**
- Automatic discount: **₹50 off** on orders with subtotal **>= ₹500**
- Strict Role-Based Access Control (customers can only view their own orders and cannot access admin routes)

## Tech Stack

- **Frontend:** React.js, Vite, React Router, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB Atlas, Mongoose
- **Security:** JSON Web Tokens (JWT), bcryptjs, CORS, dotenv

## Project Structure

```text
food-delivery-platform/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── middleware/      # JWT verifyToken & requireAdmin middleware
│   ├── models/          # Mongoose schemas (User, Restaurant, Food, Order)
│   ├── routes/          # Express API routes (auth, restaurants, food, orders)
│   ├── seedMenu.js      # Optional sample menu seeder
│   ├── server.js        # Express + Socket.IO entry point
│   └── .env.example     # Environment variable template
├── frontend/
│   └── src/
│       ├── components/  # Reusable Navbar with SVG icons
│       ├── pages/       # Home, Login, Restaurant, Cart, Checkout, Orders, Admin pages
│       ├── App.jsx      # Frontend routes
│       └── App.css      # Warm Ivory & Terracotta theme styles
├── .gitignore
└── README.md
```

## Installation & Running Locally

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd food-delivery-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string_here
JWT_SECRET=your_strong_random_jwt_secret_here
```

Start the backend server:
```bash
npm run dev
```
*(Optional: run `node seedMenu.js` once to populate sample menu items.)*

### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

- **Frontend URL:** `http://localhost:5173/`
- **Backend URL:** `http://localhost:5000/`

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |

### Restaurants (`/api/restaurants`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/restaurants` | Public | Get all restaurants |
| `GET` | `/api/restaurants/:id` | Public | Get a single restaurant by ID |
| `POST` | `/api/restaurants` | Admin | Create a new restaurant |
| `PUT` | `/api/restaurants/:id` | Admin | Update a restaurant |
| `DELETE` | `/api/restaurants/:id` | Admin | Delete a restaurant |

### Foods (`/api/foods`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/foods` | Public | Get all food items |
| `GET` | `/api/foods/restaurant/:restaurantId` | Public | Get menu items for a restaurant |
| `GET` | `/api/foods/:id` | Public | Get a single food item |
| `POST` | `/api/foods` | Admin | Add a new food item |
| `PUT` | `/api/foods/:id` | Admin | Update a food item |
| `DELETE` | `/api/foods/:id` | Admin | Delete a food item |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Authenticated | Place a new order (server-side pricing & validation) |
| `GET` | `/api/orders/:userId` | Owner / Admin | Fetch orders for a specific user |
| `GET` | `/api/orders/order/:orderId` | Owner / Admin | Fetch a single order by ID |
| `GET` | `/api/orders/all` | Admin | Fetch all orders |
| `PUT` | `/api/orders/order/:orderId/status` | Admin | Update order status & emit Socket.IO event |

## Screenshots

Save your app screenshots inside a `screenshots/` folder (e.g., `home.png`, `cart.png`, `orders.png`, `admin-orders.png`) and link them here:

- **Home Page:** `screenshots/home.png`
- **Cart & Checkout:** `screenshots/cart.png`
- **My Orders (Live Socket.IO Tracking):** `screenshots/orders.png`
- **Admin Orders Panel:** `screenshots/admin-orders.png`