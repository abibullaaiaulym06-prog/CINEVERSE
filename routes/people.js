const express = require("express");
const Actor = require("../models/Actor");
const Director = require("../models/Director");

const actors = express.Router();
const directors = express.Router();

actors.get("/", async (req, res, next) => {
  try { res.json(await Actor.find().sort({ fullName: 1 })); }
  catch (error) { next(error); }
});
actors.post("/", async (req, res, next) => {
  try {
    if (typeof req.body.fullName !== "string" || !req.body.fullName.trim()) {
      return res.status(400).json({ error: "Актердің аты-жөні міндетті." });
    }
    res.status(201).json(await Actor.create({
      fullName: req.body.fullName.trim(),
      country: req.body.country || "",
      biography: req.body.biography || "",
      birthDate: req.body.birthDate || undefined
    }));
  } catch (error) { next(error); }
});

directors.get("/", async (req, res, next) => {
  try { res.json(await Director.find().sort({ fullName: 1 })); }
  catch (error) { next(error); }
});
directors.post("/", async (req, res, next) => {
  try {
    if (typeof req.body.fullName !== "string" || !req.body.fullName.trim()) {
      return res.status(400).json({ error: "Режиссердің аты-жөні міндетті." });
    }
    res.status(201).json(await Director.create({
      fullName: req.body.fullName.trim(),
      country: req.body.country || "",
      biography: req.body.biography || "",
      birthDate: req.body.birthDate || undefined
    }));
  } catch (error) { next(error); }
});

module.exports = { actors, directors };
