require("dotenv").config();

const express = require("express");
const crypto = require("crypto");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const CLIENT_DIST = path.join(ROOT, "dist");
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || "ogilloflex";
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "admin@ogilloflex.co.ke").trim().toLowerCase();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || "ChangeMe!2026");
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;
const PUBLIC_STATUSES = ["pending", "confirmed", "active", "completed", "cancelled"];
const BOOKING_LOCK_STATUSES = ["pending", "confirmed", "active"];
const SERVICES = ["self-drive", "chauffeur", "airport-transfer", "corporate"];

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Copy .env.example to .env and add your MongoDB Atlas connection string.");
  process.exit(1);
}

const fleet = [
  { id:"mazda-demio", name:"Mazda Demio", category:"Economy", seats:5, transmission:"Automatic", fuel:"Petrol", price:2000, image:"https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85", description:"Compact, economical and easy to drive around the city." },
  { id:"toyota-passo", name:"Toyota Passo", category:"Economy", seats:5, transmission:"Automatic", fuel:"Petrol", price:2000, image:"https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=85", description:"A practical city car for efficient everyday travel." },
  { id:"nissan-note", name:"Nissan Note", category:"Economy", seats:5, transmission:"Automatic", fuel:"Petrol", price:2000, image:"https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85", description:"Comfortable compact hatchback with useful cabin space." },
  { id:"toyota-axio", name:"Toyota Axio", category:"Sedans", seats:5, transmission:"Automatic", fuel:"Petrol", price:3000, image:"https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85", description:"A dependable sedan for business and personal trips." },
  { id:"mazda-axela", name:"Mazda Axela", category:"Sedans", seats:5, transmission:"Automatic", fuel:"Petrol", price:3000, image:"https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1200&q=85", description:"Refined driving dynamics with a comfortable interior." },
  { id:"toyota-premio", name:"Toyota Premio", category:"Sedans", seats:5, transmission:"Automatic", fuel:"Petrol", price:3500, image:"https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=85", description:"Executive comfort at a practical daily hire rate." },
  { id:"toyota-allion", name:"Toyota Allion", category:"Sedans", seats:5, transmission:"Automatic", fuel:"Petrol", price:3500, image:"https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=85", description:"A balanced sedan for longer Kenyan road trips." },
  { id:"mazda-atenza", name:"Mazda Atenza", category:"Sedans", seats:5, transmission:"Automatic", fuel:"Petrol", price:4000, image:"https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=85", description:"Premium-feeling sedan for comfortable journeys." },
  { id:"nissan-xtrail", name:"Nissan X-Trail", category:"SUVs", seats:5, transmission:"Automatic", fuel:"Petrol", price:5000, image:"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85", description:"Versatile SUV for city, family and adventure travel." },
  { id:"subaru-forester", name:"Subaru Forester", category:"SUVs", seats:5, transmission:"Automatic", fuel:"Petrol", price:5000, image:"https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=85", description:"Comfortable all-rounder with excellent road presence." },
  { id:"toyota-harrier", name:"Toyota Harrier", category:"SUVs", seats:5, transmission:"Automatic", fuel:"Petrol", price:6000, image:"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85", description:"A stylish SUV for executive and family travel." },
  { id:"toyota-prado", name:"Toyota Prado", category:"SUVs", seats:7, transmission:"Automatic", fuel:"Diesel", price:8000, image:"https://images.unsplash.com/photo-1517786356702-2f5f3a2f4c8b?auto=format&fit=crop&w=1200&q=85", description:"Seven-seat capability for premium long-distance travel." },
  { id:"toyota-wish", name:"Toyota Wish", category:"Vans & Family", seats:7, transmission:"Automatic", fuel:"Petrol", price:4500, image:"https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=85", description:"Seven seats and flexible space for family travel." },
  { id:"toyota-noah", name:"Toyota Noah", category:"Vans & Family", seats:7, transmission:"Automatic", fuel:"Petrol", price:5000, image:"https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=85", description:"Spacious people carrier for groups and events." },
  { id:"nissan-serena", name:"Nissan Serena", category:"Vans & Family", seats:7, transmission:"Automatic", fuel:"Petrol", price:5000, image:"https://images.unsplash.com/photo-1547038577-da80abbc4f19?auto=format&fit=crop&w=1200&q=85", description:"Practical seven-seat family and corporate transport." }
];

