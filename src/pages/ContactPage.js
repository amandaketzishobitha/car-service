import React, { useState } from "react";
import { authenticatedRequest, publicRequest, useAuth } from "../context/AuthContext";

function ContactPage({ onBookingRequested }) {
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const { user } = useAuth();

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setMessageSent(false);
    setMessageError("");
    setIsSending(true);

    try {
      const request = user ? authenticatedRequest : publicRequest;
      await request("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
        }),
      });
      setMessageSent(true);
      form.reset();
    } catch (error) {
      setMessageError(error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="contact-page">
      {/* Hero */}
      <section className="contact-hero">
        <div className="contact-overlay"></div>
        <div className="contact-content">
          <h1>Contact PitStopX</h1>
          <p className="lead">
            Have questions or want to book your car service? Reach out to us and we'll take care of the rest.
          </p>
          <button onClick={onBookingRequested} className="btn-primary">
            Book a Service
          </button>
        </div>
      </section>

      {/* Contact Info */}
      <section className="contact-info">
        <div className="info-card">
          <h3>Location</h3>
          <p>PitStopX, Tirunelveli, Tamil Nadu, India</p>
        </div>
        <div className="info-card">
          <h3>Phone</h3>
          <p>+91 1234567890</p>
        </div>
        <div className="info-card">
          <h3>Email</h3>
          <p>pitstopx@gmail.com</p>
        </div>
      </section>

      {/* Google Map */}
      <section className="contact-map">
        <iframe
          title="FXEC Map"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3910.127734269187!2d77.505005174808!3d8.724464393905814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b05d7cc76b245a5%3A0x36f37d4b8179ff1c!2sFrancis%20Xavier%20Engineering%20College!5e0!3m2!1sen!2sin!4v1695982940000!5m2!1sen!2sin"
          width="100%"
          height="400"
          style={{ border: 0, borderRadius: "10px" }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </section>

      {/* Contact Form */}
      <section className="contact-form-section">
        <h2>Send Us a Message</h2>
        <form className="contact-form" onSubmit={handleContactSubmit}>
          <input type="text" name="name" placeholder="Your Name" required />
          <input type="email" name="email" placeholder="Your Email" required />
          <textarea name="message" placeholder="Your Message" rows="5" required />
          <button type="submit" className="btn-primary" disabled={isSending}>
            {isSending ? "Sending..." : "Send Message"}
          </button>
          {messageSent && <p role="status">Thank you. We will get back to you shortly.</p>}
          {messageError && <p role="alert">{messageError}</p>}
        </form>
      </section>

    </main>
  );
}

export default ContactPage;
