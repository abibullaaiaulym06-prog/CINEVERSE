const mongoose = require("mongoose");

const userProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  displayName: { type: String, required: true, trim: true },
  favoriteGenre: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("UserProfile", userProfileSchema);
