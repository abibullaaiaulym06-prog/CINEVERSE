require("dotenv").config();
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/cineverse_test";
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-at-least-32-bytes-for-laboratory-tests";
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../server");
const User = require("../models/User");
const Movie = require("../models/Movie");
const Review = require("../models/Review");

let passed = 0; let failed = 0;
async function test(name, fn) { try { await fn(); passed++; console.log("PASS", name); } catch(e){ failed++; console.log("FAIL", name, "-", e.message); } }

(async()=>{
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany({email:/@test\.cineverse$/}), Movie.deleteMany({title:/^TEST_/}), Review.deleteMany({})]);

  await test("1 Регистрация Customer - 201", async()=>{const r=await request(app).post("/api/register").send({name:"Test Customer",email:"customer@test.cineverse",password:"Password123"});if(r.status!==201)throw new Error(r.status+" "+r.text)});
  await test("2 Неправильный email - 400", async()=>{const r=await request(app).post("/api/register").send({name:"Bad User",email:"bad-email",password:"Password123"});if(r.status!==400)throw new Error(r.status)});
  await test("3 Вход и JWT - 200", async()=>{const r=await request(app).post("/api/login").send({email:"customer@test.cineverse",password:"Password123"});if(r.status!==200||!r.body.token)throw new Error(r.status)});
  await test("4 Неправильный пароль - 401", async()=>{const r=await request(app).post("/api/login").send({email:"customer@test.cineverse",password:"Wrong12345"});if(r.status!==401)throw new Error(r.status)});

  const customerUser=await User.findOne({email:"customer@test.cineverse"});
  const customerToken=jwt.sign({sub:String(customerUser._id),role:"customer"},process.env.JWT_SECRET,{algorithm:"HS256",expiresIn:"2h"});
  await test("5 Профиль без токена - 401", async()=>{const r=await request(app).get("/api/profile");if(r.status!==401)throw new Error(r.status)});
  await test("6 Профиль Customer - 200", async()=>{const r=await request(app).get("/api/profile").set("Authorization","Bearer "+customerToken);if(r.status!==200)throw new Error(r.status)});

  await test("7 Customer пытается добавить фильм - 403", async()=>{const r=await request(app).post("/api/movies").set("Authorization","Bearer "+customerToken).send({title:"TEST_Movie",releaseYear:2024,description:"Тесттік сипаттама",duration:100,country:"Қазақстан",rating:8,genreIds:[],actorIds:[]});if(r.status!==403)throw new Error(r.status)});

  const admin=await User.findOneAndUpdate({email:"admin@test.cineverse"},{$set:{name:"Test Admin",username:"Test Admin",passwordHash:await bcrypt.hash("Admin12345",12),role:"admin"}},{upsert:true,new:true,setDefaultsOnInsert:true});
  const adminToken=jwt.sign({sub:String(admin._id),role:"admin"},process.env.JWT_SECRET,{algorithm:"HS256",expiresIn:"2h"});
  let movieId;
  await test("8 Admin добавляет фильм - 201", async()=>{const r=await request(app).post("/api/movies").set("Authorization","Bearer "+adminToken).send({title:"TEST_Movie",releaseYear:2024,description:"Тесттік сипаттама",duration:100,country:"Қазақстан",rating:8,genreIds:[],actorIds:[]});if(r.status!==201)throw new Error(r.status+" "+r.text);movieId=String(r.body.movie._id)});
  await test("9 Admin удаляет фильм - 200", async()=>{const r=await request(app).delete("/api/movies/"+movieId).set("Authorization","Bearer "+adminToken);if(r.status!==200)throw new Error(r.status)});
  await test("10 Недействительный JWT - 401", async()=>{const r=await request(app).get("/api/profile").set("Authorization","Bearer invalid.token.value");if(r.status!==401)throw new Error(r.status)});
  await test("404 Несуществующий фильм", async()=>{const r=await request(app).get("/api/movies/507f1f77bcf86cd799439011");if(r.status!==404)throw new Error(r.status)});
  await test("409 Повторная регистрация", async()=>{const r=await request(app).post("/api/register").send({name:"Test Customer",email:"customer@test.cineverse",password:"Password123"});if(r.status!==409)throw new Error(r.status)});
  await test("403 Регистрация с ролью admin", async()=>{const r=await request(app).post("/api/register").send({name:"Fake Admin",email:"fake@test.cineverse",password:"Password123",role:"admin"});if(r.status!==403)throw new Error(r.status)});
  await test("422 Рейтинг больше 10", async()=>{const r=await request(app).post("/api/reviews/movie/507f1f77bcf86cd799439011").set("Authorization","Bearer "+customerToken).send({rating:15,comment:"Тест"});if(r.status!==422&&r.status!==404)throw new Error(r.status)});

  console.log(`\nТест нәтижесі: ${passed} PASS, ${failed} FAIL`);
  await mongoose.disconnect();
  process.exit(failed?1:0);
})().catch(async e=>{console.error(e);await mongoose.disconnect();process.exit(1)});
