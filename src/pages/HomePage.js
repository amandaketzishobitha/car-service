import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { authenticatedRequest } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";
import Hero from "../components/Hero";
import BookingModal from "../components/BookingModal";
import AboutPage from "./AboutPage";
import ServicesPage from "./ServicesPage";
import ReviewPage from "./ReviewPage";
import ContactPage from "./ContactPage";

function HomePage() {
  const [bookings, setBookings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const { user, authLoading } = useAuth();
  const { pathname, hash, state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading || !user) {
      setBookings([]);
      setBookingsLoading(false);
      return;
    }

    setBookingsLoading(true);
    setBookingsError("");
    authenticatedRequest("/bookings/my")
      .then(({ bookings: currentBookings }) => setBookings(currentBookings))
      .catch((error) => setBookingsError(error.message))
      .finally(() => setBookingsLoading(false));
  }, [authLoading, user]);

  const createBooking = async (booking) => {
    const { booking: savedBooking } = await authenticatedRequest("/bookings", {
      method: "POST",
      body: JSON.stringify(booking),
    });
    setBookings((currentBookings) => [savedBooking, ...currentBookings]);
    return savedBooking;
  };

  const requestBooking = () => {
    if (user) {
      setIsModalOpen(true);
      return;
    }

    navigate("/login", {
      state: { bookingReturnTo: `${pathname}${hash}` },
    });
  };

  useEffect(() => {
    if (authLoading || !user || !state?.openBooking) return;

    setIsModalOpen(true);
    navigate(`${pathname}${hash}`, { replace: true, state: null });
  }, [authLoading, hash, navigate, pathname, state, user]);

  useEffect(() => {
    const routeSections = {
      "/": "home",
      "/about": "about",
      "/services": "services",
      "/review": "reviews",
      "/contact": "contact",
    };
    const sectionId = hash ? hash.slice(1) : routeSections[pathname] || "home";

    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [hash, pathname]);

  return (
    <>
      <div id="home">
        <Hero onBookingRequested={requestBooking} />
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBookingCreated={createBooking}
        bookings={bookings}
      />

      {/* Show Bookings */}
      <div style={{ padding: "20px" }}>
        <h2>My Bookings</h2>
        {!user && !authLoading && <p>Please log in to view your bookings.</p>}
        {bookingsLoading && <p>Loading bookings...</p>}
        {bookingsError && <p role="alert">{bookingsError}</p>}
        {user && !bookingsLoading && !bookingsError && bookings.length === 0 && (
          <p>No bookings yet.</p>
        )}
        {user && !bookingsLoading && !bookingsError && bookings.length > 0 && (
          <ul>
            {bookings.map((booking) => (
              <li key={booking._id} style={{ marginBottom: "10px" }}>
                {booking.name} – {booking.carBrand} {booking.carModel} – Booking Date: {booking.deliveryDate} – Return Date: {booking.returnDate || "-"} – Payment Method: {booking.paymentMethod} – Full Payment: ₹{booking.fullPayment ?? booking.advance} – Amount Paid: ₹{booking.amountPaid ?? booking.advance} – Payment Status: {booking.paymentStatus || "Paid"} – Booking Status: <span className={`booking-status booking-status-${(booking.bookingStatus || "Pending").toLowerCase().replaceAll(" ", "-")}`}>{booking.bookingStatus || "Pending"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div id="about">
        <AboutPage onBookingRequested={requestBooking} />
      </div>
      <div id="services">
        <ServicesPage onBookingRequested={requestBooking} />
      </div>
      <div id="reviews">
        <ReviewPage />
      </div>
      <div id="contact">
        <ContactPage onBookingRequested={requestBooking} />
      </div>
    </>
  );
}

export default HomePage;
