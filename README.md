## Live Demo
https://shopease-drbt.onrender.com

Test account: (register a new one, or create a demo user and write its email and password here)
# ShopEase - Online Shopping Website

A full-stack e-commerce web application where users can browse products, manage a cart and wishlist, register and log in securely, and place orders.

## Features
- Product listing with category filter, search and sorting
- Product details, shopping cart and wishlist
- User registration and login (passwords hashed with bcrypt, JWT authentication)
- Checkout with delivery details; orders saved in MongoDB
- "My Orders" page for logged-in users
- Order totals calculated on the server for security
- Responsive design for mobile and desktop

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **Security:** bcryptjs, JSON Web Tokens

## Folder Structure
```
shopease/
├── server.js
├── models/        User.js, Order.js
├── middleware/    auth.js
├── routes/        productRoutes.js, authRoutes.js, orderRoutes.js
└── public/        index.html, style.css, script.js, images/
```

## How to Run
1. Install Node.js.
2. Clone the repository and install packages:
   ```
   git clone https://github.com/sk03072007/shopease.git
   cd shopease
   npm install
   ```
3. Create a `.env` file in the main folder:
   ```
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_long_random_secret
   PORT=5000
   ```
4. Start the server:
   ```
   node server.js
   ```
5. Open `http://localhost:5000` in your browser.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | List products (supports category, search, sort) |
| GET | /api/products/:id | Single product |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and receive a token |
| POST | /api/orders | Place an order (login required) |
| GET | /api/orders/my | View your orders (login required) |

## Future Enhancements
- Online payments (Razorpay)
- Admin panel for products and orders
- Order tracking and email notifications
- Stock management