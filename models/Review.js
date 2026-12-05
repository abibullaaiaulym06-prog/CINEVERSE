const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 10 },
  comment: { type: String, required: true, trim: true, minlength: 2, maxlength: 1000 }
}, { timestamps: true });

reviewSchema.index({ movieId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
