const fs=require("node:fs");
const path=require("node:path");
const {loadConfig}=require("../config");
const {createPool}=require("./pool");
async function migrate(pool,directory=path.join(__dirname,"../../migrations")){
 await pool.query("CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
 const files=fs.readdirSync(directory).filter(n=>n.endsWith(".sql")).sort();
 for(const file of files){
  const done=await pool.query("SELECT 1 FROM schema_migrations WHERE version=$1",[file]);
  if(done.rowCount>0) continue;
  const sql=fs.readFileSync(path.join(directory,file),"utf8"); const client=await pool.connect();
  try{await client.query("BEGIN"); await client.query(sql); await client.query("INSERT INTO schema_migrations(version) VALUES ($1)",[file]); await client.query("COMMIT"); console.log("Applied migration: "+file);}
  catch(error){await client.query("ROLLBACK"); throw error;} finally{client.release();}
 }
}
if(require.main===module){let pool;(async()=>{pool=createPool(loadConfig());await migrate(pool);console.log("Database migrations are up to date.");})().catch(e=>{console.error("Migration failed:",e.message);process.exitCode=1;}).finally(async()=>{if(pool)await pool.end();});}
module.exports={migrate};
