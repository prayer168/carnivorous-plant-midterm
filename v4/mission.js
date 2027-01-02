(()=>{
 const $=id=>document.getElementById(id),say=s=>$('hint').textContent=s;
 const exp=window.Expedition,free=new URLSearchParams(location.search).get('mode')==='free',mode=free?'free':'adventure';
 const trap=createTrap($('space'),touch),range=$('seconds'),panel=$('panel');
 let guess='',hits=[],busy=false,token=0,repeat=[0,0];
 $('mapLink').href='index.html#'+mode;trap.labels(true);$(mode).setAttribute('aria-current','page');
 const choices=Array.from($('preset').children);
 const bind=(id,fn)=>$(id).onclick=fn;
 function metrics(){
  const s=exp.summary();
  $('stars').textContent='★'.repeat(s.stars)+'☆'.repeat(3-s.stars);
  $('quest').textContent=free?'自由探索　／　04':['任務 01　觀察反應','任務 02　改變間隔','任務 03　找出證據','研究完成　／　再挑戰'][s.stars];
  $('saved').textContent=(exp.persistent()?'已記錄 ':'暫存 ')+s.trials+' 次 · '+s.xp+' XP';
 }
 function plot(n){
  const pts=[8,8+Number(range.value)*9.7].slice(0,n);
  $('line').setAttribute('d','M0 36'+pts.map(x=>' H'+(x-4)+' l2 -5 2 -26 2 37 2 -6').join('')+' H600');
  $('dots').innerHTML=pts.map(x=>'<circle cx="'+x+'" cy="6" r="4" fill="currentColor"/>').join('');
  $('signal').textContent=n+' / 2 次';
  $('readout').textContent='模擬時間 '+(n===2?range.value:0)+' 秒';
  $('modelState').textContent=['等待刺激','第一次刺激 · 葉瓣張開',+range.value<=30?'兩次刺激 · 葉瓣閉合':'間隔較長 · 保持張開'][n];
 }
 function paint(){
  const done=hits.length===2;
  range.disabled=!!hits.length;
  $('time').textContent=range.value+' 秒';
  choices.forEach(b=>{b.disabled=range.disabled;b.setAttribute('aria-pressed',parseInt(b.textContent)===+range.value)});
  $('prediction').hidden=free||done;
  ['closeGuess','openGuess'].forEach((id,i)=>{$(id).disabled=range.disabled;$(id).setAttribute('aria-pressed',guess===['閉合','張開'][i])});
  $('outcome').hidden=!done;$('touches').hidden=done;
  Array.from($('pads').children).forEach((b,i)=>b.classList.toggle('hit',hits.includes(i)));
  $('play').disabled=!done||busy;$('practice').disabled=busy;
  $('practice').textContent=done?(!free&&exp.summary().stars===2?'比較證據，完成任務':'換成 '+opposite()+' 秒再試'):(!free&&!guess?'先選一個預測':('第'+(hits.length?'二':'一')+'次觸碰 · '+(repeat[hits.length]+1)+' 號毛'));
  metrics();
 }
 const opposite=()=>+range.value<=30?40:10;
 function reset(){
  ++token;busy=false;hits=[];guess='';trap.close(0);plot(0);paint();
  say(free?'試著點兩次感覺毛。調整間隔後再做一次，結果會一樣嗎？':'碰一次就會閉合嗎？先猜兩次觸碰後的結果，再點模型上的感覺毛。');
 }
 function playEnd(slow=false){
  const id=++token,closed=+range.value<=30;
  busy=true;paint();
  function finish(){
   if(id!==token)return;
   trap.close(+closed);busy=false;paint();
  }
  function second(){
   if(id!==token)return;
   plot(2);trap.pulse(hits[1]);
   if(!closed||matchMedia('(prefers-reduced-motion:reduce)').matches)return finish();
   const start=performance.now();
   function tick(now){
    if(id!==token)return;
    const t=Math.min(1,Math.max(0,(now-start)/(slow?1900:560)));
    if(t>=1)return finish();
    trap.close(t*t*(3-2*t));requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick);
  }
  if(slow){trap.close(0);trap.pulse(hits[0]);plot(1);setTimeout(second,1100)}else second();
 }
 function touch(i){
  if(busy||hits.length===2||panel.open||$('fieldBook'))return;
  if(!free&&!guess){say('先點「葉瓣閉合」或「保持張開」。猜錯也可以拿星！');$('closeGuess').focus();return}
  hits.push(i);
  if(hits.length===1){
   repeat=[i,i];trap.pulse(i);plot(1);paint();
   say('第一下，葉瓣仍張開。再點一下感覺毛，模型會自動快轉 '+range.value+' 秒。');return
  }
  repeat=hits.slice();
  const delay=+range.value,closed=delay<=30,result=closed?'閉合':'張開';
  exp.record({mode,hairs:hits.map(n=>n+1),delay,guess,closed});
  $('result').textContent=delay+' 秒後再碰 → '+(closed?'葉瓣閉合':'保持張開');
  $('finding').textContent=closed?'第二次刺激到來時，前一次的影響還在，累積訊號達到模型的閉合門檻。':'前一次刺激的影響已減弱，第二次刺激沒有讓累積訊號達到模型的閉合門檻。';
  say((free?'':guess===result?'符合預測！':'和預測不同，這也是證據！')+(!free&&exp.summary().stars===2?'你已觀察到兩種結果，來比較紀錄。':'保留同樣的觸點，只改變間隔試試看。'));
  if(innerWidth<=680)$('space').scrollIntoView({block:'center'});
  playEnd();
 }
 for(let i=0;i<6;i++){
  const b=document.createElement('button');b.textContent=i+1;b.ariaLabel='觸碰感覺毛 '+(i+1);b.onclick=()=>touch(i);$('pads').append(b)
 }
 document.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-6]$/.test(e.key))touch(+e.key-1)});
 range.oninput=()=>{guess='';paint();say(free?'點模型或數字鍵，試試這個間隔。':'間隔改變了。你預測葉瓣會怎麼反應？')};
 choices.forEach(b=>b.onclick=()=>{range.value=parseInt(b.textContent);range.oninput()});
 ['closeGuess','openGuess'].forEach((id,i)=>bind(id,()=>{guess=i?'張開':'閉合';paint();say('現在點亮起的編號，或按下方黃色按鈕，觸碰感覺毛。')}));
 bind('practice',()=>{
  if(hits.length<2)return touch(repeat[hits.length]);
  if(!free&&exp.summary().stars===2)return compare();
  range.value=opposite();reset();
 });
 bind('reset',reset);bind('play',()=>{if(innerWidth<=680)$('space').scrollIntoView({block:'center'});playEnd(true)});
 bind('theme',()=>document.body.classList.toggle('light'));
 bind('plus',()=>trap.zoom(1.15));bind('minus',()=>trap.zoom(1/1.15));bind('restore',()=>trap.resetView());
 bind('labels',()=>{const b=$('labels'),on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);trap.labels(on)});
 bind('history',exp.openBook);
 function show(title,body){
  $('detail').innerHTML='<h2>'+title+'</h2>'+body;
  if(!panel.open)panel.showModal();panel.scrollTop=0;
 }
 bind('dismiss',()=>panel.close());
 bind('science',()=>show('感覺毛如何傳遞訊號？','<p>感覺毛彎曲會引發電訊號，細胞內的鈣離子濃度也會升高，再逐漸下降。短時間內再次刺激，訊號可能累積到讓葉瓣閉合的程度。</p><p class="proof">本模型將兩次有效刺激相隔 30 秒以內（含）設為閉合條件。六個觸點效果相同。下方尖峰只標示觸碰時間，沒有量測電壓或鈣離子濃度。</p><p>真實反應會隨刺激方式、環境及植株狀態而變化。時間與動作都經過簡化，請用模型試驗，避免反覆觸碰活體。</p><a target="_blank" rel="noopener" href="https://www.nibb.ac.jp/en/press/2020/10/06.html">研究來源 · 日本基礎生物學研究所（需連網）↗</a>'));
 bind('stars',()=>show('冒險星章','<p>★　細心觀察家 · 預測後完成一次實驗</p><p>★★　公平實驗家 · 觀察到閉合和張開</p><p>★★★　捕蠅草研究員 · 用證據解釋差異</p><p class="proof">猜錯也能過關。自由探索會保留紀錄，只有冒險闖關會累積星章。</p>'));
 function compare(){
  const rows=exp.rows().filter(r=>r.mode===mode).reverse();
  let a=rows.find(r=>r.closed),b=rows.find(r=>!r.closed);
  if(!a||!b){
   show('還需要哪一筆證據？','<p>在'+(free?'自由探索':'冒險闖關')+'中，'+(!rows.length?'先做一次實驗。':('你已看到'+(a?'閉合':'張開')+'。保留觸碰位置，試試 '+(a?40:10)+' 秒的間隔。'))+'</p><button id="try" class="primary">回到實驗</button>');
   bind('try',()=>{panel.close();if(rows.length&&hits.length!==1){repeat=rows[0].hairs.map(x=>x-1);range.value=a?40:10;reset()}});return
  }
  const match=rows.find(r=>r.closed!==rows[0].closed&&String(r.hairs)===String(rows[0].hairs));
  if(match){if(match.closed)a=match;else b=match}
  show('哪個推論符合兩筆紀錄？',[a,b].map(r=>'<p class="proof">'+r.hairs.join(' → ')+' 號　間隔 '+r.delay+' 秒　'+(r.closed?'閉合':'張開')+'</p>').join('')+
   (String(a.hairs)===String(b.hairs)?'':'<p>這兩次的觸點不同。模型假設每根毛的效果相同，還可以固定觸點再驗證。</p>')+
   ['碰兩次一定會閉合。','這兩次實驗中，間隔較短的那次閉合了。','間隔越長越容易閉合。'].map((t,i)=>'<button class="answer" id="opt'+i+'">'+t+'</button>').join('')+'<p id="feedback" role="status"></p>');
  [0,2].forEach(i=>bind('opt'+i,()=>{$('feedback').className='proof wrong';$('feedback').textContent=i?'比一比兩個秒數。哪次間隔更短？':'兩次實驗都碰了兩下，結果相同嗎？'}));
  bind('opt1',()=>{
   const proof='間隔 '+a.delay+' 秒時閉合，'+b.delay+' 秒時仍張開。這兩次試驗中，較短的間隔引發閉合。';
   if(!free)exp.prove(proof);paint();
   show(free?'推論符合證據！':'捕蠅草研究員　★★★',(free?'':'<img class="medal" src="art/crest.svg" alt="捕蠅草研究員徽章">')+'<p>'+proof+'</p><p class="proof">'+(free?'下一步可以試著找出模型的閉合界線。':'第 04 站完成　·　100 XP　·　全程 '+exp.total().stars+' / 24 星')+'</p><button id="review" class="primary">查看我的歷程</button> <a href="station5.html?mode='+mode+'">下一站 · 豬籠草 →</a>');
   bind('review',()=>{panel.close();exp.openBook()})
  })
 }
 bind('compare',compare);reset();window.addEventListener('pageshow',paint);window.addEventListener('storage',paint)
 window.addEventListener('academyRefresh',paint);
})();