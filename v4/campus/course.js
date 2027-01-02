'use strict';
const $=id=>document.getElementById(id);
const topics='sundew butterwort flytrap pitcher nutrition environment'.split(' ');
const names=['生存挑戰','捕蟲偵探','毛氈苔黏液','捕蠅草觸發','豬籠草滑落','智慧栽培','實驗設計','數據與證據','毛氈苔','捕蟲堇','捕蠅草','豬籠草','光合作用與養分','環境感測','世界植物圖鑑','3D 捕蟲機制','栽培指南','自由探究','智慧栽培紀錄','AI-SIM 論證','證據判讀','教師海報提示詞',...weeks.map(w=>w[0])];
const atl=[4,5,6,7,8,0,11,0,1,2,3,9,10,12];
names.push('探究中心','七步探究','教師共備','自主學習','教材資源庫','文獻與延伸');
const items=[...names.keys()],groups=[items.slice(0,8),items.slice(8,14),[...items.slice(14,22),...items.slice(58)],items.slice(22,58)];
const category=i=>groups.findIndex(g=>g.includes(i));
const two=n=>String(n).padStart(2,'0');
const atlas=i=>atl[i>=58?i-50:i-14];
const url=i=>i<8?'task'+(i+1)+'.html':i<14?'animations/sim.html?topic='+topics[i-8]:i===19?'bear/evidence.html':i===21?'bear/posters.html':category(i)===3?'week'+two(i-21)+'.html':'bear/atlas.html#m'+two(atlas(i));
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
function btn(label,fn){const n=node('button',label);n.onclick=fn;return n}
const keys=['實驗紀錄','模型操作','科學動畫','觀察筆記','完成','學習回饋','探究活動'];
const valid=(i,w)=>items.includes(i)&&Number.isInteger(w)&&w>=1&&w<=36;
let profile='綠葉',data,current,week,demo=false,group,storage=true;
const memory=new Map(),frames=new Map();
try{const prev=sessionStorage.getItem('green34.active');if(prev&&!prev.includes('·'))profile=prev}catch{}
function load(){
 try{sessionStorage.setItem('green34.active',profile)}catch{}
 try{data=Ledger.openStore(profile)}catch{storage=false}
 data=data||memory.get(profile)||{events:[],drafts:{},i:3,w:8};
 $('who').textContent=profile+' ▾';
}
function save(msg=''){
 memory.set(profile,data);
 try{Ledger.persist(profile,data);storage=true}catch{storage=false}
 $('saved').textContent=storage?(msg||'本機儲存 · '+data.events.length+' 筆歷程'):'僅暫存於本頁，離開前請匯出';
}
function log(kind,text,i=current,w=week){
 if(!keys.includes(kind)||!text||demo)return;
 data.events.push({id:Date.now()+'-'+Math.random().toString(36).slice(2),at:Date.now(),i,w,kind,text:String(text).slice(0,2000)});
 window.roomChanged?.();save('已存入第 '+w+' 週 · '+kind+' · 共 '+data.events.length+' 筆');
}
const complete=(i,w)=>data.events.some(e=>!Ledger.code(e)&&e.kind==='完成'&&e.i===i&&e.w===w);
const related=[[12,14],[9,14,15],[8,15],[10,15],[11,15],[13,18],[17,19],[19,20],[2,15],[1,14,15],[3,15],[4,15],[0,16],[5,18],[1,9],[3,10,14],[5],[6],[5,13],[7,20],[7,19],[14]];
function path(w){
 const [,t,anim]=weeks[w-1];
 return [...new Set([21+w,t,...anim.map(x=>8+topics.indexOf(x)),...related[t]])]
}
function menu(g){
 group=g;
 $('categories').replaceChildren(...['互動教材','科學動畫','模型與探究','36 週教案'].map((s,j)=>{const b=btn(s,()=>menu(j));if(j===g)b.className='active';return b}));
 $('list').replaceChildren(...groups[g].map((i,j)=>{
  const w=g===3?i-21:week;
  const b=btn(names[i],()=>go(i,w));b.prepend(node('small',two(j+1)));
  b.setAttribute('aria-current',i===current);if(complete(i,w))b.append(node('b','✓'));return b
 }));
 $('list').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
}
function go(i,w=week,example=false,existing=null){
 if(!valid(i,w))return;
 current=i;week=w;demo=example;
 if(!demo){data.i=i;data.w=w;save()}
 $('week').value=w;
 $('demo').hidden=i>=14;$('demo').textContent=demo?'自己操作':'播放示範';
 $('done').disabled=$('note').disabled=demo;
 $('done').textContent=complete(i,w)?'已完成 ✓':'完成這一項 ✓';
 if(demo)$('saved').textContent='示範中，不計入歷程';
 document.querySelector('aside').classList.remove('open');menu(category(i));
 const route=path(w),links=[...new Set([...(related[i]||[]),...route])].filter(j=>j!==i);
 $('trail').replaceChildren(node('b',names[i]),...links.map(j=>btn('→ '+names[j],()=>go(j))));
 const n=i>=8&&i<=13?[2,3,4,5,6,7][i-8]:i===15?4:Ledger.route[w-1];
 const jump=btn('闖關 · '+Ledger.titles[n],()=>location.href='../'+(n===4?'flytrap':'station'+n)+'.html?mode=adventure&week='+w);
 jump.className='jump';$('trail').firstChild.after(jump);
 $('trail').scrollLeft=0;
 const next=route[route.indexOf(i)+1];
 $('next').textContent=next===undefined?(w===36?'看歷程':'下一週 →'):'下一項 →';
 $('next').onclick=()=>next!==undefined?go(next):w<36?go(22+w,w+1):$('book').click();
 $('stage').querySelector('[data-demo]')?.remove();
 for(const f of frames.values())f.hidden=true;
 const key=category(i)===2&&i!==19&&i!==21?'atlas':w+'-'+i;
 let f=example?null:frames.get(key);
 if(!f){
  f=document.createElement('iframe');f.title=names[i];
  f.src=url(i)+(demo?(i<8?'?':'&')+'demo=1':'');
  if(demo)f.dataset.demo='true';else frames.set(key,f);
  $('stage').append(f);
 }else{
  f.hidden=false;
  if(key==='atlas'&&!existing)f.contentWindow.postMessage({module:atlas(i)},'*');
 }
 f.title=names[i];f.dataset.i=i;f.dataset.w=w;
 // Keep recently used exercises in memory. The journal survives eviction.
 if(frames.size>9){
  const drop=[...frames.keys()].find(k=>k!=='atlas'&&k!==key);
  frames.get(drop).remove();frames.delete(drop)
 }
}
window.addEventListener('message',e=>{
 const frame=Array.from(frames.values()).find(f=>f.contentWindow===e.source);
 if(!frame||!e.data)return;
 if(frame.hidden){
  const {draft,kind,text}=e.data;
  if(typeof draft==='string'){data.drafts[frame.dataset.w+'-'+frame.dataset.i]=draft.slice(0,2000);save()}
  if(typeof text==='string'&&keys.includes(kind)&&!demo)log(kind,text,+frame.dataset.i,+frame.dataset.w);
  return
 }
 const {kind,text,route,module,draft,ready}=e.data;
 if(module){
  const idx=atl.indexOf(module),i=idx>=8?idx+50:idx+14;
  if(idx>=0&&current!==i)go(i,week,false,frame);
 }else if(Number.isInteger(route)){
  if(items.includes(route))go(route,category(route)===3?route-21:week);
 }else if(ready){
  if(current<14)e.source.postMessage({restore:data.drafts[week+'-'+current]||''},'*')
 }else if(typeof draft==='string'){
  data.drafts[week+'-'+current]=draft.slice(0,2000);save('觀察草稿已存於本機')
 }else if(typeof text==='string')log(kind,text)
});
weeks.forEach(([title],j)=>{
 const label='第 '+(j+1)+' 週　'+title;
 for(const id of ['week','filter'])$(id).add(new Option(label,j+1))
});
$('filter').add(new Option('全部週次',0),0);$('filter').value=0;
$('week').onchange=()=>go(21+Number($('week').value),Number($('week').value));
$('plan').onclick=()=>go(week+21);
$('demo').onclick=()=>go(current,week,!demo);
$('menu').onclick=()=>document.querySelector('aside').classList.toggle('open');
document.querySelector('main').addEventListener('pointerdown',e=>{if(e.target!==$('menu'))document.querySelector('aside').classList.remove('open')});
$('done').onclick=()=>{
 if(!complete(current,week))log('完成','我已完成這項活動。');
 $('done').textContent='已完成 ✓';menu(group)
};
$('note').onclick=()=>{
 $('context').textContent='第 '+week+' 週 · '+names[current];
 $('words').value=data.drafts['memo-'+week+'-'+current]||'';$('memo').showModal()
};
$('words').oninput=()=>{data.drafts['memo-'+week+'-'+current]=$('words').value;save()};
$('keep').onclick=()=>{
 const text=$('words').value.trim();if(!text)return;
 delete data.drafts['memo-'+week+'-'+current];log('觀察筆記',text);$('memo').close()
};
$('who').onclick=()=>{$('alias').value='';$('profile').showModal()};
$('switch').onclick=()=>{
 const a=$('alias').value.trim();
 if(!/^[\p{L}\p{N}_-]{1,16}$/u.test(a))return $('error').textContent='請用 1 至 16 個中文字、英文字母、數字、底線或短橫。';
 $('profile').close();if(a===profile)return;
 profile=a;data=null;$('stage').replaceChildren();frames.clear();load();go(data.i,data.w)
};
function journal(){
 const records=data.events.filter(e=>!+$('filter').value||e.w===+$('filter').value);
 $('summary').textContent=profile+' · '+records.length+' 筆 · '+new Set(records.filter(e=>e.kind==='完成').map(e=>e.w+'-'+e.i+'-'+(Ledger.code(e)?.[1]||''))).size+' 項完成紀錄。同步狀態見班級按鈕。匯出包含所有週次，不含草稿。';
 $('entries').replaceChildren(...records.slice().reverse().map(e=>{
  const row=node('article','');
  row.append(btn('回到活動',()=>{$('journal').close();const a=Ledger.code(e);if(a)location.href='../'+(a[1]==='4'?'flytrap':'station'+a[1])+'.html?mode='+(a[2]==='f'?'free':'adventure')+'&week='+e.w;else go(e.i,e.w)}),node('strong','第 '+e.w+' 週 · '+Ledger.title(e,names[e.i])),node('p',e.text),node('small',e.kind+'　'+new Date(e.at).toLocaleString('zh-TW')));
  return row
 }));
 if(!records.length)$('entries').textContent='還沒有紀錄。試著操作教材或寫下觀察。'
}
$('book').onclick=()=>{$('msg').textContent='';$('filter').value=0;journal();$('journal').showModal()};
$('filter').onchange=journal;
$('print').onclick=()=>window.print();
$('export').onclick=()=>{
 const a=document.createElement('a');a.download='探究歷程-'+profile+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:34,events:data.events})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
