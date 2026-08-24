const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const {
  getAllBookings,
  updateBookingPayment,
  getContactMessages,
  deleteContactMessage,
} = require("../controllers/adminController");
const {
  getAdminReviews,
  deleteReview,
} = require("../controllers/reviewController");

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get("/bookings", getAllBookings);
router.patch("/bookings/:id", updateBookingPayment);
router.get("/contact-messages", getContactMessages);
router.delete("/contact-messages/:id", deleteContactMessage);
router.get("/reviews", getAdminReviews);
router.delete("/reviews/:id", deleteReview);

module.exports = router;
