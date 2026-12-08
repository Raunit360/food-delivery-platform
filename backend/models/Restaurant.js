const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        image: {
            type: String,
            default: ""
        },

        cuisine: {
            type: String,
            default: "Indian"
        },

        location: {
            type: String,
            default: ""
        },

        rating: {
            type: Number,
            default: 4.0,
            min: 0,
            max: 5
        },

        deliveryTime: {
            type: String,
            default: "30-40 min"
        },

        deliveryFee: {
            type: Number,
            default: 40
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Restaurant",
    restaurantSchema
);