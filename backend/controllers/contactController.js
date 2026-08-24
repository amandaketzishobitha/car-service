const ContactMessage = require("../models/ContactMessage");
const Booking = require("../models/Booking");

async function createContactMessage(req, res, next) {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }

    if (req.user && await Booking.hasPendingCashPayment(req.user.id)) {
      return res.status(403).json({
        message: "Your previous cash payment is still pending. Please complete the outstanding payment before sending a message.",
      });
    }

    const contactMessage = await ContactMessage.create({
      userId: req.user?.id || null,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
    });

    return res.status(201).json({ message: contactMessage });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createContactMessage };
