const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Movie = require("../models/Movie");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/movie/:movieId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.movieId)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    res.json(await Review.find({ movieId: req.params.movieId })
      .populate("userId", "username").sort({ createdAt: -1 }));
  } catch (error) { next(error); }
});

router.post("/movie/:movieId", auth, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const userId = req.user.id;
    if (!mongoose.isValidObjectId(req.params.movieId)) {
      return res.status(400).json({ error: "Фильм ID дұрыс емес." });
    }
    if (!Number.isFinite(Number(rating)) || Number(rating) < 1 || Number(rating) > 10) {
      return res.status(422).json({ success:false,status:422,error:"Unprocessable Content",message:"Рейтинг 1 мен 10 аралығында болуы керек" });
    }
    if (typeof comment !== "string" || comment.trim().length < 2) {
      return res.status(400).json({ error: "Пікір кемінде 2 таңба болуы керек." });
    }
    const movie = await Movie.findById(req.params.movieId);
    if (!movie) return res.status(404).json({ error: "Фильм табылмады." });

    let user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "Пайдаланушы табылмады." });
    }

    const existingReview = await Review.findOne({ movieId: movie._id, userId: user._id });
    let review;
    if (existingReview) {
      existingReview.rating = Number(rating);
      existingReview.comment = comment.trim();
      review = await existingReview.save();
    } else {
      review = await Review.create({
        movieId: movie._id, userId: user._id,
        rating: Number(rating), comment: comment.trim()
      });
    }
    res.status(201).json({ message: "Пікір сақталды.", review });
  } catch (error) { next(error); }
});

module.exports = router;
