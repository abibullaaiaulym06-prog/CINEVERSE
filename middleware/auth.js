const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function auth(req, res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;
    const token = bearer || req.cookies?.cineverse_token;
    if (!token) return res.status(401).json({ success: false, status: 401, error: "Unauthorized", message: "Кіру қажет" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("-passwordHash");
    if (!user) return res.status(401).json({ success: false, status: 401, error: "Unauthorized", message: "Пайдаланушы табылмады" });
    req.user = { id: String(user._id), name: user.name, username: user.username, email: user.email, role: user.role };
    next();
  } catch (error) {
    error.status = 401;
    error.publicMessage = "Токен жарамсыз немесе мерзімі өтіп кеткен";
    next(error);
  }
};
