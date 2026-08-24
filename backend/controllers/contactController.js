const ContactMessage = require("../models/ContactMessage");

async function createContactMessage(req, res, next) {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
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
