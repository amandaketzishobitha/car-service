import React from "react";
import { Link } from "react-router-dom";

function ServicesPage({ onBookingRequested }) {

  const services = [
    { title: "General Maintenance", desc: "Regular servicing, oil changes, tire rotation, brake inspections — ensuring your luxury vehicle performs flawlessly.", icon: "🛠️" },
    { title: "Engine Diagnostics", desc: "Advanced computer diagnostics to identify and resolve engine performance issues before they become costly repairs.", icon: "⚙️" },
    { title: "Detailing & Cleaning", desc: "Premium interior and exterior detailing packages with ceramic coating, wax polish, and upholstery treatment.", icon: "🚘" },
    { title: "AC & Electrical", desc: "Air conditioning service, electrical wiring, battery testing and replacement for a smooth, cool ride.", icon: "❄️" },
    { title: "Luxury Car Specialist", desc: "Specialized technicians for BMW, Mercedes, Audi, Jaguar, Porsche, and other premium brands.", icon: "🏎️" },
  ];

  const offers = [
    { name: "First Service Discount", details: "Get 20% off on your first service booking with us." },
    { name: "Premium Package", details: "Full car detailing + oil change + brake check — Flat ₹6,999 only." },
    { name: "Loyalty Program", details: "Earn free services with every 5 bookings." },
    { name: "Seasonal AC Service", details: "Flat 30% off on AC checkup & gas refill this summer." },
  ];

  return (
    <main className="services-page">
      {/* Hero */}
      <section className="services-hero">
        <div className="services-overlay"></div>
        <div className="services-content">
          <h1>Our Services</h1>
          <p className="lead">
            From routine maintenance to specialized luxury repairs, PitStopX delivers precision and trust.
          </p>
          {/* Open modal instead of navigating */}
          <button onClick={onBookingRequested} className="btn-primary">
            Book Your Service
          </button>
        </div>
      </section>

      {/* Services Grid */}
      <section className="services-container">
        <h2>What We Offer</h2>
        <div className="services-grid">
          {services.map((s, idx) => (
            <div key={idx} className="service-card">
              <div className="service-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Offers */}
      <section className="offers-section">
        <h2>Current Offers</h2>
        <div className="offers-grid">
          {offers.map((offer, idx) => (
            <div key={idx} className="offer-card">
              <h4>{offer.name}</h4>
              <p>{offer.details}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="services-cta">
        <h3>Drive luxury. Drive safe. Drive with PitStopX.</h3>
        <div>
          <Link to="/contact" className="btn-outline">Contact Us</Link>
          <button onClick={onBookingRequested} className="btn-primary">
            Book Now
          </button>
        </div>
      </section>

    </main>
  );
}

export default ServicesPage;
