const test=require("node:test");
const assert=require("node:assert/strict");
const request=require("supertest");
const {createApp}=require("../src/app");
const {loadConfig}=require("../src/config");
const config={corsOrigin:"http://localhost:5173"};
test("health is live without database",async()=>{const app=createApp({config,pool:{query:async()=>{throw Error("must not query DB");}}});const r=await request(app).get("/api/v1/health");assert.equal(r.status,200);assert.equal(r.body.status,"ok");assert.equal(r.body.service,"rusturisto-api");assert.ok(r.body.timestamp);});
test("readiness succeeds when database responds",async()=>{const app=createApp({config,pool:{query:async()=>({rows:[{"?column?":1}]})}});const r=await request(app).get("/api/v1/ready");assert.equal(r.status,200);assert.deepEqual(r.body,{status:"ready",database:"connected"});});
test("readiness returns 503 when database is unavailable",async()=>{const app=createApp({config,pool:{query:async()=>{throw Error("connection refused");}}});const r=await request(app).get("/api/v1/ready");assert.equal(r.status,503);assert.deepEqual(r.body,{status:"not_ready",database:"unavailable"});});
test("unknown routes return JSON 404",async()=>{const app=createApp({config,pool:{query:async()=>({})}});const r=await request(app).get("/api/v1/missing");assert.equal(r.status,404);assert.equal(r.body.error.code,"NOT_FOUND");});
test("configuration validates required URL and port",()=>{assert.throws(()=>loadConfig({PORT:"4000"}),/DATABASE_URL is required/);assert.throws(()=>loadConfig({PORT:"70000",DATABASE_URL:"postgres://localhost/test"}),/PORT must be an integer/);});

test("API root describes the current versioned foundation",async()=>{const app=createApp({config,pool:{query:async()=>({})}});const r=await request(app).get("/api/v1");assert.equal(r.status,200);assert.equal(r.body.version,"v1");assert.equal(r.body.endpoints.health,"/api/v1/health");});
