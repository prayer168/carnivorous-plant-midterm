(function () {
'use strict';
window.createModel = (host, act) => {
  const canvas = document.createElement('canvas'), plate = document.createElement('canvas');
  canvas.style.cssText='width:100%;height:100%;display:block;cursor:pointer;touch-action:manipulation';
  canvas.setAttribute('role','button');
  canvas.tabIndex=0;
  canvas.addEventListener('click',()=>act());
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)act();}
  });
  host.appendChild(canvas);
  const {sin,cos,PI,sqrt}=Math, tau=2*PI;
  let c=canvas.getContext('2d'), seed, key, scale, ox, oy, font;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
  function gradient(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  const lin=(x,y,u,v,...a)=>gradient(c.createLinearGradient(x,y,u,v),a);
  const rad=(x,y,r,...a)=>gradient(c.createRadialGradient(x,y,0,x,y,r),a);
  function oval(x,y,w,h,color,a=0,edge,width=1){
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function stroke(color,w,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    if(p.length===6)c.quadraticCurveTo(...p.slice(2));
    else if(p.length===8)c.bezierCurveTo(...p.slice(2));
    else c.lineTo(p[2],p[3]);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function dew(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);
    oval(0,0,1,1,rad(-.19,-.25,1.34,'#faffff55','#b4eeff11','#23485368','#ecffffcc'),0,'#dcffffb3',.065);
    oval(-.37,-.49,.34,.15,'#ffffffef',-.65);
    oval(.4,.55,.24,.09,'#fbffc9',-.68);
    oval(.07,-.7,.08,.08,'white');c.restore();
  }
  function fly(x,y,size,angle,wing){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    for(const d of [-1,1]){
      c.save();c.scale(1,d);
      for(let i=-1;i<=1;i++){
        const k=16+wing*3*i;
        stroke('#201a19',1.65,6+i*6,3,i*15,k);
        stroke('#352226',1.25,i*15,k,i*23-3,k+5);
      }
      stroke('#211a1c',1.4,15,1,24,10,28,6);
      c.restore();
    }
    oval(-10,0,16,9,lin(0,-9,0,9,'#212530','#c5a457','#583520','#160f18'));
    for(let i=-19;i<0;i+=5)stroke('#21161b',2.8,i,-7,i-4,0,i,7);
    oval(5,0,11,10,rad(3,-5,14,'#adc5b4','#244246','#11101a'));
    oval(17,0,8,8,'#1e191d');
    for(const d of [-1,1]){
      oval(19,4*d,5,4,rad(20,4*d-1,5,'#ffdd9c','#ba4327','#56132a'));
      c.save();c.scale(1,d);c.translate(6,4);c.rotate(-.42-wing*.75);
      oval(-20,0,21,8,lin(0,-8,0,8,'#d6fffba6','#efffffda','#8dcdd58c'),0,'#475953',1);
      for(const j of [-1,1])stroke('#485d6080',.9,0,0,-17,j*3,-37,j*4);
      stroke('#485d6080',.8,-15,-3,-24,6);c.restore();
    }
    c.restore();
  }
  function tag(str,x,y,tx,ty){
    c.save();c.font='bold '+font+'px "Microsoft JhengHei",sans-serif';
    const w=c.measureText(str).width+font*1.25,h=font*1.85;
    x=Math.max(w/2+5,Math.min(x,(canvas.clientWidth-ox-6)/scale-w/2));
    if(tx!==undefined){
      stroke('#062e27',3,x,y,tx,ty);stroke('#dafdbb',1.7,x,y,tx,ty);
      oval(tx,ty,4,4,'#efffa4',0,'#20493b',1.6);
    }
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.35);
    c.fillStyle='#072e29f5';c.fill();c.strokeStyle='#9bd8b9';c.lineWidth=1.4;c.stroke();
    c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y+font*.05);c.restore();
  }
  function setup(id){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return false;
    const ratio=Math.min(window.devicePixelRatio||1,2);
    scale=Math.min(w/800,h/460);ox=(w-800*scale)/2;oy=(h-460*scale)/2;
    font=Math.max(18,Math.min(34,14/scale));
    const next=[w,h,ratio,id].join('/');
    if(key!==next){
      canvas.width=plate.width=Math.round(w*ratio);canvas.height=plate.height=Math.round(h*ratio);
      const front=c;c=plate.getContext('2d');
      c.setTransform(scale*ratio,0,0,scale*ratio,ox*ratio,oy*ratio);
      c.lineCap='round';seed=371;paint(id);c=front;key=next;
    }
    c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(plate,0,0);
    c.setTransform(scale*ratio,0,0,scale*ratio,ox*ratio,oy*ratio);c.lineCap='round';
    return true;
  }
  canvas.setAttribute('aria-label','點選捕蟲堇，觀察十隻小蟲降落與黏腺特寫');
  const X=304,Y=253,A=253,B=147;
  // Invert the area of the elliptical segment. Each strip holds one landing.
  function cut(p){
    let l=-1,r=1;
    for(let i=0;i<32;i++){
      const u=(l+r)/2;
      if(.5+(Math.asin(u)+u*sqrt(1-u*u))/PI<p)l=u;else r=u;
    }
    return X+A*(l+r)/2;
  }
  const points=Array.from({length:10},(_,i)=>{
    const x=cut((i+.5)/10);
    return [x,Y+(i%2?1:-1)*B*.38*sqrt(1-((x-X)/A)**2)];
  });
  function paint(n){
    const edge=cut(n/10);
    stroke('#446b35',57,730,452,589,359,466,293);
    stroke(lin(642,425,679,369,'#345933','#9fbf54','#deeb89','#749540'),51,730,452,589,359,466,293);
    oval(X,Y+9,A,B,lin(0,240,0,410,'#577b2e','#274b33','#759d3f'));
    oval(X,Y,A,B,rad(229,166,307,'#eff489','#b9dc54','#7eb23b','#487432'),0,'#e4ef91',4);
    c.save();c.clip();
    for(const d of [-1,1])for(let i=0;i<17;i++){
      const x=130+i*25,y=Y+d*B*sqrt(1-((x-X)/A)**2);
      stroke('#3a622743',5,x+100,Y,x+22,Y+d*30,x,y);
      stroke('#edff9d8c',2,x+99,Y,x+20,Y+d*30,x,y);
      for(let j=0;j<4;j++)stroke('#f6ff9770',1,x+60-j*15,Y+(y-Y)*j/6,x+20-j*13,Y+(y-Y)*(j+1)/6);
    }
    stroke('#45622e66',12,50,Y,276,Y-9,453,Y+4,560,Y+23);
    stroke('#e1f38d',6,50,Y,276,Y-12,453,Y,560,Y+19);
    for(let i=0;i<7000;i++){
      const x=50+rand()*510,y=106+rand()*294;
      oval(x,y,1+rand()*3,.6+rand()*1.6,rand()<.5?'#faffbc34':'#38582226',sin(x*.02)*.52);
    }
    oval(X,Y,A-6,B-6,'transparent',0,'#ffffb263',9);
    c.fillStyle='#088c7b52';c.fillRect(48,100,edge-48,310);
    for(let i=0;i<940;i++){
      const x=53+rand()*500,y=107+rand()*294,r=1.4+rand()*2.4;
      oval(x+2,y+2,r*1.6,r*.74,'#27452c48');
      stroke('#faffb499',1.5,x,y,x-1,y-r*1.7);
      oval(x-1,y-r*1.7,r*.7,r*.64,'#bc862e');
      if(x<edge)dew(x-1,y-r*1.9,r);
    }
    c.setLineDash([7,6]);stroke('#245536',4,edge,101,edge,405);
    stroke('#fffcd0',2,edge,101,edge,405);c.restore();
  }
  function lens(k){
    const x=600,y=124,r=81;
    stroke('#234737',4,150,256,165,62,538,101);
    stroke('#e6ffcd',2,150,256,165,62,538,101);
    oval(150,256,14,14,'#fff4',0,'#faffcb',3);
    c.save();c.translate(x,y);
    oval(0,0,r,r,rad(-27,-16,113,'#96c580','#276457','#092f32'),0,'#0e3e32',8);
    c.clip();
    for(let i=-3;i<=3;i++){
      const u=i*29,v=55+sin(i)*5;
      if(i!==0){
        stroke('#bbd96989',6,u,v,u-9,13+i*5);
        oval(u-9,13+i*5,10,7,'#d3c25699');
      }
      oval(u,v+14,19,22,lin(u,v-10,u,v+36,'#ebfa8b','#8bbc46','#477832'),0,'#5d8d38');
    }
    stroke('#4a7324',17,0,55,6,19,-3,-6);
    stroke('#cee882',13,0,55,6,19,-3,-6);
    stroke('#ffffcf',3,-4,55,1,19,-8,-6);
    const y0=-12+4*k;
    for(let i=-2;i<=2;i++){
      const u=i*9,v=y0+Math.abs(i)*2;
      oval(u,v,8,11,rad(u-3,v-3,13,'#ffffac','#ecad3c','#934128'),i*.25,'#a7742e');
    }
    c.save();c.translate(0,y0-10);c.scale(1+.16*k,1-.22*k);dew(0,0,34);c.restore();
    if(k>0){
      for(let i=-1;i<=1;i++){
        stroke('#2c1d19',4,38+i*23,-100,20+i*22,-65,8+i*14,-93+k*54);
        oval(8+i*14,-93+k*54,5,3,'#301f1c');
      }
    }
    c.restore();oval(x,y,r,r,'transparent',0,'#ecffd8',3);
  }
  return {render(choice,t,labels){
    const n=[2,5,8][choice];
    if(!setup(n))return;
    const fall=smooth(t/.41),leave=smooth((t-.58)/.4);
    lens(smooth((t-.23)/.18));
    for(let i=0;i<10;i++){
      const [x,y]=points[i],stuck=i<n,d=i%2?1:-1;
      const flight=stuck?0:leave;
      const a=x-28*(1-fall)+flight*(32+i*5),b=y-(1-fall)*86+d*flight*202;
      const contact=fall*(1-flight);
      oval(x+3,y+6,21,9,'rgba(24,50,17,'+(.34*contact)+')');
      if(stuck&&fall===1){
        oval(x,y,28,25,'#ffffff23',0,'#174b35',4);
        oval(x,y,28,25,'transparent',0,'#fff59a',2);
        for(const j of [-1,1])dew(x+j*12,y+10,5);
      }
      c.save();c.globalAlpha=1-smooth((flight-.52)/.48);
      fly(a,b,.78+.17*(1-contact),d*.5+sin(i*4)*.4+.08*sin(t*57+i),(.5+.5*sin(i+t*132))*(1-.86*contact));
      c.restore();
    }
    if(labels){
      tag('黏液區 '+n*10+'%',177,421,cut(n/20),331);
      tag('黏腺特寫',598,242);
      if(fall===1)tag('黏住 '+n+' 隻',453,423);
    }
  }};
};
})();

