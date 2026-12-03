const {loadConfig}=require("./config");
const {createPool}=require("./db/pool");
const {createApp}=require("./app");
async function main(){const config=loadConfig();const pool=createPool(config);const app=createApp({pool,config});const server=app.listen(config.port,()=>console.log("RusTuristo API listening on port "+config.port));
 const shutdown=signal=>{console.log(signal+" received; shutting down");server.close(async()=>{await pool.end();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();};
 process.on("SIGTERM",()=>shutdown("SIGTERM"));process.on("SIGINT",()=>shutdown("SIGINT"));
}
main().catch(error=>{console.error("Server startup failed:",error.message);process.exit(1);});
