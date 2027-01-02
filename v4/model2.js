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
  canvas.setAttribute('aria-label','點選毛氈苔，觀察黏珠與觸手的反應');
  function gland(x,y,r,a){
    oval(x,y,r*.66,r*.78,rad(x-r*.25,y-r*.33,r,'#ff9751','#c21234','#590c2d'),a);
    dew(x,y,r);
  }
  function hair(x,y,u,v,b,r){
    const p=[x,y,x+(u-x)*.24+b,y+(v-y)*.61,u,v];
    stroke(lin(x,y,u,v,'#bed648','#ea7847','#9f1035'),r*.52,...p);
    stroke('#fff2a774',r*.13,x-1,y,p[2]-1,p[3],u-1,v);
    gland(u,v,r,Math.atan2(y-v,x-u)-PI/2);
  }
  function paint(){
    stroke('#385730',53,605,520,503,360,382,333);
    stroke(lin(500,462,542,423,'#273b28','#759032','#c3d965','#617b2e'),46,605,520,503,360,382,333);
    for(let j=0;j<19;j++)stroke('#f2e49e47',1,583+j*2,520,491+j*1.7,360,382,326+j);
    for(let i=0;i<49;i++){
      const a=PI+PI*i/48,x=362+246*cos(a),y=309+70*sin(a);
      c.globalAlpha=.48+rand()*.42;
      hair(x,y,x+cos(a)*(54+rand()*41),y-65-rand()*57,cos(a)*12,5+rand()*4);
    }
    c.globalAlpha=1;
    oval(362,320,253,79,lin(0,320,0,399,'#d3aa43','#963532','#523625'));
    oval(362,308,254,79,lin(0,229,0,387,'#ffb94f','#cad645','#879c26','#cb6b35','#fe9955'),0,'#ffcf79',3);
    c.save();c.clip();
    for(let d of [-1,1])for(let j=-12;j<=12;j++){
      const x=362+j*18;
      stroke('#f8ed8761',2,x,310,x+j*4,310+d*55,x+j*11,310+d*78);
      stroke('#632f2130',1,x+3,310,x+j*4+3,310+d*55,x+j*11,310+d*78);
    }
    for(let i=0;i<4400;i++){
      const x=105+rand()*512,y=229+rand()*160;
      oval(x,y,rand()*3+.7,rand()*1.5+.4,rand()<.5?'#691e1435':'#ffffb936');
    }
    c.restore();
    for(let i=0;i<145;i++){
      const a=rand()*tau,r=sqrt(rand()),x=362+240*cos(a)*r,y=307+71*sin(a)*r;
      if(Math.abs(x-362)<56&&y<325)continue;
      hair(x,y,x+cos(a)*r*19,y-15-rand()*30,0,3+rand()*3);
    }
    hair(129,316,66,251,-10,10);
    for(let i=0;i<=34;i++){
      const a=PI*i/34,x=362+247*cos(a),y=310+72*sin(a);
      hair(x,y,x+cos(a)*(55+rand()*34),y-34-rand()*36+sin(a)*46,cos(a)*13,5+rand()*4);
    }
  }
  // Integrate the stalk tangent along its length so the tip curls without telescoping.
  function curl(d,j,k){
    let x=362+d*(116+j*18),y=310+j*9;
    const len=129+j*18;
    for(let i=1;i<=22;i++){
      const f=i/22,a=.17-j*.055+k*(-.17+j*.098+f*1.54),u=x-d*sin(a)*len/22,v=y-cos(a)*len/22;
      stroke('hsl('+(79-83*f)+' 72% '+(56-15*f)+'%)',7-3*f,x,y,u,v);
      stroke('#fff3b895',1.3,x-1,y,u-1,v);x=u;y=v;
    }
    gland(x,y,10,d*1.1*k);
  }
  return {render(choice,t,labels){
    if(!setup(0))return;
    const n=choice*2+1,land=.14,release=land+2*n*.074;
    const down=smooth(t/land),away=smooth((t-release)/.12);
    const elapsed=Math.min(2*n,Math.max(0,(t-land)/.074));
    const wiggle=sin(t*83)*down*(1-away);
    const x=311+51*down+185*away+wiggle*3,y=71+137*down-139*away+wiggle*2;
    for(const d of [-1,1])for(let j=3;j>=0;j--)
      curl(d,j,choice?smooth((t-land-j*.027)/.69):0);
    oval(362,303,66,13,'rgba(65,24,9,'+(.08+.28*down*(1-away))+')');
    for(let i=-2;i<=2;i++){
      const hit=Math.abs(i)<=choice,u=362+i*17,v=hit?221+wiggle*2:263+Math.abs(i)*3;
      hair(362+i*27,315+Math.abs(i)*4,u,v,i*3,8.3);
      if(hit&&down===1&&away<1){
        if(away>0&&away<.45)stroke('#eeffffb3',2*(1-away),u,v,x+i*14,y+8);
        oval(u,v,11,11,'transparent',0,'#fffc92',2.4);
      }
    }
    fly(x,y,1.43,-.08+wiggle*.09-away*.38,(.5+.5*sin(t*137))*(1-.82*down*(1-away)));
    if(labels){
      tag('黏珠',93,174,66,251);
      tag('觸手',610,155,515,282);
      tag('滯留 '+elapsed.toFixed(1)+' 秒',340,427);
      if(choice&&t>.18)tag('彎曲（縮時）',289,82);
    }
  }};
};
})();



