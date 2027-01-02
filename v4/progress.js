(()=>{
 const names=['','濕地尋蹤','毛氈苔','捕蟲堇','捕蠅草','豬籠草','光合作用','環境感測','小小研究員'];
 const ids=names.map((v,i)=>i).slice(1);
 const number=i=>String(i).padStart(2,'0');
 const url=(i,m='adventure')=>(i===4?'flytrap.html':'station'+i+'.html')+'?mode='+m;
 const here=Number(document.body.dataset.station)||4;
 const state={},dirty=new Set();
 let persistent=false;
 function load(){
  persistent=Academy.persistent();
  for(const i of ids)state[i]=Academy.read(i)
 }
  function summary(i=here){
  const notes=state[i],adv=notes.rows.filter(r=>r.mode==='adventure');
  const stars=!adv.length?0:new Set(adv.map(r=>i===4?r.closed:r.choice)).size<2?1:notes.proof?3:2;
  const badges=['細心觀察家','公平實驗家',['','地形觀察員','黏珠追蹤員','葉面鑑識員','捕蠅草研究員','水膜偵探','光能研究員','微氣候觀測員','實驗設計師'][i]].slice(0,stars);
  return {stars,xp:stars===3?100:30*stars,level:stars===3?2:1,trials:notes.rows.length,badges}
 }
 function total(){
  const all=ids.map(summary),sum=k=>all.reduce((v,s)=>v+s[k],0);
  return {stars:sum('stars'),xp:sum('xp'),trials:sum('trials'),level:1+all.filter(s=>s.stars===3).length,badges:all.flatMap(s=>s.badges)}
 }
 function observations(){
  return ids.flatMap(i=>state[i].rows.map(r=>({i,...r}))).sort((a,b)=>b.at-a.at).map(r=>[number(r.i)+' '+names[r.i],r.mode==='adventure'?'冒險':'自由',r.i===4?r.hairs.join(' → ')+' 號，'+r.delay+' 秒':r.condition,r.guess||'—',r.i===4?r.closed?'閉合':'張開':r.result,new Date(r.at).toLocaleString('zh-TW')]);
 }
 function openBook(){
  load();
  const s=total(),b=document.createElement('dialog');b.id='fieldBook';
  b.innerHTML=`<style>
 #fieldBook{margin:auto;height:auto;max-width:95vw;border:0;border-radius:22px;background:#fffdf0;color:#143f35;width:780px;font:16px/1.55 system-ui,sans-serif;max-height:88dvh;padding:22px;overflow:auto;box-sizing:border-box}
 #fieldBook::backdrop{background:#021f1bc9;backdrop-filter:blur(5px)}
 #fieldBook h2{margin:0 0 8px;font-size:24px}#fieldBook button{background:#125846;color:white;border:0;padding:8px 14px;border-radius:12px;min-height:44px;font-weight:700;cursor:pointer}
 #fieldBook section{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin:14px 0}
 #fieldBook section a{border-radius:12px;text-decoration:none;color:#164936;background:#e8eedc;padding:10px;display:block;font-weight:bold}
 #fieldBook section span{display:block;font-size:14px;color:#85510c}
 #fieldBook table{border-collapse:collapse;font-size:14px;text-align:left;width:100%;margin:10px 0}
 #fieldBook :is(th,td){border-bottom:1px solid #ccd8c9;padding:8px;white-space:nowrap}
 #fieldBook p{margin:10px 0;font-size:14px}#fieldBook details{padding:6px 0}#fieldBook summary{cursor:pointer}
 </style><button style="float:right">關閉</button><h2>我的探究歷程</h2>完成 ${s.level-1} / 8 站　★ ${s.stars} / 24　·　${s.xp} XP　·　${s.trials} 次實驗
 <section>${ids.map(i=>{const a=summary(i);return '<a href="'+url(i)+'">'+number(i)+' '+names[i]+'<span>'+'★'.repeat(a.stars)+'☆'.repeat(3-a.stars)+' · '+a.trials+' 次</span>'+(a.stars===3?a.badges[2]:'')+'</a>'}).join('')}</section>
 <details><summary>我的證據與推論</summary></details>
 <div style="overflow:auto;max-height:32vh"><table><thead><tr><th>關卡</th><th>模式</th><th>條件</th><th>預測</th><th>模擬結果</th><th>日期</th></tr></thead><tbody></tbody></table></div>
 <p>${persistent&&!dirty.size?'同步狀態請見學習中心。':'目前僅能暫存，離開前請下載紀錄。'}自由探索會留下紀錄，冒險闖關可收集星章。</p>`;
  const rows=observations();
  const proofs=ids.filter(i=>state[i].proof);
  for(const i of proofs.length?proofs:[0]){
   const p=document.createElement('p');p.textContent=i?names[i]+'　'+state[i].proof:'比較兩組闖關紀錄，找出有證據支持的推論。';b.querySelector('details').append(p)
  }
  for(const row of rows){const tr=b.querySelector('tbody').insertRow();row.forEach(x=>tr.insertCell().textContent=x)}
  if(rows.length){
   const dl=document.createElement('button');dl.textContent='下載全站實驗表 CSV';
   dl.onclick=()=>{
    const csv=[['關卡','模式','條件','預測','模擬結果','日期'],...rows].map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='探究學院實驗紀錄.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   };b.append(dl)
  }
  const link=document.createElement('a');link.textContent='完整歷程與觀察筆記 →';link.href='campus/index.html?journal=1';link.style.cssText='display:inline-block;color:#145b46;margin:10px;font-weight:bold';b.append(link);
  b.querySelector('button').onclick=()=>b.close();b.onclose=()=>b.remove();document.body.append(b);b.showModal()
 }
 load();
 for(const event of ['pageshow','focus','storage','academyRefresh'])window.addEventListener(event,load);
 window.Expedition={names,url,number,ids,total,summary,openBook,rows:()=>state[here].rows.slice(),record:r=>{Academy.record(here,r);load()},prove:t=>{Academy.prove(here,t);load()},persistent:()=>Academy.persistent()}
})();