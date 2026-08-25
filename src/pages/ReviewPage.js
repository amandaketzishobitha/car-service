import React, { useEffect, useState } from "react";
import { authenticatedRequest, publicRequest, useAuth } from "../context/AuthContext";

function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = () => {
    setLoading(true);
    publicRequest("/reviews")
      .then(({ reviews: currentReviews }) => setReviews(currentReviews))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0 || comment.trim() === "" || !user) return;

    setError("");
    try {
      const path = editingId ? `/reviews/${editingId}` : "/reviews";
      const method = editingId ? "PUT" : "POST";
      await authenticatedRequest(path, {
        method,
        body: JSON.stringify({ rating, text: comment }),
      });
      setEditingId(null);
      setRating(0);
      setHover(0);
      setComment("");
      loadReviews();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const beginEdit = (review) => {
    setEditingId(review._id);
    setRating(review.rating);
    setHover(review.rating);
    setComment(review.text);
  };

  const reviewCount = reviews.length;
  const averageRating = reviewCount
    ? reviews.reduce((total, review) => total + Number(review.rating), 0) / reviewCount
    : 0;
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((review) => Number(review.rating) === stars).length;
    return {
      stars,
      percentage: reviewCount ? Math.round((count / reviewCount) * 100) : 0,
    };
  });

  return (
    <main className="reviews-page">
      <section className="reviews-hero">
        <h1>Customer Reviews</h1>
        <p>Share your experience with PitStopX and read what others say.</p>
        {loading ? null : reviewCount === 0 ? (
          <p className="review-summary-empty">No reviews yet.</p>
        ) : (
          <div className="review-summary">
            <strong>★ {averageRating.toFixed(1)} / 5</strong>
            <span>Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}</span>
            <div className="rating-breakdown">
              {ratingBreakdown.map(({ stars, percentage }) => (
                <div key={stars}><span>{"★".repeat(stars)}{"☆".repeat(5 - stars)}</span><span>{percentage}%</span></div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Review Form */}
      <section className="review-form-section">
        <h2>Leave a Review</h2>
        {!user && <p>Log in and complete a booking to submit a review.</p>}
        {error && <p role="alert">{error}</p>}
        <form onSubmit={handleSubmit} className="review-form">
          {/* Star rating */}
          <div className="star-rating">
            {[...Array(5)].map((_, index) => {
              const value = index + 1;
              return (
                <span
                  key={index}
                  className={`star ${value <= (hover || rating) ? "filled" : ""}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHover(value)}
                  onMouseLeave={() => setHover(rating)}
                >
                  ★
                </span>
              );
            })}
          </div>

          {/* Comment */}
          <textarea
            placeholder="Write your review..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          {/* Submit */}
          <button type="submit" className="btn-primary" disabled={!user}>
            {editingId ? "Update Review" : "Submit Review"}
          </button>
          {editingId && <button type="button" className="btn-outline" onClick={() => { setEditingId(null); setRating(0); setComment(""); }}>Cancel Edit</button>}
        </form>
      </section>

      {/* Display Reviews */}
      <section className="reviews-list">
        <h2>What Our Customers Say</h2>
        {loading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p>No customer reviews yet.</p>
        ) : (
          reviews.map((review, idx) => (
            <div key={review._id || idx} className="review-card">
              <strong className="review-customer-name">{review.customerName}</strong>
              <div className="review-stars">
                {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
              </div>
              <p>{review.text}</p>
              {user && review.userId === user.id && (
                <button type="button" className="btn-outline" onClick={() => beginEdit(review)}>
                  Edit
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </main>
  );
}

export default ReviewsPage;
