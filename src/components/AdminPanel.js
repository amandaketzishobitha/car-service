// AdminPanel.js
import React from "react";
import "../index.css";
import { authenticatedRequest } from "../context/AuthContext";

function AdminPanel({ bookings = [], reviews = [], contactMessages = [], onReviewDeleted }) {
  const deleteReview = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;
    await authenticatedRequest(`/admin/reviews/${reviewId}`, { method: "DELETE" });
    onReviewDeleted(reviewId);
  };

  return (
    <div className="admin-panel">
      <h2>Admin Panel</h2>

      {/* Customer Bookings */}
      <section className="admin-section">
        <h3>Customer Bookings</h3>
        {bookings.length === 0 ? (
          <p className="no-data">No bookings yet.</p>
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
                    "Booking Date",
                    "Return Date",
                    "Payment Method",
                    "Advance Paid",
                  ].map((head, idx) => (
                    <th key={idx}>{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, idx) => (
                  <tr key={idx}>
                    <td>{b.name}</td>
                    <td>{b.mobile}</td>
                    <td>{b.carBrand}</td>
                    <td>{b.carModel}</td>
                    <td>{b.serviceType === "Other" ? b.otherService : b.serviceType}</td>
                    <td>{b.deliveryDate}</td>
                    <td>{b.returnDate || "-"}</td>
                    <td>{b.paymentMethod || "-"}</td>
                    <td>{b.advance ? `₹${b.advance}` : "-"}</td>
                  </tr>
                ))}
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
                  </tr>
                ))}
              </tbody>
            </table>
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
                <button type="button" className="btn-outline" onClick={() => deleteReview(r._id)}>
                  Delete Review
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default AdminPanel;
