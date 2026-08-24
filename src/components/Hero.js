// Hero.js
import React from "react";

function Hero({ onBookingRequested }) {
  return (
    <section className="hero">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>Premium Car Care Services</h1>
        <p>Luxury-level servicing for Mercedes, BMW, Audi, and more.</p>
        <button onClick={onBookingRequested}>Book Now</button>
      </div>
    </section>
  );
}

export default Hero;
