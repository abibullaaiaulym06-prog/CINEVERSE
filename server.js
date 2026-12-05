require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");

const Movie = require("./models/Movie");
const Genre = require("./models/Genre");
const Actor = require("./models/Actor");
const Director = require("./models/Director");
const Review = require("./models/Review");
const User = require("./models/User");
const Favorite = require("./models/Favorite");

const moviesRouter = require("./routes/movies");
const genresRouter = require("./routes/genres");
const reviewsRouter = require("./routes/reviews");
const { actors: actorsRouter, directors: directorsRouter } = require("./routes/people");
const authRouter = require("./routes/auth");
const favoritesRouter = require("./routes/favorites");
const sqlRouter = require("./routes/sql");
const adminRouter = require("./routes/admin");
const sequelizeRouter = require("./routes/sequelize");
const errorHandler = require("./middleware/errorHandler");
const auth = require("./middleware/auth");
const authorize = require("./middleware/authorize");
const csrfProtection = require("./middleware/csrf");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());
app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: process.env.NODE_ENV === "test" ? 1000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, status: 429, error: "Too Many Requests", message: "Сұраулар саны шектен асты" }
}));
app.use(csrfProtection);

app.use(async (req, res, next) => {
  res.locals.currentUser = null;
  const token = req.cookies?.cineverse_token;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub).select("name username email role");
      if (user) res.locals.currentUser = { id:String(user._id), name:user.name || user.username, role:user.role };
    } catch (_) {}
  }
  next();
});

app.get("/api", (req, res) => res.render("api", { title: "API — CINEVERSE" }));

app.get("/admin", auth, authorize("admin"), async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = 8;
    const [movieCount, genreCount, actorCount, directorCount, reviewCount, movies, ratingStats] = await Promise.all([
      Movie.countDocuments(),
      Genre.countDocuments(),
      Actor.countDocuments(),
      Director.countDocuments(),
      Review.countDocuments(),
      Movie.find().populate("genreIds", "name").sort({ updatedAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      Movie.aggregate([{ $group: { _id: null, average: { $avg: "$rating" } } }])
    ]);
    const [allMovies, actors, directors] = await Promise.all([
      Movie.find().select("title releaseYear").sort({ title: 1 }).lean(),
      Actor.find().select("fullName").sort({ fullName: 1 }).lean(),
      Director.find().select("fullName").sort({ fullName: 1 }).lean()
    ]);
    res.render("admin", {
      title: "Әкімші панелі — CINEVERSE",
      movies,
      allMovies,
      actors,
      directors,
      page,
      pageCount: Math.max(1, Math.ceil(movieCount / pageSize)),
      notice: req.query.notice || "",
      stats: {
        movieCount,
        genreCount,
        actorCount,
        directorCount,
        reviewCount,
        averageRating: ratingStats.length ? Number(ratingStats[0].average).toFixed(1) : "0.0"
      }
    });
  } catch (error) { next(error); }
});

app.post("/admin/people", auth, authorize("admin"), async (req, res, next) => {
  try {
    const { role, fullName, country, imageUrl, biography } = req.body;
    const cleanName = typeof fullName === "string" ? fullName.trim() : "";
    if (!cleanName || !["actor", "director"].includes(role)) {
      return res.redirect("/admin?notice=Аты%20мен%20адам%20түрін%20дұрыс%20толтырыңыз");
    }
    const Model = role === "actor" ? Actor : Director;
    await Model.findOneAndUpdate(
      { fullName: cleanName },
      { $setOnInsert: {
        fullName: cleanName,
        country: typeof country === "string" ? country.trim() : "",
        imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
        biography: typeof biography === "string" ? biography.trim() : ""
      } },
      { upsert: true, new: true }
    );
    res.redirect(`/admin?notice=${encodeURIComponent(role === "actor" ? "Актер қосылды" : "Режиссер қосылды")}`);
  } catch (error) { next(error); }
});

