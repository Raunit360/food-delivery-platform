
import { useCallback, useEffect, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/orders";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingOrder, setUpdatingOrder] = useState("");
    const [success, setSuccess] = useState("");

    const statuses = [
        "Order Placed",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ];

    const getHeaders = () => {
        const token = localStorage.getItem("token");

        return {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || ""}`
        };
    };

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                setError("Please log in before accessing admin orders.");
                setOrders([]);
                return;
            }

            const response = await fetch(`${API_URL}/all`, {
                headers: getHeaders()
            });

            const data = await response.json();

            if (response.status === 401) {
                setError("Your session is invalid or expired. Please log in again.");
                setOrders([]);
                return;
            }

            if (response.status === 403) {
                setError("Access denied. An administrator account is required.");
                setOrders([]);
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to load orders.");
            }

            setOrders(Array.isArray(data.orders) ? data.orders : []);
        } catch (err) {
            console.error("Fetch admin orders error:", err);
            setError(err.message || "Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const updateStatus = async (orderId, status) => {
        try {
            setUpdatingOrder(orderId);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/order/${orderId}/status`,
                {
                    method: "PUT",
                    headers: getHeaders(),
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                throw new Error("Your session has expired. Please log in again.");
            }

            if (response.status === 403) {
                throw new Error("Only administrators can update order status.");
            }

            if (!response.ok) {
                throw new Error(data.message || "Failed to update order status.");
            }

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, status: data.order.status }
                        : order
                )
            );

            setSuccess(`Order status updated to "${data.order.status}".`);
        } catch (err) {
            console.error("Update order status error:", err);
            setError(err.message || "Failed to update order status.");
        } finally {
            setUpdatingOrder("");
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString();
    };

    if (loading) {
        return (
            <main className="admin-orders-page">
                <h1>Admin Orders</h1>
                <p>Loading orders...</p>
            </main>
        );
    }

    return (
        <main
            className="admin-orders-page"
            style={{
                maxWidth: "1200px",
                margin: "0 auto",
                padding: "30px 20px",
                fontFamily: "Arial, sans-serif"
            }}
        >
            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "24px"
                }}
            >
                <div>
                    <h1 style={{ marginBottom: "8px" }}>Admin Orders</h1>
                    <p style={{ color: "#666", margin: 0 }}>
                        View orders and manage their status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchOrders}
                    disabled={Boolean(updatingOrder)}
                    style={{
                        padding: "10px 16px",
                        border: "none",
                        borderRadius: "8px",
                        background: "#e85d04",
                        color: "#fff",
                        cursor: "pointer"
                    }}
                >
                    Refresh Orders
                </button>
            </header>

            {error && (
                <div
                    role="alert"
                    style={{
                        padding: "14px",
                        marginBottom: "16px",
                        borderRadius: "8px",
                        background: "#fff0f0",
                        color: "#b42318"
                    }}
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    role="status"
                    style={{
                        padding: "14px",
                        marginBottom: "16px",
                        borderRadius: "8px",
                        background: "#edf9f0",
                        color: "#18753c"
                    }}
                >
                    {success}
                </div>
            )}

            {!error && orders.length === 0 ? (
                <section
                    style={{
                        padding: "40px 20px",
                        textAlign: "center",
                        background: "#fff",
                        borderRadius: "12px",
                        border: "1px solid #eee"
                    }}
                >
                    <h2>No orders found</h2>
                    <p>Orders will appear here when customers place them.</p>
                </section>
            ) : (
                orders.length > 0 && (
                    <div style={{ display: "grid", gap: "18px" }}>
                        {orders.map((order) => (
                            <article
                                key={order._id}
                                style={{
                                    padding: "20px",
                                    background: "#fff",
                                    border: "1px solid #eaeaea",
                                    borderRadius: "12px",
                                    boxShadow: "0 3px 12px rgba(0,0,0,0.05)"
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-start",
                                        gap: "16px",
                                        flexWrap: "wrap"
                                    }}
                                >
                                    <div>
                                        <h3 style={{ margin: "0 0 8px" }}>
                                            Order #{order._id}
                                        </h3>
                                        <p style={{ margin: "4px 0", color: "#666" }}>
                                            Placed: {formatDate(order.createdAt)}
                                        </p>
                                        <p style={{ margin: "4px 0", color: "#666" }}>
                                            Customer:{" "}
                                            {order.user?.name ||
                                                (typeof order.user === "string"
                                                    ? order.user
                                                    : "Customer")}
                                        </p>
                                        {order.user?.email && (
                                            <p style={{ margin: "4px 0", color: "#666" }}>
                                                Email: {order.user.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <strong style={{ fontSize: "20px" }}>
                                            â‚¹{Number(order.total || 0).toFixed(2)}
                                        </strong>
                                        <p style={{ margin: "6px 0", color: "#666" }}>
                                            Payment: {order.paymentMethod || "COD"}
                                        </p>
                                    </div>
                                </div>

                                <hr
                                    style={{
                                        border: 0,
                                        borderTop: "1px solid #eee",
                                        margin: "18px 0"
                                    }}
                                />

                                <h4 style={{ marginBottom: "10px" }}>Items</h4>

                                {Array.isArray(order.items) &&
                                    order.items.map((item, index) => (
                                        <div
                                            key={`${item.foodId || item.name}-${index}`}
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                gap: "12px",
                                                padding: "6px 0"
                                            }}
                                        >
                                            <span>
                                                {item.name} Ã— {item.quantity}
                                            </span>
                                            <span>
                                                â‚¹
                                                {(
                                                    Number(item.price || 0) *
                                                    Number(item.quantity || 0)
                                                ).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}

                                {order.address && (
                                    <div style={{ marginTop: "14px" }}>
                                        <h4 style={{ marginBottom: "6px" }}>
                                            Delivery Address
                                        </h4>
                                        <p style={{ margin: 0, color: "#666" }}>
                                            {order.address.name}
                                            {order.address.phone
                                                ? ` Â· ${order.address.phone}`
                                                : ""}
                                        </p>
                                        <p style={{ margin: "4px 0", color: "#666" }}>
                                            {order.address.address},{" "}
                                            {order.address.city} -{" "}
                                            {order.address.pincode}
                                        </p>
                                    </div>
                                )}

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "12px",
                                        flexWrap: "wrap",
                                        marginTop: "20px"
                                    }}
                                >
                                    <label
                                        htmlFor={`status-${order._id}`}
                                        style={{ fontWeight: "bold" }}
                                    >
                                        Order Status:
                                    </label>

                                    <select
                                        id={`status-${order._id}`}
                                        value={order.status}
                                        disabled={updatingOrder === order._id}
                                        onChange={(event) =>
                                            updateStatus(order._id, event.target.value)
                                        }
                                        style={{
                                            padding: "10px",
                                            border: "1px solid #ddd",
                                            borderRadius: "8px",
                                            background: "#fff",
                                            minWidth: "180px"
                                        }}
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>

                                    {updatingOrder === order._id && (
                                        <span>Updating...</span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )
            )}
        </main>
    );
}

export default AdminOrders;
