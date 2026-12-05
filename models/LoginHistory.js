const mongoose = require("mongoose");
module.exports = mongoose.model("LoginHistory", new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ip: { type: String, default: "" },
  userAgent: { type: String, default: "" },
  success: { type: Boolean, default: true }
}, { timestamps: true }));
