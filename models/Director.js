const mongoose = require("mongoose");

const directorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  birthDate: { type: Date },
  country: { type: String, trim: true, default: "" },
  biography: { type: String, default: "" },
  imageUrl: { type: String, trim: true, default: "" }
}, { timestamps: true });

directorSchema.index({ fullName: 1 });

module.exports = mongoose.model("Director", directorSchema);
