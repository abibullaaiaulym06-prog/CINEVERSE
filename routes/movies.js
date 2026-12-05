const express = require("express");
const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const Review = require("../models/Review");
const Genre = require("../models/Genre");
const Actor = require("../models/Actor");
const Director = require("../models/Director");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const router = express.Router();

function validateMovie(req, res, next) {
  const { title, releaseYear, description, duration, country, rating } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Фильм атауы міндетті түрде толтырылуы керек." });
  }
  if (!Number.isInteger(Number(releaseYear)) || Number(releaseYear) < 1888 ||
      Number(releaseYear) > new Date().getFullYear()) {
    return res.status(400).json({ error: "Шыққан жылы дұрыс емес." });
  }
  if (typeof description !== "string" || description.trim().length < 5) {
    return res.status(400).json({ error: "Сипаттама кемінде 5 таңбадан тұруы керек." });
  }
  if (!Number.isInteger(Number(duration)) || Number(duration) <= 0) {
    return res.status(400).json({ error: "Ұзақтығы оң бүтін сан болуы керек." });
  }
  if (typeof country !== "string" || !country.trim()) {
    return res.status(400).json({ error: "Ел атауы міндетті." });
  }
  if (rating === undefined || rating === "" || !Number.isFinite(Number(rating)) ||
      Number(rating) < 0 || Number(rating) > 10) {
    return res.status(400).json({ error: "Рейтинг 0 мен 10 аралығында болуы керек." });
  }
  next();
}

function normalizedBody(body) {
  return {
    title: body.title.trim(),
    releaseYear: Number(body.releaseYear),
    description: body.description.trim(),
    duration: Number(body.duration),
    country: body.country.trim(),
    rating: Number(body.rating),
    genreIds: Array.isArray(body.genreIds)
      ? body.genreIds.filter(id => mongoose.isValidObjectId(id))
      : (body.genreIds && mongoose.isValidObjectId(body.genreIds) ? [body.genreIds] : []),
    actorIds: Array.isArray(body.actorIds)
      ? body.actorIds.filter(id => mongoose.isValidObjectId(id))
      : (body.actorIds && mongoose.isValidObjectId(body.actorIds) ? [body.actorIds] : []),
    directorId: mongoose.isValidObjectId(body.directorId) ? body.directorId : undefined,
    posterUrl: typeof body.posterUrl === "string" ? body.posterUrl.trim() : ""
  };
}

// GET /api/movies?search=interstellar
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    const movies = await Movie.find(filter)
      .populate("genreIds", "name")
      .populate("actorIds", "fullName")
      .populate("directorId", "fullName")
      .sort({ createdAt: -1 });
    res.json(movies);
  } catch (error) { next(error); }
});

// GET /api/movies/genre/:genreId
router.get("/genre/:genreId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.genreId)) {
      return res.status(400).json({ error: "Жанр ID дұрыс емес." });
    }
    const movies = await Movie.find({ genreIds: req.params.genreId })
      .populate("genreIds", "name")
      .populate("directorId", "fullName");
    res.json(movies);
  } catch (error) { next(error); }
});

// GET /api/movies/:id/xml
router.get("/:id/xml", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Фильм табылмады." });
    const escapeXml = value => String(value ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<movie>
  <id>${escapeXml(movie._id)}</id>
  <title>${escapeXml(movie.title)}</title>
  <releaseYear>${escapeXml(movie.releaseYear)}</releaseYear>
  <description>${escapeXml(movie.description)}</description>
  <duration>${escapeXml(movie.duration)}</duration>
  <country>${escapeXml(movie.country)}</country>
  <rating>${escapeXml(movie.rating)}</rating>
</movie>`;
    res.status(200).type("application/xml").send(xml);
  } catch (error) { next(error); }
});

// GET /api/movies/:id
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    const movie = await Movie.findById(req.params.id)
      .populate("genreIds", "name description")
      .populate("actorIds", "fullName country")
      .populate("directorId", "fullName country");
    if (!movie) return res.status(404).json({ error: "Фильм табылмады." });
    const reviews = await Review.find({ movieId: movie._id })
      .populate("userId", "username")
      .sort({ createdAt: -1 });
    res.json({ movie, reviews });
  } catch (error) { next(error); }
});

// POST /api/movies
router.post("/", auth, authorize("admin"), validateMovie, async (req, res, next) => {
  try {
    const data = normalizedBody(req.body);
    const [genreCount, actorCount, directorExists] = await Promise.all([
      Genre.countDocuments({ _id:{ $in:data.genreIds } }),
      Actor.countDocuments({ _id:{ $in:data.actorIds } }),
      data.directorId ? Director.exists({ _id:data.directorId }) : Promise.resolve(true)
    ]);
    if (genreCount !== data.genreIds.length || actorCount !== data.actorIds.length || !directorExists) {
      const err = new Error("Жанр, актер немесе режиссер табылмады"); err.status=422; throw err;
    }
    const duplicate = await Movie.findOne({ title: data.title, releaseYear: data.releaseYear });
    if (duplicate) return res.status(409).json({ error: "Бұл фильм каталогта бар." });
    const movie = await Movie.create(data);
    res.status(201).json({ message: "Фильм сәтті қосылды.", movie });
  } catch (error) { next(error); }
});

// PUT /api/movies/:id
router.put("/:id", auth, authorize("admin"), validateMovie, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    const data = normalizedBody(req.body);
    const duplicate = await Movie.findOne({
      _id: { $ne: req.params.id }, title: data.title, releaseYear: data.releaseYear
    });
    if (duplicate) return res.status(409).json({ error: "Осындай фильм басқа жазбада бар." });
    const movie = await Movie.findByIdAndUpdate(req.params.id, data, {
      new: true, runValidators: true
    });
    if (!movie) return res.status(404).json({ error: "Фильм табылмады." });
    res.json({ message: "Фильм жаңартылды.", movie });
  } catch (error) { next(error); }
});

// DELETE /api/movies/:id
router.delete("/:id", auth, authorize("admin"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ error: "Фильм табылмады." });
    await Review.deleteMany({ movieId: movie._id });
    res.json({ message: "Фильм және оған қатысты пікірлер жойылды." });
  } catch (error) { next(error); }
});

module.exports = router;
