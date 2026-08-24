const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDatabase = require("./config/db");
const User = require("./models/User");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const contactRoutes = require("./routes/contactRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const { requireAuth, requireAdmin } = require("./middleware/authMiddleware");

const envPath = path.join(__dirname, ".env");
dotenv.config({ path: envPath });

const app = express();
const port = process.env.PORT || 5050;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "car-service-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/admin/health", requireAuth, requireAdmin, (req, res) => {
  res.json({ status: "ok", scope: "admin" });
});

app.use((error, req, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: "A record with that value already exists" });
  }

  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
});

async function ensureAdminUser() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingAdmin = await User.findOne({ email: normalizedEmail });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existingAdmin) {
    existingAdmin.role = "admin";
    existingAdmin.password = passwordHash;
    await existingAdmin.save();
    return;
  }

  await User.create({
    name: "Administrator",
    email: normalizedEmail,
    password: passwordHash,
    role: "admin",
  });
  console.log(`Admin account bootstrapped for ${normalizedEmail}`);
}

async function startServer() {
  await connectDatabase();
  await ensureAdminUser();
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server failed to start", error);
    process.exit(1);
  });
}

module.exports = app;
