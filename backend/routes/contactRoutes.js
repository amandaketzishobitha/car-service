const express = require("express");
const { createContactMessage } = require("../controllers/contactController");
const { optionalAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", optionalAuth, createContactMessage);

module.exports = router;
