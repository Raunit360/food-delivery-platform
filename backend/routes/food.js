const express = require("express");
const router = express.Router();

const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

// ======================================================
// CREATE FOOD (Admin only)
// POST /api/foods
// ======================================================

router.post("/", verifyToken, requireAdmin, async (req, res) => {
    try {
        const {
            name,
            description,
            image,
            price,
            category,
            restaurant,
            isVeg,
            isAvailable,
            rating
        } = req.body;

        // Check required fields
        if (
            !name ||
            price === undefined ||
            !category ||
            !restaurant
        ) {
            return res.status(400).json({
                message:
                    "Name, price, category and restaurant are required"
            });
        }

        // Check restaurant exists
        const restaurantExists =
            await Restaurant.findById(restaurant);

        if (!restaurantExists) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        // Create food
        const food = await Food.create({
            name,
            description: description || "",
            image: image || "",
            price,
            category,
            restaurant,
            isVeg:
                isVeg !== undefined
                    ? isVeg
                    : true,
            isAvailable:
                isAvailable !== undefined
                    ? isAvailable
                    : true,
            rating:
                rating !== undefined
                    ? rating
                    : 4.0
        });

        res.status(201).json({
            message: "Food created successfully",
            food
        });

    } catch (error) {
        console.error(
            "Create food error:",
            error
        );

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});


// ======================================================
// GET ALL FOOD (Public)
// GET /api/foods
// ======================================================

router.get("/", async (req, res) => {
    try {
        const foods = await Food.find()
            .populate(
                "restaurant",
                "name cuisine location"
            )
            .sort({ createdAt: -1 });

        res.status(200).json(foods);

    } catch (error) {
        console.error(
            "Get foods error:",
            error
        );

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});


// ======================================================
// GET FOOD BY RESTAURANT (Public)
// GET /api/foods/restaurant/:restaurantId
// ======================================================

router.get(
    "/restaurant/:restaurantId",
    async (req, res) => {
        try {
            const {
                restaurantId
            } = req.params;

            // Check restaurant
            const restaurant =
                await Restaurant.findById(
                    restaurantId
                );

            if (!restaurant) {
                return res.status(404).json({
                    message:
                        "Restaurant not found"
                });
            }

            const foods = await Food.find({
                restaurant: restaurantId
            }).sort({
                createdAt: -1
            });

            res.status(200).json(foods);

        } catch (error) {
            console.error(
                "Get restaurant foods error:",
                error
            );

            res.status(500).json({
                message: "Server error",
                error: error.message
            });
        }
    }
);


// ======================================================
// GET SINGLE FOOD (Public)
// GET /api/foods/:id
// ======================================================

router.get("/:id", async (req, res) => {
    try {
        const food = await Food.findById(
            req.params.id
        ).populate(
            "restaurant",
            "name cuisine location"
        );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.status(200).json(food);

    } catch (error) {
        console.error(
            "Get food error:",
            error
        );

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});


// ======================================================
// UPDATE FOOD (Admin only)
// PUT /api/foods/:id
// ======================================================

router.put("/:id", verifyToken, requireAdmin, async (req, res) => {
    try {
        const {
            name,
            description,
            image,
            price,
            category,
            restaurant,
            isVeg,
            isAvailable,
            rating
        } = req.body;

        // If restaurant is being changed,
        // check that it exists
        if (restaurant) {
            const restaurantExists =
                await Restaurant.findById(
                    restaurant
                );

            if (!restaurantExists) {
                return res.status(404).json({
                    message:
                        "Restaurant not found"
                });
            }
        }

        const food =
            await Food.findByIdAndUpdate(
                req.params.id,
                {
                    name,
                    description,
                    image,
                    price,
                    category,
                    restaurant,
                    isVeg,
                    isAvailable,
                    rating
                },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.status(200).json({
            message:
                "Food updated successfully",
            food
        });

    } catch (error) {
        console.error(
            "Update food error:",
            error
        );

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});


// ======================================================
// DELETE FOOD (Admin only)
// DELETE /api/foods/:id
// ======================================================

router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
    try {
        const food =
            await Food.findByIdAndDelete(
                req.params.id
            );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        res.status(200).json({
            message:
                "Food deleted successfully"
        });

    } catch (error) {
        console.error(
            "Delete food error:",
            error
        );

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});


module.exports = router;