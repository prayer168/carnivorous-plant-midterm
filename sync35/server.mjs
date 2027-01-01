// Node 24. Use --demo only on loopback. Production requires HTTPS termination.
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes,timingSafeEqual,randomUUID} from 'node:crypto';
import {readFileSync,createReadStream,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const demo=process.argv.includes('--demo'), env=process.env;
const port=Number(env.PORT||8350);
const origin=demo?'http://127.0.0.1:'+port:env.PUBLIC_ORIGIN;
const root=fileURLToPath(new URL('../offline_v35/',import.meta.url));
const key=demo?randomBytes(32).toString('hex'):env.TEACHER_KEY;
if(!demo&&(!key||key.length<32||!env.DB_PATH||!path.isAbsolute(env.DB_PATH)||
 path.resolve(env.DB_PATH).startsWith(root)||!origin?.startsWith('https://')||new URL(origin).origin!==origin))throw Error('Set PUBLIC_ORIGIN, DB_PATH and TEACHER_KEY');
const digest=s=>createHash('sha256').update(s).digest();
const db=new DatabaseSync(demo?':memory:':env.DB_PATH);
db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS pupils(id TEXT PRIMARY KEY, alias TEXT UNIQUE NOT NULL, secret BLOB UNIQUE NOT NULL, seen INTEGER);
CREATE TABLE IF NOT EXISTS events(pupil TEXT REFERENCES pupils(id), eid TEXT, body TEXT NOT NULL, PRIMARY KEY(pupil,eid));`);
const sql=s=>db.prepare(s);
const defaultRoom='00000000-0000-4000-8000-000000000001';
db.exec("CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,title TEXT UNIQUE NOT NULL);");
sql("INSERT OR IGNORE INTO rooms VALUES(?,?)").run(defaultRoom,'五年甲班');
if(!sql("PRAGMA table_info(pupils)").all().some(c=>c.name==='room')){
 db.exec("PRAGMA foreign_keys=OFF; BEGIN; CREATE TABLE nextp(id TEXT PRIMARY KEY,alias TEXT NOT NULL,secret BLOB UNIQUE NOT NULL,seen INTEGER,room TEXT REFERENCES rooms(id),UNIQUE(room,alias)); INSERT INTO nextp SELECT *, '"+defaultRoom+"' FROM pupils; DROP TABLE pupils; ALTER TABLE nextp RENAME TO pupils; COMMIT; PRAGMA foreign_keys=ON;");
}
const roster=room=>sql('SELECT id,alias,seen FROM pupils WHERE room=? ORDER BY alias').all(room);
const insert=sql('INSERT INTO events VALUES(?,?,?) ON CONFLICT(pupil,eid) DO NOTHING');
const records=id=>sql('SELECT body FROM events WHERE pupil=?').all(id).map(x=>JSON.parse(x.body));
const kinds=['實驗紀錄','模型操作','科學動畫','觀察筆記','完成','學習回饋','探究活動'];
function valid(e){
 return e&&typeof e.id==='string'&&/^[a-z0-9_-]{1,100}$/i.test(e.id)&&Number.isSafeInteger(e.at)&&e.at>0&&e.at<8640000000000000&&Number.isInteger(e.i)&&e.i>=0&&e.i<64&&Number.isInteger(e.w)&&e.w>0&&e.w<=36&&kinds.includes(e.kind)&&typeof e.text==='string'&&e.text.length<=2000;
}
function add(alias,secret,room=defaultRoom){
 const id=randomUUID();sql('INSERT INTO pupils VALUES(?,?,?,NULL,?)').run(id,alias,digest(secret),room);return id;
}
const demoCode=randomBytes(24).toString('hex');
if(demo){
 const other=randomUUID();
 sql('INSERT INTO rooms VALUES(?,?)').run(other,'五年乙班');
 for(let j=1;j<=6;j++)add('小組 0'+j,randomUUID(),other);
 for(let n=1;n<=12;n++){
  const id=add('小組 '+String(n).padStart(2,'0'),n===1?demoCode:randomUUID());
  if(n===12)continue;
  const now=Date.now()-n*900000;
  sql('UPDATE pupils SET seen=? WHERE id=?').run(now,id);
  const events=[];
  for(let w=1;w<=8;w++){
   const i=Number('26122134'[w-1])-1;
   if(w===8&&n>9)continue;
   if(w===8||w===7){
    events.push([w,i,'實驗紀錄',w===8?'間隔 '+(n%2?10:31)+' 秒 ｜ 預測 閉合 ｜ 結果 '+(n%2?'閉合':'保持張開'):'直徑等級 2 ｜ 接觸點 5 ｜ 結果 黏住']);
    if(n%3)events.push([w,i,'觀察筆記',w===8?(n%2?'第二次觸碰後葉瓣才靠攏，我想試更長的間隔。':'隔了 31 秒仍張開。我想和 30 秒那次比較。'):'小球大小一樣，增加接觸點後能黏住。']);
    if(w===8&&n<7)events.push([w,10,'科學動畫','兩次刺激後閉合'],[w,15,'模型操作','捕蠅草 · 播放']);
   }
   if(n+w<15)events.push([w,i,'完成','我已完成這項活動。']);
  }
  events.forEach(([w,i,kind,text],j)=>{const eid=randomUUID();insert.run(id,eid,JSON.stringify({id:eid,at:now-(8-w)*86400000+j*1000,w,i,kind,text}))});
 }
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2'};
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))};
async function handle(req,res){
 const url=new URL(req.url,origin);
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"frame-ancestors 'self'");
 if(!url.pathname.startsWith('/api/')){
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(root)||!['GET','HEAD'].includes(req.method))return json(res,404,{});
  let size;try{const st=statSync(file);if(!st.isFile())throw Error();size=st.size}catch{return json(res,404,{})}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  let start=0,end=size-1;
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  if(range){
   start=+range[1];if(range[2])end=Math.min(+range[2],end);
   if(start>end)return json(res,416,{});
   res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
  }
  res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1);
  if(req.method==='HEAD'||!size)return res.end();
  return createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }
 const from=req.headers.origin;
 if(req.headers.host!==new URL(origin).host||from&&from!==origin&&!(from==='null'&&!demo&&env.ALLOW_FILE==='yes'))return json(res,403,{});
 if(from==='null'){
  res.setHeader('Access-Control-Allow-Origin','null');
  res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return json(res,405,{});
 const endpoint=url.pathname.slice(5);
 if(endpoint==='about')return json(res,200,{demo,room:demo?'五年甲班 · 模擬班級':env.ROOM_NAME||'自然探究班'});
 if(demo&&endpoint==='sample')return json(res,200,{key,code:demoCode});
 const token=req.headers.authorization?.match(/^Bearer ([^ ]{1,256})$/)?.[1];
 if(!token)return json(res,401,{});
 const teacher=timingSafeEqual(digest(token),digest(key));

 const student=sql('SELECT id,alias,(SELECT title FROM rooms WHERE rooms.id=pupils.room) room FROM pupils WHERE secret=?').get(digest(token));
 if(endpoint==='login'&&student)return json(res,200,student);
 if(!(teacher&&['add','rotate','rooms','roster','new_room','rename_room','batch'].includes(endpoint)||student&&endpoint==='sync'))return json(res,403,{});
 let length=0,parts=[];
 for await(const part of req){length+=part.length;if(length>1500000)return json(res,413,{});parts.push(part)}
 let body;try{body=JSON.parse(Buffer.concat(parts).toString())}catch{return json(res,400,{})}
 if(teacher){
  const room=body.room||defaultRoom;
  if(endpoint==='rooms')return json(res,200,sql('SELECT id,title,(SELECT count(*) FROM pupils WHERE room=rooms.id) count FROM rooms ORDER BY rowid').all());
  if(['new_room','rename_room'].includes(endpoint)){
   const title=body.title?.trim();
   if(!/^[A-Za-z0-9一-龥 _-]{1,28}$/.test(title||''))return json(res,200,{error:'班名格式錯誤'});
   try{
    const id=endpoint==='new_room'?randomUUID():room;
    if(endpoint==='new_room')sql('INSERT INTO rooms VALUES(?,?)').run(id,title);
    else sql('UPDATE rooms SET title=? WHERE id=?').run(title,id);
    return json(res,200,{id})
   }catch{return json(res,200,{error:'班名重複'})}
  }
  if(!sql('SELECT id FROM rooms WHERE id=?').get(room))return json(res,404,{});
  if(endpoint==='roster')return json(res,200,roster(room).map(p=>({...p,events:records(p.id)})));
  if(endpoint==='rotate'){
   const code=randomBytes(20).toString('hex');
   if(!sql('UPDATE pupils SET secret=? WHERE id=? AND room=?').run(digest(code),body.id,room).changes)return json(res,404,{});
   return json(res,200,{code})
  }
  const aliases=endpoint==='batch'?body.aliases:[body.alias];
  if(!Array.isArray(aliases)||!aliases.length||aliases.length>100||aliases.some(a=>typeof a!=='string'||!/^[A-Za-z0-9一-龥 _-]{1,18}$/.test(a.trim())))return json(res,200,{error:'代號格式錯誤'});
  db.exec('BEGIN');
  try{
   const issued=aliases.map(alias=>{
    const code=randomBytes(20).toString('hex');add(alias.trim(),code,room);return {alias,code}
   });
   db.exec('COMMIT');return json(res,200,endpoint==='batch'?{issued}:issued[0])
  }catch{db.exec('ROLLBACK');return json(res,409,{})}
 }
 if(body?.student!==student.id||!Array.isArray(body.events)||body.events.length>100||!body.events.every(valid))return json(res,400,{});
 db.exec('BEGIN IMMEDIATE');
 try{
  for(const {id,at,i,w,kind,text} of body.events)insert.run(student.id,id,JSON.stringify({id,at,i,w,kind,text}));
  sql('UPDATE pupils SET seen=? WHERE id=?').run(Date.now(),student.id);
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e}
 return json(res,200,{events:records(student.id)})
}
http.createServer((req,res)=>handle(req,res).catch(()=>{if(!res.headersSent)json(res,500,{});else res.destroy()})).listen(port,demo?'127.0.0.1':env.BIND||'127.0.0.1',()=>console.log(origin));
