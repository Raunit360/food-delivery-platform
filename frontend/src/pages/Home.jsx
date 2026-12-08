import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

const HomeIcon = () => (
    <NavIcon>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9 21v-6h6v6" />
    </NavIcon>
);

const RestaurantIcon = () => (
    <NavIcon>
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3v7" />
    </NavIcon>
);

const OffersIcon = () => (
    <NavIcon>
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
    </NavIcon>
);

const CartIcon = () => (
    <NavIcon>
        <circle cx="8" cy="20" r="1.5" />
        <circle cx="19" cy="20" r="1.5" />
        <path d="M2.5 3h2.5l2.4 12.2a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22.5 7H6" />
    </NavIcon>
);

const OrdersIcon = () => (
    <NavIcon>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="M3.3 7 12 12l8.7-5" />
        <path d="M12 22V12" />
    </NavIcon>
);

const UserIcon = () => (
    <NavIcon>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c1.6-3.6 4.7-5.5 8-5.5s6.4 1.9 8 5.5" />
    </NavIcon>
);

const LogoutIcon = () => (
    <NavIcon>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </NavIcon>
);

const navLinkStyle = {
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px"
};

function Home() {
    const navigate = useNavigate();

    const [restaurants, setRestaurants] = useState([]);
    const [foods, setFoods] = useState([]);
    const [restaurantsLoading, setRestaurantsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const storedUser = localStorage.getItem("user");
            return storedUser ? JSON.parse(storedUser) : null;
        } catch {
            return null;
        }
    });

    const isLoggedIn = Boolean(localStorage.getItem("token") || currentUser);

    const categories = [
        {
            name: "Pizza",
            image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80"
        },
        {
            name: "Burger",
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
        },
        {
            name: "Biryani",
            image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80"
        },
        {
            name: "Chinese",
            image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=500&q=80"
        },
        {
            name: "Desserts",
            image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=500&q=80"
        },
        {
            name: "Drinks",
            image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
        }
    ];

    // Fetch restaurants and foods
    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                setRestaurantsLoading(true);

                const restaurantResponse = await fetch(
                    (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/restaurants"
                );

                if (!restaurantResponse.ok) {
                    throw new Error("Failed to load restaurants");
                }

                const restaurantData = await restaurantResponse.json();

                const restaurantList = Array.isArray(restaurantData)
                    ? restaurantData
                    : Array.isArray(restaurantData.restaurants)
                        ? restaurantData.restaurants
                        : [];

                setRestaurants(restaurantList);

                const foodResponse = await fetch(
                    (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/foods"
                );

                if (foodResponse.ok) {
                    const foodData = await foodResponse.json();

                    const foodList = Array.isArray(foodData)
                        ? foodData
                        : Array.isArray(foodData.foods)
                            ? foodData.foods
                            : [];

                    setFoods(foodList);
                } else {
                    setFoods([]);
                }
            } catch (error) {
                console.error("Home page loading error:", error);
                setRestaurants([]);
                setFoods([]);
            } finally {
                setRestaurantsLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    // Open restaurant menu
    const openRestaurant = (restaurant) => {
        if (!restaurant || !restaurant.name) {
            console.error("Restaurant data is missing:", restaurant);
            return;
        }

        const restaurantPath = `/restaurant/${encodeURIComponent(
            restaurant.name
        )}`;

        navigate(restaurantPath);
    };

    // Find restaurant associated with a food item
    const getFoodRestaurant = (food) => {
        const foodRestaurant = food.restaurant;

        const restaurantId =
            typeof foodRestaurant === "object"
                ? foodRestaurant?._id || foodRestaurant?.id
                : foodRestaurant;

        const restaurantName =
            food.restaurantName ||
            (typeof foodRestaurant === "object"
                ? foodRestaurant?.name
                : "");

        return restaurants.find((restaurant) => {
            const matchesId =
                restaurantId &&
                String(restaurant._id) === String(restaurantId);

            const matchesName =
                restaurantName &&
                restaurant.name?.toLowerCase() ===
                    String(restaurantName).toLowerCase();

            return matchesId || matchesName;
        });
    };

    // Search restaurants and food
    const query = searchQuery.trim().toLowerCase();

    const filteredRestaurants = restaurants.filter((restaurant) =>
        `${restaurant.name || ""} ${restaurant.cuisine || ""}`
            .toLowerCase()
            .includes(query)
    );

    const filteredFoods = foods.filter((food) => {
        const searchableText =
            `${food.name || ""} ${food.category || ""} ${food.description || ""}`
                .toLowerCase();

        return food.isAvailable !== false && searchableText.includes(query);
    });

    // Scroll to restaurants
    const scrollToRestaurants = () => {
        document.getElementById("restaurants")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("latestOrder");
        setCurrentUser(null);
        navigate("/login");
    };

    return (
        <div className="home-page">
            {/* NAVBAR */}
            <nav className="navbar">
                <div
                    className="logo"
                    onClick={() => navigate("/")}
                    style={{ cursor: "pointer" }}
                >
                    ðŸ‘¨â€ðŸ³ <span>Foodie</span>
                </div>

                <div className="nav-links">
                    <span onClick={() => navigate("/")} style={navLinkStyle}>
                        <HomeIcon /> Home
                    </span>

                    <span onClick={scrollToRestaurants} style={navLinkStyle}>
                        <RestaurantIcon /> Restaurants
                    </span>

                    <span
                        onClick={() =>
                            document.getElementById("offers")?.scrollIntoView({
                                behavior: "smooth"
                            })
                        }
                        style={navLinkStyle}
                    >
                        <OffersIcon /> Offers
                    </span>

                    <span onClick={() => navigate("/cart")} style={navLinkStyle}>
                        <CartIcon /> Cart
                    </span>

                    <span onClick={() => navigate("/orders")} style={navLinkStyle}>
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

            {/* HERO */}
            <section className="hero-section">
                <div className="hero-content">
                    <div className="hero-text">
                        <p className="hero-small-text">
                            ðŸ½ï¸ Delicious food is waiting
                        </p>

                        <h1>
                            Your favorite food,
                            <br />
                            <span>delivered to you.</span>
                        </h1>

                        <p className="hero-description">
                            Order delicious meals from the best restaurants
                            around you and enjoy fast doorstep delivery.
                        </p>

                        <div className="hero-buttons">
                            <button
                                className="primary-button"
                                onClick={scrollToRestaurants}
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "8px"
                                }}
                            >
                                <RestaurantIcon /> Order Now
                            </button>

                            <button
                                className="secondary-button"
                                onClick={() => navigate("/orders")}
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "8px"
                                }}
                            >
                                <OrdersIcon /> My Orders
                            </button>
                        </div>
                    </div>

                    <div className="hero-image">
                        <img
                            src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85"
                            alt="Delicious food"
                        />
                    </div>
                </div>
            </section>

            {/* SEARCH */}
            <section
                style={{
                    maxWidth: "850px",
                    margin: "0 auto",
                    padding: "25px 20px"
                }}
            >
                <h2 style={{ textAlign: "center", marginBottom: "15px" }}>
                    Find your favourite food ðŸ•
                </h2>

                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search restaurants, biryani, pizza, burgers..."
                    aria-label="Search restaurants and food"
                    style={{
                        width: "100%",
                        padding: "16px 20px",
                        border: "1px solid #ddd",
                        borderRadius: "12px",
                        fontSize: "16px",
                        boxSizing: "border-box"
                    }}
                />

                {query && (
                    <div
                        style={{
                            marginTop: "20px",
                            padding: "18px",
                            background: "#fff",
                            borderRadius: "12px",
                            boxShadow: "0 4px 18px rgba(0,0,0,0.07)"
                        }}
                    >
                        <h3>Restaurants</h3>

                        {filteredRestaurants.length > 0 ? (
                            filteredRestaurants.map((restaurant) => (
                                <div
                                    key={restaurant._id}
                                    onClick={() => openRestaurant(restaurant)}
                                    style={{
                                        padding: "12px 0",
                                        borderBottom: "1px solid #eee",
                                        cursor: "pointer"
                                    }}
                                >
                                    <strong>ðŸ´ {restaurant.name}</strong>
                                    <p style={{ color: "#777", margin: "5px 0" }}>
                                        {restaurant.cuisine}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p>No matching restaurants.</p>
                        )}

                        <h3 style={{ marginTop: "22px" }}>Food Items</h3>

                        {filteredFoods.length > 0 ? (
                            filteredFoods.map((food) => {
                                const restaurant = getFoodRestaurant(food);

                                return (
                                    <div
                                        key={food._id}
                                        onClick={() => {
                                            if (restaurant) {
                                                openRestaurant(restaurant);
                                            } else {
                                                console.warn(
                                                    "Could not match food to restaurant:",
                                                    food
                                                );
                                                alert(
                                                    "Restaurant details are missing for this food item."
                                                );
                                            }
                                        }}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "14px",
                                            padding: "12px 0",
                                            borderBottom: "1px solid #eee",
                                            cursor: "pointer"
                                        }}
                                    >
                                        {food.image ? (
                                            <img
                                                src={food.image}
                                                alt={food.name}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                                style={{
                                                    width: "65px",
                                                    height: "65px",
                                                    objectFit: "cover",
                                                    borderRadius: "10px"
                                                }}
                                            />
                                        ) : (
                                            <div
                                                style={{
                                                    width: "65px",
                                                    height: "65px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    background: "#f5f5f5",
                                                    borderRadius: "10px",
                                                    fontSize: "28px"
                                                }}
                                            >
                                                ðŸ½ï¸
                                            </div>
                                        )}

                                        <div>
                                            <strong>{food.name}</strong>
                                            <p style={{ margin: "5px 0" }}>
                                                â‚¹{food.price}
                                            </p>
                                            <small style={{ color: "#777" }}>
                                                {restaurant?.name || "View restaurant"}
                                            </small>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p>No matching available food items.</p>
                        )}
                    </div>
                )}
            </section>

            {/* CATEGORIES */}
            <section className="categories-section">
                <div className="section-heading">
                    <h2>What's on your mind?</h2>
                    <p>Explore food by category</p>
                </div>

                <div className="categories">
                    {categories.map((category) => (
                        <button
                            key={category.name}
                            type="button"
                            className="category-card"
                            onClick={() => setSearchQuery(category.name)}
                            style={{
                                border: "none",
                                background: "transparent",
                                cursor: "pointer"
                            }}
                        >
                            <img src={category.image} alt={category.name} />
                            <h3>{category.name}</h3>
                        </button>
                    ))}
                </div>
            </section>

            {/* RESTAURANTS */}
            <section id="restaurants" className="restaurants-section">
                <div className="section-heading">
                    <h2>Restaurants near you</h2>
                    <p>Choose a restaurant and discover something delicious</p>
                </div>

                {restaurantsLoading ? (
                    <p>Loading restaurants...</p>
                ) : restaurants.length > 0 ? (
                    <div className="restaurants">
                        {restaurants.map((restaurant) => (
                            <button
                                key={restaurant._id}
                                type="button"
                                className="restaurant-card"
                                onClick={() => openRestaurant(restaurant)}
                            >
                                {restaurant.image && (
                                    <img src={restaurant.image} alt={restaurant.name} />
                                )}
                                <h3>{restaurant.name}</h3>
                                <p>{restaurant.cuisine}</p>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p>No restaurants are available right now.</p>
                )}
            </section>
        </div>
    );
}

export default Home;

