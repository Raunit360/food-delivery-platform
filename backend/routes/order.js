const express = require("express");
const Order = require("../models/Order");

const router = express.Router();


// ========================================
// CREATE ORDER
// ========================================

router.post("/", async (req, res) => {
    try {

        const {
            user,
            items,
            address,
            paymentMethod,
            subtotal,
            deliveryFee,
            discount,
            total
        } = req.body;


        // Check user
        if (!user) {
            return res.status(400).json({
                message: "User ID is required"
            });
        }


        // Create order
        const order = await Order.create({
            user,
            items,
            address,
            paymentMethod,
            subtotal,
            deliveryFee,
            discount,
            total
        });


        res.status(201).json({
            message: "Order created successfully",
            order
        });


    } catch (error) {

        console.error(
            "Create order error:",
            error
        );

        res.status(500).json({
            message: "Failed to create order",
            error: error.message
        });

    }
});


// ========================================
// GET USER ORDERS
// ========================================

router.get("/:userId", async (req, res) => {

    try {

        const { userId } = req.params;


        const orders = await Order.find({
            user: userId
        })
        .sort({
            createdAt: -1
        });


        res.status(200).json({
            orders
        });


    } catch (error) {

        console.error(
            "Get orders error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch orders",
            error: error.message
        });

    }

});


module.exports = router;