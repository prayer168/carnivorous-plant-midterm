(()=>{
'use strict';
const id=Number(document.body.dataset.task), area=document.getElementById('activity');
const choice=(key,label,items)=>`<label for="${key}">${label}</label><select id="${key}"><option value="">請選擇</option>${items.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`;
const feedback='<p class="feedback" id="result" role="status" aria-live="polite">先完成預測，再按下按鈕。</p>';
const common='<section class="panel"><h2>記下你的想法</h2><label for="reflection">我觀察到什麼？我的證據支持什麼想法？</label><textarea id="reflection" rows="4" placeholder="我觀察到……；因此我認為……"></textarea><button type="button" id="print" class="secondary">列印或另存 PDF</button><p class="note">學習歷程保留實驗摘要，完整表格可列印。</p></section>';
const pages={
1:()=>`<section class="panel"><h2>生存條件比較</h2><p>先預測：在其他條件相同時，缺少光照會發生什麼事？調整條件並比較。</p>${choice('light','光照',[['yes','適量光照'],['no','沒有光照']])}${choice('food','昆蟲來源',[['yes','有昆蟲'],['no','沒有昆蟲']])}${choice('guess','我預測植物能否持續靠光合作用製糖？',[['yes','可以'],['no','不可以']])}<button id="run">觀察模型</button>${feedback}<p class="note">這是概念模型，不是生長速度預測；水、二氧化碳與溫度等條件在此假設適合。</p></section>`,
6:()=>`<section class="panel"><h2>栽培觀察站</h2><p>模擬資料：同一盆植株昨天介質濕潤、葉片挺立；今天介質偏乾、葉片稍下垂。感測器讀值顯示「乾」，但尚未用手確認。</p>${choice('guess','先預測：下一步最適合做什麼？',[['check','檢查介質並確認感測器'],['water','立刻大量澆水'],['ignore','忽略所有訊號']])}<button id="run">查看觀察結果</button>${feedback}<p>任務：如果感測值與目視觀察不一致，請提出一個重新檢查方法。不同種類的食蟲植物照護需求不同。</p></section>`,
7:()=>`<section class="panel"><h2>設計公平比較</h2><p>問題：光照時間是否影響同種植物的葉片生長？預測結果並安排兩組，讓比較有意義。</p>${choice('guess','我的預測',[['more','光照時間較長的一組葉片增加較多'],['same','兩組差不多'],['less','光照時間較長的一組葉片增加較少']])}${choice('change','操縱變因：兩組要刻意改變什麼？',[['light','每天光照時間'],['species','植物種類'],['water','澆水量']])}${choice('measure','應變變因：要測量什麼？',[['leaves','一定時間內增加的葉片數'],['pot','盆器顏色'],['name','植物名稱']])}${choice('control','控制變因：兩組應保持相同什麼？',[['water','植物種類、澆水量與觀察時間'],['light','每天光照時間'],['none','不必控制任何條件']])}<button id="run">檢查設計</button>${feedback}<p>任務：每組使用多株、重複觀察，並說明如何記錄例外值。預測不必一定正確。</p></section>`,
8:()=>`<section class="panel"><h2>延伸練習：用第一批資料提出主張</h2><p>這一題只看第一批虛構樣本。先選預測，再對照表格中的平均數。</p>${choice('guess','我的預測',[['a','甲組'],['b','乙組'],['same','一樣多']])}<div class="scroll" id="sample-data" hidden><table><caption>兩週新增葉片數（同種植物，每組 3 株）</caption><thead><tr><th>組別</th><th>植株 1</th><th>植株 2</th><th>植株 3</th><th>平均</th></tr></thead><tbody><tr><th>甲組：光照 4 小時</th><td>2</td><td>3</td><td>1</td><td>2</td></tr><tr><th>乙組：光照 8 小時</th><td>4</td><td>3</td><td>5</td><td>4</td></tr></tbody></table></div>${choice('claim','選擇資料支持的主張',[['b','這次示例中乙組平均新葉較多'],['all','所有植物在任何條件下都一樣'],['a','甲組平均新葉較多']])}${choice('evidence','選擇直接證據',[['avg','乙組平均 4 片，甲組平均 2 片'],['color','葉片是綠色'],['none','我原本就這樣想']])}<button id="run">檢查主張與證據</button>${feedback}<p>任務：寫出推論，說明平均數如何支持主張；再想一想，每組只有 3 株會帶來什麼限制。</p></section>`
};
area.innerHTML=pages[id]()+common;
if(id===8) document.getElementById('guess').addEventListener('change', e=>{document.getElementById('sample-data').hidden=!e.target.value;});
document.getElementById('print').onclick=()=>window.print();
document.getElementById('run').onclick=()=>{
 const get=k=>document.getElementById(k).value, out=document.getElementById('result');
 if([...area.querySelectorAll('select')].some(x=>!x.value)){out.textContent='請先完成所有選擇，包含預測。';return;}
 if(id===1){const light=get('light')==='yes', food=get('food')==='yes';out.textContent=`${(get('guess')==='yes')===light?'預測與模型相符。':'模型結果和你的預測不同。'}${light?'有適量光照時，植物可進行光合作用，製造有機養分。':'沒有光照時，植物無法持續透過光合作用製造有機養分。'}${food?'捕獲昆蟲可補充氮等礦物養分。':'沒有昆蟲不代表植物立刻死亡；昆蟲可補充氮等礦物養分。'}請固定其中一項條件，改變另一項再比較。`;}
 if(id===6)out.textContent=get('guess')==='check'?'很好的第一步：觸摸或觀察介質，確認感測器位置及讀值，再依植物種類調整照護。單一讀值不能直接證明原因。':'先確認介質與感測器，再決定是否澆水。單一數值或下垂現象不能直接證明缺水；過量澆水也可能造成問題。';
 if(id===7){const ok=get('change')==='light'&&get('measure')==='leaves'&&get('control')==='water';out.textContent=ok?'設計吻合問題：改變光照時間，測量新葉數，其他條件盡量相同。接著安排重複組與觀察期。':'再檢查：問題問的是光照時間對葉片生長的影響；刻意改變光照時間、測量新葉數，並保持種類與水量等條件相同。';}
 if(id===8){const ok=get('claim')==='b'&&get('evidence')==='avg';out.textContent=(get('guess')==='b'?'你的預測與示例結果相符。':'示例結果顯示乙組平均較多。')+(ok?'主張與數據相符：乙組平均 4 片，甲組平均 2 片。':'再檢查平均數：乙組 4 片，甲組 2 片。')+'這只支持對這組示例資料的描述，樣本少，不能推論所有植物。';}
};
})();

