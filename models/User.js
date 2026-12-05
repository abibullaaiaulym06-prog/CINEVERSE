const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  username: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: {
    type: String, required: true, trim: true, lowercase: true, unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "customer"], default: "customer", required: true },
  lastLoginAt: { type: Date, default: null }
}, { timestamps: true });

userSchema.index({ role: 1 });

module.exports = mongoose.model("User", userSchema);
