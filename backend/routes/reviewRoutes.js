const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  getReviews,
  createReview,
  updateOwnReview,
} = require("../controllers/reviewController");

const router = express.Router();

router.get("/", getReviews);
router.post("/", requireAuth, createReview);
router.put("/:id", requireAuth, updateOwnReview);

module.exports = router;
