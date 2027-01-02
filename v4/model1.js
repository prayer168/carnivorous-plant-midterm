(function () {
'use strict';
window.createModel = (host, act) => {
  const make = () => document.createElement('canvas');
  const canvas = make(), backdrop = make();
  canvas.style.cssText='display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation';
  canvas.addEventListener('click', () => act());
  host.appendChild(canvas);
  const {sin,cos,PI,abs,max,min}=Math;
  let c, seed, font, ratio, last, width, height;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const ease=(t,a,b)=>{const k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function paint(fill,stroke,w=1){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function path(d,...p){const a=new Path2D(d);if(p[0]){c.fillStyle=p[0];c.fill(a)}
    if(p[1]){c.strokeStyle=p[1];c.lineWidth=p[2]||1;c.stroke(a)}return a}
  function oval(x,y,a,b,f,r=0,s,w){c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);paint(f,s,w)}
  function box(x,y,w,h,r,...p){c.beginPath();c.roundRect(x,y,w,h,r);paint(...p)}
  function line(x,y,u,v,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,col,w)}
  function local(x,y,r,k,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()}
  function tag(x,y,str,active=true,scale=1){
    const size=font*scale;
    c.save();c.translate(x,y);c.scale(1,ratio);
    c.font='bold '+size+'px "Microsoft JhengHei",sans-serif';
    const w=c.measureText(str).width+size*1.15;
    box(-w/2,-size*.83,w,size*1.66,size*.44,'#082621f7',active?'#beff99':'#71978e',active?2:1);
    c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.fillText(str,0,size*.05);c.restore();
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffffff00');
    oval(x,y,r,r,g);
  }
  function leaf(x,y,r,k,light,dark){
    local(x,y,r,k,()=>{
      path('M0 0 Q-19 -16 2 -48 Q17 -14 0 0',grad(-10,0,10,0,dark,light,dark));
      path('M0 0 Q-3 -16 2 -46',null,'#ecffb88c',1);
      for(let i=1;i<6;i++)for(const d of [-1,1])line(-1,-6*i,d*(7-i*.55),-6*i-6,'#ffffce55',.65);
    });
  }
  const xs=[148,400,652];
  const ground=x=>183+113*ease(x,135,640)+4*sin(x*.033);
  function trees(){
    glow(406,198,203,'#bde9ac66');
    for(let j=0;j<3;j++){
      c.save();c.globalAlpha=[.25,.45,.96][j];
      for(let i=0;i<9-j*2;i++){
        const x=62+i*(660/(8-j*2))+rand()*28;
        const top=52+rand()*55+abs(400-x)*.08;
        const w=4+j*3, y=ground(x);
        local(x,top,0,1,()=>{
          const h=y-top;
          path('M'+(-2*w)+' '+h+' Q-4 '+h*.77+' -4 0 L4 0 Q3 '+h*.72+' '+2*w+' '+h,
            grad(-w,0,w,0,'#162e2d','#685435','#b7ae72'));
          for(let b=0;b<6;b++){
            const u=(rand()-.5)*97,v=rand()*58;
            line(0,v+28,u,v,'#393c27',3);
            for(let k=0;k<27;k++){
              const a=rand()*2*PI,R=rand()*35;
              oval(u+R*cos(a),v+.53*R*sin(a),6+rand()*13,4+rand()*8,
                sin(a)<-.4?['#89af58','#bad477','#5f995d'][k%3]:['#184337','#29634a','#386e45'][k%3],rand()-.5);
            }
          }
        });
      }
      c.restore();
    }
    for(let i=0;i<13;i++){
      const x=110+rand()*680;
      path('M'+x+' 40 l'+(4+rand()*28)+' 0 l-118 265 h-64Z',grad(0,40,0,295,'#fffdd200','#fffec025','#fffec000'));
    }
  }
  function herbs(x,y,k){
    oval(x,y,31*k,5*k,'#0d291980');
    for(let j=-4;j<=4;j++)leaf(x+j*k,y,j*.34,(.45+rand()*.69)*k,
      j%2?'#b0ce50':'#66ac4c','#093d26');
  }
  function sites(i,labels,names){
    if(labels)names.forEach((s,j)=>tag(xs[j],408,s,i===j));
  }
  function scene(){
    trees();
    let edge='M38 '+ground(38);
    for(let x=40;x<=750;x+=5)edge+=' L'+x+' '+ground(x);
    path(edge+' l39 -29 V371 L750 388 H38Z','#362822');
    path('M750 388 L789 371 V261 L750 291Z',grad(750,0,789,0,'#30211e','#624532'));
    c.save();c.clip(path(edge+' V388 H38Z',grad(0,205,0,388,'#322117','#94613c','#583928','#2e211c')));
    for(let i=0;i<14;i++){
      c.beginPath();for(let x=35;x<760;x+=5)c.lineTo(x,ground(x)+i*15+sin(x*.026+i)*6);
      paint(null,i%2?'#eab77826':'#23141742',6+rand()*11);
    }
    for(let i=0;i<3500;i++)oval(39+rand()*710,175+rand()*214,rand()**4*6+.5,rand()*2,
      ['#ffe3aa55','#180e0a77','#bd915455'][i%3],rand()-.5);
    for(let i=0;i<47;i++){
      let x=45+rand()*685,y=ground(x),dx=rand()*5-2.5;
      for(let j=0;j<13;j++){
        const u=x+dx+rand()*10-5,v=y+rand()*9;
        line(x,y,u,v,'#deb78eaa',2.6-j*.18);
        if(rand()<.4)line(u,v,u+rand()*24-12,v+12,'#deb78e99',.8);
        x=u;y=v;
      }
    }
    path('M30 361 Q380 349 563 308 T760 301 V400 H30Z',grad(0,305,0,390,'#5fe9e485','#126276ad'),'#95ece3b0',2);
    for(let i=0;i<90;i++){
      const x=45+rand()*695;oval(x,365-x*.08+rand()*60,rand()*3,1.4,'#cafbfa70');
    }
    c.restore();
    path(edge+' L789 261 Q610 277 455 216 T77 149Z',grad(0,163,0,295,'#a4bd57','#32592d','#718e35','#2d8680'));
    path(edge,null,'#26371e',13);path(edge,null,'#94ae4f',6);
    for(let i=0;i<790;i++){
      const x=40+rand()*711,y=ground(x)-rand()*19;
      oval(x,y,1+rand()*6,1+rand()*3,['#b6cd59','#4a6b27','#213f24','#819733'][i%4]);
    }
    oval(675,283,76,14,grad(0,269,0,297,'#225d54','#83d7c9','#2c8386'));
    for(let i=0;i<28;i++)oval(622+rand()*105,276+rand()*13,rand()*12,.8,'#d4ffff9c');
    for(let x=50;x<755;x+=13)if(xs.every(z=>abs(x-z)>39))herbs(x,ground(x)-rand()*12,.38+rand()*.78);
  }
  function frame(i,t,labels){
    const target=xs[i],fly=ease(t,0,.42),insert=ease(t,.42,.69),scan=ease(t,.69,1);
    const x=395+(target-395)*fly,y=205+(ground(target)-7-205)*fly-14*sin(PI*fly)+56*insert;
    xs.forEach((u,j)=>{
      oval(u,ground(u)-5,31,8,'#102a2599',0,i===j?'#e2ff89':'#ffffff77',3);
    });
    if(insert>0){
      glow(x,y,58*insert,'#84fff399');
      for(let k=0;k<3;k++)oval(x,y-6,(10+k*9+10*scan)*insert,(6+k*6)*insert,null,0,'#bcfffba1',1.8);
    }
    local(x,y,0,1,()=>{
      for(const a of [-11,11]){
        box(a-4,-83,8,83,4,grad(a-4,0,a+4,0,'#57626c','#f7ffff','#566c75'));
        for(let b=1;b<7;b++)line(a-3,-b*10,a+1,-b*10,'#283b46',1);
      }
      box(-25,-94,50,25,6,'#172b2b','#839c93',2);
      box(-47,-147,94,65,13,grad(-47,0,47,0,'#bc661a','#ffdf77','#df8625'),'#482e17',2);
      box(-37,-137,74,40,6,'#122c2a');
      box(-31,-107,62*scan+.01,5,2,'#95ffb3');
      for(let j=-2;j<=2;j++)line(j*7,-92,j*7,-86,'#513817',3);
      if(labels)tag(0,-124,t>=.97?[20,45,75][i]+'%':insert===1?'量測中':'含水率');
    });
    sites(i,labels,['高坡','坡腳','低窪']);
  }
  function draw(choice=0,t=0,labels=true){
    last=[choice,t,labels];
    const W=host.clientWidth,H=host.clientHeight;
    if(!W||!H)return;
    const d=min(2.5,window.devicePixelRatio||1.5), w=Math.round(W*d),h=Math.round(H*d);
    const sx=(W-min(80,W*.14))/800,sy=min(H/440,sx*1.38);
    ratio=sx/sy;font=max(18, min(16, W*.035)/sx);
    function setup(layer){
      c=layer.getContext('2d');c.setTransform(d*sx,0,0,d*sy,5*d,(H-440*sy)*.55*d);
      c.lineCap='round';c.lineJoin='round';
    }
    if(width!==w||height!==h){
      width=canvas.width=backdrop.width=w;height=canvas.height=backdrop.height=h;
      setup(backdrop);seed=431;scene();
    }
    c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.drawImage(backdrop,0,0);
    setup(canvas);seed=728;frame(+choice,t,labels);
  }
  if(window.ResizeObserver)new ResizeObserver(()=>{if(last)draw(...last)}).observe(host);
  return {render:draw};
};
})();
