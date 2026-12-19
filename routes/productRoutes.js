const express = require("express");
const router = express.Router();

// Placeholder images: replace with real image URLs later
const img = (text) => `https://placehold.co/500x500?text=${encodeURIComponent(text)}`;

const products = [
    // Electronics
    { id: 1, name: "iPhone 16", category: "Electronics", price: 69999, oldPrice: 74999, rating: 4.6, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500", description: "Latest smartphone with advanced features.", stock: 15 },
    { id: 2, name: "Samsung S25", category: "Electronics", price: 74999, oldPrice: 79999, rating: 4.5, image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500", description: "Premium Samsung smartphone.", stock: 10 },
    { id: 3, name: "Sony Headphones", category: "Electronics", price: 2999, oldPrice: 3999, rating: 4.4, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500", description: "Comfortable headphones with great sound.", stock: 40 },
    { id: 4, name: "Bluetooth Speaker", category: "Electronics", price: 1499, oldPrice: 2499, rating: 4.2, image: "/images/speaker.jpg", description: "Portable speaker with deep bass.", stock: 30 },

    // Fashion
    { id: 5, name: "Men's Cotton T-Shirt", category: "Fashion", price: 499, oldPrice: 999, rating: 4.1, image: "/images/tshirt.jpg", description: "Soft, breathable everyday t-shirt.", stock: 100 },
    { id: 6, name: "Women's Kurti", category: "Fashion", price: 799, oldPrice: 1499, rating: 4.3, image: "/images/kurti.jpg", description: "Printed cotton kurti for daily wear.", stock: 60 },
    { id: 7, name: "Denim Jacket", category: "Fashion", price: 1799, oldPrice: 2999, rating: 4.4, image: "/images/jacket.jpg", description: "Classic fit denim jacket.", stock: 25 },

    // Home
    { id: 8, name: "Non-Stick Cookware Set", category: "Home", price: 1999, oldPrice: 3499, rating: 4.3, image: "/images/cookware.jpg", description: "3-piece non-stick cookware set.", stock: 20 },
    { id: 9, name: "LED Table Lamp", category: "Home", price: 699, oldPrice: 1199, rating: 4.0, image: "/images/lamp.jpg", description: "Adjustable lamp with 3 brightness modes.", stock: 45 },
    { id: 10, name: "Cotton Bedsheet Set", category: "Home", price: 899, oldPrice: 1599, rating: 4.2, image: "/images/bedsheet.jpg", description: "Double bedsheet with 2 pillow covers.", stock: 35 },

    // Beauty
    { id: 11, name: "Vitamin C Face Serum", category: "Beauty", price: 449, oldPrice: 799, rating: 4.4, image: "/images/serum.jpg", description: "Brightening serum for glowing skin.", stock: 80 },
    { id: 12, name: "Matte Lipstick", category: "Beauty", price: 299, oldPrice: 599, rating: 4.1, image: "/images/lipstick.jpg", description: "Long-lasting matte finish.", stock: 90 },

    // Accessories
    { id: 13, name: "Smart Watch", category: "Accessories", price: 2499, oldPrice: 4999, rating: 4.2, image: "/images/watch.jpg", description: "Fitness tracking with heart-rate monitor.", stock: 30 },
    { id: 14, name: "Leather Wallet", category: "Accessories", price: 599, oldPrice: 1199, rating: 4.3, image: "/images/wallet.jpg", description: "Slim genuine leather wallet.", stock: 50 },

    // Footwear
    { id: 15, name: "Running Shoes", category: "Footwear", price: 1999, oldPrice: 3499, rating: 4.5, image: "/images/shoes.jpg", description: "Lightweight shoes with cushioned sole.", stock: 40 },
    { id: 16, name: "Casual Sandals", category: "Footwear", price: 699, oldPrice: 1199, rating: 4.0, image: "/images/sandals.jpg", description: "Comfortable sandals for everyday use.", stock: 55 }
];

// Add discount % and delivery info to every product
const withExtras = (p) => ({
    ...p,
    discount: Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100),
    delivery: p.price >= 499 ? "Free delivery" : "Delivery ₹40"
});

// GET /api/products?category=Fashion&search=shoe&sort=low
router.get("/", (req, res) => {
    const { category, search, sort } = req.query;
    let result = products.map(withExtras);

    if (category && category !== "all") {
        result = result.filter(p => p.category === category);
    }
    if (search) {
        const q = search.toLowerCase();
        result = result.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
    }
    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

    res.json({ success: true, count: result.length, products: result });
});

// GET /api/products/5
router.get("/:id", (req, res) => {
    const product = products.find(p => p.id === Number(req.params.id));
    if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, product: withExtras(product) });
});

router.products = products;
module.exports = router;