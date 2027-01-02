(()=>{
 const titles=['','濕地尋蹤','毛氈苔','捕蟲堇','捕蠅草','豬籠草','光合作用','環境感測','小小研究員'];
 const route=[1,7,1,1,6,6,2,4,5,3,1,6,7,8,2,8,8,8,8,8,6,1,1,5,8,7,7,1,8,8,8,7,8,8,8,8];
 const weeksFor=[0,4,7,7,8,9,12,13,21];
 const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 const code=e=>/^s4([1-8])_([afpnd])([0-9]*)_/.exec(e.id);
 function title(e,fallback){const a=code(e);return a?'冒險站 '+a[1]+' · '+titles[a[1]]:fallback}
 function event(n,w,kind,text,sub){
  return {at:Date.now(),i:17,w,kind,id:'s4'+n+'_'+sub+'_'+id(),text:titles[n]+' ｜ '+text}
 }
 function trial(n,w,r){
  const four=n===4,mode=r.mode==='free'?'f':'a';
  const condition=four?r.hairs.join(' → ')+' 號，間隔 '+r.delay+' 秒':r.condition;
  const result=four?(r.closed?'閉合':'張開'):r.result;
  const info=four?r.hairs.join('')+String(r.delay).padStart(2,'0'):r.choice;
  return event(n,w,'實驗紀錄',[mode==='f'?'自由探索':'冒險闖關',condition,r.guess||'未預測',result].join(' ｜ '),mode+info)
 }
 function read(events,n){
  const out={rows:[],proof:''};
  for(const e of events){
   const a=code(e);if(!a||+a[1]!==n)continue;
   if(a[2]==='p'){out.proof=e.text.split(' ｜ ').slice(1).join(' ｜ ');continue}
   if(!'af'.includes(a[2])||e.kind!=='實驗紀錄')continue;
   const [, ,condition,guess,result]=e.text.split(' ｜ ');
   if(!result)continue;
   const r={at:e.at,mode:a[2]==='a'?'adventure':'free',guess:guess==='未預測'?'':guess,condition,result};
   if(n===4){
    if(!/^[1-6]{2}[0-6][0-9]$/.test(a[3]))continue;
    r.hairs=[+a[3][0],+a[3][1]];r.delay=+a[3].slice(2);r.closed=r.delay<=30;
   }else{if(!/^[012]$/.test(a[3]))continue;r.choice=+a[3]}
   out.rows.push(r)
  }
  return out
 }
 function stars(events,n){
  const d=read(events,n),adv=d.rows.filter(r=>r.mode==='adventure');
  return !adv.length?0:new Set(adv.map(r=>n===4?r.closed:r.choice)).size<2?1:d.proof?3:2
 }
 function merge(a,b){
  const all=new Map();for(const e of [...a,...b])all.set(e.id,e);
  return [...all.values()].sort((x,y)=>x.at-y.at)
 }
 function openStore(profile){
  const key='green34:'+profile;
  const d=JSON.parse(localStorage.getItem(key))||{events:[],drafts:{},i:3,w:8};
  if(profile==='綠葉'&&!d.migrated4){
   for(let n=1;n<=8;n++){
    const old=JSON.parse(localStorage.getItem('green-academy-v4.'+String(n).padStart(2,'0')));
    if(!old?.rows?.length)continue;
    for(const r of old.rows)d.events.push({...trial(n,weeksFor[n],r),at:r.at});
    if(old.proof)d.events.push(event(n,weeksFor[n],'學習回饋',old.proof,'p'))
   }
   d.migrated4=true;localStorage.setItem(key,JSON.stringify(d))
  }
  return d
 }
 function persist(profile,d){
  const key='green34:'+profile;
  d.events=merge(d.events,JSON.parse(localStorage.getItem(key))?.events||[]);
  localStorage.setItem(key,JSON.stringify(d))
 }
 window.Ledger={titles,route,weeksFor,code,title,event,trial,read,stars,merge,openStore,persist}
})();