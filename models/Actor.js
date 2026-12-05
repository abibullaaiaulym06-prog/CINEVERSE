const mongoose = require("mongoose");

const actorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  birthDate: { type: Date },
  country: { type: String, trim: true, default: "" },
  biography: { type: String, default: "" },
  imageUrl: { type: String, trim: true, default: "" }
}, { timestamps: true });

actorSchema.index({ fullName: 1 });

module.exports = mongoose.model("Actor", actorSchema);
