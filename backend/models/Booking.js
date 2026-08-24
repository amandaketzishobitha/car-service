const mongoose = require("mongoose");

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
    advance: { type: Number, required: true, default: 1000 },
    paymentMethod: { type: String, required: true },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ deliveryDate: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
