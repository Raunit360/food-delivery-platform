import { useEffect, useState } from "react";

function AdminRestaurants() {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        image: "",
        cuisine: "",
        location: "",
        rating: 4,
        deliveryTime: "30-40 min",
        deliveryFee: 40,
        isActive: true
    });

    // =========================
    // FETCH RESTAURANTS
    // =========================

    const fetchRestaurants = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/restaurants"
            );

            const data = await response.json();

            console.log("Restaurant API response:", data);

            // Handle both possible API response formats
            if (Array.isArray(data)) {
                setRestaurants(data);
            } else if (Array.isArray(data.restaurants)) {
                setRestaurants(data.restaurants);
            } else {
                console.error(
                    "Unexpected restaurant API response:",
                    data
                );

                setRestaurants([]);
            }
        } catch (error) {
            console.error(
                "Error fetching restaurants:",
                error
            );

            setRestaurants([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRestaurants();
    }, []);

    // =========================
    // HANDLE INPUT
    // =========================

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value
        });
    };

    // =========================
    // ADD RESTAURANT
    // =========================

    const handleAdd = () => {
        setEditingId(null);

        setFormData({
            name: "",
            description: "",
            image: "",
            cuisine: "",
            location: "",
            rating: 4,
            deliveryTime: "30-40 min",
            deliveryFee: 40,
            isActive: true
        });

        setShowForm(true);
    };

    // =========================
    // EDIT RESTAURANT
    // =========================

    const handleEdit = (restaurant) => {
        setEditingId(restaurant._id);

        setFormData({
            name: restaurant.name || "",
            description: restaurant.description || "",
            image: restaurant.image || "",
            cuisine: restaurant.cuisine || "",
            location: restaurant.location || "",
            rating: restaurant.rating ?? 4,
            deliveryTime:
                restaurant.deliveryTime || "30-40 min",
            deliveryFee:
                restaurant.deliveryFee ?? 40,
            isActive:
                restaurant.isActive !== undefined
                    ? restaurant.isActive
                    : true
        });

        setShowForm(true);
    };

    // =========================
    // SAVE RESTAURANT
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const url = editingId
                ? `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/restaurants/${editingId}`
                : (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/restaurants";

            const method = editingId ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...formData,
                    rating: Number(formData.rating),
                    deliveryFee: Number(formData.deliveryFee)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(
                    data.message ||
                        "Something went wrong"
                );

                return;
            }

            alert(
                editingId
                    ? "Restaurant updated successfully!"
                    : "Restaurant added successfully!"
            );

            setShowForm(false);
            setEditingId(null);

            fetchRestaurants();
        } catch (error) {
            console.error(
                "Error saving restaurant:",
                error
            );

            alert("Server error");
        }
    };

    // =========================
    // DELETE RESTAURANT
    // =========================

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this restaurant?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")}/api/restaurants/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(
                    data.message ||
                        "Delete failed"
                );

                return;
            }

            alert(
                "Restaurant deleted successfully!"
            );

            fetchRestaurants();
        } catch (error) {
            console.error(
                "Delete error:",
                error
            );

            alert("Server error");
        }
    };

    // =========================
    // CLOSE FORM
    // =========================

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
    };

    // =========================
    // JSX
    // =========================

    return (
        <div className="admin-restaurants-page">

            {/* =========================
                HEADER
            ========================= */}

            <div className="admin-restaurants-header">

                <div>
                    <h1>
                        Restaurant Management
                    </h1>

                    <p>
                        Add, edit and manage restaurants
                    </p>
                </div>

                <div className="admin-restaurant-actions">

                    <button
                        className="admin-refresh-button"
                        onClick={fetchRestaurants}
                    >
                        â†» Refresh
                    </button>

                    <button
                        className="admin-add-restaurant-button"
                        onClick={handleAdd}
                    >
                        + Add Restaurant
                    </button>

                </div>

            </div>

            {/* =========================
                ADD / EDIT FORM
            ========================= */}

            {showForm && (
                <div className="admin-restaurant-form-card">

                    <div className="admin-form-header">

                        <h2>
                            {editingId
                                ? "Edit Restaurant"
                                : "Add Restaurant"}
                        </h2>

                        <button
                            className="admin-close-button"
                            onClick={handleCloseForm}
                        >
                            Ã—
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-form-grid">

                            {/* Restaurant Name */}

                            <div className="admin-form-group">

                                <label>
                                    Restaurant Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter restaurant name"
                                    required
                                />

                            </div>

                            {/* Cuisine */}

                            <div className="admin-form-group">

                                <label>
                                    Cuisine
                                </label>

                                <input
                                    type="text"
                                    name="cuisine"
                                    value={formData.cuisine}
                                    onChange={handleChange}
                                    placeholder="Indian, Chinese"
                                />

                            </div>

                            {/* Location */}

                            <div className="admin-form-group">

                                <label>
                                    Location
                                </label>

                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Enter location"
                                />

                            </div>

                            {/* Delivery Time */}

                            <div className="admin-form-group">

                                <label>
                                    Delivery Time
                                </label>

                                <input
                                    type="text"
                                    name="deliveryTime"
                                    value={formData.deliveryTime}
                                    onChange={handleChange}
                                    placeholder="30-40 min"
                                />

                            </div>

                            {/* Rating */}

                            <div className="admin-form-group">

                                <label>
                                    Rating
                                </label>

                                <input
                                    type="number"
                                    name="rating"
                                    value={formData.rating}
                                    onChange={handleChange}
                                    min="0"
                                    max="5"
                                    step="0.1"
                                />

                            </div>

                            {/* Delivery Fee */}

                            <div className="admin-form-group">

                                <label>
                                    Delivery Fee
                                </label>

                                <input
                                    type="number"
                                    name="deliveryFee"
                                    value={formData.deliveryFee}
                                    onChange={handleChange}
                                    min="0"
                                />

                            </div>

                        </div>

                        {/* Description */}

                        <div className="admin-form-group">

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter restaurant description"
                                rows="4"
                            />

                        </div>

                        {/* Image URL */}

                        <div className="admin-form-group">

                            <label>
                                Image URL
                            </label>

                            <input
                                type="text"
                                name="image"
                                value={formData.image}
                                onChange={handleChange}
                                placeholder="https://..."
                            />

                        </div>

                        {/* Active */}

                        <div className="admin-form-checkbox">

                            <input
                                type="checkbox"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                id="isActive"
                            />

                            <label htmlFor="isActive">
                                Restaurant is active
                            </label>

                        </div>

                        {/* Form Buttons */}

                        <div className="admin-form-buttons">

                            <button
                                type="button"
                                className="admin-cancel-button"
                                onClick={handleCloseForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="admin-save-button"
                            >
                                {editingId
                                    ? "Update Restaurant"
                                    : "Add Restaurant"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* =========================
                RESTAURANT LIST
            ========================= */}

            <div className="admin-restaurants-section">

                <div className="admin-section-title">

                    <h2>
                        Restaurants ({restaurants.length})
                    </h2>

                </div>

                {/* Loading */}

                {loading ? (

                    <div className="admin-restaurants-message">
                        Loading restaurants...
                    </div>

                ) : restaurants.length === 0 ? (

                    /* No restaurants */

                    <div className="admin-restaurants-message">
                        No restaurants found.
                    </div>

                ) : (

                    /* Restaurant Cards */

                    <div className="admin-restaurants-grid">

                        {Array.isArray(restaurants) &&
                            restaurants.map(
                                (restaurant) => (

                                    <div
                                        className="admin-restaurant-card"
                                        key={restaurant._id}
                                    >

                                        {/* IMAGE */}

                                        <div className="admin-restaurant-image">

                                            {restaurant.image ? (

                                                <img
                                                    src={
                                                        restaurant.image
                                                    }
                                                    alt={
                                                        restaurant.name
                                                    }
                                                    onError={(e) => {
                                                        e.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                />

                                            ) : (

                                                <div className="admin-no-image">
                                                    ðŸ½ï¸
                                                </div>

                                            )}

                                        </div>

                                        {/* CONTENT */}

                                        <div className="admin-restaurant-content">

                                            {/* Top */}

                                            <div className="admin-restaurant-top">

                                                <h3>
                                                    {
                                                        restaurant.name
                                                    }
                                                </h3>

                                                <span
                                                    className={
                                                        restaurant.isActive
                                                            ? "admin-active-badge"
                                                            : "admin-inactive-badge"
                                                    }
                                                >
                                                    {restaurant.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>

                                            </div>

                                            {/* Cuisine */}

                                            <p className="admin-restaurant-cuisine">
                                                {
                                                    restaurant.cuisine
                                                }
                                            </p>

                                            {/* Location */}

                                            <p className="admin-restaurant-location">
                                                ðŸ“{" "}
                                                {
                                                    restaurant.location
                                                }
                                            </p>

                                            {/* Restaurant Info */}

                                            <div className="admin-restaurant-info">

                                                <span>
                                                    â­{" "}
                                                    {
                                                        restaurant.rating
                                                    }
                                                </span>

                                                <span>
                                                    ðŸ•’{" "}
                                                    {
                                                        restaurant.deliveryTime
                                                    }
                                                </span>

                                                <span>
                                                    â‚¹
                                                    {
                                                        restaurant.deliveryFee
                                                    }
                                                </span>

                                            </div>

                                            {/* Description */}

                                            <p className="admin-restaurant-description">
                                                {
                                                    restaurant.description
                                                }
                                            </p>

                                            {/* Actions */}

                                            <div className="admin-restaurant-card-actions">

                                                <button
                                                    className="admin-edit-button"
                                                    onClick={() =>
                                                        handleEdit(
                                                            restaurant
                                                        )
                                                    }
                                                >
                                                    âœï¸ Edit
                                                </button>

                                                <button
                                                    className="admin-delete-button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            restaurant._id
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

export default AdminRestaurants;

