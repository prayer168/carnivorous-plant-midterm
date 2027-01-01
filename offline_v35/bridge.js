(()=>{
 const $=s=>document.querySelector(s);
 const topics='sundew butterwort flytrap pitcher nutrition environment'.split(' ');
 const url=new URL(location.href);
 const demo=url.searchParams.has('demo');
 const route=u=>{
  const name=u.pathname.split('/').pop();
  if(/^task[1-8]\.html$/.test(name))return +name[4]-1;
  if(/^week\d\d\.html$/.test(name))return 21+Number(name.slice(4,6));
  if(name==='sim.html')return 8+Math.max(0,topics.indexOf(u.searchParams.get('topic')));
  if(name==='atlas.html'){
   const idx=[4,5,6,7,8,0,11,0,1,2,3,9,10,12].indexOf(+u.hash.slice(2)||1);
   return idx>=8?idx+50:idx+14
  }
  if(name==='evidence.html')return 19;
  if(name==='posters.html')return 21;
  if(name==='lab.html')return 0;
  if(name==='lessons.html')return u.hash==='#second'?40:22;
  if(u.pathname.endsWith('animations/index.html'))return 8;
 };
 const i=route(url);
 if(parent===window){
  if(!demo&&i!==undefined)location.replace((url.pathname.match(/\/(bear|animations)\//)?'../':'')+'index.html#'+(i+1));
  return
 }
 const send=message=>{if(!demo)parent.postMessage(message,'*')};
 const record=(kind,text)=>send({kind,text});
 const isAtlas=url.pathname.endsWith('atlas.html');
 const info=$('#claim,#reflection');
 const moduleId=()=>Number(location.hash.slice(2))||1;
 window.addEventListener('message',event=>{
  if(event.source!==parent)return;
  const {restore,module}=event.data||{};
  if(typeof restore==='string'&&info&&!info.value)info.value=restore;
  if(isAtlas&&Number.isInteger(module)&&module>=1&&module<=12&&module!==moduleId())location.hash='m'+String(module).padStart(2,'0')
 });
 if(isAtlas)window.addEventListener('hashchange',()=>send({module:moduleId()}));
 send({ready:true});
 if(info){
  info.oninput=()=>send({draft:info.value});
  info.onchange=()=>{if(info.value.trim())record('觀察筆記',info.value.trim())}
 }
 const rows=$('#trials')||$('#log tbody');
 if(rows)new MutationObserver(changes=>{
  const labels=Array.from(rows.closest('table').querySelectorAll('thead th'),n=>n.textContent);
  for(const change of changes)for(const row of change.addedNodes){
   if(row.cells?.length)record('實驗紀錄',Array.from(row.cells,(c,j)=>labels[j]+' '+c.textContent).join(' ｜ '))
  }
 }).observe(rows,{childList:true});
 const prediction=()=>$('input[name=prediction]:checked')?.parentElement.textContent.trim();
 const model=()=>$('.stamp')?.innerText+' '+($('.readout h2,.readout h3')?.innerText||'');
 let original='';
 document.addEventListener('click',e=>{original=e.target.closest('button')?.innerText.trim()||''},true);
 document.addEventListener('click',event=>{
  const a=event.target.closest('a');
  if(a&&a.hasAttribute('href')&&!a.download){
   const u=new URL(a.href);
   if(u.pathname===url.pathname&&u.hash)return;
   if(u.origin===location.origin&&u.protocol===location.protocol){
    const link=route(u);
    if(link!==undefined&&!demo){event.preventDefault();send({route:link});return}
   }
   a.target='_blank';a.rel='noopener';return
  }
  const b=event.target.closest('button');if(!b||demo)return;
  const label=original||b.innerText.trim();
  if(b.closest('#controls')||b.id==='confirm'&&prediction()){
    const settings=Array.from(document.querySelectorAll('#controls label'),l=>l.innerText).join(' ');
    record('科學動畫','預測「'+prediction()+'」　'+label+' '+settings+' '+($('#feedback')?.innerText||''))
  }
  if(b.id==='run'&&$('#result')&&!$('#result').textContent.startsWith('請先'))record('學習回饋',$('#result').textContent);
  if(isAtlas&&label&&label.length<65){
    if(moduleId()===5)record('模型操作',model()+' · '+label);
    else if(/觀察|比較|加入|記錄|紀錄|完成|檢查|判讀|挑戰|查看|儲存/.test(label))record('探究活動',label)
  }
  if(i===19){
   const result={saveObs:'obsResult',lockInitial:'hintResult',makeReadings:'readingRows',makeAnalysis:'analysisResult',submitCer:'cerResult'}[b.id];
   if(result&&$('#'+result).innerText.trim())record('探究活動',label+' '+$('#'+result).innerText)
  }
 },false);
 document.addEventListener('change',e=>{
  if(e.target.matches('#seek,#controls input'))record('科學動畫',e.target.parentElement.innerText.trim()+' · '+$('#phase').innerText);
  if(e.target.matches('.transport input'))record('模型操作',model()+' 進度 '+e.target.value+'%')
 });
 if($('#phase'))new MutationObserver(()=>{
   if($('#seek').value==='100'&&$('#play').innerText==='重播')record('科學動畫','播放結果 · '+$('#phase').innerText)
 }).observe($('#phase'),{childList:true});
})();