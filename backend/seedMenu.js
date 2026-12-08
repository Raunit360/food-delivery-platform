require("dotenv").config();
const connectDB = require("./config/db");
const Restaurant = require("./models/Restaurant");
const Food = require("./models/Food");

const menuItems = [
    // Pizza
    {
        name: "Margherita Pizza",
        description: "Classic wood-fired crust topped with fresh mozzarella, tangy tomato sauce, and basil.",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
        price: 249,
        category: "Pizza",
        isVeg: true,
        isAvailable: true,
        rating: 4.5
    },
    {
        name: "Farmhouse Veg Pizza",
        description: "Loaded with bell peppers, sweet corn, mushrooms, onions, and melted mozzarella.",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
        price: 319,
        category: "Pizza",
        isVeg: true,
        isAvailable: true,
        rating: 4.6
    },

    // Burger
    {
        name: "Crispy Veg Cheese Burger",
        description: "Golden crispy vegetable patty with melted cheddar, lettuce, tomato, and house mayo.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
        price: 149,
        category: "Burger",
        isVeg: true,
        isAvailable: true,
        rating: 4.4
    },
    {
        name: "Grilled Chicken Burger",
        description: "Juicy spiced grilled chicken fillet with caramelized onions and smoky chipotle sauce.",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
        price: 219,
        category: "Burger",
        isVeg: false,
        isAvailable: true,
        rating: 4.6
    },

    // Chinese
    {
        name: "Veg Hakka Noodles",
        description: "Wok-tossed noodles with crunchy cabbage, carrots, capsicum, and authentic soy seasoning.",
        image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80",
        price: 180,
        category: "Chinese",
        isVeg: true,
        isAvailable: true,
        rating: 4.3
    },
    {
        name: "Chilli Paneer Dry",
        description: "Crispy paneer cubes tossed with bell peppers, garlic, and spicy Indo-Chinese sauce.",
        image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
        price: 230,
        category: "Chinese",
        isVeg: true,
        isAvailable: true,
        rating: 4.5
    },

    // Veg Biryani
    {
        name: "Veg Hyderabadi Biryani",
        description: "Fragrant basmati rice slow-cooked with saffron, mixed vegetables, mint, and royal spices.",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
        price: 199,
        category: "Biryani",
        isVeg: true,
        isAvailable: true,
        rating: 4.6
    },
    {
        name: "Paneer Dum Biryani",
        description: "Aromatic dum biryani layered with marinated soft paneer cubes and caramelized onions.",
        image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80",
        price: 240,
        category: "Biryani",
        isVeg: true,
        isAvailable: true,
        rating: 4.7
    },

    // Desserts
    {
        name: "Chocolate Lava Cake",
        description: "Warm rich chocolate cake with a gooey molten chocolate center.",
        image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=80",
        price: 129,
        category: "Desserts",
        isVeg: true,
        isAvailable: true,
        rating: 4.8
    },
    {
        name: "Gulab Jamun (2 pcs)",
        description: "Soft khoya dumplings soaked in warm cardamom and rose-scented sugar syrup.",
        image: "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80",
        price: 99,
        category: "Desserts",
        isVeg: true,
        isAvailable: true,
        rating: 4.7
    },

    // Drinks
    {
        name: "Classic Cold Coffee",
        description: "Chilled creamy espresso blended with milk and topped with chocolate drizzle.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
        price: 119,
        category: "Drinks",
        isVeg: true,
        isAvailable: true,
        rating: 4.5
    },
    {
        name: "Fresh Mint Mojito",
        description: "Refreshing sparkling cooler with crushed mint leaves, lemon, and chilled soda.",
        image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=600&q=80",
        price: 109,
        category: "Drinks",
        isVeg: true,
        isAvailable: true,
        rating: 4.4
    }
];

const pickRestaurant = (restaurants, category) => {
    const keyword = category.toLowerCase();
    const matched = restaurants.find((r) =>
        `${r.name || ""} ${r.cuisine || ""}`.toLowerCase().includes(keyword)
    );
    return matched || restaurants[0];
};

const seedMenu = async () => {
    try {
        await connectDB();

        const restaurants = await Restaurant.find();
        if (restaurants.length === 0) {
            console.error("No restaurants found in database. Please add a restaurant first.");
            process.exit(1);
        }

        let addedCount = 0;

        for (const item of menuItems) {
            const exists = await Food.findOne({ name: item.name });
            if (exists) {
                console.log(`Skipped (already exists): ${item.name}`);
                continue;
            }

            const targetRestaurant = pickRestaurant(restaurants, item.category);
            await Food.create({
                ...item,
                restaurant: targetRestaurant._id
            });

            addedCount++;
            console.log(`Added: ${item.name} (${item.category}) -> ${targetRestaurant.name}`);
        }

        console.log(`\nDone! Added ${addedCount} new menu items.`);
        process.exit(0);
    } catch (error) {
        console.error("Seed menu error:", error);
        process.exit(1);
    }
};

seedMenu();