const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        items: [
            {
                productId: Number,
                name: String,
                price: Number,
                quantity: Number,
                image: String
            }
        ],
        total: { type: Number, required: true },
        shipping: {
            name: String,
            phone: String,
            address: String,
            city: String,
            pincode: String
        },
        status: { type: String, default: "Placed" }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);