// 先做實驗，保留原本的概念檢核和列印區。
(() => {
 const id=+document.body.dataset.task;
 const $=key=>document.getElementById(key);
 const range=(name,title,min,max,value,step=1)=>`<label>${title}　<output>${value}</output><input type="range" id="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
 const [question,options,setup,limit,action]={
  1:['這一天，葉片能靠光合作用製糖嗎？',['能','不能'],range('hours','每天光照（小時）',0,8,4)+range('bugs','捕獲同樣大小的昆蟲（隻）',0,3,1),'水與二氧化碳充足、光強固定。每小時光照算 1 格糖，每隻獵物算 1 格氮。兩種格子不能相加，未計根部吸收與消耗。','模擬一天'],
  6:['今天盆邊顯示偏乾，其他位置也都偏乾嗎？',['全部偏乾','有些仍濕潤'],range('depth','探針深度（公分）',1,5,1)+range('spot','位置（1 盆邊、2 中間、3 近中心）',1,3,1),'同一盆、同一時刻。儀表刻度 0～100，未滿 40 顯示偏乾。這是假想刻度，不能當成澆水標準。','插入探針'],
  7:['兩週後，哪組平均長出較多新葉？',['甲組','乙組','相同'],['甲','乙'].map((g,i)=>range('h'+i,g+'組每天光照（小時）',4,8,4+i*4,2)+range('w'+i,g+'組每天給水（毫升）',10,20,10,10)).join(''),'同種、同大小、每組三株，溫度和介質相同。以下為虛構案例，水量僅供練習控制變因。','觀察兩週'],
  8:['甲組照光 4 小時，乙組 8 小時。兩週後哪組平均新葉較多？',['甲組','乙組','相同'],'每次取一批新樣本。點開六株後，分別算出平均數。','三批虛構樣本輪流出現。每組只有三株，請比較不同批次，留意單株特別高的數值。','抽取樣本']
 }[id];
 const panel=document.createElement('section');
 panel.className='panel bench';
 panel.innerHTML=`<small>動手做　／　模擬資料</small><h2>${question}</h2>
 <div class="grid">${setup}</div><p class="note">${limit}</p>
 <fieldset><legend>我的預測</legend>${options.map((v,i)=>`<label><input type="radio" name="bet" value="${i}"> ${v}</label>`).join('')}</fieldset>
 <button id="observe">${action}</button><div id="display"></div>
 <p class="feedback" role="status" id="hint">先選預測，再按「${action}」。</p>
 <button id="saveTrial" disabled>記下這次結果</button><button class="secondary" id="retry">重新試一次</button>
 <div class="scroll"><table><caption>我的實驗紀錄（離開前可在頁尾列印）</caption><thead><tr><th>次數</th><th>預測</th><th>條件</th><th>觀察</th></tr></thead><tbody id="trials"></tbody></table></div><p id="compare" role="status"></p>`;
 $('activity').prepend(panel);
 const value=k=>+$(k).value;
 const chart=(label,n,max)=>`<div class="measure"><span>${label}</span><meter min="0" max="${max}" value="${n}"></meter><strong>${n}</strong></div>`;
 const sampleSets=[[[2,3,1],[4,3,5]],[[2,2,8],[4,4,4]],[[5,4,3],[2,3,4]]];
 let pending,last,count=0;
 const hint=s=>$('hint').textContent=s;
 function reset(){
   pending=null;
   panel.querySelectorAll('input').forEach(x=>{x.disabled=false;if(x.type==='radio')x.checked=false});
   $('observe').disabled=false;$('saveTrial').disabled=true;$('display').replaceChildren();
   hint('保留已記錄的結果。選好下一次預測再試。');
 }
 panel.querySelectorAll('input[type=range]').forEach(x=>x.oninput=()=>x.previousElementSibling.value=x.value);
 $('retry').onclick=reset;
 $('observe').onclick=()=>{
   const bet=panel.querySelector(':checked');
   if(!bet)return hint('請先選一個預測。');
   panel.querySelectorAll('input').forEach(x=>x.disabled=true);
   $('observe').disabled=true;
   const view=$('display');
   function finish(condition,result,answer,why,data){
     pending={condition,result,bet:options[bet.value],data};
     hint((answer===null?'還缺少證據。':+bet.value===answer?'符合預測。':'和預測不同。')+why);
     $('saveTrial').disabled=false;
   }
   if(id===1){
     const h=value('hours'),b=value('bugs');
     view.innerHTML=chart('製造的糖（格）',h,8)+chart('獵物提供的氮（格）',b,3);
     finish(`照光 ${h} 小時、${b} 隻`,`糖 ${h} 格、氮 ${b} 格`,h?0:1,'獵物能補充氮，無法代替光。試著只改一項。',[h,b]);
   }else if(id===6){
     const d=value('depth'),s=value('spot'),n=12+7*d+5*s;
     view.innerHTML=`<div class="soil"><i style="left:${s*25}%;height:${d*18}%"></i></div>`+chart('儀表刻度',n,100);
     finish(`位置 ${s}、深 ${d} 公分`,`${n}（${n<40?'偏乾':'濕潤'}）`,n<40?null:1,n<40?'一點偏乾能代表整盆嗎？固定位置，試試 5 公分。':'找到一處濕潤，就能排除整盆都乾。',[d,s,n]);
   }else{
     const h=[valueOr('h0',4),valueOr('h1',8)],w=[valueOr('w0',10),valueOr('w1',10)];
     function valueOr(k,fallback){return $(k)?value(k):fallback}
     const samples=id===8?sampleSets[count%3]:h.map((hours,i)=>[0,1,-1].map(delta=>hours/2+delta+(w[i]===20?1:0)));
     const [a,b]=samples.map(row=>row.reduce((x,y)=>x+y)/3);
     const fair=w[0]===w[1]&&h[0]!==h[1];
     const condition=id===8?'第 '+(count%3+1)+' 批':h.map((x,i)=>'甲乙'[i]+x+' 小時／'+w[i]+' mL').join('、');
     const result=samples.map((row,i)=>'甲乙'[i]+' '+row.join('、')+' → 平均 '+[a,b][i]+' 片').join('；');
     function reveal(){
       view.innerHTML=samples.map((row,i)=>chart('甲乙'[i]+'組 '+row.join('、')+' 片',[a,b][i],8)).join('')+'長條表示平均新葉數（片）';
       finish(condition,result,a>b?0:a<b?1:2,id===8?'比較三批，哪一批有一株特別多？':!fair?(w[0]!==w[1]?'水量不同，請固定水量再比較光照。':'兩組光照相同，請調整其中一組。'):'這次只改光照。再試一組，看看差距如何改變。',[a,b]);
     }
     if(id===7)return reveal();
     hint('點每株清點新葉，再把同組片數相加除以 3。');
     view.innerHTML=samples.flat().map((n,i)=>`<button class="plant">查看${'甲乙'[Math.floor(i/3)]}${i%3+1}</button>`).join('')+
       '<div class="grid"><label>甲平均（片）<input type="number" id="avg0"></label><label>乙平均（片）<input type="number" id="avg1"></label></div><button id="checkAvg">核對平均</button>';
     view.querySelectorAll('.plant').forEach((btn,i)=>btn.onclick=()=>{btn.textContent=btn.textContent.slice(2)+' · '+samples.flat()[i]+' 片';btn.disabled=true});
     $('checkAvg').onclick=()=>{
       if(view.querySelector('.plant:enabled'))return hint('還有植株沒數完。');
       for(let i=0;i<2;i++)if(value('avg'+i)!==[a,b][i])return hint('再算一次，'+'甲乙'[i]+'組平均是（'+samples[i].join('＋')+'）÷ 3。');
       reveal();
     };
   }
 };
 $('saveTrial').onclick=()=>{
   const {condition,result,bet,data}=pending;
   const row=$('trials').insertRow();
   for(const v of [++count,bet,condition,result])row.insertCell().textContent=v;
   const diff=data.map((x,i)=>x-(last?.[i]??x));
   const changed=diff.slice(0,2).filter(Boolean).length;
   $('compare').textContent=!last?'再記一筆，就能和這次比較。':id===1||id===6?
     changed!==1?'請只改一個條件，才能比較它的影響。':id===6?'與上一筆的刻度差為 '+Math.abs(diff[2])+'。':
     (diff[0]?'照光時間改變，糖相差 '+Math.abs(diff[0])+' 格，氮不變。':'獵物數改變，氮相差 '+Math.abs(diff[1])+' 格，糖不變。'):
     `乙減甲的平均新葉數，從上次的 ${last[1]-last[0]} 片變成 ${data[1]-data[0]} 片。`;
   last=data;reset();
 };
})();
