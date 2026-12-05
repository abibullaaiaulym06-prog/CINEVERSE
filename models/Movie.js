const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 150 },
  releaseYear: { type: Number, required: true, min: 1888, max: new Date().getFullYear() },
  description: { type: String, required: true, trim: true, minlength: 5 },
  duration: { type: Number, required: true, min: 1, max: 1000 },
  country: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 0, max: 10 },
  genreIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Genre" }],
  actorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Actor" }],
  directorId: { type: mongoose.Schema.Types.ObjectId, ref: "Director", required: false },
  posterUrl: {
    type: String, default: "",
    validate: {
      validator(value) { return !value || /^https?:\/\//i.test(value) || /^\/[^\s]+$/.test(value); },
      message: "Постер URL немесе жергілікті сілтеме болуы керек"
    }
  }
}, { timestamps: true });

movieSchema.index({ title: 1, releaseYear: 1 }, { unique: true });

module.exports = mongoose.model("Movie", movieSchema);
