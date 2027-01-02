(()=>{
 const dialog=$('connect'),status=$('cloud'),message=$('connectionMsg');
 let active=null,busy=false,timer,revision=0;
 const notify=s=>{status.textContent=s;status.title=s};
 const pending=()=>active?data.events.filter(e=>!active.known.has(e.id)):[];
 function update(){
  if(!active)return notify(localDemo?'示範班登入':'班級同步');
  notify(pending().length?'待同步 '+pending().length:(localDemo?'示範 · ':'已連線 · ')+active.alias)
 }
 function changeProfile(name){
  if(window.Academy){profile=name;load();return}
  profile=name;data=null;$('stage').replaceChildren();frames.clear();load();requested();if($('journal').open)journal();
 }
 function leave(){
  revision++;active=null;clearTimeout(timer);
  sessionStorage.removeItem('academy4.login');
  if(window.Academy){sessionStorage.removeItem('green34.active');location.reload();return}changeProfile('綠葉');update();dialog.close();
 }
 async function sync(){
  if(!active||busy||active.profile!==profile)return;
  const me=active,gen=revision;
  busy=true;notify('同步中…');
  try{
   do{
    const events=pending().slice(0,100);
    const result=await requestRoom('sync',me.code,{student:me.id,events});
    if(active!==me||gen!==revision)return;
    const local=new Map(data.events.map(e=>[e.id,e]));
    me.known=new Set(result.events.map(e=>e.id));
    if(events.some(e=>!me.known.has(e.id)))throw Error('伺服器尚未確認');
    for(const e of result.events)if(!local.has(e.id))local.set(e.id,e);
    data.events=Array.from(local.values()).sort((a,b)=>a.at-b.at);
    save('已同步 '+data.events.length+' 筆 · '+new Date().toLocaleTimeString('zh-TW'));
   }while(pending().length)
   menu(group);$('done').textContent=complete(current,week)?'已完成 ✓':'完成這一項 ✓';
   if($('journal').open)journal();
   update();message.textContent='已同步 '+data.events.length+' 筆。未送出的草稿只保留在本機。';
  }catch(err){
   if(active===me){
    notify('連線中斷 · 待同步 '+pending().length);
    message.textContent=(err.message.includes('連線碼')?err.message:'暫時無法同步，恢復連線後會重試。')+' 本機紀錄保留。'
   }
  }finally{busy=false;if(active&&active!==me)sync()}
 }
 function enter(login,restoring=false){
  revision++;
  active={...login,profile:'班級·'+login.id,known:new Set()};
  sessionStorage.setItem('academy4.login',JSON.stringify(login));
  if(window.Academy&&!restoring){location.reload();return}
  changeProfile(active.profile);$('who').textContent=active.alias+' ▾';
  dialog.close();sync()
 }
 $('connectForm').onsubmit=async e=>{
  e.preventDefault();const code=$('studentCode').value.trim();
  try{
   const {id,alias,room}=await requestRoom('login',code);
   if(!id||!alias)throw Error();
   $('studentCode').value='';enter({id,alias,room,code})
  }catch{message.textContent='無法連線。請確認網路和老師發的個人連線碼。'}
 };
 $('disconnect').onclick=()=>{if(!pending().length||confirm('還有未同步紀錄。登出後需用相同連線碼登入才能繼續同步。'))leave()};
 $('retryCloud').onclick=sync;
 const localProfile=$('who').onclick;
 $('who').onclick=()=>active?status.click():localProfile();
 status.onclick=()=>{
  $('connectForm').hidden=!!active;$('signed').hidden=!active;
  $('member').textContent=active?[active.room,active.alias].filter(Boolean).join(' · '):'';
  message.textContent=active?'待確認 '+pending().length+' 筆。':'登入後使用獨立的班級紀錄。原本的本機紀錄不會自動上傳。';
  dialog.showModal()
 };
 if(localDemo){
  $('connect').querySelector('p').textContent='目前是本機示範，請使用體驗小組或虛構代號。資料只留在此瀏覽器，不會上傳。';
  $('studentCode').placeholder='示範班連線碼';
  $('sampleJoin').hidden=false;
  $('sampleJoin').onclick=async()=>{$('studentCode').value=(await requestRoom('sample')).code;$('connectForm').requestSubmit()}
 }
 window.roomChanged=()=>{if(!active||busy)return;update();clearTimeout(timer);timer=setTimeout(sync,500)};
 window.addEventListener('online',sync);
 setInterval(()=>{if(active&&!document.hidden)sync()},30000);
 update();
 try{const login=JSON.parse(sessionStorage.getItem('academy4.login'));if(login)enter(login,true)}catch{}
})();