import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const NavIcon = ({ children }) => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
        aria-hidden="true"
    >
        {children}
    </svg>
);

export const HomeIcon = () => (
    <NavIcon>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9 21v-6h6v6" />
    </NavIcon>
);

export const RestaurantIcon = () => (
    <NavIcon>
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3v7" />
    </NavIcon>
);

export const OffersIcon = () => (
    <NavIcon>
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
    </NavIcon>
);

export const CartIcon = () => (
    <NavIcon>
        <circle cx="8" cy="20" r="1.5" />
        <circle cx="19" cy="20" r="1.5" />
        <path d="M2.5 3h2.5l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22.5 7H6" />
    </NavIcon>
);

export const OrdersIcon = () => (
    <NavIcon>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="M3.3 7 12 12l8.7-5" />
        <path d="M12 22V12" />
    </NavIcon>
);

export const UserIcon = () => (
    <NavIcon>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c1.6-3.6 4.7-5.5 8-5.5s6.4 1.9 8 5.5" />
    </NavIcon>
);

export const LogoutIcon = () => (
    <NavIcon>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </NavIcon>
);

function Navbar({ onRestaurantsClick }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const storedUser = localStorage.getItem("user");
            return storedUser ? JSON.parse(storedUser) : null;
        } catch {
            return null;
        }
    });

    const isLoggedIn = Boolean(localStorage.getItem("token") || currentUser);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("latestOrder");
        setCurrentUser(null);
        navigate("/login");
    };

    const handleRestaurants = () => {
        if (onRestaurantsClick) {
            onRestaurantsClick();
        } else {
            navigate("/");
        }
    };

    const getLinkStyle = (path) => {
        const isActive = location.pathname === path;
        return {
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            backgroundColor: isActive ? "#fff1e8" : undefined,
            color: isActive ? "#e85d04" : undefined
        };
    };

    return (
        <nav className="navbar">
            <div
                className="logo"
                onClick={() => navigate("/")}
                style={{ cursor: "pointer" }}
            >
                👨‍🍳 <span>Foodie</span>
            </div>

            <div className="nav-links">
                <span onClick={() => navigate("/")} style={getLinkStyle("/")}>
                    <HomeIcon /> Home
                </span>

                <span
                    onClick={handleRestaurants}
                    style={getLinkStyle("/restaurants")}
                >
                    <RestaurantIcon /> Restaurants
                </span>

                <span
                    onClick={() => {
                        const el = document.getElementById("offers");
                        if (el) {
                            el.scrollIntoView({ behavior: "smooth" });
                        } else {
                            navigate("/");
                        }
                    }}
                    style={getLinkStyle("/offers")}
                >
                    <OffersIcon /> Offers
                </span>

                <span
                    onClick={() => navigate("/cart")}
                    style={getLinkStyle("/cart")}
                >
                    <CartIcon /> Cart
                </span>

                <span
                    onClick={() => navigate("/orders")}
                    style={getLinkStyle("/orders")}
                >
                    <OrdersIcon /> Orders
                </span>
            </div>

            <div
                className="profile-section"
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
            >
                {currentUser?.role === "admin" && (
                    <button
                        type="button"
                        onClick={() => navigate("/admin")}
                        style={{
                            padding: "8px 14px",
                            border: "1px solid #e85d04",
                            borderRadius: "999px",
                            background: "#fff",
                            color: "#e85d04",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        Admin
                    </button>
                )}

                {isLoggedIn ? (
                    <>
                        <button
                            type="button"
                            className="profile-button"
                            title={currentUser?.email || "Profile"}
                            aria-label="User Profile"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#e85d04"
                            }}
                            onClick={() => {
                                if (currentUser) {
                                    alert(
                                        `Logged in as ${currentUser.name}\n${currentUser.email}`
                                    );
                                }
                            }}
                        >
                            <UserIcon />
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                border: "none",
                                borderRadius: "999px",
                                background: "#e85d04",
                                color: "#fff",
                                fontWeight: "600",
                                cursor: "pointer"
                            }}
                        >
                            <LogoutIcon /> Logout
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "8px 18px",
                            border: "none",
                            borderRadius: "999px",
                            background: "#e85d04",
                            color: "#fff",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        <UserIcon /> Login
                    </button>
                )}
            </div>
        </nav>
    );
}

export default Navbar;