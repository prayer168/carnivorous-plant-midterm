window.hubMarkup="<dialog id=\"studentHub\"><form method=\"dialog\"><button class=\"close\">關閉 ×</button></form>\n<small>南科綠手指　／　V4.0</small><h2>我的學習中心</h2>\n<div class=\"account4\"><button id=\"who\">本機代號</button><button id=\"cloud\">班級同步</button></div>\n<p id=\"notice4\">連線後會將這個班級代號的活動同步給老師。</p>\n<label for=\"week4\">實驗紀錄週次</label><select id=\"week4\"></select>\n<textarea id=\"memo4\" maxlength=\"1500\" placeholder=\"我改變了什麼？觀察到什麼？請勿輸入個人資料。\"></textarea>\n<button id=\"addNote\">存入觀察筆記</button><p id=\"saved4\" role=\"status\"></p>\n<div class=\"hubGrid\"><a id=\"openRelated\">延伸科學動畫與模型</a><a id=\"openPlan\">本週教案</a>\n<a id=\"openLog\">完整歷程與匯出</a><a href=\"campus/manage.html\">教師班級管理</a></div>\n</dialog><div hidden><div id=\"stage\"></div><button id=\"done\"></button><dialog id=\"journal\"></dialog><button id=\"openJournal4\"></button></div><dialog id=\"profile\"><form method=\"dialog\"><button class=\"close\">關閉 ×</button></form><h2>切換本機學習代號</h2><p>請用自訂代號，不填姓名、學號。代號只用來區分紀錄，其他使用這台裝置的人仍可能讀取。切換前請先保留未完成的操作。</p><input id=\"alias\" maxlength=\"16\" placeholder=\"例如 綠葉07\"><button id=\"switch\">切換或建立</button><p id=\"error\"></p></dialog>\n<dialog id=\"connect\"><form method=\"dialog\"><button class=\"close\">關閉 ×</button></form><h2>班級同步</h2><p>登入後會將此班級代號的正式歷程（包含匯入的 JSON）傳給老師。請勿輸入個資。離線時會先存在此瀏覽器，恢復連線後自動重試。共用裝置請在使用後登出。</p><form id=\"connectForm\"><input type=\"password\" autocomplete=\"off\" id=\"studentCode\" aria-label=\"個人連線碼\" placeholder=\"老師發的個人連線碼\" required><button>登入並同步</button><button type=\"button\" id=\"sampleJoin\" hidden>體驗小組 01</button></form><div id=\"signed\" hidden><strong id=\"member\"></strong> <button id=\"retryCloud\">立即同步</button> <button id=\"disconnect\">登出班級</button></div><p id=\"connectionMsg\" role=\"status\"></p></dialog>";
'use strict';
const $=id=>document.getElementById(id);
const station=Number(document.body.dataset.station)||(location.pathname.endsWith('flytrap.html')?4:0);
let profile='綠葉',data,storage=true,current=17,group=0,week=8;
try{const p=sessionStorage.getItem('green34.active');if(p&&!p.includes('·'))profile=p}catch{}
const frames=new Map(),memory=new Map();
function load(){
 data=memory.get(profile)||{events:[],drafts:{},i:3,w:8};
 try{sessionStorage.setItem('green34.active',profile);data=Ledger.openStore(profile);storage=true}catch{storage=false}
 week=Number(new URLSearchParams(location.search).get('week'))||Ledger.weeksFor[station]||data.w;
 if(!Number.isInteger(week)||week<1||week>36)week=8;
 $('who').textContent=profile.includes('·')?'班級學生':profile;
 $('week4').value=week
}
function save(){
 memory.set(profile,data);
 try{Ledger.persist(profile,data);storage=true}catch{storage=false}
 $('saved4').textContent=storage?'第 '+week+' 週 · '+data.events.length+' 筆歷程':'僅暫存，離開前請匯出'
}
function go(){save();if(window.Expedition)location.reload()}
function journal(){}
function menu(){window.dispatchEvent(new Event('academyRefresh'))}
function complete(){return false}
function appendEvent(e){
 data.events.push(e);save();window.roomChanged?.()
}
function journey(){
 $('studentHub').showModal();save();
 $('addNote').hidden=!station;$('memo4').hidden=!station;
 $('memo4').value=data.drafts['station-'+station+'-'+week]||'';
 $('openLog').href='campus/index.html?journal=1&week='+week;
 $('openPlan').href='campus/index.html#'+(week+22);
 $('openRelated').href='campus/index.html?week='+week+'#'+([9,13,9,10,11,12,13,14,16][station]);
}
const ui=document.createElement('div');ui.id='hubLayer';
ui.innerHTML=window.hubMarkup;
document.body.append(ui);
weeks.forEach(([title],i)=>$('week4').add(new Option('第 '+(i+1)+' 週 · '+title,i+1)));
$('week4').onchange=()=>{week=+$('week4').value;data.w=week;save();$('studentHub').close();journey()};
$('memo4').oninput=()=>{data.drafts['station-'+station+'-'+week]=$('memo4').value;save()};
$('addNote').onclick=()=>{
 const note=$('memo4').value.trim();if(!note)return;
 delete data.drafts['station-'+station+'-'+week];
 appendEvent(Ledger.event(station,week,'觀察筆記',note,'n'));$('memo4').value='';$('saved4').textContent='已存入第 '+week+' 週的觀察筆記'
};
$('who').onclick=()=>{$('alias').value='';$('profile').showModal()};
$('switch').onclick=()=>{
 const a=$('alias').value.trim();
 if(!/^[\p{L}\p{N}_-]{1,16}$/u.test(a))return $('error').textContent='請輸入 1 到 16 個中英文字、數字、底線或短橫。';
 profile=a;load();location.reload()
};
$('enterHub').onclick=journey;
$('openJournal4').onclick=()=>location.href='campus/index.html?journal=1';
load();
window.Academy={
 read:n=>Ledger.read(data.events,n),
 record:(n,r)=>appendEvent(Ledger.trial(n,week,r)),
 prove:(n,t)=>{
  appendEvent(Ledger.event(n,week,'學習回饋',t,'p'));
  if(!data.events.some(e=>e.w===week&&Ledger.code(e)?.[1]===String(n)&&e.kind==='完成'))appendEvent(Ledger.event(n,week,'完成','已取得三星，完成證據比較。','d'))
 },
 persistent:()=>storage,
 week:()=>week
};
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{if(e.key==='green34:'+profile&&storage){data.events=Ledger.merge(data.events,JSON.parse(e.newValue||'{}').events||[]);menu()}});
if(localDemo)$('notice4').textContent='離線示範班 · 只使用虛構代號，資料留在這台裝置。';
