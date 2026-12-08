const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/Order");
const Food = require("../models/Food");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

// Allowed order statuses
const allowedStatuses = [
  "Order Placed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled"
];

const allowedPaymentMethods = ["cod", "card", "upi"];

// POST /api/orders - Place an order
router.post("/", verifyToken, async (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body || {};

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one food item"
      });
    }

    // Validate delivery address
    if (
      !address ||
      !address.name?.trim() ||
      !address.phone?.trim() ||
      !address.address?.trim() ||
      !address.city?.trim() ||
      !address.pincode?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide a complete delivery address"
      });
    }

    // Validate payment method
    if (
      !paymentMethod ||
      !allowedPaymentMethods.includes(paymentMethod)
    ) {
      return res.status(400).json({
        message: "Invalid payment method"
      });
    }

    // Validate food IDs and quantities
    for (const item of items) {
      if (
        !item.foodId ||
        !mongoose.Types.ObjectId.isValid(item.foodId)
      ) {
        return res.status(400).json({
          message: "Invalid food ID"
        });
      }

      if (
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > 100
      ) {
        return res.status(400).json({
          message: "Invalid item quantity"
        });
      }
    }

    // Fetch trusted food data from MongoDB
    const foodIds = items.map(item => item.foodId);
    const foods = await Food.find({
      _id: { $in: foodIds },
      isAvailable: true
    });

    if (foods.length !== new Set(foodIds.map(String)).size) {
      return res.status(400).json({
        message: "One or more foods were not found or are unavailable"
      });
    }

    // Ignore prices supplied by the client
    const orderItems = items.map(item => {
      const food = foods.find(
        f => String(f._id) === String(item.foodId)
      );

      return {
        foodId: String(food._id),
        name: food.name,
        price: food.price,
        image: food.image,
        quantity: Number(item.quantity)
      };
    });

    // Calculate subtotal from database prices
    const subtotal = Number(
      orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ).toFixed(2)
    );

    // Delivery fee and discount
    const deliveryFee = 40;
    const discount = subtotal >= 500 ? 50 : 0;

    const total = Number(
      (subtotal + deliveryFee - discount).toFixed(2)
    );

    // Save order
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      address,
      paymentMethod,
      subtotal,
      deliveryFee,
      discount,
      total,
      status: "Order Placed"
    });

    return res.status(201).json({
      message: "Order placed successfully",
      order
    });
  } catch (error) {
    console.error("Place order error:", error);
    return res.status(500).json({
      message: "Failed to place order"
    });
  }
});

// GET /api/orders/all - Admin only
router.get("/all", verifyToken, requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Orders fetched successfully",
      orders
    });
  } catch (error) {
    console.error("Fetch all orders error:", error);
    return res.status(500).json({
      message: "Failed to fetch orders"
    });
  }
});

// GET /api/orders/order/:orderId - Fetch one order
router.get("/order/:orderId", verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isOwner = String(order.user) === String(req.user.id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to access this order"
      });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error("Fetch order error:", error);
    return res.status(500).json({
      message: "Failed to fetch order"
    });
  }
});

// GET /api/orders/:userId - Fetch a user's orders
router.get("/:userId", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const isOwner = String(userId) === String(req.user.id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not allowed to access these orders"
      });
    }

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Orders fetched successfully",
      orders
    });
  } catch (error) {
    console.error("Fetch user orders error:", error);
    return res.status(500).json({
      message: "Failed to fetch orders"
    });
  }
});

// PUT /api/orders/order/:orderId/status - Admin only
router.put(
  "/order/:orderId/status",
  verifyToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { orderId } = req.params;
      const { status } = req.body || {};

      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid order status" });
      }

      const order = await Order.findByIdAndUpdate(
        orderId,
        { status },
        { new: true, runValidators: true }
      );

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Notify connected clients if Socket.IO is configured
      const io = req.app.get("io");
      if (io) {
        io.to(`order_${order._id}`).emit("orderStatusUpdated", {
          orderId: String(order._id),
          status: order.status
        });
      }

      return res.status(200).json({
        message: "Order status updated successfully",
        order
      });
    } catch (error) {
      console.error("Update order status error:", error);
      return res.status(500).json({
        message: "Failed to update order status"
      });
    }
  }
);

module.exports = router;