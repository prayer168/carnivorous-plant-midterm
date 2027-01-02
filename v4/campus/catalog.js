'use strict';
const $=id=>document.getElementById(id);
const topics='sundew butterwort flytrap pitcher nutrition environment'.split(' ');
const names=['生存挑戰','捕蟲偵探','毛氈苔黏液','捕蠅草觸發','豬籠草滑落','智慧栽培','實驗設計','數據與證據','毛氈苔','捕蟲堇','捕蠅草','豬籠草','光合作用與養分','環境感測','世界植物圖鑑','3D 捕蟲機制','栽培指南','自由探究','智慧栽培紀錄','AI-SIM 論證','證據判讀','教師海報提示詞',...weeks.map(w=>w[0])];
const atl=[4,5,6,7,8,0,11,0,1,2,3,9,10,12];
names.push('探究中心','七步探究','教師共備','自主學習','教材資源庫','文獻與延伸');
const items=[...names.keys()],groups=[items.slice(0,8),items.slice(8,14),[...items.slice(14,22),...items.slice(58)],items.slice(22,58)];
const category=i=>groups.findIndex(g=>g.includes(i));
const two=n=>String(n).padStart(2,'0');
const atlas=i=>atl[i>=58?i-50:i-14];
const url=i=>i<8?'task'+(i+1)+'.html':i<14?'animations/sim.html?topic='+topics[i-8]:i===19?'bear/evidence.html':i===21?'bear/posters.html':category(i)===3?'week'+two(i-21)+'.html':'bear/atlas.html#m'+two(atlas(i));
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
function btn(label,fn){const n=node('button',label);n.onclick=fn;return n}
const keys=['實驗紀錄','模型操作','科學動畫','觀察筆記','完成','學習回饋','探究活動'];
const valid=(i,w)=>items.includes(i)&&Number.isInteger(w)&&w>=1&&w<=36;
