import React, { useState } from "react";

function BookingModal({
  isOpen,
  onClose,
  onBookingCreated = async () => {},
  bookings = [],
}) {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    carBrand: "",
    carModel: "",
    serviceType: "",
    otherService: "",
    deliveryDate: "",
    advance: 1000,
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  // New states for payment popup
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const sameDayBookings = bookings.filter(
      (b) => b.deliveryDate === formData.deliveryDate
    );
    if (sameDayBookings.length >= 10) {
      setError("Booking for this date is full. Please choose another date.");
      return;
    }

    setError("");
    setShowPayment(true); // Show payment popup after validation
  };

  const handlePayment = async () => {
    if (!paymentMethod) {
      alert("Please select a payment method");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await onBookingCreated({ ...formData, paymentMethod });
      setIsSubmitted(true);
      setShowPayment(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>

        {!isSubmitted ? (
          <>
            <h2>Book Your Service</h2>
            {error && <p style={{ color: "red" }}>{error}</p>}
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="mobile"
                placeholder="Mobile Number"
                value={formData.mobile}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="carBrand"
                placeholder="Car Brand"
                value={formData.carBrand}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="carModel"
                placeholder="Car Model"
                value={formData.carModel}
                onChange={handleChange}
                required
              />

              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                required
              >
                <option value="">Select Service Type</option>
                <option value="Full Service">Full Service</option>
                <option value="Oil Change">Oil Change</option>
                <option value="Engine Repair">Engine Repair</option>
                <option value="Wheel Alignment">Wheel Alignment</option>
                <option value="Other">Other</option>
              </select>

              {formData.serviceType === "Other" && (
                <input
                  type="text"
                  name="otherService"
                  placeholder="Specify Other Service"
                  value={formData.otherService}
                  onChange={handleChange}
                  required
                />
              )}

              <input
                type="date"
                name="deliveryDate"
                className="booking-date-input"
                value={formData.deliveryDate}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                value={`Advance Payment: ₹${formData.advance}`}
                disabled
                style={{ fontWeight: "bold", color: "green" }}
              />

              <button type="submit">Proceed to Payment</button>
            </form>

            {/* Payment Modal */}
            {showPayment && (
              <div
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(0,0,0,0.5)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 1000,
                }}
              >
                <div className="payment-selection-dialog">
                  <h3>Choose Payment Method</h3>
                  {error && <p role="alert" style={{ color: "#b00020" }}>{error}</p>}
                  <div className="payment-options">
                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        value="GPay"
                        checked={paymentMethod === "GPay"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>GPay</span>
                    </label>
                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        value="Credit Card"
                        checked={paymentMethod === "Credit Card"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Credit Card</span>
                    </label>
                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        value="Debit Card"
                        checked={paymentMethod === "Debit Card"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Debit Card</span>
                    </label>
                    <label className="payment-option">
                      <input
                        type="radio"
                        name="payment"
                        value="Cash"
                        checked={paymentMethod === "Cash"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span>Cash</span>
                    </label>
                  </div>

                  <div className="payment-actions">
                    <button type="button" className="payment-pay-button" onClick={handlePayment} disabled={isSaving}>
                      {isSaving ? "Saving..." : "Pay Now"}
                    </button>
                    <button type="button" className="payment-cancel-button" onClick={() => setShowPayment(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ color: "#8B0000" }}>Booking Successful!</h2>
            <p style={{ color: "#d3d3d3" }}>
              Thank you, {formData.name}. We will contact you shortly.
            </p>
            <p style={{ fontWeight: "bold" }}>
              {paymentMethod === "Cash"
                ? "Cash payment is pending admin confirmation."
                : `Advance Paid: ₹${formData.advance} via ${paymentMethod}`}
            </p>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setPaymentMethod("");
                onClose();
              }}
              style={{
                marginTop: "15px",
                padding: "10px 25px",
                backgroundColor: "#8B0000",
                color: "white",
                border: "none",
                cursor: "pointer",
                borderRadius: "5px",
              }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingModal;
