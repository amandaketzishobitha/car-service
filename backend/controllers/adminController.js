const Booking = require("../models/Booking");
const ContactMessage = require("../models/ContactMessage");

const BOOKING_STATUSES = ["Pending", "Confirmed", "Vehicle Received", "Service in Progress", "Ready for Pickup", "Completed", "Cancelled"];

async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find({})
      .populate("userId", "email")
      .sort({ createdAt: -1 });
    return res.json({ bookings: bookings.map((booking) => Booking.withPaymentDefaults(booking)) });
  } catch (error) {
    return next(error);
  }
}

async function updateBookingPayment(req, res, next) {
  try {
    const { returnDate, fullPayment, amountPaid, bookingStatus } = req.body;
    const updates = {};

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (returnDate !== undefined) {
      if (returnDate !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)) {
        return res.status(400).json({ message: "Return date must be a valid date" });
      }
      updates.returnDate = returnDate;
    }

    for (const [field, value] of [["fullPayment", fullPayment], ["amountPaid", amountPaid]]) {
      if (value !== undefined) {
        const amount = Number(value);
        if (!Number.isFinite(amount) || amount < 0) {
          return res.status(400).json({ message: `${field === "fullPayment" ? "Full payment" : "Amount paid"} must be a non-negative number` });
        }
        updates[field] = amount;
      }
    }

    if (bookingStatus !== undefined) {
      if (!BOOKING_STATUSES.includes(bookingStatus)) {
        return res.status(400).json({ message: "Invalid booking status" });
      }
      updates.bookingStatus = bookingStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide a return date or payment field to update" });
    }

    if (fullPayment !== undefined || amountPaid !== undefined) {
      const currentValues = Booking.withPaymentDefaults(booking);
      const finalFullPayment = updates.fullPayment ?? currentValues.fullPayment;
      const finalAmountPaid = updates.amountPaid ?? currentValues.amountPaid;

      if (finalAmountPaid > finalFullPayment) {
        return res.status(400).json({ message: "Amount paid cannot be greater than full payment" });
      }

      updates.fullPayment = finalFullPayment;
      updates.amountPaid = finalAmountPaid;
      updates.paymentStatus = finalAmountPaid === finalFullPayment ? "Paid" : "Pending";
    }

    Object.assign(booking, updates);
    await booking.save();
    await booking.populate("userId", "email");

    return res.json({ booking: Booking.withPaymentDefaults(booking) });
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

async function deleteContactMessage(req, res, next) {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ message: "Contact message not found" });
    }

    return res.json({ message: "Contact message deleted" });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAllBookings, updateBookingPayment, getContactMessages, deleteContactMessage };
