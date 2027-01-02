(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const drawer = $('#drawer');
  const stations = [
    ['濕地尋蹤','把探針插入不同地點，哪一處土壤的水分最多？'],
    ['毛氈苔','看看葉面一根根細毛頂端的黏液。小蟲碰到它後，還容易離開嗎？'],
    ['捕蟲堇','捕蟲堇的葉片寬而平，表面有黏液。和毛氈苔相比，黏住小蟲的地方有什麼不同？'],
    ['捕蠅草','張開的捕蟲葉內側有感應毛。先碰一次，再試著連碰兩次，看看葉片有什麼變化。'],
    ['豬籠草','找找看捕蟲籠的入口和底部。小蟲滑進籠裡後，哪些構造讓牠難以爬出來？'],
    ['光合作用','食蟲植物也靠光合作用製造糖。想想看，捕到的昆蟲能為它補充哪些養分？'],
    ['環境感測','把同一個感測器放在樹蔭和陽光下，等讀數穩定再比較。你預測哪裡比較熱？'],
    ['小小研究員','每天只改變照光時數，三株幼苗的新葉數都相同嗎？']
  ];
  const number = i => String(i+1).padStart(2,'0');
  const exp=window.Expedition;
  const label=i=>'★'.repeat(exp.summary(i+1).stars)+'☆'.repeat(3-exp.summary(i+1).stars);
  const entry='';
  function open(title, html) {
    $('#heading').textContent=title;$('#inside').innerHTML=html;
    if(!drawer.open)drawer.showModal();drawer.scrollTop=0;$('.close').focus({preventScroll:true});
  }
  function show(view,mode='adventure'){
    const free=mode==='free';
    if(view==='route'){
      const route=stations.map(([name],i)=>'<li><a href="'+exp.url(i+1,mode)+'"><b>'+number(i)+'</b>'+name+'<small>'+label(i)+'</small><svg aria-hidden="true"><use href="#arrow"/></svg></a></li>');
      open('探險地圖','<div class="switch"><button data-mode="adventure" aria-pressed="'+!free+'">冒險闖關</button><button data-mode="free" aria-pressed="'+free+'">自由探索</button></div><p>'+(free?'選一站，直接操作模型，試試不同條件。':'任選一站，做實驗、比較證據，收集 24 顆星！')+'</p><ol class="route">'+route.join('')+'</ol>');
      drawer.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>show(view,b.dataset.mode));
    }else{
      const pages=stations.map(([name,note],i)=>'<details '+(!i?'open':'')+'><summary>'+number(i)+'　'+name+'<small>'+label(i)+'</small></summary><p>'+note+'</p><div class="switch"><a href="'+exp.url(i+1)+'">冒險闖關</a><a href="'+exp.url(i+1,'free')+'">自由探索</a></div></details>');
      open('探險圖鑑','<p>點開站名，找一條觀察線索。</p>'+pages.join(''));
    }
  }
  document.querySelectorAll('.entries a').forEach((a,i)=>a.onclick=e=>{e.preventDefault();show('route',i?'free':'adventure')});
  if(location.hash==='#free'||location.hash==='#adventure')show('route',location.hash.slice(1));
  document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click',()=>show(el.dataset.view)));
  $('.close').onclick = () => drawer.close();
  drawer.addEventListener('click', e => {
    if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) drawer.close();
  });
  function refresh() {
    try {
      const data = exp.total();
      if(!data) return;
      $('#level').textContent = '等級 '+data.level;
      $('#stars').textContent='★ '+data.stars+' / 24';
      $('#stats').textContent = data.xp+' XP　試驗 '+data.trials+' 次';
      $('.progress').setAttribute('aria-label', '查看我的歷程，等級 '+data.level+'，'+data.stars+' 顆星，'+data.xp+' 經驗值，試驗 '+data.trials+' 次，'+data.badges.length+' 枚徽章');
    } catch { /* 無法存取離線紀錄時，仍可進入兩種模式。 */ }
  }
  document.querySelectorAll('[data-book]').forEach(el => el.addEventListener('click', () => {
    try {
      if(typeof window.Expedition?.openBook === 'function') return window.Expedition.openBook();
    } catch {}
    open('我的歷程','<p>目前無法讀取歷程。請確認離線資料夾內含 progress.js。仍可進入各站實驗。</p>'+entry);
  }));
  refresh();
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);window.addEventListener('storage',refresh);
  const bear = $('.bear img');
  const reveal = () => { if(bear.naturalWidth) bear.parentElement.hidden = false; };
  bear.addEventListener('load', reveal);
  reveal();
  const lights = $('#lights');
  for(let i=0;i<24;i++) {
    const dot = document.createElement('i');
    dot.style.cssText = 'left:'+(34+Math.random()*63)+'%;top:'+(12+Math.random()*86)+'%;animation-delay:-'+(Math.random()*14)+'s;animation-duration:'+(5+Math.random()*6)+'s';
    lights.append(dot);
  }
  $('.scene').addEventListener('pointerdown',e => {
    if(e.target.closest('a,button') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for(let i=-2;i<=2;i++){
      const dot = document.createElement('i');
      dot.className = 'spark';
      dot.style.cssText = 'left:'+e.pageX+'px;top:'+e.pageY+'px;--dx:'+i*21+'px;animation-duration:'+(0.6+Math.random()*0.5)+'s';
      dot.addEventListener('animationend',()=>dot.remove(),{once:true});
      $('.scene').append(dot);
    }
  });
 window.addEventListener('academyRefresh',refresh);
})();