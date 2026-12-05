const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const User = require("../models/User");
const LoginHistory = require("../models/LoginHistory");
const auth = require("../middleware/auth");
const router = express.Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, status: 429, error: "Too Many Requests", message: "Сұраулар саны шектен асты" } });

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (req.body.role === "admin") return res.status(403).json({ success:false,status:403,error:"Forbidden",message:"Админ рөлін тіркеу кезінде қолдануға болмайды" });
    if (name.length < 2 || name.length > 100) return res.status(400).json({ success:false,status:400,error:"Bad Request",message:"Аты-жөні 2-100 таңба болуы керек" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success:false,status:400,error:"Bad Request",message:"Email пішімі дұрыс емес" });
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return res.status(422).json({ success:false,status:422,error:"Unprocessable Content",message:"Құпиясөзде 8 таңба, әріп және цифр болуы керек" });
    if (await User.findOne({ email })) return res.status(409).json({ success:false,status:409,error:"Conflict",message:"Бұл email тіркелген" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, username: name, email, passwordHash, role: "customer" });
    res.status(201).json({ success:true,status:201,message:"Тіркелу сәтті аяқталды",user:{id:String(user._id),name:user.name,email:user.email,role:user.role} });
  } catch (error) { next(error); }
});

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ success:false,status:401,error:"Unauthorized",message:"Email немесе құпиясөз қате" });
    const token = jwt.sign({ sub:String(user._id), role:user.role }, process.env.JWT_SECRET, { algorithm:"HS256", expiresIn:process.env.JWT_EXPIRES_IN || "2h" });
    user.lastLoginAt = new Date();
    await user.save();
    await LoginHistory.create({ userId:user._id, ip:req.ip, userAgent:req.get("user-agent") || "" });
    res.cookie("cineverse_token", token, { httpOnly:true, sameSite:"lax", secure:process.env.NODE_ENV === "production", maxAge:2*60*60*1000 });
    res.json({ success:true,status:200,message:"Кіру сәтті",token,user:{id:String(user._id),name:user.name,email:user.email,role:user.role} });
  } catch (error) { next(error); }
});

router.post("/logout", (req,res)=>{ res.clearCookie("cineverse_token"); res.json({success:true,status:200,message:"Жүйеден шықтыңыз"}); });
router.get("/profile", auth, (req,res)=>res.json({success:true,status:200,user:req.user}));

module.exports = router;
