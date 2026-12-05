const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, minlength: 2 },
  description: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Genre", genreSchema);
