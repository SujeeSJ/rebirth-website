import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { categories, products } from '../catalog.js';

const derive=promisify(scrypt);
const shippingStates={received:['processing','cancelled'],processing:['shipped','cancelled'],shipped:['delivered'],delivered:[],cancelled:[]};
const lifetime=60*60*24*7;
export function openStore(){
  const path=resolve(process.env.REBIRTH_DB || 'data/store.sqlite');
  mkdirSync(dirname(path),{recursive:true,mode:0o700});
  const db=new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=5000;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY, details TEXT NOT NULL, stock INTEGER NOT NULL CHECK(stock>=0), active INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, role TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), request_id TEXT NOT NULL, created TEXT NOT NULL, status TEXT NOT NULL, total INTEGER NOT NULL, delivery TEXT NOT NULL, items TEXT NOT NULL, UNIQUE(user_id,request_id));
    CREATE TABLE IF NOT EXISTS enquiries(id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY);
  `);
  transaction(db,()=>{
    if(db.prepare('INSERT OR IGNORE INTO settings VALUES (?)').run('catalog_seeded').changes){
      const insert=db.prepare('INSERT INTO products VALUES (?,?,?,1)');
      for(const product of products)insert.run(product.id,JSON.stringify(product),20);
    }
  });
  return db;
}
function transaction(db,work){
  db.exec('BEGIN IMMEDIATE');
  try{const value=work();db.exec('COMMIT');return value;}
  catch(error){db.exec('ROLLBACK');throw error;}
}
function fail(code,message){throw Object.assign(new Error(message),{code});}
function clean(value,max){
  if(typeof value!=='string'||!value.trim()||value.trim().length>max)fail(400,'Check the required fields and try again.');
  return value.trim();
}
function emailAddress(value){
  const email=clean(value,254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(400,'Enter a valid email address.');
  return email;
}
function passwordText(value){
  if(typeof value!=='string'||value.length<10||value.length>128)fail(400,'Use a password with 10 to 128 characters.');
  return value;
}
async function passwordHash(password){
  const salt=randomBytes(16).toString('hex');
  const key=await derive(passwordText(password),salt,64);
  return salt+':'+key.toString('hex');
}
async function matches(password,hash){
  const [salt,key]=hash?hash.split(':'):['0'.repeat(32),'0'.repeat(128)];
  const check=await derive(password,salt,64);
  return timingSafeEqual(check,Buffer.from(key,'hex'))&&Boolean(hash);
}
export async function createUser(db,{name,email,password},role='customer'){
  const normalized=emailAddress(email);
  const displayName=clean(name,100);
  const hash=await passwordHash(password);
  const user={id:randomUUID(),name:displayName,email:normalized,role};
  if(!db.prepare('INSERT OR IGNORE INTO users VALUES (?,?,?,?,?)').run(user.id,user.name,user.email,hash,role).changes)fail(409,'An account already exists for this email.');
  return user;
}
function digest(token){return createHash('sha256').update(token).digest('hex');}
function tokenFrom(req){return /(?:^|;\s*)rebirth_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie??'')?.[1];}
function cookie(req,token,maxAge){
  const secure=req.socket.encrypted||req.headers['x-forwarded-proto']==='https'||process.env.REBIRTH_SECURE_COOKIE==='1';
  return 'rebirth_session='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+maxAge+(secure?'; Secure':'');
}
function session(db,req,res,user){
  const old=tokenFrom(req);
  if(old)db.prepare('DELETE FROM sessions WHERE hash=?').run(digest(old));
  const token=randomBytes(32).toString('hex');
  const now=Math.floor(Date.now()/1000);
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(token),user.id,now+lifetime);
  res.setHeader('Set-Cookie',cookie(req,token,lifetime));
}
function viewer(db,req){
  const token=tokenFrom(req);
  return token?db.prepare('SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.hash=? AND s.expires>?').get(digest(token),Math.floor(Date.now()/1000))??null:null;
}
const productRow=row=>({...JSON.parse(row.details),stock:row.stock,active:Boolean(row.active)});
function orderRow(row,includeDelivery=false){
  return {id:row.id,created:row.created,status:row.status,total:row.total,items:JSON.parse(row.items),...(includeDelivery?{delivery:JSON.parse(row.delivery)}:{})};
}
function integer(value,min,max){
  if(!Number.isInteger(value)||value<min||value>max)fail(400,'Enter a valid quantity, price or stock count.');
  return value;
}
function saveProduct(db,body,id){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||id.length>70)fail(400,'Use a lowercase product slug with hyphens.');
  const known=new Set(categories.map(entry=>entry.id));
  if(!Array.isArray(body.collections)||!body.collections.length||body.collections.some(value=>!known.has(value)))fail(400,'Choose at least one valid collection.');
  if(!['Bronze finish','Stone finish'].includes(body.finish)||typeof body.active!=='boolean')fail(400,'Choose a valid finish and visibility.');
  const details={id,title:clean(body.title,120),description:clean(body.description,2000),dimensions:clean(body.dimensions,120),price:integer(body.price,1,10000000),image:integer(body.image,0,11),finish:body.finish,collections:[...new Set(body.collections)]};
  const stock=integer(body.stock,0,1000000);
  const result=body.create
    ?db.prepare('INSERT OR IGNORE INTO products VALUES (?,?,?,?)').run(id,JSON.stringify(details),stock,Number(body.active))
    :db.prepare('UPDATE products SET details=?,stock=?,active=? WHERE id=? AND stock=?').run(JSON.stringify(details),stock,Number(body.active),id,integer(body.originalStock,0,1000000));
  if(!result.changes)fail(409,body.create?'This product slug is already in use.':'The product or its stock has changed. Reload the dashboard and try again.');
  return {...details,stock,active:body.active};
}
function checkout(db,user,body){
  const request=clean(body.requestId,80);
  return transaction(db,()=>{
    const previous=db.prepare('SELECT * FROM orders WHERE user_id=? AND request_id=?').get(user.id,request);
    if(previous)return orderRow(previous);
    const postal=clean(body.postal,6);
    if(!/^[0-9]{6}$/.test(postal))fail(400,'Enter a six-digit PIN code.');
    const delivery={name:clean(body.name,100),email:user.email,address:clean(body.address,300),city:clean(body.city,100),postal};
    if(!Array.isArray(body.items)||!body.items.length||body.items.length>100)fail(400,'Your bag is empty or exceeds the order limit.');
    const ids=new Set();
    const items=body.items.map(item=>{
      const id=clean(item?.id,70);
      if(ids.has(id))fail(400,'Each product must appear once.');
      ids.add(id);
      const qty=integer(item.quantity,1,20);
      const row=db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(id);
      if(!row||row.stock<qty)fail(409,'A piece in your bag is no longer available in that quantity.');
      const p=productRow(row);
      if(item.price!==p.price)fail(409,'A price has changed. Refresh the page before placing your order.');
      db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(qty,id);
      return {id,title:p.title,quantity:qty,price:p.price};
    });
    const id='RC-'+randomBytes(8).toString('hex').toUpperCase();
    const total=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const created=new Date().toISOString();
    db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?,?,?)').run(id,user.id,request,created,'received',total,JSON.stringify(delivery),JSON.stringify(items));
    return {id,created,status:'received',total,items};
  });
}
function updateOrder(db,id,status){
  return transaction(db,()=>{
    const row=db.prepare('SELECT * FROM orders WHERE id=?').get(id);
    if(!row)fail(404,'Order not found.');
    if(row.status===status)return orderRow(row,true);
    if(!shippingStates[row.status].includes(status))fail(409,'This order cannot move to that status.');
    if(status==='cancelled')for(const item of JSON.parse(row.items)){
      db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(item.quantity,item.id);
    }
    db.prepare('UPDATE orders SET status=? WHERE id=?').run(status,id);
    return orderRow({...row,status},true);
  });
}
async function readBody(req){
  if(req.headers['x-rebirth-request']!=='1'||req.headers['sec-fetch-site']==='cross-site')fail(403,'Request origin rejected.');
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))fail(415,'Expected JSON.');
  const chunks=[];
  let length=0;
  for await(const chunk of req){
    length+=chunk.length;
    if(length>65536)fail(413,'Request is too large.');
    chunks.push(chunk);
  }
  let data;
  try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{fail(400,'Invalid JSON request.');}
  if(!data||typeof data!=='object'||Array.isArray(data))fail(400,'Invalid request data.');
  return data;
}
function send(res,status,data){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(data));
}
export function createApi(db=openStore()){
  const attempts=new Map();
  function rateLimit(req,email){
    const now=Date.now();
    for(const [key,record] of attempts)if(record.expires<=now)attempts.delete(key);
    const key=(req.socket.remoteAddress??'')+':'+email;
    if(attempts.size>=2000&&!attempts.has(key))fail(429,'Too many attempts. Try again later.');
    const record=attempts.get(key)??{count:0,expires:now+15*60*1000};
    if(++record.count>12)fail(429,'Too many attempts. Try again later.');
    attempts.set(key,record);
  }
  return async (req,res,next)=>{
    const {pathname}=new URL(req.url,'http://localhost');
    if(!pathname.startsWith('/api/'))return next();
    const method=req.method;
    try{
      const user=viewer(db,req);
      if(method==='GET'&&pathname==='/api/catalog')return send(res,200,db.prepare('SELECT * FROM products WHERE active=1 ORDER BY rowid').all().map(productRow));
      if(method==='GET'&&pathname==='/api/session')return send(res,200,user);
      if(method==='POST'&&['/api/sign-up','/api/sign-in','/api/sign-out'].includes(pathname)){
        const body=await readBody(req);
        if(pathname==='/api/sign-out'){
          const token=tokenFrom(req);
          if(token)db.prepare('DELETE FROM sessions WHERE hash=?').run(digest(token));
          res.setHeader('Set-Cookie',cookie(req,'',0));
          return send(res,200,null);
        }
        const email=emailAddress(body.email);
        rateLimit(req,email);
        let account;
        if(pathname==='/api/sign-up')account=await createUser(db,body);
        else {
          const {hash,...record}=db.prepare('SELECT * FROM users WHERE email=?').get(email)??{};
          if(!await matches(passwordText(body.password),hash))fail(401,'Email or password is incorrect.');
          account=record;
        }
        session(db,req,res,account);
        return send(res,200,account);
      }
      if(method==='POST'&&pathname==='/api/enquiries'){
        const body=await readBody(req);
        const kind=clean(body.kind,30);
        if(!['contact','gifting','commissions','apply'].includes(kind))fail(400,'Invalid enquiry type.');
        const email=emailAddress(body.email);
        rateLimit(req,email);
        const id=randomUUID();
        db.prepare('INSERT INTO enquiries VALUES (?,?,?,?,?,?)').run(id,kind,clean(body.name,100),email,clean(body.message,5000),new Date().toISOString());
        return send(res,201,{id});
      }
      if(!user)fail(401,'Sign in to continue.');
      if(pathname==='/api/orders'){
        if(method==='GET')return send(res,200,db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created DESC').all(user.id).map(row=>orderRow(row)));
        if(method==='POST')return send(res,201,checkout(db,user,await readBody(req)));
      }
      if(pathname.startsWith('/api/admin/')){
        if(user.role!=='admin')fail(403,'Admin access is required.');
        if(method==='GET'&&pathname==='/api/admin/enquiries')return send(res,200,db.prepare('SELECT * FROM enquiries ORDER BY created DESC').all());
        if(method==='GET'&&pathname==='/api/admin/products')return send(res,200,db.prepare('SELECT * FROM products ORDER BY rowid').all().map(productRow));
        if(method==='GET'&&pathname==='/api/admin/orders')return send(res,200,db.prepare('SELECT * FROM orders ORDER BY created DESC').all().map(row=>orderRow(row,true)));
        const match=/^\/api\/admin\/(products|orders)\/([a-zA-Z0-9-]+)$/.exec(pathname);
        if(method==='PUT'&&match){
          const body=await readBody(req);
          return send(res,200,match[1]==='products'?saveProduct(db,body,match[2]):updateOrder(db,match[2],body.status));
        }
      }
      fail(404,'Endpoint not found.');
    }catch(error){
      if(typeof error.code!=='number')console.error(error);
      send(res,typeof error.code==='number'?error.code:500,{error:typeof error.code==='number'?error.message:'The store could not complete this request.'});
    }
  };
}