$('import').onclick=()=>$('upload').click();
$('upload').onchange=async()=>{
 const file=$('upload').files[0];if(!file)return;
 try{
  const obj=JSON.parse(await file.text());
  if(obj.version!==34||!Array.isArray(obj.events))throw Error();
  const ids=new Set(data.events.map(e=>e.id)),fresh=[];
  for(const {id,at,i,w,kind,text} of obj.events){
   if(!valid(i,w)||typeof id!=='string'||!/^[a-z0-9_-]{1,100}$/i.test(id)||at<1||at>=8640000000000000||!Number.isSafeInteger(at)||!keys.includes(kind)||typeof text!=='string'||text.length>2000)throw Error();
   if(!ids.has(id)){fresh.push({id,at,i,w,kind,text});ids.add(id)}
  }
  data.events.push(...fresh);data.events.sort((a,b)=>a.at-b.at);save();window.roomChanged?.();menu(group);journal();
  $('done').textContent=complete(current,week)?'已完成 ✓':'完成這一項 ✓';
  $('msg').textContent='已合併 '+fresh.length+' 筆，重複項目已略過。'
 }catch{$('msg').textContent='無法匯入，請選擇本教室匯出的 JSON。'}
 $('upload').value=''
};
load();
const start=Number(location.hash.slice(1))-1;
const args=new URLSearchParams(location.search);
const requestedWeek=Number(args.get('week'));
function requested(){
 const w=valid(0,requestedWeek)?requestedWeek:data.w;
 if(items.includes(start))go(start,category(start)===3?start-21:w);
 else go(data.i,w)
}
requested();
$('three').onclick=e=>{e.preventDefault();go(15)};
if(args.has('journal'))$('book').click();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{
 if(e.key==='green34:'+profile&&e.newValue){
  data.events=Ledger.merge(data.events,JSON.parse(e.newValue).events);
  menu(group);if($('journal').open)journal()
 }
});
