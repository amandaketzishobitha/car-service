const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const router = express.Router();

router.use(requireAuth);
router.post("/", createBooking);
router.get("/my", getMyBookings);
router.patch("/:id/cancel", cancelBooking);

module.exports = router;
