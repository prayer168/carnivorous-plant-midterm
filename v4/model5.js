/* Nepenthes, longitudinal section */
(function(){
'use strict';
window.createModel=(host,act)=>{
 const {sin,cos,PI}=Math;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const gradient=(id,s,v=false)=>'<linearGradient id="'+id+'" '+(v?'x2="0" y2="1"':'')+'>'+s.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 const ring='M109 149a167 62 0 1 0 334 0a167 62 0 1 0 -334 0M147 149a129 40 0 1 0 258 0a129 40 0 1 0 -258 0';
 const inside='M143 147C143 214 207 244 169 341C135 436 224 449 279 448C374 447 415 404 380 317C345 228 411 206 410 146Q281 57 143 147';
 const skin='M119 148C120 226 179 226 147 332C113 453 211 468 281 466C395 463 438 409 402 315C370 232 436 214 433 148Z';
 const tag=(x,y,w,s)=>`<rect x="${x}" y="${y}" width="${w}" height="41" rx="11" fill="#092c2b" stroke="#87c6ac"/><text x="${x+w/2}" y="${y+29}" fill="white" font-size="23" font-weight="700" text-anchor="middle">${s}</text>`;
 host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" style="display:block;width:100%;height:100%;stroke:none;fill:none;cursor:pointer;user-select:none" role="button" tabindex="0" aria-label="開始豬籠草滑落模擬">
 <defs>
 ${gradient('pskin','4b272e 983744 eb8762 f1ba70 c67c41 789542 364b22 802936')}
 ${gradient('pcore','441622 591f2c 9f4648 b5674c 693638 271d29')}
 ${gradient('plip','461327 c74c42 ffba72 9c2535 531128 f47851 922338 420d22',true)}
 ${gradient('plid','3a5126 bfc74f e38a48 8c2436 471830')}
 ${gradient('pleaf','143e33 609741 bdd954 4d782d')}
 ${gradient('pfluid','80ded2 317d75 122d3a',true)}
 <radialGradient id="pdrop" cx=".32" cy=".2" r=".8"><stop stop-color="white"/><stop offset=".35" stop-color="#bcffff" stop-opacity=".45"/><stop offset=".8" stop-color="#155457" stop-opacity=".6"/><stop offset="1" stop-color="#dffffa"/></radialGradient>
 <clipPath id="cut"><path d="${inside}"/></clipPath><clipPath id="hull"><path d="${skin}"/></clipPath>
 <clipPath id="rim"><path d="${ring}" clip-rule="evenodd"/></clipPath>
 <g id="ant" stroke="#190f18" stroke-width="2">
 <path d="M6 -2Q10 -10 14 -9M6 2Q10 10 14 9"/>
 <ellipse cx="-7" rx="6.6" ry="4.6" fill="#211921"/><ellipse rx="3.5" ry="3.2" fill="#a74518"/><circle cx="6" r="4" fill="#322227"/>
 <path d="M-10 -2h4M5 -2h1" stroke="#ffe098" stroke-width="1.5"/></g></defs>
 <path d="M130 142Q38 157 28 388Q59 337 77 269Q96 181 130 142" fill="url(#pleaf)"/>
 <path d="M28 388 Q46 183 130 142" stroke="#dcf384" stroke-width="3"/>
 <path d="M284 458Q386 493 481 428" stroke="#6b873b" stroke-width="9"/>
 <path d="${skin}" fill="url(#pskin)" stroke="#f3b579" stroke-width="2"/>
 <g clip-path="url(#hull)">${repeat(260,i=>`<ellipse cx="${120+i*127%312}" cy="${180+i*83%287}" rx="${2+i%6}" ry="${2+i%9}" fill="#781c35" opacity=".54"/>`)}</g>
 <path d="${inside}" fill="url(#pcore)" stroke="#ffcc85" stroke-width="5"/>
 <g clip-path="url(#cut)">
 ${repeat(38,i=>`<path d="M${135+i*8} 144q${40*sin(i/6)} 74 ${20*cos(i)} 140t0 188" stroke="#ffd79f" stroke-width="1.6" opacity=".14"/>`)}
 ${repeat(170,i=>`<circle cx="${150+i*67%253}" cy="${200+i*97%241}" r="${1+i%3}" fill="#481329" opacity=".4"/>`)}
 <ellipse cx="275" cy="361" rx="128" ry="27" fill="#205659" stroke="#93edce" stroke-width="3"/>
 <g id="landed"></g>
 <path d="M140 357Q270 414 411 357V458H140Z" fill="url(#pfluid)" opacity=".78"/>
 ${repeat(23,i=>`<circle cx="${178+i*71%196}" cy="${389+i*31%55}" r="${1+i%4}" fill="url(#pdrop)" opacity=".55"/>`)}
 <g id="waves"></g></g>
 <path d="M283 107C241 24 359 -6 436 26Q480 49 415 69Q323 63 299 109Z" fill="url(#plid)" stroke="#ffa873" stroke-width="3"/>
 ${repeat(12,i=>`<path d="M290 101Q${276+i*10} ${8+i*5} ${321+i*11} ${19+i*i*.31}" stroke="#ffd878" stroke-width="1.5" opacity=".48"/>`)}
 <path d="${ring}" fill-rule="evenodd" fill="url(#plip)" stroke="#ffaf70" stroke-width="2"/>
 <g clip-path="url(#rim)">
 ${repeat(176,i=>{const a=i*PI/88,x=cos(a),y=sin(a);return `<path d="M${276+175*x} ${149+66*y}q${-18*x-6*y} ${-18*y} ${-55*x} ${-31*y}" stroke="${i%5?'#ffcf89':'#48132a'}" stroke-width="${i%5?1.6:4}" opacity=".62"/>`})}
 <g id="film"><path d="${ring}" fill-rule="evenodd" fill="#79dfea" opacity=".39"/><ellipse cx="276" cy="146" rx="153" ry="54" stroke="#eaffff" stroke-width="5" stroke-dasharray="96 9 24 5" opacity=".85"/></g>
 <g id="dew">${repeat(40,i=>`<circle cx="${276+(139+i%16)*cos(i*2.4)}" cy="${149+(45+i%11)*sin(i*2.4)}" r="${2+i%5}" fill="url(#pdrop)"/>`)}</g></g>
 <g id="walk"></g><g id="tags" style="font-family:system-ui,sans-serif">
 <path d="M387 222L369 193M391 349L352 363" stroke="#d1ffe5" stroke-width="2"/>
 ${tag(363,222,114,'唇緣')}${tag(391,329,114,'消化液')}${tag(9,409,144,'滑落 0／10')}</g></svg>`;
 const svg=host.firstElementChild,get=id=>svg.querySelector('#'+id);
 svg.onclick=()=>act();
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)act()}};
 const bugs=Array.from({length:10},()=>{
   get('walk').insertAdjacentHTML('beforeend','<g><path stroke="#211524" stroke-width="2.2"/><use href="#ant"/></g>');
   get('waves').insertAdjacentHTML('beforeend','<ellipse stroke="#cdfffa" stroke-width="2"/>');
   return [get('walk').lastElementChild,get('waves').lastElementChild];
 });
 const clamp=x=>Math.max(0,Math.min(1,x));
 const order=[4,0,6,3,8,1,5,9,2,7];
 const route=u=>{
   if(u<0){const k=-u/10;return [109-78*(2*k-k*k),149+185*k*k+50*k]}
   const a=PI+u*.27;
   return [276+167*cos(a),149+62*sin(a)];
 };
 return {render(choice,t,labels){
   get('film').setAttribute('opacity',choice===2?1:0);
   get('dew').setAttribute('opacity',choice?1:0);
   get('tags').style.display=labels?'':'none';
   let count=0;
   bugs.forEach(([bug,wave],i)=>{
     const u=t*15-i-.5,fall=order[i]<[2,5,9][choice],v=clamp((u-2)/3.1);
     const [a,b]=route(2),[nx,ny]=route(u+.01);
     let [x,y]=route(u),angle=Math.atan2(ny-y,nx-x)*180/PI;
     if(fall && u>=2){
       x=a+(188+i*19-a)*v+22*sin(PI*v);
       y=b+(353+i%3*8-b)*v*v;
       angle=-32+v*(i%2?490:310);
       if(v===1)count++;
     }else if(!fall && u>11.64){
       x=443+36*(u-11.64);y=149+34*(u-11.64);angle=43;
     }
     const layer=get(fall && v>.65?'landed':'walk');
     if(bug.parentNode!==layer)layer.appendChild(bug);
     bug.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
     bug.setAttribute('opacity',fall?1:clamp((12.8-u)*2));
     const stride=fall&&v?2:3*sin(u*10);
     bug.firstElementChild.setAttribute('d',repeat(6,j=>`M0 0l${j%3*6-6} ${j<3?-5:5}l${(j%2?1:-1)*stride} ${j<3?-4:4}`));
     const r=clamp((u-5.1)/1.35);
     wave.setAttribute('cx',x);wave.setAttribute('cy',y);
     wave.setAttribute('rx',34*r);wave.setAttribute('ry',9*r);
     wave.setAttribute('opacity',fall && r>0?1-r:0);
   });
   get('tags').lastElementChild.textContent='滑落 '+count+'／10';
 }};
};
})();
