require("dotenv").config();
const mongoose = require("mongoose");
const Genre = require("./models/Genre");
const Actor = require("./models/Actor");
const Director = require("./models/Director");
const Movie = require("./models/Movie");
const User = require("./models/User");
const UserProfile = require("./models/UserProfile");
const Review = require("./models/Review");

const genresData = [
  { name: "Ғылыми фантастика", description: "Ғарыш, ғылым және болашақ туралы хикаялар" },
  { name: "Драма", description: "Адам өмірі мен маңызды таңдаулар туралы фильмдер" },
  { name: "Шытырман оқиға", description: "Саяхат пен күтпеген оқиғаларға толы фильмдер" },
  { name: "Комедия", description: "Көңіл көтеріп, күлкі сыйлайтын фильмдер" },
  { name: "Триллер", description: "Шиеленіс пен жұмбаққа толы оқиғалар" },
  { name: "Қылмыс", description: "Тергеу, қылмыс әлемі және әділдік туралы" },
  { name: "Романтика", description: "Махаббат пен қарым-қатынас туралы хикаялар" },
  { name: "Анимация", description: "Әр жастағы көрерменге арналған анимациялық фильмдер" },
  { name: "Отбасылық", description: "Бірге тамашалауға арналған жылы оқиғалар" },
  { name: "Тарихи", description: "Тарихи кезеңдер мен тұлғалар туралы фильмдер" },
  { name: "Спорт", description: "Жеңіс, табандылық және команда рухы туралы" },
  { name: "Қазақ киносы", description: "Қазақстанда түсірілген отандық фильмдер" },
  { name: "Фэнтези", description: "Қиял әлемдері мен сиқырлы оқиғалар" },
  { name: "Қорқынышты", description: "Қорқыныш пен тылсымға толы фильмдер" }
];

const peopleData = [
  { name: "Christopher Nolan", country: "Ұлыбритания / АҚШ", role: "director" },
  { name: "Greta Gerwig", country: "АҚШ", role: "director" },
  { name: "Denis Villeneuve", country: "Канада", role: "director" },
  { name: "Bong Joon-ho", country: "Оңтүстік Корея", role: "director" },
  { name: "Hayao Miyazaki", country: "Жапония", role: "director" },
  { name: "Peter Jackson", country: "Жаңа Зеландия", role: "director" },
  { name: "Quentin Tarantino", country: "АҚШ", role: "director" },
  { name: "Satybaldy Narymbetov", country: "Қазақстан", role: "director" },
  { name: "Akan Satayev", country: "Қазақстан", role: "director" },
  { name: "Adilkhan Yerzhanov", country: "Қазақстан", role: "director" },
  { name: "Rajkumar Hirani", country: "Үндістан", role: "director" },
  { name: "Pete Docter", country: "АҚШ", role: "director" },
  { name: "Wes Anderson", country: "АҚШ", role: "director" },
  { name: "Askhat Kuchinchirekov", country: "Қазақстан", role: "director" },
  { name: "Matthew McConaughey", country: "АҚШ", role: "actor" },
  { name: "Anne Hathaway", country: "АҚШ", role: "actor" },
  { name: "Jessica Chastain", country: "АҚШ", role: "actor" },
  { name: "Leonardo DiCaprio", country: "АҚШ", role: "actor" },
  { name: "Cillian Murphy", country: "Ирландия", role: "actor" },
  { name: "Timothee Chalamet", country: "АҚШ", role: "actor" },
  { name: "Zendaya", country: "АҚШ", role: "actor" },
  { name: "Margot Robbie", country: "Австралия", role: "actor" },
  { name: "Ryan Gosling", country: "Канада", role: "actor" },
  { name: "Christian Bale", country: "Ұлыбритания", role: "actor" },
  { name: "Heath Ledger", country: "Австралия", role: "actor" },
  { name: "Emily Blunt", country: "Ұлыбритания", role: "actor" },
  { name: "Song Kang-ho", country: "Оңтүстік Корея", role: "actor" },
  { name: "Choi Woo-shik", country: "Оңтүстік Корея", role: "actor" },
  { name: "Masaki Suda", country: "Жапония", role: "actor" },
  { name: "Elijah Wood", country: "АҚШ", role: "actor" },
  { name: "Viggo Mortensen", country: "АҚШ", role: "actor" },
  { name: "Rumi Hiiragi", country: "Жапония", role: "actor" },
  { name: "Miyu Irino", country: "Жапония", role: "actor" },
  { name: "Shah Rukh Khan", country: "Үндістан", role: "actor" },
  { name: "Aamir Khan", country: "Үндістан", role: "actor" },
  { name: "Ralph Fiennes", country: "Ұлыбритания", role: "actor" },
  { name: "Saoirse Ronan", country: "Ирландия", role: "actor" },
  { name: "Jamie Foxx", country: "АҚШ", role: "actor" },
  { name: "Tina Fey", country: "АҚШ", role: "actor" },
  { name: "Murat Bisengaliev", country: "Қазақстан", role: "actor" },
  { name: "Sanzhar Madi", country: "Қазақстан", role: "actor" },
  { name: "Aruzhan Jazilbekova", country: "Қазақстан", role: "actor" },
  { name: "Berik Aitzhanov", country: "Қазақстан", role: "actor" },
  { name: "Erkebulan Dairov", country: "Қазақстан", role: "actor" },
  { name: "Samal Yeslyamova", country: "Қазақстан", role: "actor" },
  { name: "Yerkebulan Toqtar", country: "Қазақстан", role: "actor" }
];