app.post("/admin/reviews", auth, authorize("admin"), async (req, res, next) => {
  try {
    const { movieId, username, rating, comment } = req.body;
    const cleanName = typeof username === "string" ? username.trim() : "";
    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!mongoose.isValidObjectId(movieId) || cleanName.length < 2 || cleanComment.length < 2 ||
        !Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 10) {
      return res.redirect("/admin?notice=Пікір%20мәліметтерін%20тексеріңіз");
    }
    const movie = await Movie.findById(movieId);
    if (!movie) return res.redirect("/admin?notice=Фильм%20табылмады");
    const usernameKey = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "viewer";
    let user = await User.findOne({ username: cleanName });
    if (!user) {
      user = await User.create({
        username: cleanName,
        email: `${usernameKey}-${Date.now()}@reviews.cineverse.local`,
        passwordHash: "demo-only"
      });
    }
    await Review.create({ movieId: movie._id, userId: user._id, rating: Number(rating), comment: cleanComment });
    res.redirect("/admin?notice=Пікір%20қосылды");
  } catch (error) { next(error); }
});

app.get("/genres", async (req, res, next) => {
  try {
    const [genres, movies] = await Promise.all([
      Genre.find().sort({ name: 1 }).lean(),
      Movie.find().select("genreIds").lean()
    ]);
    const counts = new Map();
    movies.forEach(movie => (movie.genreIds || []).forEach(id => {
      const key = String(id);
      counts.set(key, (counts.get(key) || 0) + 1);
    }));
    res.render("genres", {
      title: "Жанрлар — CINEVERSE",
      genres: genres.map(genre => ({ ...genre, movieCount: counts.get(String(genre._id)) || 0 }))
    });
  } catch (error) { next(error); }
});

app.get("/actors", async (req, res, next) => {
  try {
    const [actors, movies] = await Promise.all([
      Actor.find().sort({ fullName: 1 }).lean(),
      Movie.find().select("title actorIds").lean()
    ]);
    const people = actors.map(person => ({
      ...person,
      movies: movies.filter(movie => (movie.actorIds || []).some(id => String(id) === String(person._id)))
    }));
    res.render("people", {
      title: "Актерлер — CINEVERSE",
      heading: "Актерлер",
      description: "Каталогтағы актерлер және олардың фильмдері.",
      people,
      role: "Актер"
    });
  } catch (error) { next(error); }
});

app.get("/directors", async (req, res, next) => {
  try {
    const [directors, movies] = await Promise.all([
      Director.find().sort({ fullName: 1 }).lean(),
      Movie.find().select("title directorId").lean()
    ]);
    const people = directors.map(person => ({
      ...person,
      movies: movies.filter(movie => String(movie.directorId || "") === String(person._id))
    }));
    res.render("people", {
      title: "Режиссерлер — CINEVERSE",
      heading: "Режиссерлер",
      description: "Каталогтағы режиссерлер және олардың фильмдері.",
      people,
      role: "Режиссер"
    });
  } catch (error) { next(error); }
});

app.get("/reviews", async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 })
      .populate("userId", "username")
      .populate("movieId", "title releaseYear");
    res.render("reviews", { title: "Пікірлер — CINEVERSE", reviews });
  } catch (error) { next(error); }
});

app.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    if (req.query.genre && mongoose.isValidObjectId(req.query.genre)) filter.genreIds = req.query.genre;
    const [movies, genres, popularMovies] = await Promise.all([
      Movie.find(filter).populate("genreIds", "name").sort({ createdAt: -1 }),
      Genre.find().sort({ name: 1 }),
      req.query.search || req.query.genre
        ? Promise.resolve([])
        : Movie.find().populate("genreIds", "name").sort({ rating: -1, releaseYear: -1 })
    ]);
    const genreRows = genres.map(genre => ({
      ...genre.toObject(),
      movies: popularMovies.filter(movie => movie.genreIds.some(item => String(item._id) === String(genre._id))).slice(0, 8)
    })).filter(row => row.movies.length > 0);
    res.render("index", {
      movies, genres, genreRows,
      search: req.query.search || "",
      selectedGenre: req.query.genre || ""
    });
  } catch (error) { next(error); }
});

app.get("/movies/new", auth, authorize("admin"), async (req, res, next) => {
  try {
    const [genres, actors, directors] = await Promise.all([
      Genre.find().sort({ name: 1 }), Actor.find().sort({ fullName: 1 }), Director.find().sort({ fullName: 1 })
    ]);
    res.render("movie-form", { genres, actors, directors, movie: null, error: null });
  } catch (error) { next(error); }
});

