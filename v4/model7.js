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
  const xs=[148,400,652],ground=x=>313+sin(x*.019)*3;
  function trees(){
    glow(406,198,203,'#bde9ac66');
    for(let j=0;j<3;j++){
      c.save();c.globalAlpha=[.25,.45,.96][j];
      for(let i=0;i<6-j*2;i++){
        const x=62+i*(377/(5-j*2))+rand()*28;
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
    glow(672,94,150,'#fff9b6cc');oval(672,94,30,30,'#fff7bc');
    trees();
    oval(402,332,378,53,grad(0,290,0,384,'#788f46','#364523','#162c21'));
    oval(402,315,378,54,grad(60,0,762,0,'#0d3329','#316542','#93a54b','#cfcd67'));
    for(let j=0;j<2300;j++){
      const a=rand()*PI*2,r=Math.sqrt(rand()),x=402+373*cos(a)*r,y=315+50*sin(a)*r;
      oval(x,y,rand()*6,rand()*2,['#142f217d','#e2f78855','#668d3699'][j%3]);
    }
    path('M47 321 Q101 241 66 124 L58 78 L87 96 Q125 154 227 74 L251 78 Q81 157 144 311 L177 334 L104 319 L81 347 L89 302Z',
      grad(60,0,146,0,'#382b1f','#725839','#302b1f','#aa8b51'));
    for(let j=0;j<21;j++){
      const x=70+rand()*42;
      path('M'+x+' 309 q24 -80 1 -171',null,j%2?'#eccc7966':'#211a17aa',rand()*3);
    }
    for(let j=0;j<330;j++){
      const x=48+rand()*403,y=55+rand()*43+sin(x*.036)*14;
      oval(x,y,12+rand()*19,6+rand()*12,['#123d2a','#225236','#53813b','#779242'][j%4],rand()-.5);
    }
    for(let j=0;j<68;j++)leaf(45+rand()*405,73+rand()*30,rand()*3+1.5,.35+rand()*.53,'#a6cd56','#124128');
    for(let j=0;j<23;j++){
      const x=466+rand()*320;
      path('M'+x+' 67 l'+(rand()*22+5)+' 0 l-83 265 h-38Z',grad(0,67,0,335,'#fff8ae00','#fff4af49','#fff6991a'));
    }
    for(let x=45;x<766;x+=19)if(xs.every(u=>abs(x-u)>55))herbs(x,313+rand()*32,.5+rand()*.89);
    xs.forEach(x=>{
      oval(x,331,52,13,'#152f2ab0',0,'#e4ffd488',2);
      oval(x,331,35,8,'#10262499');
    });
  }
  function frame(i,t,labels){
    const m=ease(t,0,.5),x=400+(xs[i]-400)*m,y=295+36*m-48*sin(PI*m);
    const s=ease(t,.5,.95),temp=[24,27,32][i],v=26+(temp-26)*s+sin(s*PI*4)*1.2*(1-s);
    oval(xs[i],331,54,14,null,0,'#d9ff98',3);
    oval(x,331,36,8,'#03111277');
    local(x,y,0,1,()=>{
      const metal=grad(-10,0,10,0,'#334549','#e8f4ed','#788d8f','#32474a');
      for(const a of [-1,0,1]){
        line(0,-78,36*a,-6+5*abs(a),'#142728',10);
        line(-2,-78,36*a-2,-6+5*abs(a),'#a5b3a2',3);
      }
      box(-10,-163,20,108,4,metal);
      box(-55,-154,110,87,13,grad(-56,0,56,0,'#657470','#fbfff1','#c9d3b9','#667477'),'#1b3632',3);
      box(-46,-145,92,48,6,'#132d2b');
      oval(33,-82,6,6,s===1?'#68ff68':'#f69a33',0,'#325246',2);
      for(let j=0;j<5;j++)line(-34+j*10,-86,-34+j*10,-78,'#293d39',4);
      box(-20,-213,40,59,4,'#2a403c');
      for(let j=0;j<6;j++)box(-33,-212+j*9,66,6,3,grad(-33,0,33,0,'#b5cec6','#ffffff','#c8d6c4'));
      oval(0,-213,34,7,'#f6fff5');
      if(labels)tag(0,-122,m<1?'移動中':(s===1?temp:v.toFixed(1))+'°C');
      if(m===1){
        box(-46,-58,92,9,4,'#102b29');
        box(-44,-56,88*s+.01,5,2,s===1?'#baff7d':'#ffcc6c');
        if(labels)tag(0,-251,s===1?'已穩定':'穩定中',s===1,.92);
      }
    });
    sites(i,labels,['樹蔭','半蔭','日照']);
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
