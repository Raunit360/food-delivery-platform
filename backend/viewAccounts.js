
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

async function makeAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOne({
            email: "raunitprasad5@gmail.com"
        });

        if (!user) {
            console.log("User not found. Check the email.");
            return;
        }

        user.role = "admin";
        await user.save();

        console.log("Updated role:", user.role);
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

makeAdmin();