const moviesData = [
  {
    title: "Interstellar", releaseYear: 2014, country: "АҚШ", duration: 169, rating: 8.7,
    description: "Ғарышкерлер адамзатқа жаңа мекен іздеп, уақыт пен кеңістіктің шегінен өтеді.",
    director: "Christopher Nolan", actors: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    genres: ["Ғылыми фантастика", "Драма", "Шытырман оқиға"], poster: "gEU2Qni6E77NI6lCU6MxlNBvIx.jpg"
  },
  {
    title: "Inception", releaseYear: 2010, country: "АҚШ", duration: 148, rating: 8.8,
    description: "Түстер әлеміне енетін топ адам санасындағы құпия идеяны ұрлауға тырысады.",
    director: "Christopher Nolan", actors: ["Leonardo DiCaprio", "Cillian Murphy"],
    genres: ["Ғылыми фантастика", "Триллер", "Шытырман оқиға"], poster: "oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg"
  },
  {
    title: "Dune: Part Two", releaseYear: 2024, country: "АҚШ", duration: 166, rating: 8.5,
    description: "Пол Атрейдес шөл планетасында фремендермен одақ құрып, тағдырына қарсы тұрады.",
    director: "Denis Villeneuve", actors: ["Timothee Chalamet", "Zendaya"],
    genres: ["Ғылыми фантастика", "Шытырман оқиға", "Драма"], poster: "1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg"
  },
  {
    title: "The Dark Knight", releaseYear: 2008, country: "АҚШ", duration: 152, rating: 9.0,
    description: "Бэтмен Готэм қаласын хаосқа батырғысы келген Джокермен бетпе-бет келеді.",
    director: "Christopher Nolan", actors: ["Christian Bale", "Heath Ledger"],
    genres: ["Қылмыс", "Драма", "Триллер"], poster: "qJ2tW6WMUDux911r6m7haRef0WH.jpg"
  },
  {
    title: "Oppenheimer", releaseYear: 2023, country: "АҚШ", duration: 180, rating: 8.3,
    description: "Ғалым Роберт Оппенгеймердің өмірі және атом бомбасын жасау кезіндегі таңдауы.",
    director: "Christopher Nolan", actors: ["Cillian Murphy", "Emily Blunt"],
    genres: ["Тарихи", "Драма", "Триллер"], poster: "ptpr0kGAckfQkJeJIt8st5dglvd.jpg"
  },
  {
    title: "Barbie", releaseYear: 2023, country: "АҚШ", duration: 114, rating: 7.0,
    description: "Барби мінсіз әлемінен шынайы өмірге сапар шегіп, өзін тануға кіріседі.",
    director: "Greta Gerwig", actors: ["Margot Robbie", "Ryan Gosling"],
    genres: ["Комедия", "Фэнтези", "Романтика"], poster: "iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg"
  },
  {
    title: "Parasite", releaseYear: 2019, country: "Оңтүстік Корея", duration: 132, rating: 8.5,
    description: "Екі отбасының тағдыры тоғысқанда, әлеуметтік айырмашылық күтпеген қақтығысқа әкеледі.",
    director: "Bong Joon-ho", actors: ["Song Kang-ho", "Choi Woo-shik"],
    genres: ["Триллер", "Драма", "Комедия"], poster: "7IiTTgloJzvGI1TAYymCfbfl3vT.jpg"
  },
  {
    title: "Spirited Away", releaseYear: 2001, country: "Жапония", duration: 125, rating: 8.6,
    description: "Тылсым әлемде қалған Тихиро ата-анасын құтқару үшін батылдық танытады.",
    director: "Hayao Miyazaki", actors: ["Rumi Hiiragi", "Miyu Irino"],
    genres: ["Анимация", "Фэнтези", "Отбасылық"], poster: "39wmItIWsg5sZMyRUHLkWBcuVCM.jpg"
  },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring", releaseYear: 2001, country: "Жаңа Зеландия / АҚШ", duration: 178, rating: 8.8,
    description: "Фродо мен оның серіктері Құдірет сақинасын жою үшін ұзақ сапарға шығады.",
    director: "Peter Jackson", actors: ["Elijah Wood", "Viggo Mortensen"],
    genres: ["Фэнтези", "Шытырман оқиға", "Драма"], poster: "6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg"
  },
  {
    title: "3 Idiots", releaseYear: 2009, country: "Үндістан", duration: 170, rating: 8.4,
    description: "Үш достың студенттік өмірі, арманы мен білім жүйесіне қойған сұрақтары.",
    director: "Rajkumar Hirani", actors: ["Shah Rukh Khan", "Aamir Khan"],
    genres: ["Комедия", "Драма", "Отбасылық"], poster: "66A9MqXOyVFCssoloscw79z8Tew.jpg"
  },
  {
    title: "Қазақ хандығы: Алмас қылыш", releaseYear: 2016, country: "Қазақстан", duration: 133, rating: 7.2,
    description: "Қазақ хандығының құрылуы мен Керей мен Жәнібектің елдік жолындағы күресі.",
    director: "Satybaldy Narymbetov", actors: ["Berik Aitzhanov", "Erkebulan Dairov"],
    genres: ["Қазақ киносы", "Тарихи", "Драма"], poster: "6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg"
  },
  {
    title: "Рэкетир", releaseYear: 2007, country: "Қазақстан", duration: 95, rating: 7.1,
    description: "Алматыдағы жас боксшының тоқсаныншы жылдардағы қатал өмір жолы.",
    director: "Akan Satayev", actors: ["Murat Bisengaliev", "Aruzhan Jazilbekova"],
    genres: ["Қазақ киносы", "Қылмыс", "Драма"], poster: "7WsyChQLEftFiDOVTGkv3hFpyyt.jpg"
  },
  {
    title: "Томирис", releaseYear: 2019, country: "Қазақстан", duration: 156, rating: 6.5,
    description: "Сақ патшайымы Томиристің елін қорғау жолындағы тарихи күресі.",
    director: "Akan Satayev", actors: ["Aruzhan Jazilbekova", "Berik Aitzhanov"],
    genres: ["Қазақ киносы", "Тарихи", "Шытырман оқиға"], poster: "t6HIqrRAclMCA60NsSmeqe9RmNV.jpg"
  },
  {
    title: "Әміре", releaseYear: 2018, country: "Қазақстан", duration: 110, rating: 7.0,
    description: "Әнші Әміре Қашаубаевтың Париж сахнасына дейінгі өнер жолы.",
    director: "Satybaldy Narymbetov", actors: ["Sanzhar Madi", "Samal Yeslyamova"],
    genres: ["Қазақ киносы", "Тарихи", "Драма"], poster: "xBHvZcjRiWyobQ9kxBhO6B2dtRI.jpg"
  },
  {
    title: "Қаш", releaseYear: 2022, country: "Қазақстан", duration: 105, rating: 7.4,
    description: "Ашаршылық жылдарында ауылын аман алып қалуға ұмтылған жас жігіттің хикаясы.",
    director: "Adilkhan Yerzhanov", actors: ["Erkebulan Dairov", "Samal Yeslyamova"],
    genres: ["Қазақ киносы", "Драма", "Тарихи"], poster: "mQ5ziZkI4xQ8V5Un5pY7LQ5JbQn.jpg"
  },
  {
    title: "Bauryna Salu", releaseYear: 2023, country: "Қазақстан", duration: 113, rating: 7.8,
    description: "Дәстүр бойынша әжесінің қолында өскен баланың балалық шағы мен отбасы жайлы.",
    director: "Askhat Kuchinchirekov", actors: ["Yerkebulan Toqtar", "Samal Yeslyamova"],
    genres: ["Қазақ киносы", "Драма", "Отбасылық"], poster: "d5NXSklXo0qyIYkgV94XAgMIckC.jpg"
  },
  {
    title: "Soul", releaseYear: 2020, country: "АҚШ", duration: 100, rating: 8.0,
    description: "Музыкант Джо өмірдің мәнін іздеп, жан әлеміне ерекше сапар жасайды.",
    director: "Pete Docter", actors: ["Jamie Foxx", "Tina Fey"],
    genres: ["Анимация", "Отбасылық", "Комедия"], poster: "hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg"
  },
  {
    title: "The Grand Budapest Hotel", releaseYear: 2014, country: "АҚШ / Германия", duration: 99, rating: 8.1,
    description: "Қона буудлын консьерж мен жас қызметкері ұрланған картинаны қайтаруға кіріседі.",
    director: "Wes Anderson", actors: ["Ralph Fiennes", "Saoirse Ronan"],
    genres: ["Комедия", "Шытырман оқиға", "Қылмыс"], poster: "eWdyYQreja6JGCzqHWXpWHDrrPo.jpg"
  }
];

