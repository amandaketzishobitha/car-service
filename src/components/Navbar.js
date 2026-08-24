import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.jpeg"; // make sure logo.jpeg is in src/assets/
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const goToSection = (section) => (event) => {
    event.preventDefault();
    setMenuOpen(false);
    navigate(`/#${section}`);
  };

  return (
    <nav className="navbar">
      {/* Logo Section */}
      <div className="logo-container">
        <img src={logo} alt="PitStopX Logo" className="logo-img" />
        <span className="logo-text">PitStopX</span>
      </div>

      {/* Hamburger Icon */}
      <div 
        className="menu-toggle" 
        onClick={() => setMenuOpen(!menuOpen)}
      >
        &#9776; {/* 3 lines */}
      </div>

      {/* Nav Links */}
      <ul className={`nav-links ${menuOpen ? "active" : ""}`}>
        <li><a href="/#home" onClick={goToSection("home")}>Home</a></li>
        <li><a href="/#about" onClick={goToSection("about")}>About</a></li>
        <li><a href="/#services" onClick={goToSection("services")}>Service</a></li>
        <li><a href="/#reviews" onClick={goToSection("reviews")}>Review</a></li>
        <li><a href="/#contact" onClick={goToSection("contact")}>Contact</a></li>
        <li><Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link></li>
        {user ? (
          <li><button className="nav-auth-button" onClick={handleLogout}>Logout</button></li>
        ) : (
          <>
            <li><Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link></li>
            <li><Link to="/signup" onClick={() => setMenuOpen(false)}>Sign Up</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
