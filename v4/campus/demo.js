(async()=>{
 if(new URLSearchParams(location.search).get('demo')!=='1')return;
 const el=s=>document.querySelector(s),wait=(ms=850)=>new Promise(r=>setTimeout(r,ms));
 const hit=s=>el(s).click(),show=s=>el(s).scrollIntoView({block:'center'});
 function set(k,v){const e=el('#'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}
 const n=Number(document.body.dataset.task||document.body.dataset.id);
 await wait(350);
 if(!n){
   const t=new URLSearchParams(location.search).get('topic');
   hit('#predictions input');hit('#confirm');show('#scene');
   await wait();const b=document.querySelectorAll('#controls button');
   if(t==='environment'){set('light',20);await wait(2400);b[0].click();set('light',85);await wait(2500);b[0].click()}
   else{b[0].click();if(t==='flytrap'){await wait(1550);b[0].click()}
   if(b[1]){await wait(4200);b[1].click()}}
 }else if(n===2){
   show('#work');hit('#magnify');await wait();set('name',3);set('evi',0);await wait();hit('#judge');
 }else if(n>=3&&n<=5){
   show('#work');
   for(const v of [[],[],[],[3,5],[30,31],[20,35]][n]){
    set(['','','','dots','delay','angle'][n],v);set('guess',n===5?1:0);await wait();hit('#run');
    if(n===4){await wait(1200);hit('#run')}
    await wait(1600)
   }
   show('#log')
 }else{
  for(let i=0;i<(n===8?1:2);i++){
   if(n===1)set('hours',i?0:6);
   if(n===6)set('depth',i?5:1);
   if(n===7)set('w1',i?20:10);
   show('#observe');hit('[name=bet][value="'+(n>=7?1:0)+'"]');await wait();hit('#observe');
   if(n===8){for(const b of document.querySelectorAll('.plant')){b.click();await wait(360)}set('avg0',2);set('avg1',4);await wait();hit('#checkAvg')}
   show('#display');await wait(1750);hit('#saveTrial')
  }
  show('#trials')
 }
})();