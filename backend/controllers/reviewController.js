const Booking = require("../models/Booking");
const Review = require("../models/Review");
const User = require("../models/User");

async function getReviews(req, res, next) {
  try {
    const reviews = await Review.find({ isVisible: { $ne: false } })
      .select("-customerEmail")
      .populate("bookingId", "carBrand carModel serviceType deliveryDate")
      .sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (error) {
    return next(error);
  }
}

async function createReview(req, res, next) {
  try {
    const { rating, text } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5 || !text?.trim()) {
      return res.status(400).json({ message: "A rating from 1 to 5 and review text are required" });
    }

    const booking = await Booking.findOne({
      userId: req.user.id,
      bookingStatus: { $ne: "Cancelled" },
    }).sort({ createdAt: -1 });
    if (!booking) {
      return res.status(403).json({ message: "Complete a booking before submitting a review" });
    }

    if (await Booking.hasPendingCashPayment(req.user.id)) {
      return res.status(403).json({
        message: "Your previous cash payment is still pending. Please complete the outstanding payment before submitting a review.",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    const review = await Review.create({
      userId: req.user.id,
      bookingId: booking._id,
      customerName: user.name,
      customerEmail: user.email,
      rating: numericRating,
      text: text.trim(),
    });

    return res.status(201).json({ review });
  } catch (error) {
    return next(error);
  }
}

async function updateOwnReview(req, res, next) {
  try {
    const { rating, text } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5 || !text?.trim()) {
      return res.status(400).json({ message: "A rating from 1 to 5 and review text are required" });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    if (review.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can edit only your own review" });
    }

    review.rating = numericRating;
    review.text = text.trim();
    await review.save();
    return res.json({ review });
  } catch (error) {
    return next(error);
  }
}

async function getAdminReviews(req, res, next) {
  try {
    const reviews = await Review.find({})
      .populate("userId", "name email")
      .populate("bookingId", "carBrand carModel serviceType deliveryDate")
      .sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (error) {
    return next(error);
  }
}

async function deleteReview(req, res, next) {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    return res.json({ message: "Review deleted" });
  } catch (error) {
    return next(error);
  }
}

async function updateReviewVisibility(req, res, next) {
  try {
    const { isVisible } = req.body;
    if (typeof isVisible !== "boolean") {
      return res.status(400).json({ message: "Visibility must be true or false" });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isVisible },
      { new: true, runValidators: true }
    )
      .populate("userId", "name email")
      .populate("bookingId", "carBrand carModel serviceType deliveryDate");

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.json({ review });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getReviews,
  createReview,
  updateOwnReview,
  getAdminReviews,
  deleteReview,
  updateReviewVisibility,
};
