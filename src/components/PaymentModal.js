import React, { useState } from "react";

function PaymentModal({ isOpen, onClose, booking }) {
  const [selectedPayment, setSelectedPayment] = useState("");

  if (!isOpen) return null;

  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 5000
  };

  const modalStyle = {
    backgroundColor: "#111",
    padding: "25px",
    borderRadius: "12px",
    width: "400px",
    maxWidth: "90%",
    textAlign: "center",
    boxShadow: "0 0 20px rgba(255,0,0,0.7)",
    color: "#fff"
  };

  const headingStyle = {
    color: "#ff0000",
    fontSize: "22px",
    fontWeight: "bold",
    marginBottom: "15px"
  };

  const optionsContainerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    alignItems: "flex-start",
    margin: "20px 0"
  };

  const labelBaseStyle = {
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  };

  const buttonStyle = {
    margin: "6px",
    padding: "12px 22px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "14px"
  };

  const payBtnStyle = {
    ...buttonStyle,
    background: "#28a745",
    color: "#fff"
  };

  const cancelBtnStyle = {
    ...buttonStyle,
    background: "#6c757d",
    color: "#fff"
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3 style={headingStyle}>Choose Payment Method</h3>
        <p>Amount: ₹{booking.advance}</p>

        <div style={optionsContainerStyle}>
          {["gpay", "credit", "debit"].map((method) => (
            <label
              key={method}
              style={{
                ...labelBaseStyle,
                backgroundColor: selectedPayment === method ? "#ff0000" : "#222",
                color: "#fff"
              }}
            >
              <input
                type="radio"
                name="payment"
                value={method}
                checked={selectedPayment === method}
                onChange={(e) => setSelectedPayment(e.target.value)}
                style={{ display: "none" }} // hide default radio
              />
              {method === "gpay"
                ? "GPay"
                : method === "credit"
                ? "Credit Card"
                : "Debit Card"}
            </label>
          ))}
        </div>

        <div>
          <button style={payBtnStyle}>Proceed to Pay</button>
          <button style={cancelBtnStyle} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;
