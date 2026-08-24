const mongoose = require("mongoose");

const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Vehicle Received",
  "Service in Progress",
  "Ready for Pickup",
  "Completed",
  "Cancelled",
];

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    carBrand: { type: String, required: true, trim: true },
    carModel: { type: String, required: true, trim: true },
    serviceType: { type: String, required: true, trim: true },
    otherService: { type: String, trim: true, default: "" },
    deliveryDate: { type: String, required: true },
    // This is the actual handover date, recorded by an administrator after service.
    returnDate: { type: String, trim: true, default: "" },
    advance: { type: Number, required: true, default: 1000 },
    paymentMethod: { type: String, required: true },
    // The existing advance is the application's only booking amount, so new
    // payment tracking starts from that value rather than introducing pricing.
    fullPayment: { type: Number, min: 0 },
    amountPaid: { type: Number, min: 0 },
    paymentStatus: { type: String, enum: ["Paid", "Pending"] },
    bookingStatus: { type: String, enum: BOOKING_STATUSES, default: "Pending" },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ deliveryDate: 1 });

bookingSchema.statics.hasPendingCashPayment = function hasPendingCashPayment(userId) {
  return this.exists({
    userId,
    paymentMethod: /^cash$/i,
    paymentStatus: { $ne: "Paid" },
  });
};

// Older documents predate payment tracking. Expose safe, consistent values
// without requiring a database migration or changing their original booking data.
bookingSchema.statics.withPaymentDefaults = function withPaymentDefaults(booking) {
  const record = booking.toObject ? booking.toObject() : booking;
  const isCashPayment = record.paymentMethod?.toLowerCase() === "cash";
  const fullPayment = record.fullPayment ?? record.advance ?? 1000;

  return {
    ...record,
    returnDate: record.returnDate || "",
    fullPayment,
    amountPaid: record.amountPaid ?? (isCashPayment ? 0 : fullPayment),
    paymentStatus: record.paymentStatus || (isCashPayment ? "Pending" : "Paid"),
    bookingStatus: record.bookingStatus || "Pending",
  };
};

module.exports = mongoose.model("Booking", bookingSchema);