const mongoClient = new MongoClient(MONGODB_URI, { maxPoolSize: 20, serverSelectionTimeoutMS: 10000 });
let db, vehicles, bookings, inquiries, admins, sessions, bookingDays;
const loginAttempts = new Map();

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.static(CLIENT_DIST));

function clean(value, max = 160) { return String(value ?? "").trim().slice(0, max); }
function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value); }
function parseDate(value) {
  if (!validDate(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}
function rentalDays(start, end) { return Math.max(1, Math.round((parseDate(end) - parseDate(start)) / 86400000)); }
function dateRange(start, end) {
  const out = [];
  for (let d = parseDate(start); d < parseDate(end); d = new Date(d.getTime() + 86400000)) out.push(d.toISOString().slice(0, 10));
  return out;
}
function bookingRef() { return `OGF-${new Date().toISOString().slice(0,10).replace(/-/g,"")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`; }
function hashToken(token) { return crypto.createHash("sha256").update(token).digest("hex"); }
function hashPassword(password, salt) { return crypto.scryptSync(password, salt, 64).toString("hex"); }
function makePasswordHash(password) { const salt = crypto.randomBytes(16).toString("hex"); return `${salt}:${hashPassword(password, salt)}`; }
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const candidate = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}
function setSessionCookie(res, token) {
  res.setHeader("Set-Cookie", `ogf_admin=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
}
function clearSessionCookie(res) { res.setHeader("Set-Cookie", "ogf_admin=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0"); }
function cookies(req) {
  return Object.fromEntries(String(req.headers.cookie || "").split(";").filter(Boolean).map(x => { const i=x.indexOf("="); return [x.slice(0,i).trim(), decodeURIComponent(x.slice(i+1).trim())]; }));
}
function whatsappUrl(booking) {
  const number = clean(process.env.WHATSAPP_NUMBER, 30).replace(/\D/g, "");
  if (!number) return null;
  const message = ["Hello Ogilloflex Car Hire,", "", `I would like to confirm booking request ${booking.reference}.`, `Vehicle: ${booking.carName}`, `Service: ${booking.service}`, `Pick-up: ${booking.pickupLocation}`, `Return: ${booking.returnLocation}`, `Dates: ${booking.pickupDate} to ${booking.returnDate}`, `Customer: ${booking.name}`, `Phone: ${booking.phone}`].join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
function assertDatabase() { if (!db) throw new Error("Database is not ready."); }
function serialize(doc) {
  if (!doc) return doc;
  const out = { ...doc };
  if (out._id) delete out._id;
  for (const key of ["createdAt","updatedAt","expiresAt"]) if (out[key] instanceof Date) out[key] = out[key].toISOString();
  return out;
}
function parsePagination(req) {
  const page = Math.max(1, Math.min(1000, Number.parseInt(req.query.page || "1", 10) || 1));
  const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit || "20", 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

async function requireAdmin(req, res, next) {
  try {
    assertDatabase();
    const token = cookies(req).ogf_admin;
    if (!token) return res.status(401).json({ ok: false, message: "Authentication required." });
    const session = await sessions.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
    if (!session) { clearSessionCookie(res); return res.status(401).json({ ok: false, message: "Session expired. Please sign in again." }); }
    req.admin = { id: session.adminId, email: session.email, name: session.name };
    next();
  } catch (error) { next(error); }
}

async function withTransaction(work) {
  const session = mongoClient.startSession();
  try {
    let result;
    await session.withTransaction(async () => { result = await work(session); });
    return result;
  } finally { await session.endSession(); }
}

function normalizeVehicle(body, existing = {}) {
  const name = clean(body.name, 100);
  const category = clean(body.category, 50);
  const seats = Number(body.seats);
  const price = Number(body.price);
  if (!name || !category || !Number.isInteger(seats) || seats < 1 || seats > 30 || !Number.isFinite(price) || price < 0) throw Object.assign(new Error("Name, category, valid seats and price are required."), { status: 400 });
  const id = clean(body.id || existing.id || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), 80);
  if (!/^[a-z0-9-]+$/.test(id)) throw Object.assign(new Error("Vehicle ID may only contain lowercase letters, numbers and hyphens."), { status: 400 });
  return { id, name, category, seats, transmission: clean(body.transmission || "Automatic", 40), fuel: clean(body.fuel || "Petrol", 40), price, image: clean(body.image || "", 500), description: clean(body.description || "", 500), active: body.active !== false && body.active !== "false", featured: body.featured === true || body.featured === "true" };
}

app.get("/api/health", async (_req, res) => {
  try { assertDatabase(); await db.command({ ping: 1 }); res.json({ ok:true, service:"Ogilloflex Car Hire API", version:"3.0.0", database:"mongodb", time:new Date().toISOString() }); }
  catch { res.status(503).json({ ok:false, service:"Ogilloflex Car Hire API", database:"mongodb", message:"Database unavailable." }); }
});

app.get("/api/cars", async (req, res, next) => {
  try {
    assertDatabase();
    const query = { active: true };
    if (clean(req.query.category, 50)) query.category = clean(req.query.category, 50);
    const data = await vehicles.find(query, { projection:{ _id:0 } }).sort({ featured:-1, category:1, price:1 }).toArray();
    res.json({ ok:true, count:data.length, data });
  } catch (e) { next(e); }
});
app.get("/api/cars/:id", async (req,res,next)=>{
  try { assertDatabase(); const car=await vehicles.findOne({id:clean(req.params.id,80),active:true},{projection:{_id:0}}); if(!car)return res.status(404).json({ok:false,message:"Vehicle not found."}); res.json({ok:true,data:serialize(car)}); } catch(e){next(e);}
});
app.get("/api/cars/:id/availability", async (req,res,next)=>{
  try {
    assertDatabase(); const start=clean(req.query.start,10), end=clean(req.query.end,10);
    if(!parseDate(start)||!parseDate(end)||end<=start)return res.status(400).json({ok:false,message:"Provide valid pickup and return dates."});
    const locks=await bookingDays.findOne({carId:clean(req.params.id,80),date:{$in:dateRange(start,end)}},{projection:{_id:1}});
    res.json({ok:true,available:!locks});
  } catch(e){next(e);}
});

app.post("/api/bookings", async (req,res,next)=>{
  try {
    assertDatabase(); const body=req.body||{};
    const required=["carId","pickupLocation","pickupDate","returnDate","name","phone"]; const missing=required.filter(k=>!clean(body[k]));
    if(missing.length)return res.status(400).json({ok:false,message:`Missing: ${missing.join(", ")}`});
    const pickupDate=clean(body.pickupDate,10), returnDate=clean(body.returnDate,10);
    if(!parseDate(pickupDate)||!parseDate(returnDate)||returnDate<=pickupDate)return res.status(400).json({ok:false,message:"Return date must be after the pickup date and both dates must be valid."});
    const today=new Date().toISOString().slice(0,10); if(pickupDate<today)return res.status(400).json({ok:false,message:"Pickup date cannot be in the past."});
    const phone=clean(body.phone,40); if(!/^[+\d][\d\s().-]{7,24}$/.test(phone))return res.status(400).json({ok:false,message:"Please provide a valid phone number."});
    const car=await vehicles.findOne({id:clean(body.carId,80),active:true}); if(!car)return res.status(400).json({ok:false,message:"Selected vehicle is unavailable."});
    const service=SERVICES.includes(clean(body.service,40))?clean(body.service,40):"self-drive";
    const days=rentalDays(pickupDate,returnDate);
    const booking={id:crypto.randomUUID(),reference:bookingRef(),createdAt:new Date(),updatedAt:new Date(),carId:car.id,carName:car.name,category:car.category,service,pickupLocation:clean(body.pickupLocation,100),returnLocation:clean(body.returnLocation||body.pickupLocation,100),pickupDate,returnDate,days,pricePerDay:car.price,estimatedTotal:car.price*days,name:clean(body.name,100),phone,email:clean(body.email,120),notes:clean(body.notes,500),status:"pending",source:"website"};
    await withTransaction(async session=>{
      const dates=dateRange(pickupDate,returnDate);
      try { await bookingDays.insertMany(dates.map(date=>({carId:car.id,date,bookingId:booking.id,reference:booking.reference})),{session,ordered:true}); }
      catch(err){ if(err.code===11000) throw Object.assign(new Error("This vehicle was just booked for one or more selected dates. Please choose different dates or another vehicle."),{status:409}); throw err; }
      await bookings.insertOne(booking,{session});
    });
    res.status(201).json({ok:true,message:"Booking request received.",data:serialize(booking),whatsappUrl:whatsappUrl(booking)});
  } catch(e){next(e);}
});

app.post("/api/inquiries", async (req,res,next)=>{
  try { assertDatabase(); const b=req.body||{}; if(!clean(b.name)||!clean(b.phone)||!clean(b.message))return res.status(400).json({ok:false,message:"Name, phone and message are required."}); const inquiry={id:crypto.randomUUID(),createdAt:new Date(),updatedAt:new Date(),name:clean(b.name,100),phone:clean(b.phone,40),email:clean(b.email,120),message:clean(b.message,1000),status:"new"}; await inquiries.insertOne(inquiry); res.status(201).json({ok:true,message:"Message received.",data:{id:inquiry.id}}); } catch(e){next(e);}
});

// Admin authentication
app.post("/api/admin/login", async (req,res,next)=>{
  try {
    assertDatabase(); const email=clean(req.body?.email,120).toLowerCase(), password=String(req.body?.password||"");
    const key=email||"unknown"; const attempt=loginAttempts.get(key)||{count:0,blockedUntil:0};
    if(attempt.blockedUntil>Date.now())return res.status(429).json({ok:false,message:"Too many login attempts. Please wait a few minutes."});
    const admin=await admins.findOne({email,active:true});
    const valid=admin&&verifyPassword(password,admin.passwordHash);
    if(!valid){ attempt.count++; if(attempt.count>=5){attempt.count=0;attempt.blockedUntil=Date.now()+10*60*1000;} loginAttempts.set(key,attempt); return res.status(401).json({ok:false,message:"Invalid email or password."}); }
    loginAttempts.delete(key);
    const token=crypto.randomBytes(32).toString("hex");
    await sessions.insertOne({tokenHash:hashToken(token),adminId:admin.id,email:admin.email,name:admin.name,createdAt:new Date(),expiresAt:new Date(Date.now()+SESSION_TTL_MS)});
    setSessionCookie(res,token);
    res.json({ok:true,data:{email:admin.email,name:admin.name}});
  } catch(e){next(e);}
});
app.post("/api/admin/logout", async(req,res,next)=>{try{assertDatabase();const token=cookies(req).ogf_admin;if(token)await sessions.deleteOne({tokenHash:hashToken(token)});clearSessionCookie(res);res.json({ok:true});}catch(e){next(e);}});
app.get("/api/admin/me", requireAdmin, async(req,res)=>res.json({ok:true,data:req.admin}));

app.get("/api/admin/stats", requireAdmin, async(req,res,next)=>{
  try {
    const [totalBookings,pending,confirmed,active,completed,revenue,totalVehicles,activeVehicles,newInquiries] = await Promise.all([
      bookings.countDocuments(), bookings.countDocuments({status:"pending"}), bookings.countDocuments({status:"confirmed"}), bookings.countDocuments({status:"active"}), bookings.countDocuments({status:"completed"}),
      bookings.aggregate([{$match:{status:{$in:["confirmed","active","completed"]}}},{$group:{_id:null,total:{$sum:"$estimatedTotal"}}}]).toArray(), vehicles.countDocuments(), vehicles.countDocuments({active:true}), inquiries.countDocuments({status:"new"})
    ]);
    res.json({ok:true,data:{totalBookings,pending,confirmed,active,completed,revenue:revenue[0]?.total||0,totalVehicles,activeVehicles,newInquiries}});
  }catch(e){next(e);}
});

app.get("/api/admin/bookings", requireAdmin, async(req,res,next)=>{
  try { const {page,limit,skip}=parsePagination(req); const query={}; if(PUBLIC_STATUSES.includes(clean(req.query.status,20)))query.status=clean(req.query.status,20); if(clean(req.query.q,100)) {const q=clean(req.query.q,100); query.$or=[{reference:{$regex:q,$options:"i"}},{name:{$regex:q,$options:"i"}},{phone:{$regex:q,$options:"i"}},{carName:{$regex:q,$options:"i"}}];} const [data,total]=await Promise.all([bookings.find(query,{projection:{_id:0}}).sort({createdAt:-1}).skip(skip).limit(limit).toArray(),bookings.countDocuments(query)]); res.json({ok:true,data:data.map(serialize),pagination:{page,limit,total,pages:Math.ceil(total/limit)}}); }catch(e){next(e);}
});
app.get("/api/admin/bookings/:id", requireAdmin, async(req,res,next)=>{try{const b=await bookings.findOne({id:clean(req.params.id,80)},{projection:{_id:0}});if(!b)return res.status(404).json({ok:false,message:"Booking not found."});res.json({ok:true,data:serialize(b)});}catch(e){next(e);}});

app.patch("/api/admin/bookings/:id", requireAdmin, async(req,res,next)=>{
  try {
    const id=clean(req.params.id,80), current=await bookings.findOne({id}); if(!current)return res.status(404).json({ok:false,message:"Booking not found."});
    const nextStatus=clean(req.body?.status,20)||current.status; if(!PUBLIC_STATUSES.includes(nextStatus))return res.status(400).json({ok:false,message:"Invalid booking status."});
    const nextPickup=clean(req.body?.pickupDate||current.pickupDate,10), nextReturn=clean(req.body?.returnDate||current.returnDate,10);
    if(!parseDate(nextPickup)||!parseDate(nextReturn)||nextReturn<=nextPickup)return res.status(400).json({ok:false,message:"Invalid booking dates."});
    const dateChanged=nextPickup!==current.pickupDate||nextReturn!==current.returnDate; const lockBefore=BOOKING_LOCK_STATUSES.includes(current.status), lockAfter=BOOKING_LOCK_STATUSES.includes(nextStatus);
    const updates={status:nextStatus,updatedAt:new Date(),pickupDate:nextPickup,returnDate:nextReturn,days:rentalDays(nextPickup,nextReturn),estimatedTotal:current.pricePerDay*rentalDays(nextPickup,nextReturn)};
    await withTransaction(async session=>{
      if(lockBefore)await bookingDays.deleteMany({bookingId:current.id},{session});
      if(lockAfter){ const dates=dateRange(nextPickup,nextReturn); try{await bookingDays.insertMany(dates.map(date=>({carId:current.carId,date,bookingId:current.id,reference:current.reference})),{session,ordered:true});}catch(err){if(err.code===11000)throw Object.assign(new Error("The selected vehicle is unavailable for the new dates."),{status:409});throw err;} }
      await bookings.updateOne({id},{$set:updates},{session});
    });
    const updated=await bookings.findOne({id},{projection:{_id:0}}); res.json({ok:true,data:serialize(updated)});
  }catch(e){next(e);}
});

app.get("/api/admin/vehicles", requireAdmin, async(req,res,next)=>{try{const data=await vehicles.find({}, {projection:{_id:0}}).sort({active:-1,category:1,price:1}).toArray();res.json({ok:true,data:data.map(serialize)});}catch(e){next(e);}});
app.post("/api/admin/vehicles", requireAdmin, async(req,res,next)=>{try{const vehicle={...normalizeVehicle(req.body),createdAt:new Date(),updatedAt:new Date()};await vehicles.insertOne(vehicle);res.status(201).json({ok:true,data:serialize(vehicle)});}catch(e){next(e);}});
app.patch("/api/admin/vehicles/:id", requireAdmin, async(req,res,next)=>{try{const id=clean(req.params.id,80), current=await vehicles.findOne({id});if(!current)return res.status(404).json({ok:false,message:"Vehicle not found."});const vehicle={...normalizeVehicle({...current,...req.body},current),createdAt:current.createdAt,updatedAt:new Date()};await vehicles.replaceOne({id},vehicle);res.json({ok:true,data:serialize(vehicle)});}catch(e){next(e);}});
app.delete("/api/admin/vehicles/:id", requireAdmin, async(req,res,next)=>{try{const id=clean(req.params.id,80);const futureLock=await bookingDays.findOne({carId:id,date:{$gte:new Date().toISOString().slice(0,10)}});if(futureLock)return res.status(409).json({ok:false,message:"This vehicle has an active booking lock. Mark it inactive instead of deleting it."});const result=await vehicles.deleteOne({id});if(!result.deletedCount)return res.status(404).json({ok:false,message:"Vehicle not found."});res.json({ok:true});}catch(e){next(e);}});

app.get("/api/admin/inquiries", requireAdmin, async(req,res,next)=>{try{const {page,limit,skip}=parsePagination(req);const query={};if(["new","read","closed"].includes(clean(req.query.status,20)))query.status=clean(req.query.status,20);const [data,total]=await Promise.all([inquiries.find(query,{projection:{_id:0}}).sort({createdAt:-1}).skip(skip).limit(limit).toArray(),inquiries.countDocuments(query)]);res.json({ok:true,data:data.map(serialize),pagination:{page,limit,total,pages:Math.ceil(total/limit)}});}catch(e){next(e);}});
app.patch("/api/admin/inquiries/:id", requireAdmin, async(req,res,next)=>{try{const status=clean(req.body?.status,20);if(!["new","read","closed"].includes(status))return res.status(400).json({ok:false,message:"Invalid inquiry status."});const result=await inquiries.updateOne({id:clean(req.params.id,80)},{$set:{status,updatedAt:new Date()}});if(!result.matchedCount)return res.status(404).json({ok:false,message:"Inquiry not found."});res.json({ok:true});}catch(e){next(e);}});

app.use((error,_req,res,_next)=>{console.error(error);res.status(error.status||500).json({ok:false,message:error.status?error.message:"Something went wrong. Please try again."});});
app.get("/{*splat}",(req,res)=>{ if(req.path.startsWith("/api/")) return res.status(404).json({ok:false,message:"API route not found."}); res.sendFile(path.join(CLIENT_DIST,"index.html")); });

async function connectDatabase(){
  await mongoClient.connect(); db=mongoClient.db(DB_NAME); vehicles=db.collection("vehicles"); bookings=db.collection("bookings"); inquiries=db.collection("inquiries"); admins=db.collection("admins"); sessions=db.collection("sessions"); bookingDays=db.collection("bookingDays");
  await Promise.all([
    vehicles.createIndex({id:1},{unique:true}), vehicles.createIndex({active:1,category:1,price:1}),
    bookings.createIndex({reference:1},{unique:true}), bookings.createIndex({id:1},{unique:true}), bookings.createIndex({createdAt:-1}), bookings.createIndex({status:1,createdAt:-1}),
    bookingDays.createIndex({carId:1,date:1},{unique:true}), bookingDays.createIndex({bookingId:1}),
    inquiries.createIndex({id:1},{unique:true}), inquiries.createIndex({createdAt:-1}),
    admins.createIndex({email:1},{unique:true}), sessions.createIndex({tokenHash:1},{unique:true}), sessions.createIndex({expiresAt:1},{expireAfterSeconds:0})
  ]);
  if(await vehicles.countDocuments()===0) await vehicles.insertMany(fleet.map(car=>({...car,active:true,featured:false,createdAt:new Date(),updatedAt:new Date()})));
  const admin=await admins.findOne({email:ADMIN_EMAIL});
  if(!admin){await admins.insertOne({id:crypto.randomUUID(),email:ADMIN_EMAIL,name:"Ogilloflex Administrator",passwordHash:makePasswordHash(ADMIN_PASSWORD),active:true,createdAt:new Date(),updatedAt:new Date()});console.log(`Created admin account: ${ADMIN_EMAIL}`);} 
  await sessions.deleteMany({expiresAt:{$lte:new Date()}});
}

async function start(){try{await connectDatabase();app.listen(PORT,()=>console.log(`Ogilloflex Car Hire running at http://localhost:${PORT}`));}catch(error){console.error("MongoDB connection failed:",error.message);process.exit(1);}}
async function shutdown(){try{await mongoClient.close();}finally{process.exit(0);}}
process.on("SIGINT",shutdown);process.on("SIGTERM",shutdown);
start();
