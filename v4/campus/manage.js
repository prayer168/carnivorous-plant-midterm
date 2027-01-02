let token='',roster=[],chosen='',revision=0,roomName='',preview=false;
if(localDemo){
 $('gate').querySelector('p').textContent='本機報告模式只用虛構班級。';
 $('signin').hidden=true;
 const back=node('a','開啟示範班');back.href='manage.html';$('gate').append(back)
}
const when=t=>new Date(t).toLocaleString('zh-TW',{hour12:false});
weeks.forEach(([title],i)=>$('weekFilter').add(new Option('第 '+(i+1)+' 週 · '+title,i+1)));
$('weekFilter').add(new Option('全部 36 週',0),0);$('weekFilter').value='0';
keys.forEach(k=>$('kind').add(new Option(k)));
function show(){
 const w=+$('weekFilter').value;
 const rows=roster.map(p=>{
  const entries=p.events.filter(e=>!w||e.w===w).sort((a,b)=>b.at-a.at);
  const done=new Set(entries.filter(e=>e.kind==='完成'&&weeks[e.w-1][1]===e.i).map(e=>e.w)).size;
  const total=w?1:36;
  return {...p,entries,done,total,status:done===total?'已完成':entries.length?'進行中':'尚無紀錄'}
 });
 const all=rows.flatMap(r=>r.entries);
 $('stats').replaceChildren(...[['全班人數',rows.length],['完成推薦任務',rows.filter(p=>p.status==='已完成').length+' 人'],['實驗紀錄',all.filter(e=>e.kind==='實驗紀錄').length+' 筆'],['觀察筆記',all.filter(e=>e.kind==='觀察筆記').length+' 筆']].map(([label,v])=>{const d=node('div',label);d.append(node('b',v));return d}));
 const visible=rows.filter(p=>(!$('state').selectedIndex||$('state').value===p.status)&&p.alias.includes($('search').value.trim()));
 const current=visible.find(p=>p.id===chosen)||visible[0];chosen=current?.id;
 $('list').replaceChildren(...visible.map(p=>{
  const b=btn('',()=>{chosen=p.id;show()});b.setAttribute('aria-current',p.id===chosen);
  const bar=node('progress','');bar.max=p.total;bar.value=p.done;bar.setAttribute('aria-label','完成 '+p.done+' 週');
  const info=node('small',p.done+' / '+p.total+' 週');info.append(bar);
  b.append(node('strong',p.alias),info,node('span',p.status));return b
 }));
 $('detail').hidden=!current;
 if(!current){$('list').textContent='沒有符合條件的學生。';return}
 $('person').textContent=current.alias+' · '+current.status;
 $('starGrid').replaceChildren(...Ledger.titles.slice(1).map((label,j)=>{
  const n=Ledger.stars(current.events,j+1);return node('span',label+'　'+'★'.repeat(n)+'☆'.repeat(3-n))
 }));
 $('starGrid').prepend(node('strong','八站闖關 · 全部週次'));
 $('seen').textContent=(current.seen?'最近同步 '+when(current.seen):'尚未同步')+' ｜ 實驗 '+current.entries.filter(e=>e.kind==='實驗紀錄').length+' 筆 · 筆記 '+current.entries.filter(e=>e.kind==='觀察筆記').length+' 筆';
 const filtered=current.entries.filter(e=>!$('kind').selectedIndex||e.kind===$('kind').value);
 $('timeline').replaceChildren(...filtered.map(e=>{
  const a=node('article','');a.append(node('strong','第 '+e.w+' 週 · '+Ledger.title(e,names[e.i])+' · '+e.kind),node('p',e.text),node('small',when(e.at)));return a
 }));
 if(!filtered.length)$('timeline').textContent='目前沒有此類紀錄。'
}
async function refresh(){
 const r=++revision;
 try{
  const rooms=await requestRoom('rooms',token);
  if(r!==revision)return;
  const selected=rooms.find(x=>x.id===roomId)||rooms[0];
  const list=await requestRoom('roster',token,{room:selected.id});
  if(r!==revision)return;
  roomList=rooms;roomId=selected.id;roomName=selected.title;
  $('rooms').replaceChildren(...rooms.map(x=>new Option(x.title+' · '+x.count+' 人',x.id)));
  $('rooms').value=roomId;
  roster=list;$('gate').hidden=true;$('dash').hidden=$('logout').hidden=false;
  $('room').textContent=roomName;$('notice').textContent=(preview?'本機示範，使用虛構資料。':'')+'更新時間 '+when(Date.now())+' · 每 30 秒更新';show()
 }catch{
  $('fault').textContent='無法登入，請確認教師金鑰與網路。';
  $('notice').textContent='連線中斷，畫面為上次更新的資料。'
 }
}
$('signin').onsubmit=e=>{e.preventDefault();token=$('key').value.trim();$('key').value='';refresh()};
$('logout').onclick=()=>{revision++;token='';roster=[];location.hash='logout';location.reload()};
$('refresh').onclick=refresh;
for(const id of ['kind','weekFilter','state','search'])$(id).oninput=show;
$('new').onclick=()=>{$('create').hidden=false;$('alias').value='';$('code').textContent='';$('issueTitle').textContent='新增學生';$('issue').showModal()};
async function issue(action,payload,alias){
 try{
  const {code}=await requestRoom(action,token,{...payload,room:roomId});
  $('create').hidden=true;$('issueTitle').textContent=alias+' 的個人連線碼';
  $('code').textContent=code+'　只顯示一次，請私下交給該生。';refresh()
 }catch(e){$('code').textContent=e.message}
}
$('create').onsubmit=e=>{e.preventDefault();issue('add',{alias:$('alias').value.trim()},$('alias').value.trim())};
$('rotate').onclick=()=>{
 const p=roster.find(p=>p.id===chosen);
 if(!p||!confirm('重發 '+p.alias+' 的連線碼？舊碼將立即失效，已同步紀錄保留。'))return;
 $('create').hidden=true;$('code').textContent='處理中';$('issue').showModal();issue('rotate',{id:p.id},p.alias)
};
(async()=>{
 try{
  const about=await requestRoom('about');roomName=about.room;preview=about.demo;
  if(localDemo&&preview&&location.hash!=='#logout'){token=(await requestRoom('sample')).key;await refresh()}
 }catch{$('fault').textContent='目前無法連到班級服務。學生仍可離線操作。'}
})();
setInterval(()=>{if(token&&!document.hidden&&!document.querySelector('dialog[open]')&&!$('dash').hidden)refresh()},30000);