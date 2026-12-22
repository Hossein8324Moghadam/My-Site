/* Moving line studies for the portrait and project index. All artwork is drawn
   in CSS pixels. Nothing draws onto, processes or recolors the source photograph. */
(() => {
  'use strict';
  const gs = window.gsap;
  const root = document.documentElement;
  const toggle = document.querySelector('#motion');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = document.querySelector('.print');
  const parts = [...portrait.querySelectorAll('.frame')];
  const hero = document.querySelector('.opening');
  const TAU = Math.PI * 2;
  const {sin,cos,exp,min,max} = Math;
  const mix = (a,b,t)=>a+(b-a)*t;
  let time=0, last=0, frame=0, paused=false;
  try { paused = localStorage.getItem('portfolio-motion') === 'off'; } catch {}
  const pointer = {x:0,y:0};
  const tilt = {x:0,y:0};
  function track(target, data) {
    target.addEventListener('pointermove', event=>{
      if (event.pointerType==='touch'||!moving()) return;
      const b = target.getBoundingClientRect();
      const x = (event.clientX-b.left)/b.width-.5, y=(event.clientY-b.top)/b.height-.5;
      if (gs) gs.to(data,{x,y,duration:.85,ease:'power3.out',overwrite:'auto'});
    });
    target.addEventListener('pointerleave',()=>{
      if (gs) gs.to(data,{x:0,y:0,duration:1.15,ease:'power3.out',overwrite:'auto'});
    });
  }
  track(hero,pointer);
  track(document.querySelector('.exhibit'),tilt);
  const moving = () => !media.matches && !paused;
  const photoButton=document.querySelector('.view-photo');
  const ribbonElement=document.getElementById('ribbon');
  const closed=['27% 93% 16% 0%','12% 81% 8% 8.6%','0% 20.6% 0% 20.6%','8% 8.6% 12% 81%','16% 0% 27% 93%'];
  const spread=['0% 92% 0% 0%','0% 80% 0% 7.65%','0% 19.65% 0% 19.65%','0% 7.65% 0% 80%','0% 0% 0% 92%'];
  let full=false, portraitTimeline;
  photoButton.addEventListener('click',()=>{
    full=!full;
    photoButton.setAttribute('aria-pressed',String(full));
    photoButton.title=full?photoButton.dataset.frame:photoButton.dataset.full;
    photoButton.setAttribute('aria-label',photoButton.title);
    if(gs)gs.getById('arrival')?.progress(1);
    portraitTimeline?.kill();
    const settle=()=>{
      portrait.classList.toggle('flat',full);
      if(gs)gs.set([...parts,ribbonElement],{clearProps:'clipPath,transform,opacity'});
      wake();
    };
    if(!gs||!moving()){settle();return;}
    if(portrait.classList.contains('flat')){
      portrait.classList.remove('flat');
      gs.set(parts,{clipPath:i=>'inset('+spread[i]+')'});
      gs.set(ribbonElement,{opacity:0});
    }
    portraitTimeline=gs.timeline({onComplete:settle});
    portraitTimeline.to(parts,{clipPath:i=>'inset('+(full?spread:closed)[i]+')',y:0,
          stagger:{each:.054,from:full?'center':'edges'},duration:.61,ease:'power3.inOut',overwrite:'auto'},0)
      .to(ribbonElement,{opacity:full?0:1,duration:.38,ease:'power2.inOut'},full?0:.18);
  });
  function adjustMotion(){
    root.classList.toggle('still',!moving());
    toggle.hidden=media.matches;
    const label=moving()?toggle.dataset.pause:toggle.dataset.play;
    toggle.querySelector('.actionname').textContent=label;
    toggle.setAttribute('aria-label',label);
    if (!moving()){
      if(gs){gs.killTweensOf([pointer,tilt]);gs.getById('arrival')?.progress(1);portraitTimeline?.progress(1);}
      pointer.x=pointer.y=tilt.x=tilt.y=0;
    }
    wake();
  }
  toggle.addEventListener('click',()=>{
    paused=!paused;
    try{localStorage.setItem('portfolio-motion',paused?'off':'on');}catch{}
    adjustMotion();
  });
  media.addEventListener('change',adjustMotion);
  // A fan of copper strokes bends around two moving inflection points.
  function ribbon(ctx,w,h,t){
    const grd=ctx.createLinearGradient(0,0,w,0);
    [[0,'#ffb17a00'],[.11,'#ff9762db'],[.27,'#ffaf72'],[.47,'#ffa56fbb'],[.65,'#ffb083de'],[.77,'#ff9859b8'],[.89,'#ff9b6100']].forEach(([p,c])=>grd.addColorStop(p,c));
    const rate=t*.48 + pointer.x*.95;
    const a=sin(rate), b=cos(rate*.76), c=sin(.63*rate+1.6)+pointer.y*.65;
    ctx.strokeStyle=grd;
    ctx.lineWidth=w<660?.65:.84;
    const n=w<650?23:33;
    for(let i=0;i<n;i++){
      const s=i/(n-1), f=s-.5;
      ctx.globalAlpha=.5+.36*Math.pow(cos(f*3),2);
      ctx.beginPath();
      ctx.moveTo(-2,h*(.18+.54*s+.08*b));
      ctx.bezierCurveTo(
        w*(.22+.04*a),h*(-.39+1.24*s+.12*a),
        w*(.24+.11*s),h*(1.17-.52*s+.09*b),
        w*(.48+.034*c),h*(.739-.126*s+.032*a));
      ctx.bezierCurveTo(
        w*(.73+.04*a),h*(.46-.49*s+.2*c),
        w*(.735-.05*s),h*(1.36-.98*s-.14*b),
        w*.92,h*(.64+.24*s+.09*a));
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function line(ctx,points,color,width=1,close=false,fill){
    ctx.beginPath();
    for(let n=0;n<points.length;n++){
      const [x,y]=points[n];
      if(n)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(ctx,x,y,r,color){
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  }
  // An exploded document stack, with the type and margins on every sheet.
  function documents(ctx,t) {
    const an=.69+.16*sin(.54*t)+tilt.x*.45, c=cos(an), s=sin(an);
    const v=.48+.045*cos(t*.7)+.1*tilt.y;
    for(let i=0;i<6;i++) {
      const z=100-i*39 + sin(t*1.14-i*.59)*9;
      const pt=(x,y)=>[x*c-y*s,(x*s+y*c)*v+z];
      const edge=i===5?'#ffe5bd':'#f39965';
      const corners=[pt(-142,-102),pt(142,-102),pt(142,102),pt(-142,102)];
      for(let j=3;j>0;j--)line(ctx,corners.map(([x,y])=>[x,y+j*1.54]),'#bc744d82',.75,true);
      line(ctx,corners,edge,1.3,true,i===5?'#e7874a':'#122334fa');
      const detail=i===5?'#492919':'#eb9f73';
      for(let y=-39;y<=66;y+=10) {
        const end=y%3===0?36:116;
        line(ctx,[pt(-110,y),pt(end,y)],detail,.85);
      }
      line(ctx,[pt(-110,-70),pt(0,-70)],detail,5);
      line(ctx,[pt(92,-78),pt(114,-78),pt(114,-58),pt(92,-58)],detail,1.35,true);
    }
  }
  // An illustrative, continuously varying response surface, with no measured values.
  function surface(ctx,t) {
    const angle=.62+.17*sin(t*.4)+tilt.x*.45, c=cos(angle),s=sin(angle);
    const u=.4*sin(t*.53), v=.28*cos(.67*t);
    const project=(x,y)=>{
      const h=152*exp(-((x-.3-u)**2*2+(y-.2)**2)*1.5)+
        91*exp(-((x+.73)**2+(y+.48-v)**2)*3.1)
        -35*exp(-((x-.84)**2+(y+.75)**2)*4);
      return [(x*c-y*s)*132,(x*s+y*c)*(.51+tilt.y*.13)*132-h+52];
    };
    for(let j=0;j<=42;j++){
      const y=j/21-1;
      const row=[];
      for(let k=0;k<=68;k++)row.push(project(k/34-1,y));
      line(ctx,row,'#184b61',1.04);
    }
    for(let j=0;j<=32;j++){
      const x=j/16-1;
      const col=[];
      for(let k=0;k<=50;k++)col.push(project(x,k/25-1));
      line(ctx,col,'#153e524b',.72);
    }
    const [x,y]=project(.3+u,.2);
    line(ctx,[[x,y],[x,y-38]],'#ae4717',1.55);
    dot(ctx,x,y,4.7,'#c35a23');
    dot(ctx,x,y-38,3,'#c35a23');
  }
  function capacity(ctx,t){
    const a=.52+.17*cos(.6*t)+tilt.x*.38;
    const pts=[[-50,-146],[50,-146],[50,-50],[146,-50],[146,50],[50,50],[50,146],[-50,146],[-50,50],[-146,50],[-146,-50],[-50,-50]];
    for(let i=0;i<32;i++){
      const z=(i-15.5)*(3.1+.44*cos(t*.85));
      const projected=pts.map(([x,y])=>[
        x*cos(a)+y*sin(a)*.35+z*.87,
        -.46*x*sin(a)+y*.88-z*.68
      ]);
      line(ctx, projected,i===31?'#ffe7ca':'#ffb7a0',i===31?2:1,true,i===31?'#d34436':'#531f23');
    }
    const pts2=[[-180,9],[-106,9],[-93,1],[-80,9],[-37,9],[-18,-38],[2,50],[25,3],[39,9],[64,9],[78,-1],[94,9],[178,9]];
    line(ctx,pts2,'#fff1c8',2.4);
    const j=(t*.33%1)*(pts2.length-1), idx=Math.floor(j);
    const [x,y]=pts2[idx], [p,q]=pts2[idx+1];
    dot(ctx,mix(x,p,j-idx),mix(y,q,j-idx),4,'#fff7dd');
  }
  function project(ctx,w,h,t,id){
    const base=id==='hokav'?'#132437':id==='matopt'?'#d6e0e5':'#541f23';
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    const unit=min(w/495,h/440);
    ctx.scale(unit,unit);
    ctx.lineJoin='round';
    const render={hokav:documents,matopt:surface,hospital:capacity}[id];
    render(ctx,t);
  }
  const canvases=[...document.querySelectorAll('canvas')].map(el=>({
    el, ctx:el.getContext('2d'), id:el.dataset.art,
    inView:false,w:0,h:0,ratio:1
  })).filter(item=>item.ctx);
  const byElement=new Map(canvases.map(item=>[item.el,item]));
  const viz=new IntersectionObserver(events=>{
    for(const ev of events)byElement.get(ev.target).inView=ev.isIntersecting;
    wake();
  });
  const resize=new ResizeObserver(events=>{
    for(const ev of events){
      const o=byElement.get(ev.target), {width:w,height:h}=ev.contentRect;
      o.w=w;o.h=h;o.ratio=min(2,window.devicePixelRatio || 1);
      o.el.width=Math.round(w*o.ratio);
      o.el.height=Math.round(h*o.ratio);
    }
    wake();
  });
  function wake(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(document.hidden)return;
    const looping=moving();
    if(looping && now-last<1000/35){wake();return;}
    if(looping)time+=min(60,now-last)/1000;
    last=now;
    let active=false;
    for(const {el,ctx,id,inView,w,h,ratio} of canvases){
      if(!inView || !w || !h || el.style.visibility==='hidden')continue;
      if(el.parentElement.classList.contains('exhibit') && getComputedStyle(el).visibility==='hidden')continue;
      if(document.querySelector('dialog[open]')&&!el.closest('dialog'))continue;
      if(!id && portrait.classList.contains('flat'))continue;
      active=true;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,w,h);
      if(id)project(ctx,w,h,time,id);
      else ribbon(ctx,w,h,time);
    }
    if(looping && active)wake();
  }
  // Use motion only on the two outside paper strips. The face remains stationary.
  if(gs){
    const outer=parts.filter((p,i)=>i===0||i===4);
    const glide=outer.map(part=>gs.quickTo(part,'y',{duration:.87,ease:'power3.out'}));
    photoButton.addEventListener('pointermove',event=>{
      if(full||portraitTimeline?.isActive()||!moving()||event.pointerType==='touch')return;
      const r=portrait.getBoundingClientRect();
      const offset=30*((event.clientY-r.top)/r.height-.5);
      glide[0](offset);glide[1](-offset);
    });
    photoButton.addEventListener('pointerleave',()=>{if(!full && !portraitTimeline?.isActive())glide.forEach(fn=>fn(0));});
  }
  for(const item of canvases){viz.observe(item.el);resize.observe(item.el);}
  document.addEventListener('scenechange',wake);
  document.addEventListener('visibilitychange',wake);
  document.querySelectorAll('dialog').forEach(el=>{
    new MutationObserver(wake).observe(el,{attributes:true,attributeFilter:['open']});
  });
  adjustMotion();
})();
