const test=require("node:test");
const assert=require("node:assert/strict");
const request=require("supertest");
const {createApp}=require("../src/app");
const {loadConfig}=require("../src/config");
const {parsePoint,stripHtml}=require("../src/data/import-unesco");
const {loadRegionDataset}=require("../src/data/import-regions");
const {validateDataset:validateCenters}=require("../src/data/import-administrative-centers");
const config={corsOrigin:"http://localhost:5173"};
function makePool(handler=async()=>({rows:[],rowCount:0})){
 const pool={calls:[],query:async(sql,values=[])=>{pool.calls.push({sql,values});return handler(sql,values);}};
 return pool;
}
test("health is live without database",async()=>{const app=createApp({config,pool:{query:async()=>{throw Error("must not query DB");}}});const r=await request(app).get("/api/v1/health");assert.equal(r.status,200);assert.equal(r.body.status,"ok");assert.equal(r.body.service,"rusturisto-api");assert.ok(r.body.timestamp);});
test("readiness succeeds when database responds",async()=>{const app=createApp({config,pool:{query:async()=>({rows:[{"?column?":1}]})}});const r=await request(app).get("/api/v1/ready");assert.equal(r.status,200);assert.deepEqual(r.body,{status:"ready",database:"connected"});});
test("readiness returns 503 when database is unavailable",async()=>{const app=createApp({config,pool:{query:async()=>{throw Error("connection refused");}}});const r=await request(app).get("/api/v1/ready");assert.equal(r.status,503);assert.deepEqual(r.body,{status:"not_ready",database:"unavailable"});});
test("unknown routes return JSON 404",async()=>{const app=createApp({config,pool:{query:async()=>({})}});const r=await request(app).get("/api/v1/missing");assert.equal(r.status,404);assert.equal(r.body.error.code,"NOT_FOUND");});
test("configuration validates required URL and port",()=>{assert.throws(()=>loadConfig({PORT:"4000"}),/DATABASE_URL is required/);assert.throws(()=>loadConfig({PORT:"70000",DATABASE_URL:"postgres://localhost/test"}),/PORT must be an integer/);});
test("API root advertises catalog endpoints",async()=>{const app=createApp({config,pool:makePool()});const r=await request(app).get("/api/v1");assert.equal(r.status,200);assert.equal(r.body.endpoints.places,"/api/v1/places");});
test("regions and categories are read from PostgreSQL",async()=>{const pool=makePool(async(sql)=>({rows:sql.includes("FROM regions")?[{slug:"volga",name:"Поволжье"}]:[{slug:"hotels",name:"Отели"}],rowCount:1}));const app=createApp({config,pool});const regions=await request(app).get("/api/v1/regions");const categories=await request(app).get("/api/v1/categories");assert.equal(regions.body.data[0].slug,"volga");
 assert.match(pool.calls[0].sql,/international_status/);
 assert.match(pool.calls[0].sql,/region_type/);
 assert.match(pool.calls[0].sql,/rs.notes/);assert.equal(categories.body.data[0].slug,"hotels");});
test("places listing supports search and all catalog filters",async()=>{const pool=makePool(async(sql)=>sql.startsWith("SELECT count")?{rows:[{total:1}],rowCount:1}:{rows:[{slug:"lake-house",name:"Дом у озера"}],rowCount:1});const app=createApp({config,pool});const r=await request(app).get("/api/v1/places?q=озеро&region=volga&category=hotels&attributes=%7B%22pool%22%3Atrue%7D&verified=true&min_lat=50&max_lat=60&min_lon=30&max_lon=40");assert.equal(r.status,200);assert.equal(r.body.data[0].slug,"lake-house");assert.deepEqual(r.body.pagination,{page:1,limit:20,total:1,pages:1});assert.equal(pool.calls.length,2);assert.deepEqual(pool.calls[0].values,["%озеро%","%озеро%","%озеро%","%озеро%","volga","volga","hotels",JSON.stringify({pool:true}),50,60,30,40]);assert.match(pool.calls[0].sql,/attributes @>/);assert.match(pool.calls[0].sql,/place_regions/);});
test("places listing rejects invalid pagination, sort, attributes and bounds",async()=>{const app=createApp({config,pool:makePool()});assert.equal((await request(app).get("/api/v1/places?page=0")).status,400);assert.equal((await request(app).get("/api/v1/places?sort=arbitrary")).status,400);assert.equal((await request(app).get("/api/v1/places?attributes=bad")).body.error.code,"INVALID_ATTRIBUTES");assert.equal((await request(app).get("/api/v1/places?min_lat=0")).body.error.code,"INVALID_BOUNDS");});
test("place detail returns source provenance and 404 for missing place",async()=>{const pool=makePool(async()=>({rows:[{slug:"museum",sources:[{name:"Official site"}]}],rowCount:1}));const app=createApp({config,pool});const found=await request(app).get("/api/v1/places/museum");assert.equal(found.body.data.sources[0].name,"Official site");const missing=await request(createApp({config,pool:makePool(async()=>({rows:[],rowCount:0}))})).get("/api/v1/places/nope");assert.equal(missing.status,404);});

