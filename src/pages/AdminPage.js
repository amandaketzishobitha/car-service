// AdminPage.js
import React, { useEffect, useState } from "react";
import AdminPanel from "../components/AdminPanel";
import AdminLogin from "../components/AdminLogin";
import { authenticatedRequest, useAuth } from "../context/AuthContext";

function AdminPage() {
  const { user, authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "admin") {
      setLoading(false);
      return;
    }

    Promise.all([
      authenticatedRequest("/admin/bookings"),
      authenticatedRequest("/admin/contact-messages"),
      authenticatedRequest("/admin/reviews"),
    ])
      .then(([bookingData, contactData, reviewData]) => {
        setBookings(bookingData.bookings);
        setContactMessages(contactData.messages);
        setReviews(reviewData.reviews);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  return (
    <div className="admin-page">
      {authLoading && <p className="admin-status">Checking admin access...</p>}
      {!authLoading && (!user || user.role !== "admin") && <AdminLogin />}
      {loading && user?.role === "admin" && <p className="admin-status">Loading admin data...</p>}
      {error && user?.role === "admin" && <p className="admin-status" role="alert">{error}</p>}
      {!loading && !error && user?.role === "admin" && (
        <AdminPanel
          bookings={bookings}
          reviews={reviews}
          contactMessages={contactMessages}
          onBookingUpdated={(updatedBooking) => setBookings((currentBookings) => currentBookings.map((booking) => (
            booking._id === updatedBooking._id ? updatedBooking : booking
          )))}
          onContactMessageDeleted={(messageId) => setContactMessages((currentMessages) => currentMessages.filter((message) => message._id !== messageId))}
          onReviewUpdated={(updatedReview) => setReviews((currentReviews) => currentReviews.map((review) => (
            review._id === updatedReview._id ? updatedReview : review
          )))}
          onReviewDeleted={(reviewId) => setReviews((currentReviews) => currentReviews.filter((review) => review._id !== reviewId))}
        />
      )}
    </div>
  );
}

export default AdminPage;
