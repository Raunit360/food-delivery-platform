import { useEffect, useState } from "react";

function AdminFoods() {
    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        image: "",
        price: "",
        category: "",
        restaurant: "",
        isVeg: true,
        isAvailable: true,
        rating: 4
    });

    const getAuthHeaders = (includeJson = false) => {
        const token = localStorage.getItem("token");
        const headers = {
            Authorization: `Bearer ${token || ""}`
        };

        if (includeJson) {
            headers["Content-Type"] = "application/json";
        }

        return headers;
    };

    // =========================
    // FETCH FOODS
    // =========================

    const fetchFoods = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/foods"
            );

            const data = await response.json();

            if (Array.isArray(data)) {
                setFoods(data);
            } else {
                setFoods([]);
            }
        } catch (error) {
            console.error(
                "Error fetching foods:",
                error
            );

            setFoods([]);
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // FETCH RESTAURANTS
    // =========================

    const fetchRestaurants = async () => {
        try {
            const response = await fetch(
                (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/restaurants"
            );

            const data = await response.json();

            if (Array.isArray(data)) {
                setRestaurants(data);
            } else if (
                Array.isArray(data.restaurants)
            ) {
                setRestaurants(data.restaurants);
            } else {
                setRestaurants([]);
            }
        } catch (error) {
            console.error(
                "Error fetching restaurants:",
                error
            );

            setRestaurants([]);
        }
    };

    // =========================
    // INITIAL LOAD
    // =========================

    useEffect(() => {
        fetchFoods();
        fetchRestaurants();
    }, []);

    // =========================
    // HANDLE INPUT
    // =========================

    const handleChange = (e) => {
        const {
            name,
            value,
            type,
            checked
        } = e.target;

        setFormData({
            ...formData,
            [name]:
                type === "checkbox"
                    ? checked
                    : value
        });
    };

    // =========================
    // RESET FORM
    // =========================

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            image: "",
            price: "",
            category: "",
            restaurant:
                restaurants.length > 0
                    ? restaurants[0]._id
                    : "",
            isVeg: true,
            isAvailable: true,
            rating: 4
        });
    };

    // =========================
    // ADD FOOD
    // =========================

    const handleAdd = () => {
        setEditingId(null);

        resetForm();

        setShowForm(true);
    };

    // =========================
    // EDIT FOOD
    // =========================

    const handleEdit = (food) => {
        setEditingId(food._id);

        setFormData({
            name: food.name || "",
            description:
                food.description || "",
            image: food.image || "",
            price: food.price ?? "",
            category:
                food.category || "",
            restaurant:
                food.restaurant?._id ||
                food.restaurant ||
                "",
            isVeg:
                food.isVeg !== undefined
                    ? food.isVeg
                    : true,
            isAvailable:
                food.isAvailable !== undefined
                    ? food.isAvailable
                    : true,
            rating:
                food.rating !== undefined
                    ? food.rating
                    : 4
        });

        setShowForm(true);
    };

    // =========================
    // SAVE FOOD
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please log in as admin first.");
            return;
        }

        if (!formData.restaurant) {
            alert(
                "Please select a restaurant."
            );

            return;
        }

        try {
            const url = editingId
                ? `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/foods/${editingId}`
                : (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/foods";

            const method = editingId
                ? "PUT"
                : "POST";

            const response = await fetch(
                url,
                {
                    method,
                    headers: getAuthHeaders(true),
                    body: JSON.stringify({
                        ...formData,
                        price: Number(
                            formData.price
                        ),
                        rating: Number(
                            formData.rating
                        )
                    })
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                alert(
                    data.message ||
                        "Something went wrong"
                );

                return;
            }

            alert(
                editingId
                    ? "Food updated successfully!"
                    : "Food added successfully!"
            );

            setShowForm(false);
            setEditingId(null);

            resetForm();

            fetchFoods();
        } catch (error) {
            console.error(
                "Save food error:",
                error
            );

            alert("Server error");
        }
    };

    // =========================
    // DELETE FOOD
    // =========================

    const handleDelete = async (id) => {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please log in as admin first.");
            return;
        }

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this food item?"
            );

        if (!confirmDelete) {
            return;
        }

        try {
            const response =
                await fetch(
                    `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/foods/${id}`,
                    {
                        method: "DELETE",
                        headers: getAuthHeaders()
                    }
                );

            const data =
                await response.json();

            if (!response.ok) {
                alert(
                    data.message ||
                        "Delete failed"
                );

                return;
            }

            alert(
                "Food deleted successfully!"
            );

            fetchFoods();
        } catch (error) {
            console.error(
                "Delete food error:",
                error
            );

            alert("Server error");
        }
    };

    // =========================
    // CLOSE FORM
    // =========================

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        resetForm();
    };

    // =========================
    // GET RESTAURANT NAME
    // =========================

    const getRestaurantName = (
        restaurant
    ) => {
        if (!restaurant) {
            return "Unknown Restaurant";
        }

        if (
            typeof restaurant ===
            "object"
        ) {
            return (
                restaurant.name ||
                "Unknown Restaurant"
            );
        }

        const found =
            restaurants.find(
                (item) =>
                    item._id ===
                    restaurant
            );

        return found
            ? found.name
            : "Unknown Restaurant";
    };

    // =========================
    // JSX
    // =========================

    return (
        <div className="admin-foods-page">

            {/* =========================
                HEADER
            ========================= */}

            <div className="admin-foods-header">

                <div>
                    <h1>
                        Food Management
                    </h1>

                    <p>
                        Add, edit and manage
                        food items
                    </p>
                </div>

                <div className="admin-food-actions">

                    <button
                        className="admin-refresh-button"
                        onClick={fetchFoods}
                    >
                        â†» Refresh
                    </button>

                    <button
                        className="admin-add-food-button"
                        onClick={handleAdd}
                    >
                        + Add Food
                    </button>

                </div>

            </div>

            {/* =========================
                ADD / EDIT FORM
            ========================= */}

            {showForm && (
                <div className="admin-food-form-card">

                    <div className="admin-food-form-header">

                        <h2>
                            {editingId
                                ? "Edit Food"
                                : "Add Food"}
                        </h2>

                        <button
                            className="admin-close-button"
                            onClick={closeForm}
                        >
                            Ã—
                        </button>

                    </div>

                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="admin-food-form-grid">

                            {/* FOOD NAME */}

                            <div className="admin-form-group">

                                <label>
                                    Food Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={
                                        formData.name
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Chicken Biryani"
                                    required
                                />

                            </div>

                            {/* RESTAURANT */}

                            <div className="admin-form-group">

                                <label>
                                    Restaurant
                                </label>

                                <select
                                    name="restaurant"
                                    value={
                                        formData.restaurant
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                >

                                    <option value="">
                                        Select Restaurant
                                    </option>

                                    {restaurants.map(
                                        (
                                            restaurant
                                        ) => (
                                            <option
                                                key={
                                                    restaurant._id
                                                }
                                                value={
                                                    restaurant._id
                                                }
                                            >
                                                {
                                                    restaurant.name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            {/* CATEGORY */}

                            <div className="admin-form-group">

                                <label>
                                    Category
                                </label>

                                <input
                                    type="text"
                                    name="category"
                                    value={
                                        formData.category
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Biryani, Pizza, Burger"
                                    required
                                />

                            </div>

                            {/* PRICE */}

                            <div className="admin-form-group">

                                <label>
                                    Price
                                </label>

                                <input
                                    type="number"
                                    name="price"
                                    value={
                                        formData.price
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="220"
                                    min="0"
                                    required
                                />

                            </div>

                            {/* RATING */}

                            <div className="admin-form-group">

                                <label>
                                    Rating
                                </label>

                                <input
                                    type="number"
                                    name="rating"
                                    value={
                                        formData.rating
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    min="0"
                                    max="5"
                                    step="0.1"
                                />

                            </div>

                            {/* IMAGE */}

                            <div className="admin-form-group">

                                <label>
                                    Image URL
                                </label>

                                <input
                                    type="text"
                                    name="image"
                                    value={
                                        formData.image
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="https://..."
                                />

                            </div>

                        </div>

                        {/* DESCRIPTION */}

                        <div className="admin-form-group">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={
                                    formData.description
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Enter food description"
                                rows="4"
                            />

                        </div>

                        {/* OPTIONS */}

                        <div className="admin-food-options">

                            <label className="admin-food-checkbox">

                                <input
                                    type="checkbox"
                                    name="isVeg"
                                    checked={
                                        formData.isVeg
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                                <span>
                                    Vegetarian
                                </span>

                            </label>

                            <label className="admin-food-checkbox">

                                <input
                                    type="checkbox"
                                    name="isAvailable"
                                    checked={
                                        formData.isAvailable
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                                <span>
                                    Available
                                </span>

                            </label>

                        </div>

                        {/* FORM BUTTONS */}

                        <div className="admin-form-buttons">

                            <button
                                type="button"
                                className="admin-cancel-button"
                                onClick={
                                    closeForm
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="admin-save-button"
                            >
                                {editingId
                                    ? "Update Food"
                                    : "Add Food"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* =========================
                FOOD LIST
            ========================= */}

            <div className="admin-foods-section">

                <div className="admin-food-section-title">

                    <h2>
                        Food Items ({foods.length})
                    </h2>

                </div>

                {/* LOADING */}

                {loading ? (

                    <div className="admin-food-message">
                        Loading food items...
                    </div>

                ) : foods.length === 0 ? (

                    <div className="admin-food-message">
                        No food items found.
                    </div>

                ) : (

                    <div className="admin-food-grid">

                        {Array.isArray(foods) &&
                            foods.map(
                                (food) => (

                                    <div
                                        className="admin-food-card"
                                        key={
                                            food._id
                                        }
                                    >

                                        {/* IMAGE */}

                                        <div className="admin-food-image">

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

                                                <div className="admin-no-food-image">
                                                    ðŸ½ï¸
                                                </div>

                                            )}

                                            {/* VEG BADGE */}

                                            <span
                                                className={
                                                    food.isVeg
                                                        ? "admin-veg-badge"
                                                        : "admin-nonveg-badge"
                                                }
                                            >
                                                {food.isVeg
                                                    ? "VEG"
                                                    : "NON-VEG"}
                                            </span>

                                        </div>

                                        {/* CONTENT */}

                                        <div className="admin-food-content">

                                            <div className="admin-food-title-row">

                                                <h3>
                                                    {
                                                        food.name
                                                    }
                                                </h3>

                                                <span
                                                    className={
                                                        food.isAvailable
                                                            ? "admin-food-available"
                                                            : "admin-food-unavailable"
                                                    }
                                                >
                                                    {food.isAvailable
                                                        ? "Available"
                                                        : "Unavailable"}
                                                </span>

                                            </div>

                                            <p className="admin-food-category">
                                                {
                                                    food.category
                                                }
                                            </p>

                                            <p className="admin-food-restaurant">
                                                ðŸª{" "}
                                                {getRestaurantName(
                                                    food.restaurant
                                                )}
                                            </p>

                                            <p className="admin-food-description">
                                                {
                                                    food.description
                                                }
                                            </p>

                                            <div className="admin-food-info">

                                                <span className="admin-food-price">
                                                    â‚¹
                                                    {
                                                        food.price
                                                    }
                                                </span>

                                                <span>
                                                    â­{" "}
                                                    {
                                                        food.rating
                                                    }
                                                </span>

                                            </div>

                                            {/* ACTIONS */}

                                            <div className="admin-food-card-actions">

                                                <button
                                                    className="admin-edit-button"
                                                    onClick={() =>
                                                        handleEdit(
                                                            food
                                                        )
                                                    }
                                                >
                                                    âœï¸ Edit
                                                </button>

                                                <button
                                                    className="admin-delete-button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            food._id
                                                        )
                                                    }
                                                >
                                                    ðŸ—‘ï¸ Delete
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
    );
}

export default AdminFoods;