const reviewsData = [
  { movie: "Interstellar", username: "Aruzhan", rating: 10, comment: "Музыкасы мен ғарыш көріністері керемет. Соңына дейін әсерін жоғалтпайды." },
  { movie: "Interstellar", username: "Dias", rating: 9, comment: "Отбасы туралы өте жылы оқиға, ғылыми фантастикасымен үйлесімі ұнады." },
  { movie: "Parasite", username: "Mira", rating: 9, comment: "Әр көрінісінде жаңа мағына ашылады. Күшті қойылым." },
  { movie: "Dune: Part Two", username: "Arman", rating: 9, comment: "Үлкен экранға лайық эпикалық әлем мен тамаша музыка." },
  { movie: "Қазақ хандығы: Алмас қылыш", username: "Aigerim", rating: 8, comment: "Тарихымызды көркем тілмен таныстыратын маңызды фильм." },
  { movie: "Bauryna Salu", username: "Nurlan", rating: 9, comment: "Қазақы дәстүр мен балалық шақ туралы шынайы, жүрекке жақын кино." },
  { movie: "Рэкетир", username: "Timur", rating: 8, comment: "Қазақстан киносының есте қалатын туындыларының бірі." },
  { movie: "Spirited Away", username: "Amina", rating: 10, comment: "Қиялға толы әлемі мен нәзік кейіпкерлері ерекше әсер қалдырды." },
  { movie: "Barbie", username: "Dana", rating: 8, comment: "Жарқын комедияның астарында қызық ойлар бар екен." },
  { movie: "The Lord of the Rings: The Fellowship of the Ring", username: "Maksat", rating: 10, comment: "Қайта-қайта көргің келетін аңызға айналған шытырман оқиға." }
];

