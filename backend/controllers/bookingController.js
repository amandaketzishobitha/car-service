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

    const sameDayCount = await Booking.countDocuments({ deliveryDate });
    if (sameDayCount >= 10) {
      return res.status(409).json({ message: "Booking for this date is full. Please choose another date." });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      name: name.trim(),
      mobile: mobile.trim(),
      carBrand: carBrand.trim(),
      carModel: carModel.trim(),
      serviceType: serviceType.trim(),
      otherService: otherService?.trim() || "",
      deliveryDate,
      advance: Number(advance) || 1000,
      paymentMethod,
    });

    return res.status(201).json({ booking });
  } catch (error) {
    return next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createBooking, getMyBookings };
