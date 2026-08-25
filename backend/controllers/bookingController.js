const Booking = require("../models/Booking");

async function createBooking(req, res, next) {
  try {
    const {
      name,
      mobile,
      carBrand,
      carModel,
      serviceType,
      otherService,
      deliveryDate,
      advance,
      paymentMethod,
    } = req.body;

    if (!name || !mobile || !carBrand || !carModel || !serviceType || !deliveryDate || !paymentMethod) {
      return res.status(400).json({ message: "All booking fields are required" });
    }

    if (await Booking.hasPendingCashPayment(req.user.id)) {
      return res.status(403).json({
        message: "Your previous cash payment is still pending. Please complete the outstanding payment before making a new booking.",
      });
    }

    const sameDayCount = await Booking.countDocuments({
      deliveryDate,
      bookingStatus: { $ne: "Cancelled" },
    });
    if (sameDayCount >= 10) {
      return res.status(409).json({ message: "Booking for this date is full. Please choose another date." });
    }

    const fullPayment = Number(advance) || 1000;
    const isCashPayment = paymentMethod.trim().toLowerCase() === "cash";
    const booking = await Booking.create({
      userId: req.user.id,
      name: name.trim(),
      mobile: mobile.trim(),
      carBrand: carBrand.trim(),
      carModel: carModel.trim(),
      serviceType: serviceType.trim(),
      otherService: otherService?.trim() || "",
      deliveryDate,
      advance: fullPayment,
      paymentMethod,
      fullPayment,
      amountPaid: isCashPayment ? 0 : fullPayment,
      paymentStatus: isCashPayment ? "Pending" : "Paid",
      bookingStatus: "Pending",
    });

    return res.status(201).json({ booking });
  } catch (error) {
    return next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ bookings: bookings.map((booking) => Booking.withPaymentDefaults(booking)) });
  } catch (error) {
    return next(error);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can cancel only your own booking" });
    }

    const currentStatus = booking.bookingStatus || "Pending";
    if (!["Pending", "Confirmed"].includes(currentStatus)) {
      return res.status(409).json({ message: "This booking can no longer be cancelled" });
    }

    booking.bookingStatus = "Cancelled";
    await booking.save();
    return res.json({ booking: Booking.withPaymentDefaults(booking) });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createBooking, getMyBookings, cancelBooking };
