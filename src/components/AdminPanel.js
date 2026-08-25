// AdminPanel.js
import React, { useEffect, useState } from "react";
import "../index.css";
import { authenticatedRequest } from "../context/AuthContext";

const BOOKING_STATUSES = ["Pending", "Confirmed", "Vehicle Received", "Service in Progress", "Ready for Pickup", "Completed", "Cancelled"];
const BOOKING_STATUS_FILTERS = {
  All: null,
  Pending: "Pending",
  Confirmed: "Confirmed",
  "In Progress": "Service in Progress",
  Completed: "Completed",
  Cancelled: "Cancelled",
};

function bookingPaymentValues(booking) {
  const isCash = booking.paymentMethod?.toLowerCase() === "cash";
  const fullPayment = booking.fullPayment ?? booking.advance ?? 0;
  return {
    returnDate: booking.returnDate || "",
    fullPayment,
    amountPaid: booking.amountPaid ?? (isCash ? 0 : fullPayment),
    bookingStatus: booking.bookingStatus || "Pending",
  };
}

function BookingRow({ booking, onBookingUpdated }) {
  const [values, setValues] = useState(() => bookingPaymentValues(booking));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setValues(bookingPaymentValues(booking)), [booking]);
  const paymentStatus = Number(values.amountPaid) === Number(values.fullPayment) ? "Paid" : "Pending";

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const { booking: updatedBooking } = await authenticatedRequest(`/admin/bookings/${booking._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          returnDate: values.returnDate,
          fullPayment: Number(values.fullPayment),
          amountPaid: Number(values.amountPaid),
          bookingStatus: values.bookingStatus,
        }),
      });
      onBookingUpdated(updatedBooking);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr>
      <td>{booking.name}</td>
      <td>{booking.mobile}</td>
      <td>{booking.carBrand}</td>
      <td>{booking.carModel}</td>
      <td>{booking.serviceType === "Other" ? booking.otherService : booking.serviceType}</td>
      <td>
        <select aria-label={`Booking status for ${booking.name}`} value={values.bookingStatus} onChange={(event) => setValues({ ...values, bookingStatus: event.target.value })}>
          {BOOKING_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </td>
      <td>{booking.deliveryDate}</td>
      <td><input aria-label={`Return date for ${booking.name}`} type="date" value={values.returnDate} onChange={(event) => setValues({ ...values, returnDate: event.target.value })} /></td>
      <td>{booking.paymentMethod || "-"}</td>
      <td>₹{values.fullPayment} <input aria-label={`Full payment for ${booking.name}`} type="number" min="0" step="0.01" value={values.fullPayment} onChange={(event) => setValues({ ...values, fullPayment: event.target.value })} /></td>
      <td><input aria-label={`Amount paid for ${booking.name}`} type="number" min="0" step="0.01" value={values.amountPaid} onChange={(event) => setValues({ ...values, amountPaid: event.target.value })} /></td>
      <td>{paymentStatus.toUpperCase()}</td>
      <td>
        <button type="button" className="btn-outline" onClick={save} disabled={saving || !booking._id}>
          {saving ? "Saving..." : "Save"}
        </button>
        {error && <small role="alert">{error}</small>}
      </td>
    </tr>
  );
}

function AdminPanel({ bookings = [], reviews = [], contactMessages = [], onReviewDeleted, onReviewUpdated = () => {}, onBookingUpdated = () => {}, onContactMessageDeleted = () => {} }) {
  const [contactDeleteError, setContactDeleteError] = useState("");
  const [reviewModerationError, setReviewModerationError] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");

  const filteredBookings = bookings.filter((booking) => {
    const searchTerm = bookingSearch.trim().toLowerCase();
    const vehicle = `${booking.carBrand || ""} ${booking.carModel || ""}`.toLowerCase();
    const matchesSearch = !searchTerm || [
      booking.name,
      booking.userId?.email,
      vehicle,
      booking._id,
    ].some((value) => String(value || "").toLowerCase().includes(searchTerm));
    const matchesBookingStatus = !BOOKING_STATUS_FILTERS[bookingStatusFilter]
      || (booking.bookingStatus || "Pending") === BOOKING_STATUS_FILTERS[bookingStatusFilter];
    const matchesPaymentStatus = paymentStatusFilter === "All"
      || booking.paymentStatus === paymentStatusFilter;

    return matchesSearch && matchesBookingStatus && matchesPaymentStatus;
  });

  const statistics = {
    totalBookings: bookings.length,
    pendingPayments: bookings.filter((booking) => booking.paymentStatus === "Pending").length,
    completedBookings: bookings.filter((booking) => booking.bookingStatus === "Completed").length,
    contactMessages: contactMessages.length,
  };
  const deleteReview = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;
    await authenticatedRequest(`/admin/reviews/${reviewId}`, { method: "DELETE" });
    onReviewDeleted(reviewId);
  };

  const deleteContactMessage = async (messageId) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;

    setContactDeleteError("");
    try {
      await authenticatedRequest(`/admin/contact-messages/${messageId}`, { method: "DELETE" });
      onContactMessageDeleted(messageId);
    } catch (requestError) {
      setContactDeleteError(requestError.message);
    }
  };

  const updateReviewVisibility = async (review) => {
    setReviewModerationError("");
    try {
      const { review: updatedReview } = await authenticatedRequest(`/admin/reviews/${review._id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ isVisible: review.isVisible === false }),
      });
      onReviewUpdated(updatedReview);
    } catch (requestError) {
      setReviewModerationError(requestError.message);
    }
  };

  return (
    <div className="admin-panel">
      <h2>Admin Panel</h2>

      <section className="admin-section admin-statistics">
        <h3>Dashboard Statistics</h3>
        <div className="admin-statistics-grid">
          <p>Total Bookings: <strong>{statistics.totalBookings}</strong></p>
          <p>Pending Payments: <strong>{statistics.pendingPayments}</strong></p>
          <p>Completed Bookings: <strong>{statistics.completedBookings}</strong></p>
          <p>Contact Messages: <strong>{statistics.contactMessages}</strong></p>
        </div>
      </section>

      {/* Customer Bookings */}
      <section className="admin-section">
        <h3>Customer Bookings</h3>
        <div className="admin-booking-tools">
          <input
            type="search"
            placeholder="Search bookings..."
            value={bookingSearch}
            onChange={(event) => setBookingSearch(event.target.value)}
          />
          <select aria-label="Filter by booking status" value={bookingStatusFilter} onChange={(event) => setBookingStatusFilter(event.target.value)}>
            {Object.keys(BOOKING_STATUS_FILTERS).map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <select aria-label="Filter by payment status" value={paymentStatusFilter} onChange={(event) => setPaymentStatusFilter(event.target.value)}>
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
        {bookings.length === 0 ? (
          <p className="no-data">No bookings yet.</p>
        ) : filteredBookings.length === 0 ? (
          <p className="no-data">No bookings match the current filters.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  {[
                    "Name",
                    "Mobile",
                    "Car Brand",
                    "Car Model",
                    "Service Type",
                    "Booking Status",
                    "Booking Date",
                    "Return Date",
                    "Payment Method",
                    "Full Payment",
                    "Amount Paid",
                    "Payment Status",
                    "Update",
                  ].map((head, idx) => (
                    <th key={idx}>{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking, index) => <BookingRow key={booking._id || index} booking={booking} onBookingUpdated={onBookingUpdated} />)}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h3>Contact Messages</h3>
        {contactMessages.length === 0 ? (
          <p className="no-data">No contact messages yet.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Date</th>
                  <th>User ID</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {contactMessages.map((contactMessage) => (
                  <tr key={contactMessage._id}>
                    <td>{contactMessage.name}</td>
                    <td>{contactMessage.email}</td>
                    <td>{contactMessage.message}</td>
                    <td>{new Date(contactMessage.createdAt).toLocaleString()}</td>
                    <td>{contactMessage.userId || "Public"}</td>
                    <td><button type="button" className="btn-outline" onClick={() => deleteContactMessage(contactMessage._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {contactDeleteError && <p role="alert">{contactDeleteError}</p>}
          </div>
        )}
      </section>

      {/* Customer Reviews */}
      <section className="admin-section">
        <h3>Customer Reviews</h3>
        {reviews.length === 0 ? (
          <p className="no-data">No reviews yet.</p>
        ) : (
          <ul className="reviews-list">
            {reviews.map((r, idx) => (
              <li key={r._id || idx} className="review-card">
                <div className="review-header">
                  <strong>{r.userId?.name || r.customerName}:</strong>
                  <span className="review-stars">
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </span>
                </div>
                <small>{r.userId?.email || r.customerEmail}</small>
                <p>{r.text}</p>
                {r.bookingId && <small>Booking: {r.bookingId.carBrand} {r.bookingId.carModel} ({r.bookingId.deliveryDate})</small>}
                <small>Submitted: {new Date(r.createdAt).toLocaleString()} | Updated: {new Date(r.updatedAt).toLocaleString()}</small>
                <small>Status: {r.isVisible === false ? "Hidden" : "Visible"}</small>
                <button type="button" className="btn-outline" onClick={() => updateReviewVisibility(r)}>
                  {r.isVisible === false ? "Show" : "Hide"}
                </button>
                <button type="button" className="btn-outline" onClick={() => deleteReview(r._id)}>
                  Delete Review
                </button>
              </li>
            ))}
          </ul>
        )}
        {reviewModerationError && <p role="alert">{reviewModerationError}</p>}
      </section>
    </div>
  );
}

export default AdminPanel;
