// Local presentation only. Never persist real classroom codes here.
const previewKey='academy4.presentation.1';
const localDemo=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
function presentation(action,secret,body){
 const uid=()=>crypto.randomUUID();
 const seed=()=>{
  const rooms=[{id:'A',title:'五年甲班'},{id:'B',title:'五年乙班'}],pupils=[];
  for(let k=0;k<18;k++){
   const events=[],now=Date.now()-k*60000;
   const add=(i,w,kind,text)=>events.push({id:uid(),at:now+events.length,i,w,kind,text});
   for(let w=1;w<=8;w++){
    if(k===11||k===17||w===8&&k>8)continue;
    if(w>=7){
     add(w===7?2:3,w,'實驗紀錄',w===7?'接觸 5 顆黏珠，滯留時間增加。':'間隔 10 秒，預測閉合，結果閉合。');
     if(k%3!==2)add(w===7?2:3,w,'觀察筆記',w===7?'觸手朝小蟲彎曲。':'兩次觸碰間隔改變，葉片反應也改變了。');
     if(k<6){add(w===7?8:10,w,'科學動畫','觀察刺激後的變化');add(15,w,'模型操作','旋轉模型與播放')}
    }
    if(k+w<15)add(weeks[w-1][1],w,'完成','已完成本週任務。')
   }
   if(k<6){
    for(const delay of k<3?[10,40]:[10])events.push(Ledger.trial(4,8,{mode:'adventure',hairs:[1,1],delay,closed:delay===10,guess:'閉合'}));
    if(k<3)events.push(Ledger.event(4,8,'學習回饋','這兩次試驗中，間隔較短時葉瓣閉合。','p'))
   }
   pupils.push({id:'demo-'+k,alias:'小組 '+String(k%12+1).padStart(2,'0'),room:k<12?'A':'B',events,seen:events.length?now:null,code:'demo-'+uid()})
  }
  return {rooms,pupils}
 };
 const db=JSON.parse(localStorage.getItem(previewKey))||seed();
 const save=()=>localStorage.setItem(previewKey,JSON.stringify(db));
 const {rooms,pupils}=db,room=rooms.find(r=>r.id===body.room),group=pupils.filter(p=>p.room===body.room);
 const fail=m=>{throw Error(m)};
 if(!localStorage.getItem(previewKey))save();
 if(action==='about')return {room:rooms[0].title,demo:true};
 if(action==='sample')return {code:pupils[0].code,key:'presentation'};
 if(['login','sync'].includes(action)){
  const p=pupils.find(x=>x.code===secret);if(!p)fail('體驗連線碼無效');
  if(action==='login')return {id:p.id,alias:p.alias,room:rooms.find(x=>x.id===p.room).title};
  if(body.student!==p.id)fail('請重新登入');
  p.events=Ledger.merge(p.events,body.events);p.seen=Date.now();save();return {events:p.events}
 }
 if(secret!=='presentation')fail('僅提供示範');
 if(action==='rooms')return rooms.map(r=>({...r,count:pupils.filter(p=>p.room===r.id).length}));
 if(action==='roster')return group.map(({code,...p})=>p);
 if(['new_room','rename_room'].includes(action)){
  if(!body.title||rooms.some(r=>r.title===body.title&&r!==room&&action==='rename_room'||r.title===body.title&&action==='new_room'))fail('請使用不同班名');
  const r=action==='new_room'?{id:uid()}:room;
  r.title=body.title;if(action==='new_room')rooms.push(r);save();return r
 }
 if(action==='rotate'){const p=pupils.find(x=>x.id===body.id);p.code='demo-'+uid();save();return {code:p.code}}
 if(['add','batch'].includes(action)&&room){
  const list=body.aliases||[body.alias];
  if(list.some(a=>!a||group.some(p=>p.alias===a))||new Set(list).size!==list.length)fail('代號已存在');
  const issued=list.map(alias=>({alias,code:'demo-'+uid()}));
  for(const item of issued)pupils.push({...item,room:room.id,id:uid(),events:[],seen:null});
  save();return action==='add'?issued[0]:{issued}
 }
 fail('無法處理示範操作')
}