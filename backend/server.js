const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const restaurantRoutes = require("./routes/restaurants");
const foodRoutes = require("./routes/food");

const app = express();

// ======================================================
// ALLOWED ORIGINS (Local + All Vercel Deployment URLs)
// ======================================================

const envFrontendUrl = (process.env.FRONTEND_URL || "").trim().replace(/\/+$/, "");

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://foodie-six-ashen.vercel.app",
    "https://frontend-raunit360s-projects.vercel.app",
    envFrontendUrl
].filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            origin.endsWith(".vercel.app")
        ) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

// ======================================================
// HTTP SERVER
// ======================================================

const server = http.createServer(app);

// ======================================================
// SOCKET.IO
// ======================================================

const io = new Server(server, {
    cors: corsOptions
});

// Make Socket.IO available inside Express routes
app.set("io", io);

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors(corsOptions));
app.use(express.json());

// ======================================================
// SOCKET CONNECTION
// ======================================================

io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // Customer joins their order room
    socket.on("joinOrder", (orderId) => {
        socket.join(`order_${orderId}`);
        console.log(`Socket ${socket.id} joined order_${orderId}`);
    });

    // Customer disconnects
    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

// ======================================================
// ROUTES
// ======================================================

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);

// ======================================================
// HOME ROUTE
// ======================================================

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Food Delivery API is running!"
    });
});

// ======================================================
// DATABASE
// ======================================================

connectDB();

// ======================================================
// SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("Socket.IO server is ready");
});