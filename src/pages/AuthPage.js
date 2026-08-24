import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const isSignup = location.pathname === "/signup";
  const bookingReturnTo = location.state?.bookingReturnTo;
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      if (isSignup) {
        await register(formData.name, formData.email, formData.password);
        navigate("/login", { replace: true, state: { registered: true, bookingReturnTo } });
      } else {
        await login(formData.email, formData.password);
        navigate(bookingReturnTo || "/", {
          replace: true,
          state: bookingReturnTo ? { openBooking: true } : null,
        });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-page auth-page">
      <div className="admin-login">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>{isSignup ? "Create Your Account" : "Customer Login"}</h2>
          {location.state?.registered && !isSignup && (
            <p className="auth-success">Account created. Please log in.</p>
          )}
          {error && <p className="auth-error">{error}</p>}

          {isSignup && (
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            minLength="6"
            required
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>

          <p className="auth-switch">
            {isSignup ? "Already have an account? " : "Need an account? "}
            <Link
              to={isSignup ? "/login" : "/signup"}
              state={bookingReturnTo ? { bookingReturnTo } : null}
            >
              {isSignup ? "Login" : "Sign Up"}
            </Link>
          </p>
          {message && <p>{message}</p>}
        </form>
      </div>
    </main>
  );
}

export default AuthPage;