app.post("/movies", auth, authorize("admin"), async (req, res, next) => {
  try {
    const { title, releaseYear, description, duration, country, rating } = req.body;
    if (!title || !title.trim() || !description || description.trim().length < 5 ||
        !country || !Number.isInteger(Number(releaseYear)) ||
        Number(releaseYear) < 1888 || Number(releaseYear) > new Date().getFullYear() ||
        !Number.isInteger(Number(duration)) || Number(duration) <= 0 ||
        !Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 10) {
      const [genres, actors, directors] = await Promise.all([Genre.find(), Actor.find(), Director.find()]);
      return res.status(400).render("movie-form", {
        genres, actors, directors, movie: req.body,
        error: "Мәліметтерді тексеріңіз: барлық міндетті өрістерді дұрыс толтырыңыз."
      });
    }
    const duplicate = await Movie.findOne({ title: title.trim(), releaseYear: Number(releaseYear) });
    if (duplicate) {
      const [genres, actors, directors] = await Promise.all([Genre.find(), Actor.find(), Director.find()]);
      return res.status(409).render("movie-form", {
        genres, actors, directors, movie: req.body,
        error: "Бұл фильм каталогта бұрыннан бар."
      });
    }
    const genreIds = Array.isArray(req.body.genreIds) ? req.body.genreIds : (req.body.genreIds ? [req.body.genreIds] : []);
    const actorIds = Array.isArray(req.body.actorIds) ? req.body.actorIds : (req.body.actorIds ? [req.body.actorIds] : []);
    const movie = await Movie.create({
      title: title.trim(), releaseYear: Number(releaseYear), description: description.trim(),
      duration: Number(duration), country: country.trim(), rating: Number(rating),
      genreIds, actorIds, directorId: req.body.directorId || undefined,
      posterUrl: req.body.posterUrl || ""
    });
    res.redirect(`/movies/${movie._id}`);
  } catch (error) { next(error); }
});

app.get("/movies/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).render("error", { message: "Фильм ID дұрыс емес." });
    const movie = await Movie.findById(req.params.id)
      .populate("genreIds", "name").populate("actorIds", "fullName")
      .populate("directorId", "fullName");
    if (!movie) return res.status(404).render("error", { message: "Фильм табылмады." });
    const reviews = await Review.find({ movieId: movie._id }).populate("userId", "username").sort({ createdAt: -1 });
    res.render("movie", { movie, reviews });
  } catch (error) { next(error); }
});

app.post("/movies/:id/delete", auth, authorize("admin"), async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (movie) await Review.deleteMany({ movieId: movie._id });
    res.redirect("/");
  } catch (error) { next(error); }
});

app.get("/login", (req, res) => res.render("login", { title: "Кіру — CINEVERSE", error: "" }));
app.get("/register", (req, res) => res.render("register", { title: "Тіркелу — CINEVERSE", error: "" }));

app.get("/profile", auth, async (req, res, next) => {
  try {
    const [user, reviews, favorites] = await Promise.all([
      User.findById(req.user.id).select("name username email role createdAt lastLoginAt"),
      Review.find({ userId:req.user.id }).populate("movieId", "title").sort({createdAt:-1}),
      Favorite.find({ userId:req.user.id }).populate("movieId")
    ]);
    res.render("profile", { title:"Жеке кабинет — CINEVERSE", user, reviews, favorites });
  } catch (error) { next(error); }
});
app.get("/favorites", auth, async (req, res, next) => {
  try {
    const items=await Favorite.find({userId:req.user.id}).populate("movieId");
    res.render("favorites", { title:"Таңдаулылар — CINEVERSE", favorites:items.map(x=>x.movieId).filter(Boolean) });
  } catch (error) { next(error); }
});

app.use("/api/movies", moviesRouter);
app.use("/api/genres", genresRouter);
app.use("/api/actors", actorsRouter);
app.use("/api/directors", directorsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api", authRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/sql", sqlRouter);
app.use("/api/admin", adminRouter);
app.use("/api/sequelize", sequelizeRouter);

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "Movie Catalog API" }));

