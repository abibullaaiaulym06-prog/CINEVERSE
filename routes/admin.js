const express=require("express");const auth=require("../middleware/auth");const authorize=require("../middleware/authorize");const User=require("../models/User");const LoginHistory=require("../models/LoginHistory");const router=express.Router();router.use(auth,authorize("admin"));
router.get("/users",async(req,res,next)=>{try{const users=await User.find().select("name username email role createdAt lastLoginAt").sort({createdAt:-1});res.json({success:true,status:200,data:users});}catch(e){next(e)}});
router.get("/login-history",async(req,res,next)=>{try{const history=await LoginHistory.find().populate("userId","name email role").sort({createdAt:-1}).limit(200);res.json({success:true,status:200,data:history});}catch(e){next(e)}});
module.exports=router;
