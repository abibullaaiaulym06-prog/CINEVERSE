# CINEVERSE

Сақталған бастапқы дизайн: MongoDB негізгі деректер қоры, Express/EJS frontend, MySQL және Sequelize — бөлек оқу модульдері.

## Қажетті бағдарламалар
- Node.js
- MongoDB 127.0.0.1:27017
- Қосымша: MySQL 127.0.0.1:3306

## Жергілікті іске қосу
```bash
npm install
npm start
```

Бет: http://localhost:3000

## Админ жасау
.env ішінде ADMIN_NAME, ADMIN_EMAIL және ADMIN_PASSWORD енгізіп:
```bash
npm run create-admin
```

## Командалар
- npm start
- npm run dev
- npm test
- npm run init-mysql
- npm run lab:mongodb
- npm run lab:mysql
- npm run lab:sequelize

## Тіркелу және кіру
- /register
- /login
- Customer қолжетімді: /profile, /favorites
- Admin қолжетімді: /admin, /movies/new

## API
- POST /api/register
- POST /api/login
- POST /api/logout
- GET /api/profile
- /api/movies
- /api/favorites
- /api/sql
- /api/sequelize
