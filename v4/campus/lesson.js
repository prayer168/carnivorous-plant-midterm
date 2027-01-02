const $=id=>document.getElementById(id),id=+document.body.dataset.id,n=id-2
const questions=['觀察圖中的捕蟲葉。它是哪種植物？哪個構造支持你的判斷？','同樣的黏液能留住大小不同的物體嗎？試著找出讓結果改變的條件。','兩次刺激相隔多久，模型才會閉合？先碰一次感覺毛，再試第二次。','固定坡度和表面材質，只改變乾濕，兩個模型會一起滑落嗎？']
$('prompt').textContent=questions[n]
$('teacher').textContent=[
'請學生先指出捕蟲部位，再說出名稱。插圖為辨識示意，不代表實際比例。毛氈苔與捕蟲堇都會分泌黏液，需比較腺毛外觀。每題首次判斷計入成績，答錯可重試。',
'把接觸點想成等強度的黏鉤。假設每點支撐 2 單位，球的負荷等於直徑等級的三次方。固定點數後只改變大小。這是簡化受力模型，不代表真實腺毛數、力或捕獲率。',
'本模型把兩次有效刺激的時間窗設為 30 秒以內，含 30 秒。真實反應會隨刺激強度和植株狀態改變。請使用模型或影片，不要反覆觸碰活體。畫面時間為模擬時間。',
'假設同一物體在簡化斜面上，坡角正切值大於靜摩擦係數時開始滑動。光滑面乾／濕假設為 0.45／0.18，粗糙面為 0.85／0.50。這些係數只用於比較。真實豬籠草唇緣的水膜能降低部分昆蟲足部的抓附力，不能推論所有材料遇水都變滑。'][n]
$('source').href=['https://www.kew.org/read-and-watch/carnivorous-plants','https://animals.sandiegozoo.org/plants/sundew','https://www.nibb.ac.jp/en/press/2020/10/06.html','https://pubmed.ncbi.nlm.nih.gov/15383667/'][n]
let rows=[],idx=0,first=true,points=0,armed=false
const select=(key,label,opts)=>'<label>'+label+'<select id="'+key+'"><option value="">請選擇</option>'+opts.map((o,i)=>'<option value="'+i+'">'+o+'</option>').join('')+'</select></label>'
const range=(key,label,min,max,v)=>'<label>'+label+'　<output id="'+key+'out">'+v+'</output><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'"></label>'
const feedback='<div role="status" id="feedback">試一試，這裡會顯示觀察結果。</div>'
const heads=[['圖號','選擇','證據','判斷'],['直徑等級','接觸點','預測','負荷','支撐力','結果'],['間隔（秒）','預測','結果'],['坡度','表面','預測','乾面','濕面']][n]
$('log').innerHTML='<section class="panel"><div class="row"><h2>我的'+(n?'模擬':'作答')+'紀錄</h2><div><button id="save">匯出 CSV</button><button id="print" class="alt">列印</button><button id="reset" class="alt">重新開始</button></div></div><p class="note">完整表格可匯出，學習歷程另存每筆摘要。'+(n?'模擬值不能當成植株實測資料。':'')+'</p><div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody></tbody></table></div><label>我看到了什麼證據？<textarea id="claim" rows="2" placeholder="我觀察到……，所以我認為……"></textarea></label></section>'
function record(r){rows.push(r);document.querySelector('tbody').insertAdjacentHTML('beforeend','<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>');$('save').disabled=false}
$('save').disabled=true
$('save').onclick=()=>{let a=document.createElement('a');a.download=document.title.split('｜')[0]+'-'+(n?'模擬':'練習')+'.csv';let csv=[heads,...rows,['觀察說明',$('claim').value]].map(r=>r.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('print').onclick=()=>window.print()
$('reset').onclick=()=>{if(!rows.length||confirm('確定清除這一頁的紀錄嗎？')){rows=[];idx=points=0;first=true;armed=false;$('claim').value='';document.querySelector('tbody').innerHTML='';$('save').disabled=true;start()}}
const names=['毛氈苔','捕蟲堇','捕蠅草','豬籠草'],evidence=['瓶口與袋狀捕蟲囊','葉片表面有細小黏腺，葉片呈蓮座狀排列','兩片能閉合的葉瓣與邊緣尖刺','長腺毛頂端有亮晶晶的黏液'],order=[3,0,2,1],ans=[3,1,2,0]
function detective(){
 const k=order[idx]
 $('work').innerHTML='<div class="split"><figure><div class="crop"><img id="plant" src="plant'+k+'.png" alt="第'+(idx+1)+'幅植物觀察插圖"></div><figcaption>'+(k===2?'請辨認插圖左側的捕蟲葉。':'請觀察葉片與捕蟲構造。')+' <button class="alt" id="magnify">局部放大</button></figcaption></figure><section class="panel"><small>任務 '+(idx+1)+' / 4　首次答對 '+points+' 題</small>'+select('name','植物名稱',names)+select('evi','我看到的證據',evidence)+'<button id="judge">核對判斷</button>'+feedback+'</section></div>'
 $('magnify').onclick=()=>{let im=$('plant');im.style.transformOrigin=['56% 53%','50% 63%','18% 68%','42% 44%'][k];$('magnify').textContent=im.classList.toggle('close')?'看全圖':'局部放大'}
 $('judge').onclick=()=>{let a=$('name').value,b=$('evi').value
 if(!a||!b)return $('feedback').textContent='請先選擇植物與證據。'
 let ok=+a===k&&+b===ans[k];record([idx+1,names[a],evidence[b],ok?'答對':'再觀察'])
 if(first&&ok)points++;first=false
 if(!ok)return $('feedback').textContent=(+a===k?'植物名稱正確，再找一個支持它的構造。':'再看看葉片形狀。')+['找長腺毛。','注意寬扁葉面。','看左邊能夾合的葉瓣。','找像瓶子的部位。'][k]
 $('feedback').textContent='答對了！'+names[k]+'的線索是'+evidence[b]+'。'
 $('judge').disabled=true;$('name').disabled=$('evi').disabled=true
 if(idx===3){$('feedback').textContent+=' 完成 4 題，首次答對 '+points+' 題。';document.querySelector('#work small').textContent='完成 4 / 4　首次答對 '+points+' 題'}
 else{$('feedback').insertAdjacentHTML('beforeend','<br><button id="next">下一題 →</button>');$('next').onclick=()=>{idx++;first=true;detective()}}
 }
}
const svg=(body)=>'<svg viewBox="0 0 460 310" aria-hidden="true">'+body+'</svg>'
function glue(pass){
 let size=+$('size').value,count=+$('dots').value,R=17*size
 let hairs=''
 for(let j=0;j<count;j++){let dx=(j-(count-1)/2)*Math.min(10,1.55*R/count),x=230+dx,y=105+Math.sqrt(R*R-dx*dx)
 hairs+='<path d="M'+(230+dx*2.3)+' 239 Q'+x+' 196 '+x+' '+y+'" stroke="#aa3826" stroke-width="4" fill="none"/><circle fill="#e86234" stroke="#fff" cx="'+x+'" cy="'+y+'" r="7"/>'}
 return svg('<path d="M50 226 Q230 255 410 226 Q230 328 50 226" fill="#6d983c"/>'+hairs+'<circle cx="'+(pass===false?403:230)+'" cy="'+(pass===false?250:105)+'" r="'+R+'" fill="#594132" stroke="#bd8750" stroke-width="4"/><text x="230" y="28" text-anchor="middle" font-size="19">接觸點 '+count+' 個</text>')
}
function trap(closed){
 let leaf='<path d="M0 0Q-210 4 -173 -90 Q-115 -190 0 0" fill="#b84d35" stroke="#7a9b35" stroke-width="12"/>'
 for(let i=0;i<9;i++)leaf+='<path d="M-171 -73L-188 -112" transform="rotate('+i*7+' -112 -60)" stroke="#62802e" stroke-width="4"/>'
 leaf+='<path d="M-120 -44l13 -34 M-89 -57l9 -23 M-64 -34l9 -20" stroke="#fff1ad" stroke-width="4"/>'
 return svg('<path d="M230 226Q228 280 185 310L257 310L241 226" fill="#648c39"/>'+[1,-1].map(k=>'<g transform="translate(230 227) scale('+k+' 1) rotate('+(closed?60:0)+')">'+leaf+'</g>').join('')+'<text x="110" y="287" text-anchor="middle" fill="#14372e" font-size="18">'+(closed?'葉瓣閉合':armed?'第一次刺激完成':'葉瓣張開')+'</text>')
}
function slide(wet,moved){
 let a=+$('angle').value,rough=+$('rough').value,mu=rough?(wet?.5:.85):(wet?.18:.45)
 return '<div class="track"><b>'+(wet?'濕面':'乾面')+'</b>'+svg('<g transform="translate(230 168) rotate('+a+')"><path d="M-164 0H164" stroke="#845632" stroke-width="16" '+(rough?'stroke-dasharray="11 3"':'')+'/>'+(wet?'<path d="M-164 -10H164" stroke="#4098be" stroke-width="7"/>':'')+'<rect x="'+(moved?93:-130)+'" y="'+(wet?-65:-60)+'" width="60" height="51" rx="6" fill="#b74c31"/></g>')+'假設摩擦係數 '+mu+'</div>'
}
function draw(result){
 $('scene').innerHTML=n===1?glue(result):n===2?trap(result):'<div class="pair">'+slide(false,result?.[0])+slide(true,result?.[1])+'</div>'
 for(let e of document.querySelectorAll('input[type=range]'))$(e.id+'out').textContent=e.value
}
function start(){
 if(!n)return detective()
 let controls=n===1?range('size','小球直徑等級',1,3,2)+range('dots','黏液接觸點數',1,8,3):n===2?range('delay','模擬兩次刺激間隔（秒）',1,60,10):range('angle','坡度（度）',0,55,20)+'<label>兩側相同材質<select id="rough"><option value="0">光滑</option><option value="1">粗糙</option></select></label>'
 const outcomes=n===1?['黏住','掉落']:n===2?['閉合','保持張開']:['兩側都滑落','只有濕面滑落','兩側都不滑落']
 $('work').innerHTML='<div class="split"><figure class="panel"><small>教學模型　非實測數值</small><div id="scene"></div><figcaption>'+['','棕色小球代表物體，紅點代表黏液。','淡黃色細線代表感覺毛，請用操作按鈕模擬觸碰。','兩個方塊大小相同，藍線表示水膜。'][n]+'</figcaption></figure><section class="panel">'+controls+select('guess','預測結果',outcomes)+'<button id="run">'+(n===2?'碰一下感覺毛':'開始試驗')+'</button>'+feedback+'</section></div>'
 draw()
 document.querySelectorAll('input[type=range],#rough').forEach(e=>e.oninput=()=>{armed=false;draw();$('feedback').textContent='條件已改變，請重新預測。';$('guess').value='';if(n===2)$('run').textContent='碰一下感覺毛'})
 $('run').onclick=()=>{
 const g=$('guess').value,f=$('feedback')
 if(!g)return f.textContent='請先選出你的預測。'
 let r,msg,guess=outcomes[g]
 if(n===1){let a=+$('size').value,b=+$('dots').value,force=b*2,load=a**3,ok=force>=load
 r=ok?0:1;draw(ok);record([a,b,guess,load,force,outcomes[r]]);msg='假設支撐力 '+force+' 單位，負荷 '+load+' 單位。固定大小，改變接觸點數再試一次。'}
 if(n===2){let d=+$('delay').value;if(!armed){armed=true;draw();$('run').textContent='模擬 '+d+' 秒後再碰一次';f.textContent='第一次有效刺激，葉瓣仍張開。';return}
 armed=false;let ok=d<=30;r=ok?0:1;draw(ok);record([d,guess,outcomes[r]]);msg='兩次刺激相隔 '+d+' 秒。模型採 30 秒時間窗，試著比較 30 和 31 秒。';$('run').textContent='重新碰第一次'}
 if(n===3){let a=+$('angle').value,b=+$('rough').value,t=Math.tan(a*Math.PI/180),dry=t>(b?.85:.45),wet=t>(b?.5:.18)
 r=dry?0:wet?1:2;draw([dry,wet]);record([a+'°',b?'粗糙':'光滑',guess,...[dry,wet].map(v=>v?'滑落':'靜止')]);msg='坡度越大，越容易滑動。試找出只有濕面會滑落的最小整數坡度。'}
 f.textContent=(+g===r?'預測相符。':'和預測不同。')+'結果為「'+outcomes[r]+'」。'+msg;$('guess').value=''
 }
}
start()

