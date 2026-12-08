
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Checkout() {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [address, setAddress] = useState({
        name: "",
        phone: "",
        address: "",
        city: "",
        pincode: ""
    });

    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [placingOrder, setPlacingOrder] = useState(false);

    // Load cart
    useEffect(() => {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem("cart") || "[]"
            );
            setCartItems(Array.isArray(savedCart) ? savedCart : []);
        } catch (error) {
            console.error("Could not load cart:", error);
            setCartItems([]);
        }
    }, []);

    // Handle text inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Accept only 10 digits for phone
    const handlePhoneChange = (e) => {
        const value = e.target.value.replace(/\D/g, "").slice(0, 10);
        setAddress((previous) => ({
            ...previous,
            phone: value
        }));
    };

    // Accept only 6 digits for pincode
    const handlePincodeChange = (e) => {
        const value = e.target.value.replace(/\D/g, "").slice(0, 6);
        setAddress((previous) => ({
            ...previous,
            pincode: value
        }));
    };

    // Display totals; backend independently recalculates them
    const subtotal = Number(
        cartItems.reduce(
            (sum, item) =>
                sum + Number(item.price) * Number(item.quantity),
            0
        ).toFixed(2)
    );

    const deliveryFee = subtotal > 0 ? 40 : 0;
    const discount = subtotal >= 500 ? 50 : 0;
    const total = Number(
        (subtotal + deliveryFee - discount).toFixed(2)
    );

    // Place order
    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (placingOrder) return;

        if (!address.name.trim()) {
            alert("Please enter your full name.");
            return;
        }

        if (address.phone.length !== 10) {
            alert("Please enter a valid 10-digit phone number.");
            return;
        }

        if (!address.address.trim()) {
            alert("Please enter your delivery address.");
            return;
        }

        if (!address.city.trim()) {
            alert("Please enter your city.");
            return;
        }

        if (address.pincode.length !== 6) {
            alert("Please enter a valid 6-digit pincode.");
            return;
        }

        if (cartItems.length === 0) {
            alert("Your cart is empty.");
            navigate("/");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Your login session is missing. Please log in again.");
            navigate("/login");
            return;
        }

        setPlacingOrder(true);

        try {
            // Send food IDs and quantities only.
            // The backend gets trusted prices from MongoDB.
            const orderData = {
                items: cartItems.map((item) => ({
                    foodId: String(
                        item.foodId || item.id || item._id
                    ),
                    quantity: Number(item.quantity)
                })),

                address: {
                    name: address.name.trim(),
                    phone: address.phone,
                    address: address.address.trim(),
                    city: address.city.trim(),
                    pincode: address.pincode
                },

                paymentMethod
            };

            const response = await fetch(
                (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/orders",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(orderData)
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                localStorage.removeItem("token");
                alert("Your login session has expired. Please log in again.");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to place order."
                );
            }

            // Store the server-calculated order
            if (data.order) {
                localStorage.setItem(
                    "latestOrder",
                    JSON.stringify(data.order)
                );
            }

            // Clear cart only after successful order placement
            localStorage.removeItem("cart");
            setCartItems([]);

            alert("Order placed successfully!");
            navigate("/orders");
        } catch (error) {
            console.error("Order placement error:", error);
            alert(
                error.message ||
                "Failed to place order. Please try again."
            );
        } finally {
            setPlacingOrder(false);
        }
    };

    return (
        <div className="checkout-page">
            <nav className="navbar">
                <div
                    className="logo"
                    onClick={() => navigate("/")}
                    style={{ cursor: "pointer" }}
                >
                    ðŸ‘¨â€ðŸ³ <span>Foodie</span>
                </div>

                <div className="nav-links">
                    <span onClick={() => navigate("/")}>ðŸ  Home</span>
                    <span onClick={() => navigate("/")}>ðŸ´ Restaurants</span>
                    <span>ðŸ·ï¸ Offers</span>
                    <span onClick={() => navigate("/cart")}>ðŸ›’ Cart</span>
                    <span onClick={() => navigate("/orders")}>ðŸ“¦ Orders</span>
                </div>
            </nav>

            <main className="checkout-container">
                <div className="checkout-title">
                    <div>
                        <h1>Checkout ðŸ’³</h1>
                        <p>Complete your order securely.</p>
                    </div>
                    <span>ðŸ”’ Secure Checkout</span>
                </div>

                {cartItems.length === 0 ? (
                    <div className="checkout-empty">
                        <div className="checkout-empty-icon">ðŸ›’</div>
                        <h2>Your cart is empty</h2>
                        <p>Add some delicious food before checking out.</p>
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                        >
                            Browse Food
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handlePlaceOrder}>
                        <div className="checkout-layout">
                            <div className="checkout-form">
                                <div className="checkout-card">
                                    <div className="checkout-card-title">
                                        <div className="checkout-icon">ðŸ“</div>
                                        <div>
                                            <h2>Delivery Address</h2>
                                            <p>Where should we deliver your food?</p>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={address.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            autoComplete="name"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={address.phone}
                                            onChange={handlePhoneChange}
                                            placeholder="Enter 10-digit phone number"
                                            maxLength={10}
                                            inputMode="numeric"
                                            autoComplete="tel"
                                            required
                                        />
                                        <small style={{ color: "#777", fontSize: "11px" }}>
                                            {address.phone.length}/10 digits
                                        </small>
                                    </div>

                                    <div className="form-group">
                                        <label>Address</label>
                                        <textarea
                                            name="address"
                                            value={address.address}
                                            onChange={handleChange}
                                            placeholder="House no, street, area..."
                                            rows={4}
                                            autoComplete="street-address"
                                            required
                                        />
                                    </div>

                                    <div className="checkout-row">
                                        <div className="form-group">
                                            <label>City</label>
                                            <input
                                                type="text"
                                                name="city"
                                                value={address.city}
                                                onChange={handleChange}
                                                placeholder="Enter city"
                                                autoComplete="address-level2"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Pincode</label>
                                            <input
                                                type="text"
                                                name="pincode"
                                                value={address.pincode}
                                                onChange={handlePincodeChange}
                                                placeholder="6-digit pincode"
                                                maxLength={6}
                                                inputMode="numeric"
                                                autoComplete="postal-code"
                                                required
                                            />
                                            <small style={{ color: "#777", fontSize: "11px" }}>
                                                {address.pincode.length}/6 digits
                                            </small>
                                        </div>
                                    </div>
                                </div>

                                <div className="checkout-card">
                                    <div className="checkout-card-title">
                                        <div className="checkout-icon">ðŸ’³</div>
                                        <div>
                                            <h2>Payment Method</h2>
                                            <p>Select how you want to pay</p>
                                        </div>
                                    </div>

                                    <label
                                        className={`payment-option ${
                                            paymentMethod === "cod" ? "selected" : ""
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="cod"
                                            checked={paymentMethod === "cod"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                        <div>
                                            <strong>ðŸ’µ Cash on Delivery</strong>
                                            <small>Pay when your order arrives</small>
                                        </div>
                                    </label>

                                    <label
                                        className={`payment-option ${
                                            paymentMethod === "card" ? "selected" : ""
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="card"
                                            checked={paymentMethod === "card"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                        <div>
                                            <strong>ðŸ’³ Credit / Debit Card</strong>
                                            <small>Visa, Mastercard and more</small>
                                        </div>
                                    </label>

                                    <label
                                        className={`payment-option ${
                                            paymentMethod === "upi" ? "selected" : ""
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="upi"
                                            checked={paymentMethod === "upi"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                        <div>
                                            <strong>ðŸ“± UPI</strong>
                                            <small>Google Pay, PhonePe, Paytm</small>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <aside className="checkout-summary">
                                <h2>Order Summary</h2>

                                <div className="checkout-items">
                                    {cartItems.map((item, index) => (
                                        <div
                                            className="checkout-item"
                                            key={item.id || item._id || `${item.name}-${index}`}
                                        >
                                            <img src={item.image} alt={item.name} />

                                            <div>
                                                <h4>{item.name}</h4>
                                                <span>Ã— {item.quantity}</span>
                                            </div>

                                            <strong>
                                                â‚¹{Number(item.price) * Number(item.quantity)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <hr />

                                <div className="checkout-summary-row">
                                    <span>Subtotal</span>
                                    <span>â‚¹{subtotal.toFixed(2)}</span>
                                </div>

                                <div className="checkout-summary-row">
                                    <span>Delivery Fee</span>
                                    <span>â‚¹{deliveryFee.toFixed(2)}</span>
                                </div>

                                {discount > 0 && (
                                    <div className="checkout-summary-row checkout-discount">
                                        <span>Discount</span>
                                        <span>-â‚¹{discount.toFixed(2)}</span>
                                    </div>
                                )}

                                <hr />

                                <div className="checkout-total">
                                    <span>Total</span>
                                    <strong>â‚¹{total.toFixed(2)}</strong>
                                </div>

                                <button
                                    type="submit"
                                    className="place-order-button"
                                    disabled={placingOrder}
                                >
                                    {placingOrder ? "Placing Order..." : "Place Order â†’"}
                                </button>

                                <button
                                    type="button"
                                    className="back-cart-button"
                                    onClick={() => navigate("/cart")}
                                >
                                    â† Back to Cart
                                </button>

                                <div className="checkout-security">
                                    ðŸ”’ Your payment information is secure
                                </div>
                            </aside>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}

export default Checkout;


