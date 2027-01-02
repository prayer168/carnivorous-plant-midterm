/* Leaf transport model. Particle positions are analytic, including on rewind. */
(function(){
'use strict';
window.createModel=(host,act)=>{
 const {sin,cos,PI}=Math;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const gradient=(id,s)=>'<linearGradient id="'+id+'">'+s.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 const leaf='M0 0C-100 -66 -126 -169 -19 -270Q-3 -285 0 -310C23 -267 106 -232 88 -127Q79 -57 0 0Z';
 const tag=(x,y,w,s,c)=>`<rect x="${x}" y="${y}" width="${w}" height="39" rx="10" fill="#09292b" stroke="${c}" stroke-width="2"/><text x="${x+w/2}" y="${y+27}" fill="white" font-size="22" font-weight="700" text-anchor="middle">${s}</text>`;
 // Cubic control points. Light, air, xylem water, exported sugars, insect nitrogen.
 const routes=[
 [157,90,197,120,234,152,289,188],
 [97,213,165,259,200,178,279,198],
 [135,403,262,407,229,289,288,223],
 [307,213,286,290,245,347,320,394],
 [449,310,420,363,346,336,276,322]
 ];
 const colors=['#ffdf60','#d6fffc','#57d7ff','#ffab45','#e1a0ff'];
 const forms=[
 '<path d="M-12 0H8M1 -6L9 0L1 6" stroke-width="4" stroke="#fff19b"/>',
 '<circle cx="-9" r="5"/><circle r="6" fill="#548080"/><circle cx="9" r="5"/>',
 '<path d="M-11 0Q9 -15 9 0Q9 15 -11 0"/><path d="M0 -4L4 -3" stroke="white"/>',
 '<path d="M-10 0L-5 -9H5L10 0L5 9H-5Z"/><circle r="4" fill="#fff8a8"/>',
 '<circle r="9"/><circle r="4" fill="#843ebb"/>'
 ];
 host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" style="display:block;width:100%;height:100%;stroke:none;fill:none;cursor:pointer;user-select:none" role="button" tabindex="0" aria-label="開始光合作用模擬">
 <defs>
 ${gradient('blade','336a35 86bc34 bbde54 659c26 285e2d 447e24 286431 143f2b')}
 ${gradient('stalk','13482b 8ebd40 d0db62 447326 164638')}
 ${gradient('cup','582332 b94538 f39244 b2bd40 618733 862c31')}
 ${gradient('lip','932139 ff9954 fee587 b83531 691531')}
 <radialGradient id="sunlight"><stop stop-color="#ffffe9"/><stop offset=".38" stop-color="#ffe267"/><stop offset="1" stop-color="#ffca32" stop-opacity="0"/></radialGradient>
 <radialGradient id="photos"><stop stop-color="#fffec2"/><stop offset=".4" stop-color="#d9ff4b" stop-opacity=".66"/><stop offset="1" stop-color="#d9ff4b" stop-opacity="0"/></radialGradient>
 <clipPath id="bladeClip"><path d="${leaf}"/></clipPath>
 <g id="lamina">
 <path d="${leaf}" fill="url(#blade)" stroke="#bedb70" stroke-width="2.5"/>
 <g clip-path="url(#bladeClip)">
 <path d="M0 0Q-21 -160 0 -310Q-74 -173 0 0" fill="#eeff92" opacity=".24"/>
 ${repeat(64,i=>{
 const y=-i*4.9,x=-9*sin(PI*i/64);
 return [-1,1].map(k=>`<path d="M${x} ${y}q${63*k} -32 ${107*k} -142" stroke="${i%4?'#deff98':'#d9f879'}" stroke-width="${i%4?1:2.4}" opacity="${i%4?.19:.66}"/>`).join('');
 })}
 ${repeat(350,i=>`<ellipse cx="${i*67%180-90}" cy="-${i*47%301}" rx="${1+i%3}" ry="${1+i%5}" fill="${i%2?'#def577':'#123d23'}" opacity=".15"/>`)}
 <path d="M-4 3Q-23 -155 0 -310Q-16 -160 6 3" fill="#e3ee8a"/>
 <path d="M4 0Q-16 -160 0 -310" stroke="#1c5328" stroke-width="2"/>
 </g></g></defs>
 <g stroke="#dcb574" stroke-linecap="round">
 ${repeat(13,i=>`<path d="M241 352q${(i-6)*6} 31 ${(i-6)*20} ${54+i*17%47}m${(6-i)*10} -24l${(i-6)*4} 23" stroke-width="${2+i%3}" opacity=".82"/>`)}</g>
 <use href="#lamina" transform="translate(244 338) rotate(-59) scale(.43 .58)"/>
 <use href="#lamina" transform="translate(252 341) rotate(71) scale(.42 .52)"/>
 <path d="M229 367Q251 313 275 287L285 294Q259 331 253 370Z" fill="url(#stalk)"/>
 <path d="M255 330Q347 364 444 309" stroke="#819737" stroke-width="9"/>
 <use href="#lamina" transform="translate(249 335) rotate(26)"/>
 <g transform="translate(450 219)">
 <path d="M-35 0Q-12 35 -28 72C-42 123 45 117 29 72Q18 38 35 0Z" fill="url(#cup)" stroke="#e6b778" stroke-width="2"/>
 ${repeat(29,i=>`<ellipse cx="${i*17%40-20}" cy="${14+i*31%83}" rx="3" ry="4" fill="#6d1f2d" opacity=".5"/>`)}
 <path d="M-4 0Q-33 -55 35 -38Q43 -19 10 -21L5 0" fill="url(#cup)" stroke="#e6b778" stroke-width="2"/>
 <ellipse rx="37" ry="13" fill="#431c26" stroke="url(#lip)" stroke-width="9"/>
 <g transform="translate(1 -6) rotate(23)" stroke="#261927" stroke-width="2">
 <path d="M-4 0L-12 -11M0 0V-10M4 0L11 -10M-4 0L-12 11M0 0V10M4 0L11 10"/>
 <ellipse cx="-8" cy="-6" rx="10" ry="5" fill="#d5faff"/><ellipse rx="11" ry="6" fill="#321d26"/><circle cx="10" r="5" fill="#b24027"/></g>
 <path d="M0 13V79" stroke="#e1a0ff" stroke-width="4" stroke-dasharray="4 6"/></g>
 <g id="light">
 <circle cx="143" cy="79" r="73" fill="url(#sunlight)"/>
 ${repeat(15,i=>`<path d="M143 43V26" transform="rotate(${i*24} 143 79)" stroke="#ffe885" stroke-width="4"/>`)}
 <path d="M138 77L274 225L346 127Z" fill="#ffed84" opacity=".24"/>
 </g><circle cx="143" cy="79" r="27" fill="#fff4a6" stroke="#ffce3f" stroke-width="4"/>
 <circle id="reaction" cx="299" cy="197" r="85" fill="url(#photos)"/>
 ${routes.map(([x,y,...p],i)=>`<path d="M${x} ${y}C${p.join(' ')}" stroke="#07342c" stroke-width="7" opacity=".56"/><path d="M${x} ${y}C${p.join(' ')}" stroke="${colors[i]}" stroke-width="3" stroke-dasharray="7 5"/><g id="flow${i}" fill="${colors[i]}" stroke="#15393b" stroke-width="1.6">${repeat(9,()=>'<g>'+forms[i]+'</g>')}</g>`).join('')}
 <g id="tags" style="font-family:system-ui,sans-serif">
 ${tag(38,119,85,'光照',colors[0])}${tag(13,174,135,'二氧化碳',colors[1])}
 ${tag(40,383,88,'水',colors[2])}${tag(324,363,74,'糖',colors[3])}
 ${tag(357,111,146,'昆蟲補氮',colors[4])}
 <path d="M438 150L448 176" stroke="#e1a0ff" stroke-width="2"/>
 ${tag(313,419,188,'製糖指數 0',colors[3])}</g></svg>`;
 const svg=host.firstElementChild,get=id=>svg.querySelector('#'+id);
 svg.onclick=()=>act();
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)act()}};
 const groups=routes.map((_,i)=>Array.from(get('flow'+i).children));
 return {render(choice,t,labels){
   const goal=[20,55,85][choice],power=goal/85;
   const sugar=Math.max(0,(t-.23)/.77);
   get('tags').style.display=labels?'':'none';
   get('tags').lastElementChild.textContent='製糖指數 '+Math.round(goal*sugar);
   get('light').setAttribute('opacity',power);
   get('reaction').setAttribute('opacity',power*Math.min(1,t*4)*(.83+.16*sin(t*PI*12)));
   routes.forEach(([x,y,a,b,c,d,e,f],i)=>{
     const n=[2+3*choice,4,5,[2,5,8][choice],4][i];
     groups[i].forEach((el,j)=>{
       const phase=i===3?sugar*2.9-j/n:t*3+j/n;
       if(j>=n||phase<0){el.style.display='none';return}
       el.style.display='';
       const u=phase%1,v=1-u;
       const pos=(p,q,r,s)=>p*v*v*v+3*q*v*v*u+3*r*v*u*u+s*u*u*u;
       const dir=(p,q,r,s)=>(q-p)*v*v+2*(r-q)*u*v+(s-r)*u*u;
       const angle=Math.atan2(dir(y,b,d,f),dir(x,a,c,e))*180/PI;
       el.setAttribute('transform',`translate(${pos(x,a,c,e)} ${pos(y,b,d,f)}) rotate(${angle})`);
       el.setAttribute('opacity',Math.min(1,u*12,v*12));
     });
   });
 }};
};
})();
