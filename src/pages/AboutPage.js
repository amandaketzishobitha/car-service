import React from "react";
import { Link } from "react-router-dom";

function AboutPage({ onBookingRequested }) {

  return (
    <main className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-overlay"></div>
        <div className="about-hero-content">
          <h1>About PitStopX</h1>
          <p className="lead">
            Premium car care dedicated to precision, luxury and trust — servicing
            Mercedes, BMW, Audi and other high-end brands.
          </p>
          <Link to="/contact" className="btn-primary">Contact Us</Link>
        </div>
      </section>

      {/* About details */}
      <section className="about-container">
        <div className="about-left">
          <h2>Who we are</h2>
          <p>
            PitStopX is a boutique car service provider focused on delivering
            factory-level care with a personal touch. We combine experienced
            technicians, OEM-grade parts, and meticulous attention to detail to
            bring your vehicle back to showroom condition.
          </p>

          <h3>Our Mission</h3>
          <p>
            Provide world-class maintenance and repair with transparency,
            speed, and the highest standards — ensuring every client drives away
            satisfied and safe.
          </p>

          <h3>Core Values</h3>
          <ul className="about-values">
            <li><strong>Precision</strong> — Every job done right, first time.</li>
            <li><strong>Integrity</strong> — Clear pricing and honest advice.</li>
            <li><strong>Craftsmanship</strong> — Skilled technicians & OEM parts.</li>
            <li><strong>Luxury</strong> — Respecting the premium nature of your vehicle.</li>
          </ul>
        </div>

        <aside className="about-right">
          <div className="about-card">
            <h4>Why choose us?</h4>
            <p>
              Specialist technicians, bespoke service plans, and a comfortable
              lounge while we care for your car. We aim for 5-star service on
              every visit.
            </p>
            <ul className="quick-features">
              <li>Complimentary diagnostics</li>
              <li>Genuine parts</li>
              <li>Pickup & delivery (on request)</li>
              <li>Express appointment slots</li>
            </ul>
            {/* Open Booking Modal */}
            <button
              onClick={onBookingRequested}
              className="btn-primary"
            >
              Book a Service
            </button>
          </div>

          <div className="team-block">
            <h4>Meet the Team</h4>
            <div className="team-grid">
              <div className="team-member">
                <div className="avatar">AA</div>
                <div>
                  <strong>Aravind</strong>
                  <div className="small">Head Technician</div>
                </div>
              </div>
              <div className="team-member">
                <div className="avatar">MJ</div>
                <div>
                  <strong>Mike</strong>
                  <div className="small">Service Advisor</div>
                </div>
              </div>
              <div className="team-member">
                <div className="avatar">SL</div>
                <div>
                  <strong>Sara</strong>
                  <div className="small">Customer Experience</div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* CTA Footer */}
      <section className="about-cta">
        <h3>Ready to experience premium car service?</h3>
        <div>
          <Link to="/" className="btn-outline">Back to Home</Link>
          <button
            onClick={onBookingRequested}
            className="btn-primary"
          >
            Book a Service
          </button>
        </div>
      </section>

    </main>
  );
}

export default AboutPage;