app.get("/movies/:id/edit", auth, authorize("admin"), async (req,res,next)=>{
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).render("error",{message:"Фильм ID дұрыс емес."});
    const [movie,genres,actors,directors]=await Promise.all([Movie.findById(req.params.id).populate("genreIds").populate("actorIds").populate("directorId"),Genre.find().sort({name:1}),Actor.find().sort({fullName:1}),Director.find().sort({fullName:1})]);
    if (!movie) return res.status(404).render("error",{message:"Фильм табылмады."});
    res.render("movie-edit",{title:"Фильмді өзгерту — CINEVERSE",movie,genres,actors,directors,error:null});
  } catch(e){next(e)}
});

app.post("/movies/:id/edit", auth, authorize("admin"), async (req,res,next)=>{
  try {
    const id=req.params.id;
    if(!mongoose.isValidObjectId(id)) return res.status(400).render("error",{message:"Фильм ID дұрыс емес."});
    const genreIds=Array.isArray(req.body.genreIds)?req.body.genreIds:(req.body.genreIds?[req.body.genreIds]:[]);
    const actorIds=Array.isArray(req.body.actorIds)?req.body.actorIds:(req.body.actorIds?[req.body.actorIds]:[]);
    const data={title:String(req.body.title||"").trim(),releaseYear:Number(req.body.releaseYear),description:String(req.body.description||"").trim(),duration:Number(req.body.duration),country:String(req.body.country||"").trim(),rating:Number(req.body.rating),genreIds,actorIds,directorId:req.body.directorId||undefined,posterUrl:String(req.body.posterUrl||"").trim()};
    const movie=await Movie.findByIdAndUpdate(id,data,{new:true,runValidators:true});
    if(!movie)return res.status(404).render("error",{message:"Фильм табылмады."});
    res.redirect("/movies/"+id);
  }catch(e){next(e)}
});

const demoLimit = rateLimit({ windowMs:60*1000, limit:3, standardHeaders:true, legacyHeaders:false, message:{ success:false,status:429,error:"Too Many Requests",message:"Сұраулар шегінен асып кетті — 1 минуттан кейін қайта көріңіз" } });
app.get("/api/errors/400",(req,res)=>res.status(400).json({success:false,status:400,error:"Bad Request",message:"Email форматы немесе міндетті өріс қате"}));
app.get("/api/errors/401",(req,res)=>res.status(401).json({success:false,status:401,error:"Unauthorized",message:"JWT жоқ немесе жарамсыз"}));
app.get("/api/errors/403",(req,res)=>res.status(403).json({success:false,status:403,error:"Forbidden",message:"Customer admin операциясын орындай алмайды"}));
app.get("/api/errors/404",(req,res)=>res.status(404).json({success:false,status:404,error:"Not Found",message:"Фильм немесе басқа ресурс табылмады"}));
app.get("/api/errors/409",(req,res)=>res.status(409).json({success:false,status:409,error:"Conflict",message:"Бұл email немесе фильм бұрыннан тіркелген"}));
app.get("/api/errors/422",(req,res)=>res.status(422).json({success:false,status:422,error:"Unprocessable Content",message:"Рейтинг 1–10 аралығында емес"}));
app.get("/api/errors/429",demoLimit,(req,res)=>res.json({success:true,status:200,message:"Төртінші сұраныста 429 шықуы керек"}));
app.get("/api/errors/500",(req,res)=>{if(process.env.NODE_ENV=== "production")return res.status(403).json({success:false,status:403,error:"Forbidden",message:"Тест маршруты production-да жабық"});res.status(500).json({success:false,status:500,error:"Internal Server Error",message:"Қауіпсіз тесттік сервер қатесі"})});
app.get("/api/errors/502",(req,res)=>res.status(502).json({success:false,status:502,error:"Bad Gateway",message:"Қосымша сервис жарамды жауап қайтармады"}));
app.get("/api/errors/503",(req,res)=>res.status(503).json({success:false,status:503,error:"Service Unavailable",message:"MongoDB немесе MySQL қоры уақытша қолжетімсіз"}));

app.use((req, res) => {
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(404).json({ error: "API endpoint табылмады." });
  }
  res.status(404).render("error", { message: "Бет табылмады." });
});

app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/movieDB");
    console.log("MongoDB-ге қосылды: movieDB");
    app.listen(PORT, () => console.log(`Сервер іске қосылды: http://localhost:${PORT}`));
  } catch (error) {
    console.error("MongoDB-ге қосылу қатесі:", error.message);
    process.exit(1);
  }
}

if (require.main === module) start();
module.exports = app;
