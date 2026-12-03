const express=require("express");
const cors=require("cors");
const helmet=require("helmet");
function createApp({pool,config}){
 const app=express(); app.disable("x-powered-by"); app.use(helmet());
 app.use(cors({origin:config.corsOrigin.split(",").map(v=>v.trim()),methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"]}));
 app.use(express.json({limit:"1mb"}));
 app.get("/api/v1/health",(_req,res)=>res.status(200).json({status:"ok",service:"rusturisto-api",timestamp:new Date().toISOString()}));
 app.get("/api/v1/ready",async(_req,res)=>{try{await pool.query("SELECT 1");res.status(200).json({status:"ready",database:"connected"});}catch(_e){res.status(503).json({status:"not_ready",database:"unavailable"});}});
 app.get("/api/v1",(_req,res)=>res.json({name:"RusTuristo API",version:"v1",status:"foundation",endpoints:{health:"/api/v1/health",readiness:"/api/v1/ready"}}));
 app.use((_req,res)=>res.status(404).json({error:{code:"NOT_FOUND",message:"Endpoint not found"}}));
 app.use((error,_req,res,_next)=>{if(res.headersSent)return;const status=error.status&&error.status>=400&&error.status<500?error.status:500;res.status(status).json({error:{code:status===500?"INTERNAL_ERROR":"BAD_REQUEST",message:status===500?"An unexpected error occurred":error.message}});});
 return app;
}
module.exports={createApp};
