import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import Navbar from "../components/Navbar";

function Orders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    const userId = user?._id || user?.id;

    // Fetch the logged-in user's orders with authentication
    const fetchOrders = useCallback(async () => {
        const currentToken = localStorage.getItem("token");

        if (!currentToken || !userId) {
            setError("Please log in to view your orders.");
            setLoading(false);
            return;
        }

        try {
            setError("");

            const response = await fetch(
                `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/orders/${userId}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${currentToken}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setError("Your login session is invalid. Please log in again.");
                setLoading(false);
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch orders.");
            }

            setOrders(Array.isArray(data.orders) ? data.orders : []);
        } catch (err) {
            console.error("Fetch orders error:", err);
            setError(err.message || "Failed to load orders.");
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Real-time order status updates
    useEffect(() => {
        if (!orders.length) return;

        const socket = io((import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")));

        socket.on("connect", () => {
            orders.forEach((order) => {
                socket.emit("joinOrder", order._id);
            });
        });

        socket.on("orderStatusUpdated", (data) => {
            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order._id === data.orderId
                        ? { ...order, status: data.status }
                        : order
                )
            );
        });

        socket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        return () => socket.disconnect();
    }, [orders]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("latestOrder");
        navigate("/login");
    };

    const statuses = [
        "Order Placed",
        "Preparing",
        "Out for Delivery",
        "Delivered"
    ];

    const getStatusIndex = (status) => statuses.indexOf(status);

    if (loading) {
        return (
            <div className="orders-page">
                <Navbar />
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    <h2>Loading your orders...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-page">
            <Navbar />

            {/* Orders content */}
            <main className="orders-container">
                <div className="orders-title">
                    <div>
                        <h1>My Orders</h1>
                        <p>Track your food orders in real time.</p>
                    </div>

                    <span className="order-status">âš¡ Live Tracking</span>
                </div>

                {error && (
                    <div className="no-orders">
                        <h2>âš ï¸ {error}</h2>
                        {error.toLowerCase().includes("log in") ||
                        error.toLowerCase().includes("session") ? (
                            <button onClick={() => navigate("/login")}>
                                Login
                            </button>
                        ) : (
                            <button onClick={fetchOrders}>
                                Try Again
                            </button>
                        )}
                    </div>
                )}

                {!error && orders.length === 0 && (
                    <div className="no-orders">
                        <div>ðŸ½ï¸</div>
                        <h2>No Orders Yet</h2>
                        <p>You haven't placed any food orders yet.</p>
                        <button onClick={() => navigate("/")}>
                            Order Food
                        </button>
                    </div>
                )}

                {!error &&
                    orders.map((order) => {
                        const statusIndex = getStatusIndex(order.status);

                        return (
                            <div
                                className="order-layout"
                                key={order._id}
                                style={{ marginBottom: "30px" }}
                            >
                                {/* Order details */}
                                <div className="order-details-card">
                                    <div className="order-card-header">
                                        <div>
                                            <h2>
                                                Order #
                                                {order._id
                                                    ?.slice(-6)
                                                    .toUpperCase()}
                                            </h2>

                                            <p>
                                                {order.createdAt
                                                    ? new Date(
                                                          order.createdAt
                                                      ).toLocaleString()
                                                    : "Date unavailable"}
                                            </p>
                                        </div>

                                        <span>{order.status}</span>
                                    </div>

                                    <div className="ordered-items">
                                        <h3>Ordered Items</h3>

                                        {(order.items || []).map(
                                            (item, index) => (
                                                <div
                                                    className="ordered-item"
                                                    key={
                                                        item.foodId ||
                                                        `${item.name}-${index}`
                                                    }
                                                >
                                                    <img
                                                        src={
                                                            item.image ||
                                                            "/biryani.jpg"
                                                        }
                                                        alt={item.name || "Food"}
                                                    />

                                                    <div>
                                                        <h4>{item.name}</h4>
                                                        <p>
                                                            â‚¹{item.price} Ã—{" "}
                                                            {item.quantity}
                                                        </p>
                                                    </div>

                                                    <strong>
                                                        â‚¹
                                                        {(
                                                            Number(item.price) *
                                                            Number(item.quantity)
                                                        ).toFixed(2)}
                                                    </strong>
                                                </div>
                                            )
                                        )}
                                    </div>

                                    {order.address && (
                                        <div className="order-address">
                                            <h3>Delivery Address</h3>
                                            <p>
                                                <strong>
                                                    {order.address.name}
                                                </strong>
                                            </p>
                                            <p>
                                                ðŸ“ž {order.address.phone}
                                            </p>
                                            <p>
                                                ðŸ“ {order.address.address}
                                            </p>
                                            <p>
                                                {order.address.city} -{" "}
                                                {order.address.pincode}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Order summary */}
                                <div className="order-summary">
                                    <h2>Order Summary</h2>

                                    <div className="order-summary-row">
                                        <span>Subtotal</span>
                                        <span>
                                            â‚¹
                                            {Number(
                                                order.subtotal || 0
                                            ).toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="order-summary-row">
                                        <span>Delivery Fee</span>
                                        <span>
                                            â‚¹
                                            {Number(
                                                order.deliveryFee || 0
                                            ).toFixed(2)}
                                        </span>
                                    </div>

                                    {Number(order.discount || 0) > 0 && (
                                        <div className="order-summary-row discount">
                                            <span>Discount</span>
                                            <span>
                                                -â‚¹
                                                {Number(
                                                    order.discount
                                                ).toFixed(2)}
                                            </span>
                                        </div>
                                    )}

                                    <hr />

                                    <div className="order-total">
                                        <span>Total</span>
                                        <strong>
                                            â‚¹
                                            {Number(
                                                order.total || 0
                                            ).toFixed(2)}
                                        </strong>
                                    </div>

                                    <div className="payment-info">
                                        <span>ðŸ’³</span>
                                        <div>
                                            <strong>Payment</strong>
                                            <small>
                                                {order.paymentMethod === "cod"
                                                    ? "Cash on Delivery"
                                                    : String(
                                                          order.paymentMethod ||
                                                              "Not specified"
                                                      ).toUpperCase()}
                                            </small>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: "20px" }}>
                                        <h3 style={{ marginBottom: "20px" }}>
                                            Live Order Status
                                        </h3>

                                        {order.status === "Cancelled" ? (
                                            <div
                                                style={{
                                                    padding: "18px",
                                                    borderRadius: "12px",
                                                    background: "#fff0f0",
                                                    color: "#d93025",
                                                    fontWeight: "700",
                                                    textAlign: "center"
                                                }}
                                            >
                                                âŒ Order Cancelled
                                            </div>
                                        ) : (
                                            statuses.map((status, index) => (
                                                <div
                                                    key={status}
                                                    style={{
                                                        display: "flex",
                                                        gap: "12px",
                                                        alignItems: "center",
                                                        marginBottom: "18px"
                                                    }}
                                                >
                                                    <span
                                                        style={{ fontSize: "22px" }}
                                                    >
                                                        {statusIndex >= index
                                                            ? "âœ…"
                                                            : "âšª"}
                                                    </span>

                                                    <div>
                                                        <strong>{status}</strong>
                                                        <p
                                                            style={{
                                                                margin: "3px 0 0",
                                                                color: "#888",
                                                                fontSize: "12px"
                                                            }}
                                                        >
                                                            {[
                                                                "Your order has been received.",
                                                                "Restaurant is preparing your food.",
                                                                "Your food is on the way.",
                                                                "Enjoy your delicious meal!"
                                                            ][index]}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
            </main>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <h2>ðŸ‘¨â€ðŸ³ Foodie</h2>
                        <p>Delicious food delivered to your doorstep.</p>
                    </div>

                    <div className="footer-links">
                        <h3>Quick Links</h3>
                        <span onClick={() => navigate("/")}>Home</span>
                        <span onClick={() => navigate("/")}>Restaurants</span>
                        <span onClick={() => navigate("/orders")}>Orders</span>
                        <span onClick={() => navigate("/cart")}>Cart</span>
                    </div>

                    <div className="footer-links">
                        <h3>Account</h3>
                        <span onClick={() => navigate("/login")}>Login</span>
                        <span onClick={handleLogout}>Logout</span>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>Â© 2026 Foodie. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

export default Orders;

