module.exports = function csrfProtection(req,res,next){
  if (!["POST","PUT","PATCH","DELETE"].includes(req.method)) return next();
  if (!req.cookies?.cineverse_token) return next();
  const origin=req.get("origin");
  const referer=req.get("referer");
  const host=req.get("host");
  const source=origin || referer;
  if (source) {
    try { const u=new URL(source); if (u.host !== host) return res.status(403).json({success:false,status:403,error:"Forbidden",message:"CSRF тексерісі сәтсіз"}); }
    catch (_) { return res.status(403).json({success:false,status:403,error:"Forbidden",message:"CSRF тексерісі сәтсіз"}); }
  }
  next();
};
