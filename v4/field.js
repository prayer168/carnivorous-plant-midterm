(()=>{
 'use strict';
 const $=id=>document.getElementById(id),bind=(id,f)=>$(id).onclick=f;
 const id=+document.body.dataset.station,exp=window.Expedition;
 const [name,latin,factor,options,values,unit,measure,action,intro,why,limit,correct,inverse,other,badge,source]=window.stationData;
 const free=new URLSearchParams(location.search).get('mode')==='free',mode=free?'free':'adventure';
 const rows=()=>exp.rows().filter(r=>r.mode===mode),result=c=>values[c]+unit;
 const say=s=>$('hint').textContent=s, panel=$('panel'),host=$('space');
 let choice=0,guess=-1,t=0,running=false,done=false,started=false,labels=true,zoom=1,frame,duration;
 const model=createModel(host,act);
 if(id===1||id===7){
  document.querySelector('.modelFoot span:last-child').textContent='教學模擬 · 點地面換位置';
  host.addEventListener('click',e=>{
   if(started&&!done)return;
   const rect=host.firstElementChild.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   if(y<.55||!e.detail)return;
   const c=x<.31?0:x<.60?1:2;
   if(c===choice&&!done)return;
   e.stopPropagation();reset(c);
   if(free)act();else say('選好「'+options[c]+'」了。先預測讀值，再點儀器開始測量。');
  },true)
 }
 $(mode).setAttribute('aria-current','page');$('mapLink').href='index.html#'+mode;
 document.querySelector('.headline i').textContent=latin;
 $('factor').textContent=factor;$('measure').textContent=measure+' · 模擬';
 $('question').textContent='預測'+measure;
 const guesses=values.map((v,i)=>i===1?result(i):i===0?'低於 '+result(1):'高於 '+result(1));
 function buttons(key,list,pick){
  list.forEach((label,c)=>{
   const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>pick(c);$(key).append(btn)
  })
 }
 buttons('conditions',options,c=>reset(c));
 buttons('guesses',guesses,c=>{guess=c;say('已記下你的預測。點模型或黃色按鈕，看看會發生什麼。');paint()});
 function paint(){
  const s=exp.summary(),history=rows();
  $('stars').textContent='★'.repeat(s.stars)+'☆'.repeat(3-s.stars);
  $('quest').textContent=free?'自由探索　／　'+exp.number(id):['任務 01　做出預測','任務 02　改變條件','任務 03　比較證據','研究完成　／　再挑戰'][s.stars];
  $('saved').textContent=(exp.persistent()?'已記錄 ':'暫存 ')+s.trials+' 次 · '+s.xp+' XP';
  $('prediction').hidden=free||done;$('outcome').hidden=!done;
  for(const k of ['conditions','guesses'])Array.from($(k).children).forEach((b,i)=>{
   b.disabled=started&&!done;b.setAttribute('aria-pressed',i===(k==='conditions'?choice:guess))
  });
  $('practice').textContent=done?(!free&&s.stars===2?'比較證據，取得星章':'改用'+options[choice===0?2:0]+'再試'):running?'暫停觀察':started?'繼續觀察':!free&&guess<0?'先選一個預測':action;
  $('play').disabled=!done||running;
  $('pause').disabled=!started;$('pause').textContent=running?'Ⅱ':'▶';
  $('seek').disabled=!started;
  $('bars').innerHTML=options.map((o,i)=>{
   const seen=history.some(r=>r.choice===i);
   return '<div class="bar '+(choice===i?'active':'')+'"><span>'+o+'</span><div><i style="width:'+(seen?values[i]*100/values[2]:0)+'%"></i></div><b>'+(seen?result(i):'—')+'</b></div>'
  }).join('');
 }
 function draw(){
  model.render(choice,t,labels);
  $('seek').value=Math.round(1000*t);$('percent').textContent=Math.floor(t*100)+'%';
  $('readout').textContent=t>=1?result(choice):started?'觀察中':'待測';
  $('modelState').textContent=t>=1?'完成 · '+options[choice]:!started?'準備就緒':(done?'回放':'實驗')+(running?'中':'暫停');
 }
 function reset(c){
  cancelAnimationFrame(frame);choice=c;guess=-1;t=0;started=running=done=false;
  say(free?'直接點模型開始實驗。換一個條件，觀察結果有什麼不同。':intro);paint();draw()
 }
 function finish(){
  running=false;t=1;
  if(!done){
   done=true;
   const detail=id===8?'（'+[values[choice],values[choice]+1,values[choice]-1].join('、')+' 片）':'';
   exp.record({mode,choice,condition:factor+' · '+options[choice],guess:guesses[guess]||'',result:measure+' '+result(choice)+detail});
   $('result').textContent=options[choice]+' → '+result(choice);
   $('finding').textContent=detail+why;
   say((free?'':guess===choice?'預測符合結果！':'和預測不同，也是一筆好證據！')+(!free&&exp.summary().stars===2?'已取得兩組資料，試著比較。':'改變「'+factor+'」，其他條件維持不變。'));
  }
  paint();draw()
 }
 function animate(){
  cancelAnimationFrame(frame);running=true;
  const origin=performance.now()-duration*t;
  function tick(now){
   t=Math.max(0,(now-origin)/duration);
   if(t>=1)return finish();
   draw();frame=requestAnimationFrame(tick)
  }
  paint();frame=requestAnimationFrame(tick)
 }
 function play(slow=false){
  started=true;t=0;duration=(slow?8500:4200);
  if(!done)say('觀察模型的變化。可以按暫停，也能拖曳下方時間軸。');
  if(innerWidth<=680)host.scrollIntoView({block:'center'});
  if(!slow&&matchMedia('(prefers-reduced-motion:reduce)').matches)return finish();
  animate()
 }
 function toggle(){
  if(running){cancelAnimationFrame(frame);running=false;paint();draw()}
  else if(t===1)play(true);else animate()
 }
 function act(){
  if(started)return toggle();
  if(!free&&guess<0){say('先選一個預測。猜錯也能取得星章！');$('guesses').firstChild.focus();return}
  play()
 }
 bind('practice',()=>{
  if(!done)return act();
  if(!free&&exp.summary().stars===2)return compare();
  reset(choice===0?2:0)
 });
 bind('pause',toggle);bind('play',()=>play(true));bind('reset',()=>reset(choice));
 $('seek').oninput=()=>{cancelAnimationFrame(frame);running=false;t=+$('seek').value/1000;if(t===1)return finish();paint();draw()};
 host.onkeydown=e=>{if(e.target===host&&[' ','Enter'].includes(e.key)){e.preventDefault();act()}};
 function resize(z){zoom=Math.max(.7,Math.min(1.65,z));host.firstElementChild.style.transform='scale('+zoom+')'}
 bind('plus',()=>resize(zoom+.15));bind('minus',()=>resize(zoom-.15));bind('restore',()=>resize(1));
 bind('labels',()=>{labels=!labels;$('labels').setAttribute('aria-pressed',labels);draw()});
 bind('theme',()=>document.body.classList.toggle('light'));bind('history',exp.openBook);
 bind('dismiss',()=>panel.close());
 function show(title,html){
  $('detail').innerHTML='<h2>'+title+'</h2>'+html;
  if(!panel.open)panel.showModal();panel.scrollTop=0;
 }
 bind('science',()=>show('這個模型怎麼運作？','<p>'+why+'</p><p class="proof">本關使用預設的教學模擬資料，動畫時間已調整。'+limit+'</p>'+(source?'<a target="_blank" rel="noopener" href="'+source+'">延伸閱讀（英文，需連網）↗</a>':'')));
 bind('stars',()=>show('冒險星章','<p>★　預測後完成一次實驗</p><p>★★　換一個條件再實驗</p><p>★★★　用證據支持推論，成為'+badge+'</p><p class="proof">猜錯也可以得星。自由探索只記錄實驗，不計星章。</p>'));
 function seal(){
  const drawings={
   1:'M10 53 32 22 45 41 54 30 77 53M12 62Q24 53 35 62T58 62T80 62M38 53Q37 38 20 38Q20 50 38 53M38 53Q56 54 57 42Q42 41 38 53',
   2:'M15 42Q45 88 75 42Q45 60 15 42ZM45 54V24M21 44 16 32M33 48 29 26M57 48 61 26M69 44 74 32M45 65V74M12 29a4 4 0 1 0 8 0a4 4 0 1 0-8 0M25 23a4 4 0 1 0 8 0a4 4 0 1 0-8 0M41 19a4 4 0 1 0 8 0a4 4 0 1 0-8 0M57 23a4 4 0 1 0 8 0a4 4 0 1 0-8 0M70 29a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
   3:'M45 47Q19 13 45 13Q71 13 45 47Q69 12 78 36Q85 60 45 47Q84 57 64 73Q44 85 45 47Q46 85 26 73Q6 57 45 47Q5 60 12 36Q21 12 45 47ZM38 47a7 7 0 1 0 14 0a7 7 0 1 0-14 0',
   5:'M28 35Q31 45 24 57Q20 76 45 76Q70 76 66 57Q59 45 62 35M23 31a22 6 0 1 0 44 0a22 6 0 1 0-44 0M35 24Q45 5 62 13Q61 22 35 24M25 58Q36 53 45 58T65 58M34 62 38 67',
   6:'M24 40a15 15 0 1 1 26-14M16 17 12 12M35 11V5M54 17 60 10M13 33H6M26 67Q15 30 76 28Q75 85 26 67L60 42M26 67 18 75M39 57 39 46M48 50H61',
   7:'M37 52V21a8 8 0 0 1 16 0v31a15 15 0 1 1-16 0M45 33V64M41 63a4 4 0 1 0 8 0a4 4 0 1 0-8 0M60 22H71M60 32H67M60 42H71M25 23Q12 34 25 45M18 15Q0 34 18 53',
   8:'M32 14H58M36 14V38L16 66Q14 74 23 74H67Q76 74 74 66L54 38V14M25 55Q35 49 45 55T65 55M45 54V37M45 44Q28 44 28 31Q41 31 45 44M45 38Q62 38 62 25Q49 25 45 38'
  };
  return '<div class="seal"><svg viewBox="0 0 90 90" aria-hidden="true"><path d="'+drawings[id]+'"/></svg><span>★★★</span></div>'
 }
 function compare(){
  const r=rows().reverse(),a=r[0],b=r.find(x=>x.choice!==a.choice);
  if(!b){
   show('還缺哪一筆資料？','<p>'+(a?'已經試過「'+options[a.choice]+'」。換成「'+options[a.choice===0?2:0]+'」，再觀察一次。':'先在這個模式完成一次實驗，再換一個條件。')+'</p><button class="primary" id="back">回到實驗</button>');
   bind('back',()=>{panel.close();if(a&&done)reset(a.choice===0?2:0)});return
  }
  const pair=[a,b].sort((x,y)=>x.choice-y.choice);
  const answers=[correct,inverse,other],order=[0,1,2].map(n=>(n+id+a.choice)%3);
  show('哪個推論符合本次觀察？',pair.map(x=>'<p class="proof">'+options[x.choice]+'　·　'+measure+' '+result(x.choice)+'</p>').join('')+order.map(i=>'<button id="claim'+i+'" class="answer">'+answers[i]+'</button>').join('')+'<p role="status" id="feedback"></p>');
  for(const n of [1,2])bind('claim'+n,()=>{
   $('feedback').className='proof wrong';
   $('feedback').textContent=n===1?'再比一比，較大的數值對應哪一組條件？':id===8?'看看三株的新葉數。平均數能代表每一株嗎？':'一組是 '+result(pair[0].choice)+'，另一組是 '+result(pair[1].choice)+'。用這兩個數字再想一次。'
  });
  bind('claim0',()=>{
   const proof=pair.map(x=>options[x.choice]+'為 '+result(x.choice)).join('，')+'。'+correct+'。';
   if(!free)exp.prove(proof);paint();
   const next=exp.ids.find(i=>i>id&&(free||exp.summary(i).stars<3))||(!free&&exp.ids.find(i=>exp.summary(i).stars<3));
   show(free?'推論符合證據！':badge,(free?'':seal())+'<p>'+proof+'</p><p class="proof">'+(free?'還可以換一組條件驗證。':'本關 100 XP　·　全程 '+exp.total().stars+' / 24 星')+'</p><div class="next"><a class="primary" href="'+(next?exp.url(next,mode):'index.html#'+mode)+'">'+(next?'下一站 · '+exp.names[next]:'回到探險地圖')+' →</a><button id="review">我的歷程</button></div>');
   bind('review',()=>{panel.close();exp.openBook()})
  })
 }
 bind('compare',compare);reset(0);
 new ResizeObserver(draw).observe(host);
 for(const e of ['storage','pageshow','focus'])window.addEventListener(e,paint)
 window.addEventListener('academyRefresh',paint);
})();