const Booking = require("../models/Booking");
const ContactMessage = require("../models/ContactMessage");

async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find({}).sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
}

async function getContactMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    return res.json({ messages });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAllBookings, getContactMessages };