async function loadPortraits() {
  try {
    const params = new URLSearchParams({
      action: "query",
      titles: peopleData.map(person => person.name).join("|"),
      prop: "pageimages",
      format: "json",
      pithumbsize: "500"
    });
    const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
      headers: { "User-Agent": "CineverseMovieCatalog/1.0 (local project)" }
    });
    if (!response.ok) return new Map();
    const result = await response.json();
    return new Map(Object.values(result.query.pages)
      .filter(page => page.thumbnail?.source)
      .map(page => [page.title.toLowerCase(), page.thumbnail.source]));
  } catch {
    console.warn("Портреттерді жүктеу мүмкін болмады, әдепкі белгі қолданылады.");
    return new Map();
  }
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/movieDB");
  const portraits = await loadPortraits();

  for (const genre of genresData) {
    await Genre.updateOne({ name: genre.name }, { $setOnInsert: genre }, { upsert: true });
  }

  const people = new Map();
  for (const person of peopleData) {
    const Model = person.role === "director" ? Director : Actor;
    const portrait = portraits.get(person.name.toLowerCase());
    const update = {
      $setOnInsert: { fullName: person.name, country: person.country }
    };
    if (portrait) update.$set = { imageUrl: portrait };
    const record = await Model.findOneAndUpdate(
      { fullName: person.name },
      update,
      { upsert: true, new: true }
    );
    people.set(person.name, record);
  }

  const genreMap = new Map((await Genre.find()).map(genre => [genre.name, genre]));
  const movieMap = new Map();
  for (const item of moviesData) {
    const director = people.get(item.director);
    const actorIds = item.actors.map(name => people.get(name)).filter(Boolean).map(actor => actor._id);
    const genreIds = item.genres.map(name => genreMap.get(name)).filter(Boolean).map(genre => genre._id);
    const movie = await Movie.findOneAndUpdate(
      { title: item.title, releaseYear: item.releaseYear },
      {
        $set: { genreIds, actorIds, directorId: director?._id },
        $setOnInsert: {
        title: item.title,
        releaseYear: item.releaseYear,
        description: item.description,
        duration: item.duration,
        country: item.country,
        rating: item.rating,
        posterUrl: `https://image.tmdb.org/t/p/w500/${item.poster}`
        }
      },
      { upsert: true, new: true }
    );
    movieMap.set(item.title, movie);
  }

  const userMap = new Map();
  for (const review of reviewsData) {
    let user = userMap.get(review.username);
    if (!user) {
      user = await User.findOneAndUpdate(
        { username: review.username },
        { $setOnInsert: {
          username: review.username,
          email: `${review.username.toLowerCase()}@demo.cineverse.local`,
          passwordHash: "demo-only"
        } },
        { upsert: true, new: true }
      );
      userMap.set(review.username, user);
      await UserProfile.updateOne(
        { userId: user._id },
        { $setOnInsert: { userId: user._id, displayName: review.username, favoriteGenre: "Кино" } },
        { upsert: true }
      );
    }
    const movie = movieMap.get(review.movie);
    if (movie) {
      await Review.updateOne(
        { movieId: movie._id, userId: user._id },
        { $setOnInsert: { movieId: movie._id, userId: user._id, rating: review.rating, comment: review.comment } },
        { upsert: true }
      );
    }
  }

  console.log(`Seed аяқталды: ${await Movie.countDocuments()} фильм, ${await Genre.countDocuments()} жанр, ${await Review.countDocuments()} пікір.`);
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});