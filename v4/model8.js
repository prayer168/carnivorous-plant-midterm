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
  const centers=[210,600];
  const steel=()=>grad(0,0,0,42,'#e4f6ee','#5c7978','#1d383c');
  function scene(){
    centers.forEach(x=>local(x,0,0,1,()=>{
      box(-190,39,380,345,17,grad(-190,0,190,0,'#354d50','#abc2bd','#456063','#d6e5d9','#31484a'),'#b4dcd2',2);
      box(-181,48,362,320,10,grad(0,53,0,366,'#132025','#365552','#192a29'));
      for(let j=-7;j<=7;j++)line(j*21,76,j*21,295,'#c5f6ef13',2);
      for(const a of [-1,1]){
        path('M'+a*180+' 57 L'+a*151+' 86 V294 L'+a*180+' 341Z','#abcac523');
        for(let j=0;j<20;j++)line(a*172,94+j*10,a*163,97+j*10,'#10262b',3);
      }
      path('M-151 294 H151 L180 341 H-180Z',grad(0,294,0,341,'#142c30','#91ada6','#445c65'));
      for(let j=-10;j<=10;j++)line(j*14,295,j*17,341,'#112a2b99',3);
      box(-180,341,360,27,3,'#203337');
      box(-154,55,308,30,6,steel());
      for(let j=-13;j<=13;j++)line(j*10,60,j*10,68,'#11292a',4);
      box(-145,75,290,12,5,'#5d776b');
    }));
  }
  function blade(x,y,r,k,fresh){
    local(x,y,r,k,()=>{
      path('M-3 0 Q-5 -29 -11 -47 C-25 -89 20 -95 14 -54 Q3 -31 3 0Z',
        grad(-14,-61,15,-61,'#34521c',fresh?'#d3ee66':'#84b633','#659e2e','#233f16'),'#e3e96c',.8);
      path('M0 0 Q-3 -57 2 -78',null,'#e4ff8daa',1.5);
      for(let j=0;j<24;j++){
        const a=j*PI/12,u=12*cos(a),v=16*sin(a),z=1.48+.19*cos(j*17);
        line(u,-63+v,u*z,-63+v*z,'#df5737',1.15);
        oval(u*z,-63+v*z,2,2.5,'#fd7650',a);
        oval(u*z-.5,-64+v*z,.9,.9,'#fffee5');
      }
      for(let j=0;j<13;j++)oval(8*sin(j*7),-62+12*cos(j*4),1.45,2,'#a33e1f');
    });
  }
  function plant(n,t){
    oval(3,323,56,9,'#05171999');
    path('M-46 259 H46 L35 320 Q0 332 -35 320Z',grad(-43,0,43,0,'#632e25','#d98051','#b25736','#532a23'));
    for(let j=-4;j<=4;j++)line(j*9,275,j*7,318,'#431d184d',2);
    box(-51,254,102,19,5,grad(-51,0,51,0,'#753d30','#edaa75','#b7623c','#783a26'));
    oval(0,255,51,10,'#ffc08a');oval(0,255,47,8,'#2b2017');
    for(let j=0;j<40;j++)oval((rand()-.5)*80,252+rand()*6,rand()*3+1,1.6,j%3?'#765538':'#c5ae79');
    for(const a of [-1,1])blade(0,253,a*1.13,.58,false);
    blade(0,251,-.28,.64,false);
    let count=0;
    for(let j=0;j<n;j++){
      const start=.04+j*.205,p=ease(t,start,start+.335);
      if(p>.001)blade(0,253,[.72,-.74,.22,-.19][j]*(.28+.72*p),p*[.91,.95,1.16,1.28][j],true);
      if(p>=.5)count++;
    }
    return count;
  }
  function frame(i,t,labels){
    centers.forEach((x,g)=>local(x,0,0,1,()=>{
      const hours=g?8:[4,8,12][i],cycle=t*4%1;
      // Each cycle represents one day. Both lamps have equal intensity when on.
      const on=t===1?0:1-ease(cycle,hours/24-.035,hours/24);
      c.save();c.globalAlpha=on;
      path('M-141 83 H141 L179 331 H-179Z',grad(0,83,0,331,'#ffffd586','#fffcac30','#f4ffab0a'));
      glow(0,127,160,'#fffdad56');
      for(let j=-13;j<=13;j++)box(j*10-4,77,8,7,2,'#ffffdd');
      c.restore();
      const nums=g?[2,3,1]:[[1,2,0],[2,3,1],[3,4,2]][i];
      let total=0;
      nums.forEach((n,j)=>local((j-1)*117,0,0,1,()=>{
        const count=plant(n,t); total+=count;
        if(labels)tag(0,299,'+'+count,true,1.04);
      }));
      path('M-178 53 H-97 L-164 286 H-178Z','#e5ffff0d');
      line(-176,52,-176,337,'#e3ffff61',2);
      // A 24-hour strip separates the light interval from the dark interval.
      for(let j=0;j<24;j++)box(-155+j*13,350,10,9,2,j<hours?'#ffdd78':'#527577');
      oval(-155+311*(t===1?1:cycle),354,5,8,'#fff',0,'#132d2b',1.4);
      if(labels){
        tag(0,55,(g?'對照':'實驗')+'組 '+hours+' 小時',!g,.94);
        tag(0,411,'新葉共 '+total+' 片',true,.92);
      }
    }));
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
