import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function Restaurant() {
    const { restaurantName } = useParams();
    const navigate = useNavigate();

    const [restaurant, setRestaurant] = useState(null);
    const [foods, setFoods] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =========================
    // FETCH RESTAURANT + FOOD
    // =========================

    useEffect(() => {
        const fetchRestaurantData = async () => {
            try {
                setLoading(true);
                setError("");

                // Get all restaurants
                const restaurantResponse = await fetch(
                    (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/restaurants"
                );

                const restaurantData =
                    await restaurantResponse.json();

                let restaurants = [];

                if (Array.isArray(restaurantData)) {
                    restaurants = restaurantData;
                } else if (
                    Array.isArray(
                        restaurantData.restaurants
                    )
                ) {
                    restaurants =
                        restaurantData.restaurants;
                }

                // Find restaurant by URL name
                const foundRestaurant =
                    restaurants.find(
                        (item) =>
                            item.name.toLowerCase() ===
                            restaurantName.toLowerCase()
                    );

                if (!foundRestaurant) {
                    setError(
                        "Restaurant not found"
                    );
                    return;
                }

                setRestaurant(foundRestaurant);

                // Get foods for this restaurant
                const foodResponse = await fetch(
                    `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/foods/restaurant/${foundRestaurant._id}`
                );

                const foodData =
                    await foodResponse.json();

                if (Array.isArray(foodData)) {
                    // Only show available food
                    setFoods(
                        foodData.filter(
                            (food) =>
                                food.isAvailable !== false
                        )
                    );
                } else {
                    setFoods([]);
                }

            } catch (error) {
                console.error(
                    "Restaurant page error:",
                    error
                );

                setError(
                    "Unable to load restaurant"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurantData();
    }, [restaurantName]);

    // =========================
    // ADD TO CART
    // =========================

    const handleAddToCart = (food) => {
        const existingCart =
            JSON.parse(
                localStorage.getItem("cart")
            ) || [];

        const existingItem =
            existingCart.find(
                (item) =>
                    item.foodId === food._id
            );

        let updatedCart;

        if (existingItem) {
            updatedCart =
                existingCart.map(
                    (item) =>
                        item.foodId ===
                        food._id
                            ? {
                                  ...item,
                                  quantity:
                                      item.quantity +
                                      1
                              }
                            : item
                );
        } else {
            updatedCart = [
                ...existingCart,
                {
                    foodId: food._id,
                    name: food.name,
                    price: food.price,
                    image: food.image,
                    quantity: 1,
                    restaurant:
                        restaurant._id,
                    restaurantName:
                        restaurant.name
                }
            ];
        }

        localStorage.setItem(
            "cart",
            JSON.stringify(updatedCart)
        );

        alert(
            `${food.name} added to cart!`
        );
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="restaurant-page">
                <div className="restaurant-container">
                    <div className="restaurant-loading">
                        Loading restaurant...
                    </div>
                </div>
            </div>
        );
    }

    // =========================
    // ERROR
    // =========================

    if (error || !restaurant) {
        return (
            <div className="restaurant-page">
                <div className="restaurant-container">

                    <button
                        className="back-button"
                        onClick={() =>
                            navigate("/")
                        }
                    >
                        â† Back to Home
                    </button>

                    <div className="restaurant-error">
                        <div>ðŸ½ï¸</div>

                        <h2>
                            {error ||
                                "Restaurant not found"}
                        </h2>

                        <p>
                            The restaurant you are
                            looking for could not
                            be found.
                        </p>

                        <button
                            onClick={() =>
                                navigate("/")
                            }
                        >
                            Go to Home
                        </button>
                    </div>

                </div>
            </div>
        );
    }

    // =========================
    // PAGE
    // =========================

    return (
        <div className="restaurant-page">

            <div className="restaurant-container">

                {/* BACK */}

                <button
                    className="back-button"
                    onClick={() =>
                        navigate("/")
                    }
                >
                    â† Back to Restaurants
                </button>

                {/* =========================
                    RESTAURANT HEADER
                ========================= */}

                <div className="restaurant-header">

                    <div className="restaurant-header-info">

                        <div className="restaurant-icon">

                            {restaurant.image ? (
                                <img
                                    src={
                                        restaurant.image
                                    }
                                    alt={
                                        restaurant.name
                                    }
                                />
                            ) : (
                                "ðŸ½ï¸"
                            )}

                        </div>

                        <div>

                            <h1>
                                {restaurant.name}
                            </h1>

                            <p>
                                {
                                    restaurant.description
                                }
                            </p>

                            <div className="restaurant-meta">

                                <span>
                                    â­{" "}
                                    {
                                        restaurant.rating
                                    }
                                </span>

                                <span>
                                    ðŸ´{" "}
                                    {
                                        restaurant.cuisine
                                    }
                                </span>

                                <span>
                                    ðŸ•’{" "}
                                    {
                                        restaurant.deliveryTime
                                    }
                                </span>

                                <span>
                                    ðŸ›µ â‚¹
                                    {
                                        restaurant.deliveryFee
                                    } delivery
                                </span>

                            </div>

                        </div>

                    </div>

                    {/* OFFER */}

                    <div className="restaurant-offer">

                        <strong>
                            ðŸŽ‰ Special Offer
                        </strong>

                        <span>
                            Delicious food delivered
                            to your door
                        </span>

                    </div>

                </div>

                {/* =========================
                    MENU
                ========================= */}

                <div className="menu-section">

                    <div className="menu-heading">

                        <div>

                            <h2>
                                Menu
                            </h2>

                            <p>
                                Choose your favourite
                                food
                            </p>

                        </div>

                        <span className="menu-count">
                            {foods.length} items
                        </span>

                    </div>

                    {/* NO FOOD */}

                    {foods.length === 0 ? (

                        <div className="restaurant-empty-menu">

                            <div>
                                ðŸ½ï¸
                            </div>

                            <h3>
                                No food available
                            </h3>

                            <p>
                                This restaurant
                                doesn't have any
                                available food items
                                yet.
                            </p>

                        </div>

                    ) : (

                        <div className="menu-grid">

                            {foods.map(
                                (food) => (

                                    <div
                                        className="menu-card"
                                        key={
                                            food._id
                                        }
                                    >

                                        {/* IMAGE */}

                                        <div className="menu-image">

                                            {food.image ? (

                                                <img
                                                    src={
                                                        food.image
                                                    }
                                                    alt={
                                                        food.name
                                                    }
                                                    onError={(
                                                        e
                                                    ) => {
                                                        e.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                />

                                            ) : (

                                                <div className="menu-no-image">
                                                    ðŸ½ï¸
                                                </div>

                                            )}

                                            <span className="menu-rating">
                                                â­{" "}
                                                {
                                                    food.rating
                                                }
                                            </span>

                                            <span
                                                className={
                                                    food.isVeg
                                                        ? "menu-veg"
                                                        : "menu-nonveg"
                                                }
                                            >
                                                {food.isVeg
                                                    ? "VEG"
                                                    : "NON-VEG"}
                                            </span>

                                        </div>

                                        {/* INFO */}

                                        <div className="menu-info">

                                            <h3>
                                                {
                                                    food.name
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    food.description
                                                }
                                            </p>

                                            <div className="menu-category">
                                                {
                                                    food.category
                                                }
                                            </div>

                                            <div className="menu-bottom">

                                                <strong>
                                                    â‚¹
                                                    {
                                                        food.price
                                                    }
                                                </strong>

                                                <button
                                                    onClick={() =>
                                                        handleAddToCart(
                                                            food
                                                        )
                                                    }
                                                >
                                                    Add +
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

export default Restaurant;

