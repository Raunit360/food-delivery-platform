import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Cart() {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);

    // =========================
    // LOAD CART
    // =========================

    useEffect(() => {
        try {
            const savedCart =
                JSON.parse(localStorage.getItem("cart")) || [];
            setCartItems(Array.isArray(savedCart) ? savedCart : []);
        } catch {
            setCartItems([]);
        }
    }, []);

    // =========================
    // UPDATE CART
    // =========================

    const updateCart = (updatedItems) => {
        setCartItems(updatedItems);

        localStorage.setItem(
            "cart",
            JSON.stringify(updatedItems)
        );
    };

    // =========================
    // INCREASE QUANTITY
    // =========================

    const increaseQuantity = (id) => {
        const updatedItems = cartItems.map((item) =>
            item.id === id
                ? {
                      ...item,
                      quantity: item.quantity + 1
                  }
                : item
        );

        updateCart(updatedItems);
    };

    // =========================
    // DECREASE QUANTITY
    // =========================

    const decreaseQuantity = (id) => {
        const updatedItems = cartItems
            .map((item) =>
                item.id === id
                    ? {
                          ...item,
                          quantity: item.quantity - 1
                      }
                    : item
            )
            .filter((item) => item.quantity > 0);

        updateCart(updatedItems);
    };

    // =========================
    // REMOVE ITEM
    // =========================

    const removeItem = (id) => {
        const updatedItems = cartItems.filter(
            (item) => item.id !== id
        );

        updateCart(updatedItems);
    };

    // =========================
    // CALCULATE TOTALS
    // =========================

    const subtotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const deliveryFee = subtotal > 0 ? 40 : 0;

    const discount = subtotal >= 500 ? 50 : 0;

    const total = subtotal + deliveryFee - discount;

    const totalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <div className="cart-page">
            <Navbar />

            {/* =========================
                CART CONTAINER
            ========================= */}

            <main className="cart-container">
                {/* TITLE */}

                <div className="cart-title">
                    <div>
                        <h1>Your Cart</h1>
                        <p>
                            Review your delicious items before checkout.
                        </p>
                    </div>

                    {cartItems.length > 0 && (
                        <span className="cart-item-count">
                            {totalItems} items
                        </span>
                    )}
                </div>

                {/* =========================
                    EMPTY CART
                ========================= */}

                {cartItems.length === 0 ? (
                    <div className="empty-cart">
                        <div className="empty-cart-icon">🛒</div>

                        <h2>Your cart is empty</h2>

                        <p>
                            Looks like you haven't added anything yet.
                        </p>

                        <button onClick={() => navigate("/")}>
                            Browse Restaurants
                        </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                        {/* =========================
                            LEFT SIDE
                        ========================= */}

                        <div className="cart-items-section">
                            <div className="cart-section-header">
                                <h2>Your Items</h2>
                                <span>{totalItems} items</span>
                            </div>

                            {/* CART ITEMS */}

                            {cartItems.map((item) => (
                                <div className="cart-item" key={item.id}>
                                    {/* IMAGE */}

                                    <div className="cart-item-image">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                        />
                                    </div>

                                    {/* ITEM INFORMATION */}

                                    <div className="cart-item-info">
                                        <h3>{item.name}</h3>
                                        <p>₹{item.price} per item</p>

                                        <button
                                            className="remove-button"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    {/* QUANTITY */}

                                    <div className="quantity-controls">
                                        <button
                                            onClick={() =>
                                                decreaseQuantity(item.id)
                                            }
                                        >
                                            −
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() =>
                                                increaseQuantity(item.id)
                                            }
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* ITEM TOTAL */}

                                    <strong className="item-total">
                                        ₹{item.price * item.quantity}
                                    </strong>
                                </div>
                            ))}

                            {/* CONTINUE SHOPPING */}

                            <button
                                className="continue-shopping"
                                onClick={() => navigate("/")}
                            >
                                ← Continue Shopping
                            </button>
                        </div>

                        {/* =========================
                            RIGHT SIDE (ORDER SUMMARY)
                        ========================= */}

                        <aside className="order-summary">
                            <h2>Order Summary</h2>

                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>₹{subtotal}</span>
                            </div>

                            <div className="summary-row">
                                <span>Delivery Fee</span>
                                <span>₹{deliveryFee}</span>
                            </div>

                            {discount > 0 && (
                                <div className="summary-row summary-discount">
                                    <span>Discount</span>
                                    <span>-₹{discount}</span>
                                </div>
                            )}

                            <div className="offer-box">
                                <span>🏷️</span>
                                <div>
                                    <strong>Special Offer</strong>
                                    <small>
                                        Get ₹50 off on orders above ₹500
                                    </small>
                                </div>
                            </div>

                            <hr />

                            {/* TOTAL */}

                            <div className="summary-total">
                                <span>Total</span>
                                <strong>₹{total}</strong>
                            </div>

                            {/* CHECKOUT BUTTON */}

                            <button
                                className="checkout-button"
                                onClick={() => navigate("/checkout")}
                            >
                                Proceed to Checkout →
                            </button>

                            {/* SECURITY */}

                            <div className="secure-payment">
                                🔒 Secure & safe payment
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Cart;