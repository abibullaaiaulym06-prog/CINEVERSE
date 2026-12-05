const { validationResult } = require("express-validator");
module.exports=(req,res,next)=>{const result=validationResult(req);if(!result.isEmpty())return res.status(422).json({success:false,status:422,error:"Unprocessable Content",message:"Енгізілген деректер жарамсыз",errors:result.array().map(e=>({field:e.path,message:e.msg}))});next();};