test("catalog importer validates coordinates and sanitizes attribution metadata",()=>{
 assert.deepEqual(parsePoint("Point(37.6173 55.7558)"),{latitude:55.7558,longitude:37.6173});
 assert.equal(parsePoint("Point(190 95)"),null);
 assert.equal(parsePoint("not-a-point"),null);
 assert.equal(stripHtml("<a href='#'>Автор</a>&nbsp;&amp; фото"),"Автор & фото");
});
test("place detail SQL exposes image license and source attribution",async()=>{
 const pool=makePool(async()=>({rows:[{slug:"kizhi",media:[{license:"CC BY-SA 4.0",author:"Photographer"}],sources:[{name:"UNESCO"}]}],rowCount:1}));
 const app=createApp({config,pool});
 const r=await request(app).get("/api/v1/places/kizhi");
 assert.equal(r.status,200);
 assert.equal(r.body.data.media[0].license,"CC BY-SA 4.0");
 assert.equal(r.body.data.sources[0].name,"UNESCO");
 assert.match(pool.calls[0].sql,/place_media/);assert.match(pool.calls[0].sql,/place_regions/);
});

test("canonical region directory contains 89 unique classified records with provenance",()=>{
 const dataset=loadRegionDataset();
 assert.equal(dataset.record_count,89);
 assert.equal(dataset.regions.length,89);
 assert.equal(new Set(dataset.regions.map(r=>r.slug)).size,89);
 assert.equal(new Set(dataset.regions.map(r=>r.name)).size,89);
 assert.equal(dataset.regions.filter(r=>r.region_type==="republic").length,24);
 assert.equal(dataset.regions.filter(r=>r.region_type==="krai").length,9);
 assert.equal(dataset.regions.filter(r=>r.region_type==="oblast").length,48);
 assert.equal(dataset.regions.filter(r=>r.region_type==="federal_city").length,3);
 assert.equal(dataset.regions.filter(r=>r.region_type==="autonomous_oblast").length,1);
 assert.equal(dataset.regions.filter(r=>r.region_type==="autonomous_okrug").length,4);
 assert.equal(dataset.regions.filter(r=>r.international_status==="disputed").length,6);
 assert.equal(dataset.sources.length,5);
 assert.equal(dataset.sources.filter(s=>s.applies_to==="disputed").length,2);
});

test("administrative center reference maps one record to each of 89 regions",()=>{
 const dataset=validateCenters();
 assert.equal(dataset.records.length,89);
 assert.equal(new Set(dataset.records.map(r=>r.region_slug)).size,89);
 assert.equal(dataset.records.filter(r=>r.territorial_status==="disputed").length,6);
 assert.ok(dataset.records.every(r=>r.role==="administrative_center"&&r.name));
 const regions=loadRegionDataset().regions;
 const names=new Map(regions.map(r=>[r.slug,r.name]));
 assert.ok(dataset.records.every(r=>names.get(r.region_slug)===r.region_name));
});
test("settlement list exposes only verified published records",async()=>{
 const pool=makePool(async()=>({rows:[],rowCount:0}));
 const app=createApp({config,pool});
 const response=await request(app).get("/api/v1/settlements?region=krasnodar-krai");
 assert.equal(response.status,200);
 assert.deepEqual(response.body.data,[]);
 assert.match(pool.calls[0].sql,/publication_status = 'published'/);
 assert.match(pool.calls[0].sql,/verification_status = 'verified'/);
});
