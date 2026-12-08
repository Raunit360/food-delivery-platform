
import { useCallback, useEffect, useState } from "react";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState("");
    const [error, setError] = useState("");

    // ==========================================
    // FETCH ALL ORDERS - ADMIN ONLY
    // ==========================================
    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please log in to continue.");
            }

            const response = await fetch(
                (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/orders/all",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to fetch orders"
                );
            }

            setOrders(data.orders || []);
        } catch (error) {
            console.error("Admin orders error:", error);
            setOrders([]);
            setError(error.message || "Unable to load orders.");
        } finally {
            setLoading(false);
        }
    }, []);

    // ==========================================
    // UPDATE ORDER STATUS - ADMIN ONLY
    // ==========================================
    const updateStatus = async (orderId, status) => {
        try {
            setUpdating(orderId);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please log in to continue.");
            }

            const response = await fetch(
                `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/orders/order/${orderId}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update order status"
                );
            }

            // Update the displayed status immediately.
            setOrders(previousOrders =>
                previousOrders.map(order =>
                    order._id === orderId
                        ? { ...order, status: data.order.status }
                        : order
                )
            );

            alert(`Order status changed to ${data.order.status}`);
        } catch (error) {
            console.error("Status update error:", error);
            setError(error.message || "Unable to update order status.");
        } finally {
            setUpdating("");
        }
    };

    // ==========================================
    // LOAD ORDERS
    // ==========================================
    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // ==========================================
    // LOADING STATE
    // ==========================================
    if (loading) {
        return (
            <div className="admin-orders-page">
                <div className="admin-orders-header">
                    <div>
                        <h1>ðŸ“¦ Order Management</h1>
                        <p>Loading customer orders...</p>
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // PAGE
    // ==========================================
    return (
        <div className="admin-orders-page">
            {/* HEADER */}
            <div className="admin-orders-header">
                <div>
                    <h1>ðŸ“¦ Order Management</h1>
                    <p>Manage customer orders and update their status.</p>
                </div>

                <button
                    onClick={fetchOrders}
                    className="admin-refresh-button"
                    disabled={loading}
                >
                    â†» Refresh
                </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div
                    role="alert"
                    style={{
                        maxWidth: "1150px",
                        margin: "20px auto",
                        padding: "14px 18px",
                        borderRadius: "10px",
                        background: "#fff0f0",
                        color: "#b42318"
                    }}
                >
                    <strong>{error}</strong>

                    {(error.toLowerCase().includes("admin") ||
                        error.includes("403")) && (
                        <p>
                            This page requires an administrator account.
                        </p>
                    )}

                    <button
                        onClick={fetchOrders}
                        style={{ marginTop: "8px" }}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* ORDER COUNT */}
            <div
                style={{
                    maxWidth: "1150px",
                    margin: "0 auto 20px",
                    color: "#777",
                    fontSize: "14px"
                }}
            >
                Total Orders: <strong>{orders.length}</strong>
            </div>

            {/* NO ORDERS */}
            {!error && orders.length === 0 && (
                <div className="admin-no-orders">
                    <div
                        style={{
                            fontSize: "50px",
                            marginBottom: "15px"
                        }}
                    >
                        ðŸ“¦
                    </div>
                    <h2>No orders found</h2>
                    <p>There are currently no customer orders.</p>
                </div>
            )}

            {/* ORDERS LIST */}
            <div className="admin-orders-list">
                {orders.map(order => (
                    <div
                        className="admin-order-card"
                        key={order._id}
                    >
                        {/* ORDER HEADER */}
                        <div className="admin-order-header">
                            <div>
                                <h2>
                                    Order #
                                    {order._id.slice(-6).toUpperCase()}
                                </h2>

                                <p>
                                    Customer:{" "}
                                    {order.user?.name ||
                                        order.user?.email ||
                                        (typeof order.user === "string"
                                            ? order.user
                                            : order.user?._id) ||
                                        "Customer"}
                                </p>

                                <p>
                                    {order.createdAt
                                        ? new Date(
                                              order.createdAt
                                          ).toLocaleString("en-IN")
                                        : ""}
                                </p>
                            </div>

                            <span className="admin-current-status">
                                {order.status}
                            </span>
                        </div>

                        {/* DELIVERY ADDRESS */}
                        <div
                            style={{
                                background: "#fafafa",
                                padding: "15px",
                                borderRadius: "12px",
                                marginTop: "18px"
                            }}
                        >
                            <strong>ðŸ“ Delivery Address</strong>

                            <p
                                style={{
                                    margin: "8px 0 0",
                                    color: "#666",
                                    fontSize: "14px"
                                }}
                            >
                                {order.address?.name}
                                {" â€¢ "}
                                {order.address?.phone}
                            </p>

                            <p
                                style={{
                                    margin: "5px 0 0",
                                    color: "#666",
                                    fontSize: "14px"
                                }}
                            >
                                {order.address?.address}
                                {", "}
                                {order.address?.city}
                                {" - "}
                                {order.address?.pincode}
                            </p>
                        </div>

                        {/* ORDER ITEMS */}
                        <div className="admin-order-items">
                            {order.items?.map((item, index) => (
                                <div
                                    className="admin-order-item"
                                    key={`${item.foodId}-${index}`}
                                >
                                    <img
                                        src={item.image || ""}
                                        alt={item.name}
                                    />

                                    <div>
                                        <h3>{item.name}</h3>
                                        <p>
                                            Quantity: {item.quantity}
                                        </p>
                                        <p>â‚¹{item.price} each</p>
                                    </div>

                                    <strong>
                                        â‚¹
                                        {(
                                            Number(item.price) *
                                            Number(item.quantity)
                                        ).toFixed(2)}
                                    </strong>
                                </div>
                            ))}
                        </div>

                        {/* PAYMENT AND TOTAL */}
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "15px 0",
                                borderTop: "1px solid #eee"
                            }}
                        >
                            <div>
                                <span
                                    style={{
                                        display: "block",
                                        color: "#888",
                                        fontSize: "13px"
                                    }}
                                >
                                    Payment
                                </span>

                                <strong>
                                    {order.paymentMethod === "cod"
                                        ? "ðŸ’µ Cash on Delivery"
                                        : order.paymentMethod === "upi"
                                          ? "ðŸ“± UPI"
                                          : "ðŸ’³ Card"}
                                </strong>
                            </div>

                            <div
                                className="admin-order-total"
                                style={{
                                    padding: 0,
                                    border: "none"
                                }}
                            >
                                Total:{" "}
                                <strong>
                                    â‚¹{Number(order.total).toFixed(2)}
                                </strong>
                            </div>
                        </div>

                        {/* STATUS CONTROLS */}
                        <div className="admin-status-section">
                            <h3>Update Order Status</h3>

                            <div className="admin-status-buttons">
                                {[
                                    "Order Placed",
                                    "Preparing",
                                    "Out for Delivery",
                                    "Delivered",
                                    "Cancelled"
                                ].map(status => (
                                    <button
                                        key={status}
                                        onClick={() =>
                                            updateStatus(
                                                order._id,
                                                status
                                            )
                                        }
                                        disabled={
                                            updating === order._id ||
                                            order.status === status
                                        }
                                    >
                                        {updating === order._id
                                            ? "Updating..."
                                            : status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AdminOrders;


