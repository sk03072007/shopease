const express = require("express");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const { products } = require("./productRoutes");

const router = express.Router();

// POST /api/orders  (logged-in users only)
router.post("/", auth, async (req, res) => {
    try {
        const { items, shipping } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: "Your cart is empty" });
        }

        const { name, phone, address, city, pincode } = shipping || {};

        if (!name || !phone || !address || !city || !pincode) {
            return res.status(400).json({ success: false, message: "Please fill all delivery details" });
        }
        if (!/^\d{10}$/.test(phone)) {
            return res.status(400).json({ success: false, message: "Enter a valid 10-digit phone number" });
        }
        if (!/^\d{6}$/.test(pincode)) {
            return res.status(400).json({ success: false, message: "Enter a valid 6-digit pincode" });
        }

        // Build the order from SERVER prices, never from the browser
        const orderItems = [];
        let total = 0;

        for (const item of items) {
            const product = products.find(p => p.id === Number(item.id));
            const quantity = Number(item.quantity);

            if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
                return res.status(400).json({ success: false, message: "Invalid item in cart" });
            }

            total += product.price * quantity;

            orderItems.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity,
                image: product.image
            });
        }

        const order = await Order.create({
            user: req.userId,
            items: orderItems,
            total,
            shipping: { name, phone, address, city, pincode }
        });

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: { id: order._id, total: order.total }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// GET /api/orders/my  (logged-in users only)
router.get("/my", auth, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

module.exports = router;