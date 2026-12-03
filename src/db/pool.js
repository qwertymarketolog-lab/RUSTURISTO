const {Pool}=require("pg");
function createPool(config){
 const connectionUrl=new URL(config.databaseUrl);
 // pg-connection-string can override the explicit SSL object when sslmode is
 // present in the URL. Keep TLS certificate verification under our control.
 if(config.databaseSsl) connectionUrl.searchParams.delete("sslmode");
 return new Pool({connectionString:connectionUrl.toString(),ssl:config.databaseSsl?{rejectUnauthorized:true}:false,max:10,idleTimeoutMillis:30000,connectionTimeoutMillis:5000,application_name:"rusturisto-api"});
}
module.exports={createPool};
