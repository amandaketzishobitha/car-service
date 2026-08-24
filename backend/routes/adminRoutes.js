const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const {
  getAllBookings,
  getContactMessages,
} = require("../controllers/adminController");
const {
  getAdminReviews,
  deleteReview,
} = require("../controllers/reviewController");

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get("/bookings", getAllBookings);
router.get("/contact-messages", getContactMessages);
router.get("/reviews", getAdminReviews);
router.delete("/reviews/:id", deleteReview);

module.exports = router;
