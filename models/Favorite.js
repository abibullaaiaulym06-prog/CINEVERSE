const mongoose = require("mongoose");
module.exports = mongoose.model("Favorite", new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true }
}, { timestamps: true }));
