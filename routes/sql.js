const express=require("express");const {pool}=require("../config/mysql");const auth=require("../middleware/auth");const authorize=require("../middleware/authorize");
const router=express.Router();
router.get("/health",async(req,res,next)=>{try{const [rows]=await pool.query("SELECT 1 AS ok");res.json({success:true,status:200,database:"mysql",result:rows});}catch(e){e.status=503;next(e)}});
router.get("/movies",auth,authorize("admin"),async(req,res,next)=>{try{const [rows]=await pool.query("SELECT id,title,releaseYear,rating FROM movies ORDER BY id DESC LIMIT 100");res.json({success:true,status:200,data:rows});}catch(e){e.status=503;next(e)}});
module.exports=router;
