(() => {
  'use strict';
  const topics = {
    sundew: {n:'01', title:'毛氈苔的黏液捕蟲', intro:'觀察葉上腺毛與黏液如何幫助捕捉小昆蟲。', q:'小昆蟲碰到毛氈苔的黏液後，你預測會怎樣？', choices:['可能被黏住，部分腺毛逐漸彎向獵物','黏液會立刻變成硬殼','昆蟲會被葉片吸進根部'], explain:'毛氈苔的腺毛分泌黏液，能黏住獵物；一些種類的腺毛和葉片會逐漸彎曲，幫助接觸獵物。消化後吸收其中的養分。這些動作通常比模型慢得多。', task:'任務：比較昆蟲接觸前後的位置，說明黏液和腺毛各有什麼作用。'},
    butterwort: {n:'02', title:'捕蟲堇葉片捕蟲', intro:'探索平展的葉片如何黏住並消化小昆蟲。', q:'捕蟲堇的葉子碰到小昆蟲後，哪一種情形較可能？', choices:['黏液先固定獵物，之後消化並吸收養分','葉片像捕蠅草一樣瞬間合攏','獵物立刻變成植物製造的糖'], explain:'捕蟲堇葉面具有分泌黏液及消化液的腺體。獵物被黏住後，植物可消化並吸收其中的養分；有些種類的葉緣會緩慢捲曲，不是瞬間夾合。', task:'任務：依序說出「黏住、消化、吸收」三個步驟，並與捕蠅草比較。'},
    flytrap: {n:'03', title:'捕蠅草的感覺毛', intro:'比較一次觸碰和短時間內再次觸碰的結果。', q:'碰一次感覺毛後，葉片一定會立刻閉合嗎？', choices:['通常不會；短時間內再次觸碰可能觸發閉合','一定會，而且永不打開','閉合是因為葉片聞到昆蟲味道'], explain:'捕蠅草通常在約 20 秒內受到兩次有效刺激後快速閉合，實際反應也受溫度、植株狀態等影響。後續持續刺激可能促進密合與消化；請勿反覆觸碰真實植株。', task:'任務：本動畫用 20 秒示範，任務 4 用 30 秒練習判讀邊界。先按一次，再在 20 秒內按第二次；重設後比較只按一次的情形。'},
    pitcher: {n:'04', title:'豬籠草的滑落陷阱', intro:'用簡化的表面比較，觀察獵物如何可能落入捕蟲囊。', q:'對小昆蟲而言，濕潤而滑的囊口可能造成什麼結果？', choices:['較難抓穩，可能滑入囊中','囊口立刻夾住昆蟲','昆蟲會被根吸引進土裡'], explain:'許多豬籠草的囊口濕潤時容易使昆蟲滑落；某些種類的囊內壁另有蠟質區，使獵物難以攀爬。囊內液體可協助消化。不同種類和環境條件並不相同。', task:'任務：分別測試乾燥與濕潤的示意表面，描述觀察並思考還有哪些條件影響結果。'},
    nutrition: {n:'05', title:'光合作用與養分來源', intro:'食蟲植物既能行光合作用，也能從獵物獲得部分礦物養分。', q:'食蟲植物製造糖分的主要方式是什麼？', choices:['利用光、水和二氧化碳進行光合作用','把昆蟲直接變成糖，完全不需要光','只靠根從土中吸收糖'], explain:'植物利用光能，將水與二氧化碳轉變為糖等有機物，並釋放氧氣；獵物主要提供氮等礦物養分。根也吸收水與礦物養分。模型只呈現概念，不計算真實產量。', task:'任務：分別切換光與獵物，解釋糖分和礦物養分的來源有何不同。'},
    environment: {n:'06', title:'環境感測與科學探究', intro:'調整條件，讀取模擬感測值，練習設計公平比較。', q:'要研究光照變化與葉片溫度的關係，應如何安排？', choices:['改變光照，盡量保持其他條件相同','同時改變光照和水分，直接判定原因','只測一次就斷定所有植物都相同'], explain:'感測器可協助記錄環境，但讀值會受儀器、位置與時間影響。這裡的數值是示範用模型，不是真實測量，也不能用來推論實際植物的生長結果。', task:'任務：固定土壤水分，分別記錄低、高光照讀值；比較差異並說出至少一項應控制的條件。'}
  };
  const key = new URLSearchParams(location.search).get('topic') || 'sundew';
  const t = topics[key] || topics.sundew;
  const kind = topics[key] ? key : 'sundew';
  const $ = id => document.getElementById(id);
  const state = {ready:false, step:0, touches:0, timer:null, end:0, light:50, water:50, samples:[]};
  document.title = `${t.title}｜科學互動動畫`;
  $('number').textContent = `科學動畫 ${t.n} / 06`;
  $('title').textContent = t.title; $('intro').textContent = t.intro;
  $('question').textContent = t.q; $('explain').textContent = t.explain; $('task').textContent = t.task;
  t.choices.forEach((choice, i) => {
    const label = document.createElement('label');
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'prediction'; input.value = String(i);
    label.append(input, document.createTextNode(` ${choice}`)); $('predictions').append(label);
  });
  const svg = body => `<svg viewBox="0 0 500 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="blade" x2=".15" y2="1"><stop stop-color="#e5ff92"/><stop offset=".48" stop-color="#92c759"/><stop offset="1" stop-color="#31764a"/></linearGradient>
<linearGradient id="urn"><stop stop-color="#663445"/><stop offset=".33" stop-color="#dc8755"/><stop offset=".7" stop-color="#9e583a"/><stop offset="1" stop-color="#561e35"/></linearGradient>
<radialGradient id="drop" cx=".34" cy=".25" r=".8"><stop stop-color="white"/><stop offset=".3" stop-color="#ffaf9d"/><stop offset="1" stop-color="#9c1545"/></radialGradient>
<radialGradient id="halo"><stop stop-color="#8ce6c2" stop-opacity=".16"/><stop offset="1" stop-color="#54a689" stop-opacity="0"/></radialGradient>
</defs><circle cx="250" cy="150" r="173" fill="url(#halo)"/>${body}</svg>`;
  const insect = '<g id="bug"><ellipse cx="270" cy="95" rx="17" ry="11" fill="#da8634"/><path d="M260 87v16m8-19v22m8-21v20" stroke="#34212a" stroke-width="4"/><g fill="#e3f9f7" stroke="#b2d2c4" opacity=".84"><ellipse cx="262" cy="80" rx="16" ry="7" transform="rotate(33 262 80)"/><ellipse cx="279" cy="79" rx="13" ry="6" transform="rotate(-50 279 79)"/></g><circle cx="286" cy="93" r="6" fill="#352c26"/><path d="M258 88l-8 -9m14 8l-3 -12m0 29l-9 8m17 -8l-2 12" stroke="#352c26" stroke-width="3"/></g>';
  let frame=0, progress=0, duration=0, fromTemp=25, temperature=25;
  const timeline=document.createElement('div');
  timeline.innerHTML='<label>過程回放　<output id="pct">0%</output><input id="seek" type="range" min="0" max="100" value="0" disabled></label><button id="play" disabled>播放</button><span id="phase"></span><p class="note">模擬資料，時間軸表示過程進度。速度與大小經過調整，不能用來預測實際時間或產量。</p>';
  $('scene').after(timeline);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="2"/>`;
  function stop(){
    cancelAnimationFrame(frame);frame=0;
    $('play').textContent=progress===1?'重播':'播放';
  }
  function play(){
    if(frame)return stop();
    if(progress===1)progress=0;
    const start=performance.now()-progress*duration;
    $('play').textContent='暫停';
    function tick(now){
      progress=clamp((now-start)/duration);
      draw();
      if(progress<1)frame=requestAnimationFrame(tick);else stop();
    }
    frame=requestAnimationFrame(tick);
  }
  function start(ms=4000){
    stop();duration=ms;progress=0;
    $('seek').disabled=$('play').disabled=false;
    draw();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play();
  }
  $('play').onclick=play;
  $('seek').oninput=()=>{progress=+$('seek').value/100;stop();draw()};
  function draw(){
    const p=progress,contact=clamp(p*3),bend=clamp((p-.33)*1.5);
    let body='',phase='';
    if(kind==='sundew'){
      phase=p<.33?'靠近腺毛':p<.5?'黏液固定':'周圍腺毛向內彎';
      body='<path d="M250 270V195" stroke="#3f8348" stroke-width="14"/><ellipse cx="250" cy="195" rx="124" ry="39" fill="url(#blade)"/>';
      for(let j=-4;j<=4;j++){
        const x=250+24*j,tip=x-j*15*bend,y=119+Math.abs(j)*6*bend;
        body+=`<path d="M${x} 188 Q${x} 125 ${tip} ${y}" stroke="#b8524a" stroke-width="4" fill="none"/>`+dot(tip,y,8,'url(#drop)');
      }
      body+=`<g transform="translate(${75-95*contact} ${-36+45*contact})">${insect}</g>`;
    }else if(kind==='butterwort'){
      const digest=clamp(3*p-1),absorb=clamp(3*p-2);
      phase=p<.33?'接近葉片':p<.43?'黏液固定':p<.67?'消化液分解獵物':'吸收部分養分';
      body=`<path d="M250 275V205" stroke="#438052" stroke-width="12"/><ellipse cx="250" cy="195" rx="170" ry="45" fill="url(#blade)" stroke="#5f974e" stroke-width="5"/>
      <ellipse cx="270" cy="175" rx="${45*digest}" ry="${17*digest}" fill="#67c9cb"/>
      <g transform="translate(0 ${72*contact})" opacity="${1-.75*digest}">${insect}</g>`;
      for(let x=135;x<400;x+=40)body+=dot(x,180,5,'#72c2da');
      for(let x=245;x<=295;x+=25)body+=dot(x,175+absorb*45,digest*6,'#b55316');
    }else if(kind==='flytrap'){
      phase=state.step?(p===1?'葉片閉合':'第二次刺激，葉片靠攏'):state.touches?'第一次刺激，仍張開':'等待刺激';
      body='<path d="M250 280V205" stroke="#3d8051" stroke-width="14"/>';
      for(const side of [-1,1]){
        body+=`<g transform="translate(250 205) scale(${side} 1) rotate(${-42*p*p*(3-2*p)})">
        <path d="M0 0 Q108 -65 142 -155 Q87 -106 0 0" fill="url(#blade)" stroke="#346c48" stroke-width="5"/>
        <path d="M50 -43l-12 -32 M87 -70l-18 -34" stroke="#913f31" stroke-width="5"/></g>`;
      }
      if(state.touches&&!state.step)body+=dot(212,130,8,'#ed9539');
    }else if(kind==='pitcher'){
      const wet=state.step===2,fall=wet?clamp((p-.32)/.68):0;
      phase=!state.step?'選擇囊口條件':!wet?'乾燥，停在囊口':p<.32?'濕潤，抓附力降低':p===1?'落入囊液':'向下滑落';
      body=`<path d="M150 90 Q145 260 250 270 Q355 260 350 90 Z" fill="url(#urn)" stroke="#54814a" stroke-width="7"/><ellipse cx="250" cy="93" rx="105" ry="26" fill="#d8e2a1" stroke="${wet?'#298aa5':'#a45545'}" stroke-width="12"/><path d="M175 215 Q250 195 325 215 L315 242 Q250 265 185 242Z" fill="#87cbd2"/><path d="M145 68 Q180 25 230 65" fill="#78aa57" stroke="#54814a" stroke-width="5"/><g transform="translate(${-124+26*contact+65*fall} ${-24+140*fall*fall})">${insect}</g>`;
    }else if(kind==='nutrition'){
      const light=state.step&1,prey=state.step&2;
      phase=(light?'光合作用製糖':'無光，暫停製糖')+(prey?' · 獵物補充氮':' · 無獵物');
      body=dot(60,60,30,light?'#efb22d':'#96aaa5')+`<path d="M250 255V165 M250 190 Q175 110 135 175 Q205 220 250 190 M250 170 Q310 105 350 155 Q310 190 250 170" fill="url(#blade)" stroke="#4a8550" stroke-width="8"/>
      <text x="140" y="36">二氧化碳</text><text x="65" y="265">水</text><text x="34" y="181">糖</text><text x="355" y="251">氮</text>`;
      const q=clamp(p*2),r=clamp(p*2-1);
      if(light)body+=dot(188,55+112*q,8,'#53858b')+dot(98+102*q,250-72*q,8,'#2285ce')+dot(175-100*r,175,10*r,'#cc7721')+dot(85+80*q,78+82*q,7,'#ffc83d');
      if(prey)body+='<g transform="translate(48 28)">'+insect+'</g>'+dot(316,137+95*p,8,'#894bb1');
    }else{
      temperature=fromTemp+(22+state.light*.08-state.water*.02-fromTemp)*p*(2-p);
      phase='模擬葉溫 '+temperature.toFixed(1)+' °C'+(p<1&&duration?'（變化中）':'');
      const y=211-(temperature-20)*13;
      body=dot(75,65,18+state.light/5,'#f7bd36')+`<path d="M250 255V150 M250 185 Q170 135 145 185 Q210 215 250 185 M250 165 Q315 115 350 165 Q310 195 250 165" fill="url(#blade)" stroke="#498651" stroke-width="7"/><path d="M90 255H410" stroke="#987353" stroke-width="15"/>
      <rect x="370" y="65" width="40" height="165" rx="15" fill="white" stroke="#536e70" stroke-width="4"/><path d="M390 215V${y}" stroke="#db6141" stroke-width="16"/>
      <text x="15" y="290">水分 ${state.water}%</text><text x="245" y="42">光照 ${state.light}%</text>`;
    }
    $('scene').innerHTML=svg(body);
    $('scene').setAttribute('aria-label',phase);
    $('phase').textContent=phase;
    $('seek').value=Math.round(p*100);
    $('pct').value=$('seek').value+'%';
  }
  function button(label, handler) {
    const b = document.createElement('button'); b.type='button'; b.textContent=label; b.disabled=!state.ready; b.addEventListener('click', handler); $('controls').append(b); return b;
  }
  function say(message) { $('feedback').textContent=message; }
  function controls() {
    $('controls').replaceChildren();
    if (kind === 'sundew') button('讓昆蟲接觸黏液',()=>{state.step=1;start();say('昆蟲被黏液固定；示意圖中的腺毛逐漸朝向獵物。實際反應速度因種類和環境而異。');});
    if (kind === 'butterwort') button('讓昆蟲降落',()=>{start(6000);say('觀察藍色液滴與橘色養分移動的先後順序。')});
    if (kind === 'flytrap') button('觸碰感覺毛',()=>{
      if(state.step){say('葉片已閉合。請重設後比較一次觸碰。');return;}
      if(!state.touches || Date.now()>state.end){state.touches=1;draw();state.end=Date.now()+20000;say('第一次觸碰：葉片仍張開。請在約 20 秒內再次觸碰，或等待時間結束。');clearTimeout(state.timer);state.timer=setTimeout(()=>{state.touches=0;draw();say('等待時間結束，葉片仍張開。可以再試一次。');},20000);}
      else {clearTimeout(state.timer);state.step=1;start(1100);say('短時間內第二次觸碰：模型的葉片閉合。真實反應仍受植株及環境影響。');}
    });
    if (kind === 'pitcher') {button('測試乾燥表面',()=>{state.step=1;start();say('在此模型中，小昆蟲暫時能抓住乾燥表面。真實表面的抓附力依種類及條件而異。');});button('測試濕潤表面',()=>{state.step=2;start();say('在此模型中，濕潤的囊口較滑，昆蟲可能落入囊中。');});}
    if (kind === 'nutrition') {button('切換光照',()=>{state.step^=1;start();say((state.step&1)?'開啟光照：模型呈現光合作用所需條件。':'關閉光照：模型暫停表示光合作用。');});button('加入／移除獵物',()=>{state.step^=2;start();say((state.step&2)?'加入獵物：可提供部分礦物養分，但不能取代光合作用。':'移除獵物：植物仍可利用光合作用製造糖。');});}
    if (kind === 'environment') {
      for(const [name,label] of [['light','光照'],['water','土壤水分']]){
        const l=document.createElement('label');l.htmlFor=name;l.textContent=`${label}：`;const out=document.createElement('output');out.id=`${name}-out`;out.textContent=`${state[name]}%`;l.append(out);$('controls').append(l);
        const input=document.createElement('input');input.type='range';input.id=name;input.min=0;input.max=100;input.value=state[name];input.disabled=!state.ready;input.addEventListener('input',()=>{fromTemp=temperature;state[name]=Number(input.value);out.textContent=`${input.value}%`;start(2200);});$('controls').append(input);
      }
      button('記錄一筆模擬資料',()=>{const temp=temperature.toFixed(1);state.samples.push(`光照 ${state.light}%、水分 ${state.water}%、模擬葉溫 ${temp}°C${duration&&progress<1?"（變化中）":""}`);say(`已記錄 ${state.samples.length} 筆：${state.samples.slice(-3).join('；')}。請比較時留意控制變因。`);});
    }
  }
  $('confirm').addEventListener('click',()=>{
    const selected=document.querySelector('input[name=prediction]:checked');
    if(!selected){$('prediction-status').textContent='請先選擇一個預測，再按記錄。';return;}
    state.ready=true;$('prediction-status').textContent='預測已記錄，請操作並用觀察結果檢驗。';
    $('predictions').disabled=true;$('confirm').disabled=true;controls();say('預測已記錄。請使用按鈕操作並觀察圖像。');
  });
  $('reset').addEventListener('click',()=>{stop();progress=duration=0;temperature=fromTemp=25;$("play").disabled=$("seek").disabled=true;clearTimeout(state.timer);Object.assign(state,{ready:false,step:0,touches:0,end:0,light:50,water:50,samples:[]});$('predictions').disabled=false;document.querySelectorAll('input[name=prediction]').forEach(i=>i.checked=false);$('confirm').disabled=false;$('prediction-status').textContent='請先選擇一個預測。';$('reflection').value='';say('記錄預測後，開始操作。');controls();draw();});
  controls(); draw();
})();
