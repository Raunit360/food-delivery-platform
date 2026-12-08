
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const endpoint = isLogin
                ? (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/auth/login"
                : (import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://localhost:5000")) + "/api/auth/register";

            const requestBody = isLogin
                ? { email: email.trim().toLowerCase(), password }
                : {
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password
                };

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    (isLogin ? "Login failed" : "Registration failed")
                );
            }

            // Registration successful
            if (!isLogin) {
                alert("Registration successful! Please log in.");

                setIsLogin(true);
                setName("");
                setPassword("");
                return;
            }

            // Validate the login response before saving credentials
            if (!data.token) {
                throw new Error(
                    "Login succeeded, but the server did not return a token."
                );
            }

            // Save authentication token
            localStorage.setItem("token", data.token);

            // Save user details and normalize the user ID
            if (data.user) {
                const loggedInUser = {
                    ...data.user,
                    _id: data.user._id || data.user.id
                };

                localStorage.setItem(
                    "user",
                    JSON.stringify(loggedInUser)
                );
            } else {
                localStorage.removeItem("user");
            }

            // Confirm the token was stored
            if (!localStorage.getItem("token")) {
                throw new Error(
                    "Could not save the login token. Please try again."
                );
            }

            alert("Login successful!");
            navigate("/");
        } catch (error) {
            console.error("Authentication error:", error);
            alert(error.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            {/* Left side: Login/Register form */}
            <div className="auth-form-section">
                <div className="auth-form">
                    <div className="foodie-logo">
                        ðŸ‘¨â€ðŸ³ <span>Foodie</span>
                    </div>

                    <h1>
                        {isLogin ? "Welcome Back!" : "Create Account"}
                    </h1>

                    <p className="auth-subtitle">
                        {isLogin
                            ? "Login to continue ordering your favorite food."
                            : "Create your Foodie account and start ordering."}
                    </p>

                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="input-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="auth-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : isLogin
                                    ? "Login"
                                    : "Create Account"}
                        </button>
                    </form>

                    <div className="or-divider">
                        <span>OR</span>
                    </div>

                    <button
                        type="button"
                        className="google-button"
                        onClick={() =>
                            alert("Google login will be added later.")
                        }
                    >
                        <span>G</span>
                        Continue with Google
                    </button>

                    <p className="switch-text">
                        {isLogin
                            ? "Don't have an account?"
                            : "Already have an account?"}
                        {" "}
                        <button
                            type="button"
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setName("");
                                setEmail("");
                                setPassword("");
                            }}
                        >
                            {isLogin ? "Create Account" : "Login"}
                        </button>
                    </p>
                </div>
            </div>

            {/* Right side: Food image */}
            <div className="auth-image-section">
                <div className="image-overlay">
                    <div className="image-content">
                        <h2>
                            Delicious food,
                            <br />
                            delivered to you.
                        </h2>

                        <p>
                            Discover amazing restaurants, order your
                            favorite meals, and enjoy delicious food
                            from the comfort of your home.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;


