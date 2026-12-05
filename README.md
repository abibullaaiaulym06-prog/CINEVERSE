# CINEVERSE — Фильмдер каталогы

CINEVERSE — Node.js, Express.js және EJS негізінде жасалған қазақ тіліндегі фильмдер каталоги. Сайтта фильмдерді іздеу және жанр бойынша фильтрациялау, актерлер мен режиссерлерді қарау, пікір қалдыру, рейтинг беру, таңдаулы фильмдер және жеке кабинет бар. Оригиналды CINEVERSE дизайны сақталған.

Негізгі деректер қоры: MongoDB/Mongoose. MySQL және Sequelize бөлек оқу модуль ретінде қосылған.

## Технологиялар

- Node.js және Express.js
- EJS шаблондар жүйесі
- MongoDB және Mongoose
- MySQL және mysql2
- Sequelize ORM
- bcryptjs және JSON Web Token
- cookie-parser
- express-validator және express-rate-limit
- Supertest және Postman

## Жоба беттері

| Бет | Сілтеме | Мүмкіндігі |
|---|---|---|
| Басты бет | http://localhost:3000/ | Каталог, іздеу және жанр фильтрациясы |
| Жанрлар | http://localhost:3000/genres | Жанрлар тізімі және фильм саны |
| Актерлер | http://localhost:3000/actors | Актерлер және олардың фильмдері |
| Режиссерлер | http://localhost:3000/directors | Режиссерлер және олардың фильмдері |
| Пікірлер | http://localhost:3000/reviews | Барлық пайдаланушы пікірлері |
| Фильм қосу | http://localhost:3000/movies/new | Admin үшін жаңа фильм формасы |
| Фильм өзгерту | http://localhost:3000/movies/:id/edit | Admin үшін фильмді өзгерту беті |
| Тіркелу | http://localhost:3000/register | Жаңа Customer тіркеу |
| Кіру | http://localhost:3000/login | Email/password және JWT кіру |
| Жеке кабинет | http://localhost:3000/profile | Жеке деректер, пікірлер және избранное |
| Таңдаулылар | http://localhost:3000/favorites | Пайдаланушының избранный фильмдері |
| Әкімші панелі | http://localhost:3000/admin | Статистика және каталог басқаруы |
| API | http://localhost:3000/api | REST API және HTTP қателер демонстрациясы |

## №7 — Деректер қорымен жұмыс

- MongoDB серверіне қосылу және native MongoDB `MongoClient`
- `insertOne`, `insertMany`, `find`, `findOne`, `updateOne`, `updateMany`, `deleteOne`, `deleteMany`
- Фильтрация және сортировка
- Express арқылы MongoDB CRUD
- Бөлек оқу коллекциясы `lab7_native_demo`
- Mongoose модельдері: Movie, Genre, Actor, Director, Review, User және UserProfile
- required, trim, enum, unique, min, max, match, ObjectId сілтемелері және индекстер
- populate арқылы байланыс деректерін алу
- MySQL: `config/mysql.js`, `mysql2`, Connection Pool және Promise API
- Sequelize: `config/sequelize.js`, `routes/sequelize.js`, `models/sql/index.js`
- MySQL тексеруі: http://localhost:3000/api/sql/health
- Sequelize тексеруі: http://localhost:3000/api/sequelize/health
- Sequelize фильмдері: http://localhost:3000/api/sequelize/movies

Sequelize байланыстары:

- User — UserProfile: One-to-One
- Director — Movie: One-to-Many
- Movie — Review: One-to-Many
- User — Review: One-to-Many
- Movie — Actor: Many-to-Many арқылы MovieActor
- Movie — Genre: Many-to-Many арқылы MovieGenre

## №8 — Валидация және HTTP-қателер

- Mongoose валидаторлары: required, trim, minlength, maxlength, min, max, enum, unique, match
- express-validator
- Email пішімі және email unique тексеруі
- Құпиясөздің ұзындығы, әріп және сан талаптары
- Фильм аты, жылы, ұзақтығы, жанры, режиссері, актерлері және poster URL тексеруі
- Рейтинг 1–10 аралығы
- Пікірдің бос еместігі және ұзындығы
- Пайдаланушының JWT арқылы автор екендігін тексеру
- Бір пайдаланушының бір фильмге бір пікірі
- Орталық қате өңдеуші: `middleware/errorHandler.js`
- Валидация middleware: `middleware/validation.js`
- express-rate-limit шектеулі сұраныстар үшін

Қате форматтары:

- 400 — Bad Request
- 401 — Unauthorized
- 403 — Forbidden
- 404 — Not Found
- 409 — Conflict
- 422 — Unprocessable Content
- 429 — Too Many Requests
- 500 — Internal Server Error
- 502 — Bad Gateway
- 503 — Service Unavailable

Қате тексеру беті: http://localhost:3000/api

## №9 — Аутентификация және авторизация

- `/register` бетінде пайдаланушыны тіркеу
- `/login` бетінде кіру
- bcryptjs арқылы пароль хэштеу
- JWT шығару және HS256 алгоритмі
- HttpOnly cookie
- Production режимінде Secure cookie
- Authorization: Bearer TOKEN қолдауы
- Authentication middleware: `middleware/auth.js`
- Authorization middleware: `middleware/authorize.js`
- CSRF origin/referer тексеруі: `middleware/csrf.js`
- Customer және Admin рөлдері
- Customer admin операциясын жасай алмайды
- Пікірді автор немесе admin өзгерте алады
- Жеке кабинет және login history
- Таңдаулы фильмдер тізімі
- Admin құру скрипті: `scripts/create-admin.js`

## №10 — Тесттер және құжаттау

- Supertest тесттері
- 10 негізгі тест сценарийі
- 400, 401, 403, 404, 409, 422, 429, 500 және 503 тексерулері
- Customer/admin тесттері
- MongoDB CRUD тесттері
- MySQL және Sequelize тексерулері
- Postman Collection
- Postman Environment
- README толық құжаттамасы
- Қорғанысқа арналған бірізді беттер мен API сілтемелер

Тесті іске қосу:

```bash
npm test
```

Тест нәтижесі: 14 PASS / 0 FAIL.

Postman файлдары:

- `postman/cineverse.postman_collection.json`
- `postman/cineverse.postman_environment.json`

## REST API

Қоғамдық маршруттар:

- `GET /api/movies`
- `GET /api/movies/:id`
- `GET /api/genres`
- `GET /api/actors`
- `GET /api/directors`
- `GET /api/movies/:id/reviews`
- `POST /api/register`
- `POST /api/login`

Авторизацияланған маршруттар:

- `GET /api/profile`
- `POST /api/logout`
- `POST /api/movies/:id/reviews`
- `PUT /api/reviews/:id`
- `DELETE /api/reviews/:id`
- `GET /api/favorites`
- `POST /api/favorites/:movieId`
- `DELETE /api/favorites/:movieId`

Admin маршруттары:

- `POST /api/movies`
- `PUT /api/movies/:id`
- `DELETE /api/movies/:id`
- Жанр, актер және режиссер CRUD
- `GET /api/admin/users`
- `GET /api/admin/login-history`
- `GET /api/admin/statistics`

## Іске қосу

```bash
npm install
npm start
```

Басты бет: http://localhost:3000

GitHub: https://github.com/abibullaaiaulym06-prog/CINEVERSE
