const express=require("express");const auth=require("../middleware/auth");const authorize=require("../middleware/authorize");const {sequelize,Movie,Genre,Director,Actor,Review,User}=require("../models/sql");const router=express.Router();
router.get("/health",async(req,res,next)=>{try{await sequelize.authenticate();res.json({success:true,status:200,database:"sequelize",message:"Қосылым сәтті"})}catch(e){e.status=503;next(e)}});
router.get("/movies",async(req,res,next)=>{try{const data=await Movie.findAll({include:[Director,Genre,Actor,Review],order:[["createdAt","DESC"]],limit:100});res.json({success:true,status:200,data})}catch(e){e.status=503;next(e)}});
router.get("/movies/:id",async(req,res,next)=>{try{const item=await Movie.findByPk(req.params.id,{include:[Director,Genre,Actor,Review]});if(!item)return res.status(404).json({success:false,status:404,error:"Not Found",message:"Фильм табылмады"});res.json({success:true,status:200,data:item})}catch(e){next(e)}});
router.post("/movies",auth,authorize("admin"),async(req,res,next)=>{try{const item=await Movie.create(req.body);res.status(201).json({success:true,status:201,data:item})}catch(e){next(e)}});
module.exports=router;
