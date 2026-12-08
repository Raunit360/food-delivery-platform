const express = require("express");

const Restaurant = require("../models/Restaurant");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// CREATE RESTAURANT (Admin only)
// POST /api/restaurants
// ==========================================

router.post("/", verifyToken, requireAdmin, async (req, res) => {

    try {

        const {
            name,
            description,
            image,
            cuisine,
            location,
            rating,
            deliveryTime,
            deliveryFee,
            isActive
        } = req.body;


        if (!name) {
            return res.status(400).json({
                message: "Restaurant name is required"
            });
        }


        const restaurant = await Restaurant.create({
            name,
            description,
            image,
            cuisine,
            location,
            rating,
            deliveryTime,
            deliveryFee,
            isActive
        });


        res.status(201).json({
            message: "Restaurant created successfully",
            restaurant
        });

    } catch (error) {

        console.error(
            "Create restaurant error:",
            error
        );

        res.status(500).json({
            message: "Failed to create restaurant",
            error: error.message
        });
    }
});


// ==========================================
// GET ALL RESTAURANTS (Public)
// GET /api/restaurants
// ==========================================

router.get("/", async (req, res) => {

    try {

        const restaurants =
            await Restaurant.find()
                .sort({
                    createdAt: -1
                });


        res.status(200).json({
            message: "Restaurants fetched successfully",
            restaurants
        });

    } catch (error) {

        console.error(
            "Get restaurants error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch restaurants",
            error: error.message
        });
    }
});


// ==========================================
// GET SINGLE RESTAURANT (Public)
// GET /api/restaurants/:id
// ==========================================

router.get("/:id", async (req, res) => {

    try {

        const restaurant =
            await Restaurant.findById(
                req.params.id
            );


        if (!restaurant) {

            return res.status(404).json({
                message: "Restaurant not found"
            });

        }


        res.status(200).json({
            message: "Restaurant fetched successfully",
            restaurant
        });

    } catch (error) {

        console.error(
            "Get restaurant error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch restaurant",
            error: error.message
        });
    }
});


// ==========================================
// UPDATE RESTAURANT (Admin only)
// PUT /api/restaurants/:id
// ==========================================

router.put("/:id", verifyToken, requireAdmin, async (req, res) => {

    try {

        const restaurant =
            await Restaurant.findByIdAndUpdate(
                req.params.id,
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );


        if (!restaurant) {

            return res.status(404).json({
                message: "Restaurant not found"
            });

        }


        res.status(200).json({
            message: "Restaurant updated successfully",
            restaurant
        });

    } catch (error) {

        console.error(
            "Update restaurant error:",
            error
        );

        res.status(500).json({
            message: "Failed to update restaurant",
            error: error.message
        });
    }
});


// ==========================================
// DELETE RESTAURANT (Admin only)
// DELETE /api/restaurants/:id
// ==========================================

router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {

    try {

        const restaurant =
            await Restaurant.findByIdAndDelete(
                req.params.id
            );


        if (!restaurant) {

            return res.status(404).json({
                message: "Restaurant not found"
            });

        }


        res.status(200).json({
            message: "Restaurant deleted successfully",
            restaurant
        });

    } catch (error) {

        console.error(
            "Delete restaurant error:",
            error
        );

        res.status(500).json({
            message: "Failed to delete restaurant",
            error: error.message
        });
    }
});


module.exports = router;