/* Venus flytrap | original procedural teaching model. Load after Three r160. */
(function () {
'use strict';
window.createTrap = function (container, onTouch) {
  const T = window.THREE, PI = Math.PI, {sin,cos,sqrt,abs}=Math;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const host=document.createElement('div');
  host.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;touch-action:none;user-select:none;cursor:grab';
  container.appendChild(host);
  function layer(){
    const c=document.createElement('canvas');
    c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    host.appendChild(c);
    return c;
  }
  const canvas=layer(), hud=layer(), ctx=hud.getContext('2d');
  hud.tabIndex=0;
  hud.setAttribute('aria-label','捕蠅草模型。拖曳旋轉，雙指縮放，按數字鍵 1 到 6 觸碰感覺毛。');
  let gl, scene, camera, model, lost=false;
  try {
    if(T && (canvas.getContext('webgl2',{alpha:true,antialias:true}) || canvas.getContext('webgl',{alpha:true,antialias:true})))
      gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  } catch(e){gl=null;}
  let width,height,dpr,angle=.36,elevation=1.04,scale=1,fraction=0,show=false;
  let dirty=true,frame=0,dead=false,spots=[],pulses=[],focus=-1;
  const wings=[], hairs=[], extent=[], prongs=[];
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const half=2.48;
  // Coordinates in the blade plane. A shallow hollow keeps the inner faces apart.
  function surface(u,v,s,back=false){
    const w=sqrt(Math.max(0,1-u*u));
    const rib=.075*(1-u*u);
    const wave=.012*sin(53*u+s)*v**5;
    return [half*u, -(.31*sin(PI*v)-.031*v)*w +wave-rib*(1-v)-(back?.095:.0),
      s*(.032+v*w*(1.79+.09*u+wave))];
  }
  const tilt=()=>.39+fraction*(PI/2-.39);
  function fold([x,y,z],s){
    const a=-s*tilt();
    return [x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
  }
  for(const s of [-1,1]){
    for(const u of [-.43,.03,.46]){
      const v=u===.03?.66:.39;
      const p=surface(u,v,s);
      const [x,y,z]=p;
      hairs.push({s,p,tip:[x+.14*u,y+.46,z+(s<0?-.37:(v>.5?.09:-.055))]});
    }
    for(let i=0;i<21;i++){
      const a=-1.43+2.86*(i+(s>0?.25:-.25))/20,u=sin(a);
      const [x,y,z]=surface(u,1,s),l=.65+.36*cos(a)+.05*sin(i*32);
      const path=[[x,y-.028,z],[x+.18*u,y+.064,z+s*l*.31],
        [x+.41*u,y+.155,z+s*l*.7],[x+.57*u,y+.37*l,z+s*l*.92]];
      prongs.push({s,path});
      extent.push({s,p:path[3]},{s,p:path[0]});
    }
  }
  extent.push({p:[-3.74,-.92,.68],s:0},{p:[-3.74,-.92,-.68],s:0});
  function texture(back){
    const c=document.createElement('canvas'),w=c.width=1536,h=c.height=768;
    const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,h);
    const stops=back?[[0,'#477424'],[.45,'#73a632'],[1,'#b7da48']]:
      [[0,'#e7a24c'],[.09,'#be4935'],[.36,'#a82130'],[.64,'#d43e3c'],[.79,'#ea6541'],[.88,'#e6ad40'],[.94,'#b2cb37'],[1,'#dbed6a']];
    stops.forEach(([x,col])=>grad.addColorStop(x,col));
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    let seed=728;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    for(let i=0;i<64;i++){
      const x=(i+rand()*.45)*w/64,dx=(x-w/2)*.21;
      g.beginPath();g.moveTo(x,0);
      g.bezierCurveTo(x+dx,.35*h,x+dx*.36,.62*h,x,h);
      g.strokeStyle=back?'#d8ff7270':'#ffca7355';g.lineWidth=1+rand()*3;g.stroke();
      for(let j=0;j<10;j++){
        const t=rand()*.84,y=t*h,xx=x+3*t*(1-t)*(1-.64*t)*dx;
        g.beginPath();g.moveTo(xx,y);g.quadraticCurveTo(xx,y+32,xx+(rand()-.5)*70,y+100);
        g.lineWidth=1;g.strokeStyle='#fff09f44';g.stroke();
      }
    }
    for(let i=0;i<33000;i++){
      const x=rand()*w,y=rand()*h,r=.4+rand()*2.7;
      g.fillStyle=back?'#23490726':'#56061155';
      g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();
      g.fillStyle='#ffffb555';g.fillRect(x-1,y-r,1.7,1.4);
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.flipY=false;
    return map;
  }
  function mesh(parent,geo,mat){
    const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function material(color,extra={}){
    return new T.MeshStandardMaterial({color,roughness:.56,side:T.DoubleSide,...extra});
  }
  function grid(parent,n,m,fn,mat,reverse=false){
    const pos=[],uv=[],idx=[];
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const a=i/n,b=j/m,k=j*(n+1)+i;
      pos.push(...fn(a,b));uv.push(a,b);
      if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(reverse?idx.reverse():idx);geo.computeVertexNormals();
    return mesh(parent,geo,mat);
  }
  function tube(parent,path,radius,mat,n=14){
    const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
    const f=curve.computeFrenetFrames(n,false);
    grid(parent,n,10,(a,b)=>{
      const i=Math.round(a*n),r=radius(a);
      return curve.getPointAt(a).addScaledVector(f.normals[i],r*cos(2*PI*b))
        .addScaledVector(f.binormals[i],r*sin(2*PI*b)).toArray();
    },mat,true);
  }
  if(gl){
    scene=new T.Scene();camera=new T.OrthographicCamera(-4,4,4,-4,.1,60);
    model=new T.Group();scene.add(model);
    scene.add(new T.HemisphereLight(0xfffbee,0x95c4a4,1.55));
    const sun=new T.DirectionalLight(0xffedcb,2.15);
    sun.position.set(-4,8,3);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.2,far:20});
    sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.00035;
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
    const rim=new T.DirectionalLight(0xd9ffb2,1.5);rim.position.set(1,2,-5);
    scene.add(sun,rim);
    const inner=material(0xffffff,{map:texture(false)}),outer=material(0xffffff,{map:texture(true)});
    const green=material(0xaac943),yellow=material(0xcce65e),brown=material(0x591826);
    for(const s of [-1,1]){
      const wing=new T.Group();model.add(wing);wings.push({s,wing});
      for(const back of [false,true])
        grid(wing,128,36,(a,b)=>surface(2*a-1,b,s,back),back?outer:inner,back?s<0:s>0);
      grid(wing,128,6,(a,b)=>{
        const p=surface(2*a-1,1,s);p[1]-=.095*b;p[2]+=s*.04*sin(PI*b);return p;
      },green,s>0);
      tube(wing,Array.from({length:49},(_,i)=>surface(sin(PI*(i/48-.5)),1,s)),()=>.036,yellow,100);
      for(const q of prongs.filter(q=>q.s===s))
        tube(wing,q.path,t=>.059*(1-t)**1.26+.002,green);
      for(const h of hairs.filter(h=>h.s===s)){
        const [x,y,z]=h.p;
        tube(wing,[[x,y-.03,z],[x,y+.09,z],h.tip],t=>.041*(1-t)+.012,brown);
        const base=mesh(wing,new T.SphereGeometry(.082,16,10),material(0xffaa4b));
        base.scale.y=.62;base.position.set(x,y,z);
      }
    }
    tube(model,[[-2.51,0,0],[0,-.085,0],[2.5,0,0]],t=>.051+.044*sin(PI*t),green,48);
    tube(model,[[-3.72,-.9,0],[-3.1,-.34,0],[-2.4,-.02,0]],t=>.083-.023*t,green);
    grid(model,36,24,(a,b)=>[-3.72+1.3*a,-.92+1.55*a-.66*a*a+.12*(2*b-1)**2,
      (2*b-1)*(.1+.55*(1-a)**.8)*(.7+.3*sin(a*PI))],outer,true);
  }
  let project;
  function compose(){
    const right=[cos(angle),0,-sin(angle)];
    const up=[-sin(angle)*sin(elevation),cos(elevation),-cos(angle)*sin(elevation)];
    const dot=(p,v)=>p[0]*v[0]+p[1]*v[1]+p[2]*v[2];
    const points=extent.map(({p,s})=>s?fold(p,s):p);
    const bounds=v=>{
      const a=points.map(p=>dot(p,v));return [Math.min(...a),Math.max(...a)];
    };
    const [l,r]=bounds(right),[b,t]=bounds(up),cx=(l+r)/2,cy=(t+b)/2;
    const k=.91*scale*Math.min(width/(r-l),height/(t-b));
    project=(p,s)=>{const q=s?fold(p,s):p;return [width/2+k*(dot(q,right)-cx),height/2-k*(dot(q,up)-cy)];};
    spots=hairs.map(({tip,s})=>project(tip,s));
    if(gl&&!lost){
      for(const {wing,s} of wings)wing.rotation.x=-s*tilt();
      camera.position.set(12*sin(angle)*cos(elevation),12*sin(elevation),12*cos(angle)*cos(elevation));
      camera.lookAt(0,0,0);
      Object.assign(camera,{left:cx-width/(2*k),right:cx+width/(2*k),top:cy+height/(2*k),bottom:cy-height/(2*k)});
      camera.updateProjectionMatrix();gl.render(scene,camera);
    }
  }
  function line(points,color,w,fill){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  }
  function circle([x,y],r,color,w=0){
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);
    if(w){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();}
    else {ctx.fillStyle=color;ctx.fill();}
  }
  function flat(){
    const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
    line([project([-3.72,-.92,0]),project([-3.1,-.34,0]),project([-2.4,0,0])],'#91bb34',14);
    for(const s of cos(angle)>0?[-1,1]:[1,-1]){
      const pt=(u,v)=>{
        const p=surface(u,v,s);
        p[1]=0; // Flatten the hollow for the 2D silhouette at grazing angles.
        return project(p,s);
      };
      const back=s*cos(angle)*cos(elevation)*sin(tilt())>sin(elevation)*cos(tilt());
      const edge=v=>seq(70,a=>pt(sin(PI*(a-.5)),v));
      for(const q of prongs.filter(q=>q.s===s)){
        const p=q.path.map(v=>project(v,s));
        for(let i=0;i<3;i++)line(p.slice(i,i+2),'#c2ea76',5-i*2);
      }
      const sideOn=abs(sin(elevation)*cos(tilt())-s*cos(angle)*cos(elevation)*sin(tilt()))<.16;
      if(sideOn){line(edge(1),'#b2cf46',6);continue;}
      line(edge(1),'#c2ea76',5,back?'#60982e':'#eab14a');
      if(!back){
        const g=ctx.createLinearGradient(...pt(0,0),...pt(0,1));
        g.addColorStop(0,'#fa9a46');g.addColorStop(.5,'#ad2333');g.addColorStop(1,'#ff6b43');
        line(edge(.86),'#f0a84e',2,g);
      }
      for(let i=-19;i<=19;i++)line(seq(12,v=>pt(i/20*(1+.04*sin(v*PI)),v)),'#ffec9855',1);
      if(!back) hairs.filter(h=>h.s===s).forEach(h=>line([project(h.p,s),project(h.tip,s)],'#47121c',4));
    }
    line([project([-half,0,0]),project([half,0,0])],'#bada4c',5);
  }
  function draw(now){
    frame=0;if(dead||!width||!height)return;
    if(dirty){compose();dirty=false;}
    ctx.clearRect(0,0,width,height);
    if(!gl||lost)flat();
    if(fraction<.76){
      ctx.globalAlpha=clamp((.76-fraction)*3,0,1);
      spots.forEach((p,i)=>{
        const color=i===focus?'#ffc55b':'#55e2cf';
        ctx.shadowBlur=13;ctx.shadowColor=color;
        const radius=show?14:10;
        circle(p,radius,'#0b302cef');circle(p,radius,color,2.5);ctx.shadowBlur=0;
        if(show){
          ctx.font='bold 16px system-ui';ctx.textAlign='center';
          ctx.fillStyle='#faf8ec';ctx.fillText(String(i+1),p[0],p[1]+5.5);
        }else circle(p,3,'#faf8ec');
      });
      ctx.globalAlpha=1;
    }
    pulses=pulses.filter(({i,start})=>{
      const t=Math.max(0,(now-start)/850);if(t>=1)return false;
      const h=hairs[i],p=spots[i],q=project(h.p,h.s),r=project([0,-.08,0]);
      ctx.globalAlpha=1-t;circle(p,13+t*46,'#ffc55b',3);
      const mix=(a,b,f)=>a.map((x,j)=>x+(b[j]-x)*f);
      const path=t<.3?[p,mix(p,q,t/.3)]:[p,q,mix(q,r,(t-.3)/.7)];
      ctx.shadowColor='#ffc55b';ctx.shadowBlur=12;line(path,'#ffc55b',3);
      circle(path[path.length-1],5,'#faf8ec');ctx.shadowBlur=0;ctx.globalAlpha=1;
      return true;
    });
    if(pulses.length)request();
  }
  function request(){if(!frame&&!dead)frame=requestAnimationFrame(draw);}
  function redraw(){dirty=true;request();}
  function resize(){
    width=host.clientWidth;height=host.clientHeight;
    if(!width||!height)return;
    dpr=Math.min(2,window.devicePixelRatio||1);
    hud.width=width*dpr;hud.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.lineJoin=ctx.lineCap='round';
    if(gl&&!lost){gl.setPixelRatio(dpr);gl.setSize(width,height,false);}
    redraw();
  }
  const observer=window.ResizeObserver?new ResizeObserver(resize):null;
  if(observer)observer.observe(host);
  window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;canvas.style.visibility='hidden';redraw();});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;canvas.style.visibility='';resize();});
  const pointers=new Map();
  let origin,drag=false;
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function xy(e){
    const r=hud.getBoundingClientRect();
    return [(e.clientX-r.left)*width/r.width,(e.clientY-r.top)*height/r.height];
  }
  function hit(p){
    if(fraction>=.76)return -1;
    let best=-1,d=26;
    spots.forEach((q,i)=>{const a=distance(p,q);if(a<d){best=i;d=a;}});
    return best;
  }
  function zoom(f){if(Number.isFinite(f)&&f>0){scale=clamp(scale*f,.65,2.6);redraw();}}
  hud.onpointerdown=e=>{
    if(e.button!==0)return;
    hud.setPointerCapture(e.pointerId);
    origin=xy(e);pointers.set(e.pointerId,origin);drag=pointers.size>1;hud.style.cursor='grabbing';
  };
  hud.onpointermove=e=>{
    const p=xy(e),old=pointers.get(e.pointerId);
    if(!old){
      const i=hit(p);hud.style.cursor=i<0?'grab':'pointer';
      if(i!==focus){focus=i;request();}return;
    }
    if(!drag&&distance(origin,p)<7)return;
    drag=true;
    if(pointers.size===2){
      const q=[...pointers.values()].find(v=>v!==old);
      zoom(distance(q,p)/Math.max(1,distance(q,old)));
    } else {
      angle-=(p[0]-old[0])*.009;
      elevation=clamp(elevation+(p[1]-old[1])*.008,.12,1.54);redraw();
    }
    pointers.set(e.pointerId,p);
  };
  hud.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return;
    const p=xy(e),i=hit(p);hud.style.cursor='grab';
    if(!drag&&distance(origin,p)<7&&i>=0&&onTouch)onTouch(i);
  };
  hud.onlostpointercapture=hud.onpointercancel=e=>{pointers.delete(e.pointerId);hud.style.cursor='grab';};
  hud.onpointerleave=()=>{focus=-1;request();};
  hud.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001));};
  hud.onkeydown=e=>{if(fraction<.76&&/^[1-6]$/.test(e.key)&&!e.repeat&&onTouch)onTouch(+e.key-1);};
  resize();
  return {
    close(value){if(Number.isFinite(value)){fraction=clamp(value,0,1);redraw();}},
    pulse(i){if(Number.isInteger(i)&&hairs[i]){pulses.push({i,start:performance.now()});request();}},
    resetView(){angle=.36;elevation=1.04;scale=1;redraw();},
    zoom,labels(value){show=!!value;request();},resize,
    dispose(){
      dead=true;cancelAnimationFrame(frame);if(observer)observer.disconnect();
      window.removeEventListener('resize',resize);
      if(gl){
        const mats=new Set();
        scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)mats.add(o.material);if(o.shadow)o.shadow.dispose();});
        mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});gl.dispose();
      }
      host.remove();
    }
  };
};
})();

