const express = require("express");
const Genre = require("../models/Genre");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try { res.json(await Genre.find().sort({ name: 1 })); }
  catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    if (typeof req.body.name !== "string" || req.body.name.trim().length < 2) {
      return res.status(400).json({ error: "Жанр атауы кемінде 2 таңба болуы керек." });
    }
    const genre = await Genre.create({
      name: req.body.name.trim(),
      description: typeof req.body.description === "string" ? req.body.description.trim() : ""
    });
    res.status(201).json(genre);
  } catch (error) { next(error); }
});

module.exports = router;
