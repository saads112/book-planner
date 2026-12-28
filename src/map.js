'use strict';
const SHADES=['#b9c98f','#8fae83','#e0c27a','#d9a273','#c9b7a0','#f2f2ec','#c88f8f','#a99bc4'];
function line(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();}
function curve(c,p,closed){c.beginPath();if(p.length<3){p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));return;}
  const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(closed){const s=m(p[p.length-1],p[0]);c.moveTo(...s);p.forEach((q,i)=>c.quadraticCurveTo(...q,...m(q,p[(i+1)%p.length])));c.closePath();}
  else{c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(...p[i],...m(p[i],p[i+1]));c.lineTo(...p[p.length-1]);}}
function simplify(p,e){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
  while(st.length){const [a,b]=st.pop();let md=0,mi=0;for(let i=a+1;i<b;i++){const d=segd(p[i],p[a],p[b]);if(d>md){md=d;mi=i;}}if(md>e){keep[mi]=1;st.push([a,mi],[mi,b]);}}
  return p.filter((_,i)=>keep[i]);}
function segd(q,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy);}
const LINES={river:['River'],road:['Road'],border:['Border'],pen:['Pen']};
function strokeLine(c,o){c.save();c.lineJoin=c.lineCap='round';const w=o.w||1;
  if(o.t==='river'){c.strokeStyle='#4d8b96';c.lineWidth=4*w;}else if(o.t==='road'){c.strokeStyle='#7a5a3a';c.lineWidth=2.6*w;c.setLineDash([9*w,6*w]);}
  else if(o.t==='border'){c.strokeStyle='#a5281f';c.lineWidth=2.6*w;c.setLineDash([1,7*w]);}else{c.strokeStyle=INK;c.lineWidth=2*w;}
  curve(c,o.p);c.stroke();c.restore();}
// a place's name shrinks along with a small icon, and can be made bigger or smaller by itself
const autoName=o=>17*Math.min(1,o.s/.5),nameSize=o=>autoName(o)*(o.ns||1);
const SMIN=.08,SMAX=2.5,toSize=x=>SMIN*(SMAX/SMIN)**(x/100),fromSize=v=>100*Math.log(v/SMIN)/Math.log(SMAX/SMIN),pct=v=>Math.max(1,Math.round(v*100))+'%';
const labFont=o=>`${o.sea?'italic ':''}600 ${o.size||26}px Alegreya, Georgia, serif`;
function label(c,o){c.save();c.font=labFont(o);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=o.sea?'#a9c8c9cc':'#f3ebd2dd';c.lineWidth=Math.min(5,(o.size||26)*.3);c.strokeText(o.text,o.x,o.y);c.fillStyle=o.sea?'#1f4a53':INK;c.fillText(o.text,o.x,o.y);c.restore();}
function layer(w,hh){const c=document.createElement('canvas');c.width=w;c.height=hh;return c;}
// Coastline: land and water shapes merge into one mask, so overlapping shapes join up cleanly.
/* a picture of the person's own map, kept in the database; the picture itself is never changed */
const PICS={};
function loadPic(id){return PICS[id]||(PICS[id]=(async()=>{const r=await disk.picture(id);if(!r)return null;const i=new Image();i.src=URL.createObjectURL(new Blob([r.bytes],{type:r.mime}));await i.decode();PICS[id].img=i;return i;})().catch(()=>null));}
const picOf=(bg,...modes)=>bg&&modes.includes(bg.mode)&&PICS[bg.pic]&&PICS[bg.pic].img||null;
const picBox=bg=>[-bg.w/2,-bg.h/2,bg.w/2,bg.h/2];
function putPic(c,img,bg){c.drawImage(img,-bg.w/2,-bg.h/2,bg.w,bg.h);}
function readPicture(f){return createImageBitmap(f).then(async b=>{const k=Math.min(1,5000/Math.max(b.width,b.height)),c=layer(Math.max(1,Math.round(b.width*k)),Math.max(1,Math.round(b.height*k)));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const q=await new Promise(r=>c.toBlob(r,'image/webp',.94)),s=await disk.addPicture(q.type,await q.arrayBuffer());if(s.error)throw Error(s.error);const z=1500/Math.max(c.width,c.height);return {pic:s.id,w:Math.round(c.width*z),h:Math.round(c.height*z),mode:'map'};});}
function drawPicBase(ctx,objs,v,w,hh,img,bg){
  const mk=()=>{const m=layer(w,hh),c=m.getContext('2d');c.setTransform(v.z,0,0,v.z,v.x,v.y);c.lineJoin=c.lineCap='round';return [m,c];},[pm,p]=mk(),[lm,l]=mk();let land=false;putPic(p,img,bg);
  for(const o of objs){if(o.t==='land'){land=true;l.fillStyle=LAND;curve(l,o.p,1);l.fill();}
    else if(o.t==='water')for(const c of [p,l]){c.globalCompositeOperation='destination-out';curve(c,o.p,1);c.fill();c.globalCompositeOperation='source-over';}
    else if(o.t==='cover')for(const c of [p,l]){c.globalCompositeOperation='source-atop';c.strokeStyle=c.fillStyle=o.c;c.lineWidth=o.w;if(o.p.length<2){c.beginPath();c.arc(...o.p[0],o.w/2,0,7);c.fill();}else{curve(c,o.p);c.stroke();}c.globalCompositeOperation='source-over';}}
  for(const o of objs)if(o.t==='shade')for(const c of [p,l]){c.globalCompositeOperation='source-atop';c.globalAlpha=.5;c.fillStyle=o.c;curve(c,o.p,1);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  const ink=src=>{const q=layer(w,hh),d=q.getContext('2d');for(let i=0;i<12;i++)d.drawImage(src,Math.cos(i/12*6.2832)*2*v.z,Math.sin(i/12*6.2832)*2*v.z);d.globalCompositeOperation='source-in';d.fillStyle=INK;d.fillRect(0,0,w,hh);ctx.drawImage(q,0,0);ctx.drawImage(src,0,0);};
  ink(pm);if(land)ink(lm);}
function drawBase(ctx,objs,v,w,hh,bg){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#a9c8c9';ctx.fillRect(0,0,w,hh);
  const own=picOf(bg,'map');if(own)return drawPicBase(ctx,objs,v,w,hh,own,bg);
  if(!objs.some(o=>o.t==='land'))return;
  const m=layer(w,hh),c=m.getContext('2d');c.setTransform(v.z,0,0,v.z,v.x,v.y);
  for(const o of objs)if(o.t==='land'||o.t==='water'){c.globalCompositeOperation=o.t==='land'?'source-over':'destination-out';c.fillStyle=LAND;curve(c,o.p,1);c.fill();}
  c.globalCompositeOperation='source-atop';
  for(const o of objs)if(o.t==='shade'){c.globalAlpha=.75;c.fillStyle=o.c;curve(c,o.p,1);c.fill();c.globalAlpha=1;}
  // the soft sea lines are drawn small and scaled up, only the ink coast needs full detail
  const f=Math.min(1,900/Math.max(w,hh)),z=v.z,sm=layer(Math.ceil(w*f),Math.ceil(hh*f));sm.getContext('2d').drawImage(m,0,0,sm.width,sm.height);
  const ring=(src,r,col,n)=>{const q=layer(src.width,src.height),d=q.getContext('2d');for(let i=0;i<n;i++)d.drawImage(src,Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r);
    d.globalCompositeOperation='source-in';d.fillStyle=col;d.fillRect(0,0,q.width,q.height);ctx.drawImage(q,0,0,w,hh);};
  ring(sm,17*z*f,'#8fb5b8',24);ring(sm,15.2*z*f,'#a9c8c9',24);ring(sm,10.5*z*f,'#7fa9ae',18);ring(sm,8.6*z*f,'#a9c8c9',18);ring(m,2*z,INK,12);ctx.drawImage(m,0,0);
}
function drawTop(ctx,objs,v){ctx.setTransform(v.z,0,0,v.z,v.x,v.y);
  for(const t of ['river','border','road'])for(const o of objs)if(o.t===t)strokeLine(ctx,o);
  objs.filter(o=>o.t==='stamp').sort((a,b)=>a.y-b.y).forEach(o=>stamp(ctx,o));
  for(const o of objs)if(o.t==='pen')strokeLine(ctx,o);
  for(const o of objs){if(o.t==='stamp'&&o.name){const z=nameSize(o);label(ctx,{text:o.name,x:o.x,y:o.y+28*o.s+(z-autoName(o))/2,size:z});}if(o.t==='label')label(ctx,o);}}
function bounds(objs){let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=(x,y,r)=>{a=Math.min(a,x-r);b=Math.min(b,y-r);c=Math.max(c,x+r);d=Math.max(d,y+r);};
  objs.forEach(o=>o.p?o.p.forEach(q=>add(q[0],q[1],10)):o.t==='label'?(add(o.x-o.text.length*o.size*.27,o.y,Math.min(20,o.size*.8)),add(o.x+o.text.length*o.size*.27,o.y,Math.min(20,o.size*.8))):add(o.x,o.y,40*o.s));
  return a>c?[-500,-300,500,300]:[a,b,c,d];}
const withPic=(objs,bg,any)=>bg&&(any?bg.mode!=='off':bg.mode==='map')?[...objs,{t:'pic',p:[picBox(bg).slice(0,2),picBox(bg).slice(2)]}]:objs;
function exportPNG(objs,M,bg,max,F){const [a,b,c,d]=bounds([...withPic(objs,bg),...(M?M.who.map(w=>({t:'who',x:w.x,y:w.y,s:3})):[])]),pad=picOf(bg,'map')?14:60,W=c-a+pad*2,H=d-b+pad*2,z=Math.min((max||(bg?4200:2800))/Math.max(W,H),max?8:4);const cv=layer(Math.round(W*z),Math.round(H*z));
  const v={x:(pad-a)*z,y:(pad-b)*z,z},ctx=cv.getContext('2d'),fk=Math.max(1,Math.max(cv.width,cv.height)/1400);drawBase(ctx,F?objs.filter(o=>o.t!=='shade'):objs,v,cv.width,cv.height,bg);if(F){const s=Math.min(1,2400/Math.max(cv.width,cv.height)),q=layer(Math.round(cv.width*s),Math.round(cv.height*s));drawFaith(q.getContext('2d'),F,{x:v.x*s,y:v.y*s,z:v.z*s},q.width,q.height,fk*s);ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingQuality='high';ctx.drawImage(q,0,0,cv.width,cv.height);}drawTop(ctx,objs,v);if(F)faithLegend(ctx,F,cv.width,cv.height,fk);if(M)drawWho(ctx,M,v,z*(M.tok||1));return cv.toDataURL('image/png');}

let mapTool='land',mapSize=1,mapShade=SHADES[0];const views={},undos={};
let mapKeys=null,mapUndo=null;
const undoClear=()=>{for(const k in undos)delete undos[k];};
function mapView(root){
  const M=by(B.maps,sel.map)||B.maps[0];sel.map=M.id;
  const U=undos[M.id]=undos[M.id]||{u:[],r:[]};M.who=M.who||[];M.faith=M.faith||[];const state=()=>JSON.stringify({o:M.objs,w:M.who,b:M.bg,f:M.faith});let placing=null,whoPick=null,grab=null,ghost=null;let snap=state(),picked=null,draft=null,mode=null,last=null,rev=0,baseKey='',base=null,moved=false;
  let v=views[M.id];const cv=h('canvas'),ctx=cv.getContext('2d'),dpr=Math.max(1,window.devicePixelRatio||1);
  const stage=h('div.stage'),tip=h('div.tip'),prop=h('div'),tools=h('div.tools');
  const TIPS={select:'Click anything to select it, then drag to move it.',hand:'Drag to move around the map. The mouse wheel zooms.',erase:'Click or drag over things to remove them.',
    land:'Draw the outline of your land. Shapes that overlap join together.',water:'Draw over land to cut out a lake, bay or strait.',shade:'Draw around an area to color it as a kingdom or region.',
    river:'Draw a river.',road:'Draw a road.',border:'Draw a border.',pen:'Draw freely.',label:'Click where the name should go.',cover:'Drag over anything on your picture to paint it out. It uses the color where you start.'};
  const commit=()=>{const n=state();if(n===snap)return;U.u.push(snap);if(U.u.length>80)U.u.shift();U.r=[];snap=n;rev++;touch();bar();draw();};
  const restore=(from,to)=>{if(!from.length)return;to.push(snap);snap=from.pop();const z=JSON.parse(snap);M.objs=z.o;M.who=z.w;M.faith=z.f||[];faithLast=null;const wasBg=JSON.stringify(M.bg);if(z.b)M.bg=z.b;else delete M.bg;if(JSON.stringify(M.bg)!==wasBg){touch();main();return;}picked=null;rev++;touch();bar();props();wp();draw();};
  const undo=()=>restore(U.u,U.r),redo=()=>restore(U.r,U.u);
  let q=0;const draw=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;paint();});};
  function paint(){if(!v||!cv.width)return;const dv={x:v.x*dpr,y:v.y*dpr,z:v.z*dpr};const key=[rev,faithOn,dv.x,dv.y,dv.z,cv.width,cv.height].join();
    if(key!==baseKey){base=base&&base.width===cv.width&&base.height===cv.height?base:layer(cv.width,cv.height);drawBase(base.getContext('2d'),faithOn?M.objs.filter(o=>o.t!=='shade'):M.objs,dv,cv.width,cv.height,M.bg);const g=picOf(M.bg,'trace');if(g){const c=base.getContext('2d');c.setTransform(dv.z,0,0,dv.z,dv.x,dv.y);c.globalAlpha=.55;putPic(c,g,M.bg);c.globalAlpha=1;}if(faithOn)drawFaith(base.getContext('2d'),M,dv,cv.width,cv.height,dpr);baseKey=key;}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);drawTop(ctx,M.objs,dv);
    if(faithOn&&faithTool==='region'){ctx.strokeStyle=INK;ctx.lineWidth=2/v.z;ctx.setLineDash([7/v.z,5/v.z]);for(const o of M.objs)if(o.t==='shade'){curve(ctx,o.p,1);ctx.stroke();}ctx.setLineDash([]);}
    if(draft){if(LINES[draft.t])strokeLine(ctx,draft);else if(draft.t==='cover'){ctx.strokeStyle=draft.c;ctx.lineWidth=draft.w;ctx.lineJoin=ctx.lineCap='round';curve(ctx,draft.p.length<2?[draft.p[0],[draft.p[0][0]+.1,draft.p[0][1]]]:draft.p);ctx.stroke();}else{ctx.globalAlpha=.6;ctx.fillStyle=draft.t==='land'?LAND:draft.t==='water'?'#8fb5b8':draft.c;curve(ctx,draft.p,1);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=INK;ctx.lineWidth=1.5/v.z;ctx.stroke();}}
    if(picked){const [a,b,c,d]=bounds([picked]);ctx.strokeStyle='#a2342c';ctx.lineWidth=1.5/v.z;ctx.setLineDash([6/v.z,4/v.z]);ctx.strokeRect(a,b,c-a,d-b);ctx.setLineDash([]);}
    if(whoOn)drawWho(ctx,M,dv,dpr*(M.tok||1),whoPick);if(ghost&&!mode&&STAMPS[mapTool]&&!placing){ctx.setTransform(dv.z,0,0,dv.z,dv.x,dv.y);ctx.globalAlpha=.55;stamp(ctx,{k:mapTool,x:ghost[0],y:ghost[1],s:mapSize,r:.5});ctx.globalAlpha=1;}}
  function hit(p,base){const r=7/v.z;const o=M.objs;
    const lab=[...o].reverse().find(x=>{if(x.t!=='label')return;ctx.font=labFont(x);return Math.abs(p[0]-x.x)<ctx.measureText(x.text).width/2+Math.min(4,r)&&Math.abs(p[1]-x.y)<Math.max(x.size*.6,r);});if(lab)return lab;
    const st=o.filter(x=>x.t==='stamp'&&Math.abs(p[0]-x.x)<Math.max(20*x.s,r)&&Math.abs(p[1]-x.y)<Math.max(18*x.s,r)).sort((a,b)=>b.y-a.y)[0];if(st)return st;
    const ln=[...o].reverse().find(x=>LINES[x.t]&&(x.p.length<2?Math.hypot(p[0]-x.p[0][0],p[1]-x.p[0][1])<r:x.p.some((q,i)=>i&&segd(p,x.p[i-1],q)<r+2)));if(ln||!base)return ln;
    const inside=x=>{curve(ctx,x.p,1);ctx.save();ctx.setTransform(1,0,0,1,0,0);const y=ctx.isPointInPath(p[0],p[1]);ctx.restore();return y;};
    const area=t=>{ctx.setTransform(1,0,0,1,0,0);return [...o].reverse().find(x=>t.includes(x.t)&&inside(x));};
    return area(['shade'])||[...o].reverse().find(x=>x.t==='cover'&&M.bg&&M.bg.mode==='map'&&x.p.some((q,i)=>segd(p,x.p[Math.max(0,i-1)],q)<x.w/2))||area(['water','land']);}
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left-v.x)/v.z,(e.clientY-r.top-v.y)/v.z];};
  const rnd=p=>p.map(n=>Math.round(n*10)/10);
  const put=(p)=>{const o={t:'stamp',k:mapTool,x:rnd(p)[0],y:rnd(p)[1],s:mapSize*(STAMPS[mapTool][1]?.9+Math.random()*.25:1),r:Math.random()};M.objs.push(o);last=p;draw();return o;};
  cv.addEventListener('pointermove',e=>{if(!STAMPS[mapTool]){ghost=null;return;}ghost=pos(e);if(!mode)draw();});cv.addEventListener('pointerleave',()=>{if(ghost){ghost=null;draw();}});
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}if(document.activeElement)document.activeElement.blur();const p=pos(e);last=p;moved=false;
    if(placing&&e.button===0){setStop(placing,Math.round(p[0]),Math.round(p[1]));whoPick=placing;placing=null;setTool('select');commit();wp();return;}
    if(e.button>0||mapTool==='hand'){mode='pan';last=[e.clientX,e.clientY];return;}
    if(faithOn){faithDown(e,p);return;}
    if(whoOn&&mapTool==='select'){const t=tokenAt(e);whoPick=t?t.p.id:null;wp();if(t){picked=null;props();mode='who';grab=[t.w.x-p[0],t.w.y-p[1]];draw();return;}}
    if(mapTool==='select'){picked=hit(p,1)||null;mode=picked?'move':'pan';if(!picked)last=[e.clientX,e.clientY];props();draw();return;}
    if(mapTool==='erase'){mode='erase';const o=hit(p,1);if(o){M.objs.splice(M.objs.indexOf(o),1);rev++;draw();}return;}
    if(mapTool==='label'){mode=null;askText('What is this place called?','','Add name',t=>{const o={t:'label',text:t,x:Math.round(p[0]),y:Math.round(p[1]),size:Math.max(2,Math.round(340*mapSize)/10)};M.objs.push(o);commit();setTool('select');picked=o;props();draw();});return;}
    if(STAMPS[mapTool]){const o=put(p);mode=STAMPS[mapTool][1]?'paint':null;if(!mode){commit();picked=o;props(true);draw();}return;}
    mode='draw';draft={t:mapTool,p:[rnd(p)]};if(mapTool==='shade')draft.c=mapShade;if(mapTool==='cover'){draft.c=colorAt(p);draft.w=Math.max(2,Math.round(34*mapSize));}if(LINES[mapTool])draft.w=mapSize;draw();});
  cv.addEventListener('pointermove',e=>{if(!mode)return;const p=pos(e);
    if(mode==='pan'){v.x+=e.clientX-last[0];v.y+=e.clientY-last[1];last=[e.clientX,e.clientY];draw();}
    else if(mode==='move'){const d=[p[0]-last[0],p[1]-last[1]];if(!moved&&Math.hypot(...d)*v.z<4)return;moved=true;last=p;if(picked.p)picked.p=picked.p.map(q=>rnd([q[0]+d[0],q[1]+d[1]]));else{picked.x+=d[0];picked.y+=d[1];}if(['land','water','shade','cover'].includes(picked.t))rev++;draw();}
    else if(mode==='who'){if(!moved&&Math.hypot(p[0]-last[0],p[1]-last[1])*v.z<4)return;moved=true;setStop(whoPick,Math.round(p[0]+grab[0]),Math.round(p[1]+grab[1]));draw();}
    else if(mode==='erase'){const o=hit(p,0);if(o){M.objs.splice(M.objs.indexOf(o),1);draw();}}
    else if(mode==='paint'){const gap=({mountain:34,hill:34,dune:34}[mapTool]||24)*mapSize;if(Math.hypot(p[0]-last[0],p[1]-last[1])>gap)put(p);}
    else if(mode==='draw'||mode==='fdraw'){for(const c of (e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])){const q=rnd(pos(c)),l=draft.p[draft.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])*v.z>2)draft.p.push(q);}draw();}});
  const end=()=>{if(mode==='fdraw'){const d=draft;draft=null;mode=null;d.p=simplify(d.p,.8/v.z);if(d.p.length>2)putArea({p:[d.p],smooth:true});else draw();return;}
    if(mode==='draw'&&draft){const d=draft;draft=null;d.p=simplify(d.p,.8/v.z);if(d.p.length>(d.t==='cover'?0:LINES[d.t]?1:2))M.objs.push(d);}
    if(['draw','paint','move','erase','who'].includes(mode))commit();if(mode==='who')wp();mode=null;draw();};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('contextmenu',e=>e.preventDefault());
  const zoom=(f,x,y)=>{const n=Math.max(.15,Math.min(24,v.z*f));f=n/v.z;v.x=x-(x-v.x)*f;v.y=y-(y-v.y)*f;v.z=n;draw();};
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  const fit=()=>{const [a,b,c,d]=bounds([...withPic(M.objs,M.bg,1),...(whoOn?M.who.map(w=>({t:'who',x:w.x,y:w.y,s:1})):[])]),w=stage.clientWidth,H=stage.clientHeight,z=Math.min(w/(c-a+90),H/(d-b+90),2);v=views[M.id]={z,x:w/2-(a+c)/2*z,y:H/2-(b+d)/2*z};draw();};
  // moving someone in a later chapter adds a stop there and leaves the earlier ones alone
  function setStop(id,x,y){let w=M.who.find(w=>w.char===id&&(w.ch||null)===(whoCh||null));if(!w){w={char:id,ch:whoCh||null};M.who.push(w);}w.x=x;w.y=y;}
  function tokenAt(e){const k=dpr*(M.tok||1),r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*dpr,y=(e.clientY-r.top)*dpr;return [...whoTokens(M,{x:v.x*dpr,y:v.y*dpr,z:v.z*dpr},k)].reverse().find(t=>x>t.x-17*k&&x<t.x+(24+nm(t.p,'Unnamed').length*8)*k&&Math.abs(y-t.y)<17*k);}
  const wpanel=whoOn||faithOn?h('div.whop'):null;
  /* religions */
  const faithCur=()=>by(B.faiths,sel.faith)||B.faiths[0];
  function putArea(a){const f=faithCur();M.faith.push({id:uid(),f:f.id,...a});commit();fp();return M.faith[M.faith.length-1];}
  function faithDown(e,p){const f=faithCur();picked=null;
    if(faithTool==='hand'){mode='pan';last=[e.clientX,e.clientY];return;}mode=null;if(!f){toast('Add a religion first.');return;}
    if(faithTool==='draw'){mode='fdraw';draft={t:'fdraw',c:f.color,p:[rnd(p)]};draw();return;}
    if(faithTool==='off'){const l=[...M.faith].reverse().filter(a=>inArea(ctx,a,p)&&!(by(B.faiths,a.f)||{}).hide),a=l.find(a=>a.f===f.id)||l[0];if(!a){toast('No religion here to take off.');return;}M.faith=M.faith.filter(x=>x!==a);faithLast=null;commit();fp();toast(`${nm(by(B.faiths,a.f),'That religion')} taken off here.`,'Undo',()=>{if(view==='map'&&sel.map===M.id)mapUndo();});return;}
    f.hide=false;const same=[...M.faith].reverse().find(a=>a.f===f.id&&a.seed&&inArea(ctx,a,p));
    if(faithTool==='region'){const s=[...M.objs].reverse().find(o=>o.t==='shade'&&inArea(ctx,{p:[o.p],smooth:true},p));if(!s){toast('There is no region here. Draw one with the Region tool first, or use “Draw an area”.');return;}const k=JSON.stringify(s.p);if(M.faith.some(a=>a.f===f.id&&JSON.stringify(a.p[0])===k)){toast(`${nm(f,'This religion')} is already here.`);return;}faithLast=null;putArea({p:[s.p.map(q=>[...q])],smooth:true});return;}
    if(same){faithLast=same.id;fp();toast(`${nm(f,'This religion')} is already here.`);return;}
    const r=landFill(M,p);if(r.why){toast(r.why);return;}const nw={p:r.p};M.faith=M.faith.filter(a=>!(a.f===f.id&&a.seed&&inArea(ctx,nw,a.seed)));faithLast=putArea({p:r.p,seed:rnd(p),reach:40}).id;fp();if(r.sea)toast('That filled a very big area. If it ran into the sea, lower the slider on the right.','Undo',()=>{if(view==='map'&&sel.map===M.id)mapUndo();});}
  function ftip(){if(!faithOn)return;const f=faithCur(),n=f?nm(f,'this religion'):'';tip.textContent=!f?'Add a religion to start.':{land:`Click a landmass to fill it with ${n}.`,region:`Click a colored region to fill it with ${n}.`,draw:`Draw around the area where ${n} is followed.`,off:'Click an area to take its religion off.',hand:'Drag to move around the map. The mouse wheel zooms.'}[faithTool];cv.style.cursor=faithTool==='hand'?'grab':'crosshair';}
  function fp(){if(!wpanel||!faithOn)return;const f=faithCur(),pic=picOf(M.bg,'map'),la=M.faith.find(a=>a.id===faithLast&&f&&a.f===f.id&&a.seed),add=()=>askText('What is this religion called?','','Add religion',t=>{const x=newFaith(t);B.faiths.push(x);sel.faith=x.id;if(faithTool==='hand'||faithTool==='off')faithTool='land';faithLast=null;touch();fp();});
    const kids=[h('h2',null,'Religions')];
    if(!B.faiths.length)kids.push(h('p.hint',null,'Add a religion, then click your land to show where it is followed.'));
    else kids.push(h('div.fls',null,B.faiths.map(x=>h('div.fr',{class:x===f?'on':''},h('button.fpk',{'aria-pressed':String(x===f),onclick:()=>{sel.faith=x.id;faithLast=null;fp();}},h('span.fdot',{style:'background:'+x.color}),h('span',null,h('b',null,nm(x,'Unnamed religion')),h('small',null,areasOf(M,x).length?countOf(areasOf(M,x).length):'Not on this map'))),h('button.link',{'aria-label':(x.hide?'Show ':'Hide ')+nm(x,'Unnamed religion'),onclick:()=>{x.hide=!x.hide;touch();rev++;fp();draw();}},x.hide?'Show':'Hide')))));
    kids.push(h('button.btn',{class:B.faiths.length?'':'go',style:'margin:10px 0 16px',onclick:add},'Add religion'));
    if(f){kids.push(h('div.lab',null,`Place ${nm(f,'this religion')}`),h('div.ftl',null,[['land','Fill a landmass'],['region','Fill a region'],['draw','Draw an area'],['off','Take off'],['hand','Move view']].map(([k,t])=>h('button.tool',{class:faithTool===k?'on':'','aria-pressed':String(faithTool===k),onclick:()=>{faithTool=k;fp();}},t))));
      if(la&&pic)kids.push(h('label.f',{style:'margin-top:14px'},h('span',null,'How far the last fill spreads'),h('input',{type:'range',min:0,max:100,step:2,value:la.reach,'aria-label':'How far the last fill spreads',oninput:e=>{const r=landFill(M,la.seed,+e.target.value);if(r.p){la.p=r.p;la.reach=+e.target.value;rev++;draw();}},onchange:commit})),h('p.hint',{style:'margin:0 0 8px'},'Lower it if the color runs into the sea. Raise it if it stops too early.'));
      if(M.faith.length)kids.push(h('label.f',{style:'margin-top:14px'},h('span',null,'How strong the colors are'),h('input',{type:'range',min:.2,max:.95,step:.05,value:M.faithOp||.6,'aria-label':'How strong the colors are',oninput:e=>{M.faithOp=+e.target.value;touch();rev++;draw();}})));
      kids.push(h('button.link',{style:'padding:0;text-decoration:underline',onclick:()=>go('religion','faith',f.id)},`Open ${nm(f,'its')} page`));}
    const top=wpanel.scrollTop;wpanel.replaceChildren(...kids);wpanel.scrollTop=top;ftip();}
  function wp(){if(faithOn){fp();return;}if(!wpanel)return;const cs=chapters();if(cs.length&&!by(cs,whoCh))whoCh=cs[0].id;if(!cs.length)whoCh=null;const i=cs.findIndex(c=>c.id===whoCh),cur=cs[i],to=k=>{whoCh=cs[k].id;placing=null;setTool(mapTool);wp();draw();};
    const cs2=h('select.in',{'aria-label':'Chapter',onchange:e=>to(cs.findIndex(c=>c.id===e.target.value))},cs.map(c=>h('option',{value:c.id},chName(c))));cs2.value=whoCh||'';
    const kids=[h('h2',null,'Where is everyone')];
    if(cs.length)kids.push(h('div.chstep',null,h('button.btn',{'aria-label':'Previous chapter',disabled:i<1,onclick:()=>to(i-1)},'◀'),cs2,h('button.btn',{'aria-label':'Next chapter',disabled:i>=cs.length-1,onclick:()=>to(i+1)},'▶')),
      h('label.f',{style:'margin-bottom:8px'},h('input',{type:'checkbox',checked:whoPath,onchange:e=>{whoPath=e.target.checked;draw();}}),' Show the routes they took'),h('label.f',{style:'margin-bottom:10px'},h('span',null,'Size of the characters'),h('input',{type:'range',min:.35,max:1.6,step:.05,value:M.tok||1,'aria-label':'Size of the characters',oninput:e=>{M.tok=+e.target.value;touch();draw();}})));
    if(!B.characters.length)kids.push(h('p.hint',null,'Add characters first, then you can put them on the map.'),h('button.btn',{onclick:()=>go('characters')},'Go to characters'));
    B.characters.forEach(c=>{const w=whoAt(M,c.id),all=stops(M,c.id),here=w&&(w.ch||null)===(whoCh||null),inCh=!cur||why(c,cur),name=nm(c,'Unnamed');
      const st=placing===c.id?'Click the map where they are':!w?(all.length?'First placed in chapter '+whoNum(all[0]):'Not on this map'):here?(cs.length?'Placed in this chapter':'On the map'):'Last placed '+(w.ch?'in chapter '+chNum(w.ch):'at the start');
      kids.push(h('div.wr',{class:whoPick===c.id||placing===c.id?'on':''},h('span.tok',{style:'background:'+colorOf(c)},initials(c.name)),h('div',null,h('b',null,name),h('small',null,st,cur&&!inCh&&h('span',null,'. Not in this chapter')),
        w&&h('button.btn',{onclick:()=>{whoPick=c.id;v.x=stage.clientWidth/2-w.x*v.z;v.y=stage.clientHeight/2-w.y*v.z;wp();draw();}},'Find'),
        placing===c.id?h('button.btn',{onclick:()=>{placing=null;setTool('select');wp();}},'Cancel'):h('button.btn',{'aria-label':(w?'Move ':'Place ')+name,onclick:()=>{placing=c.id;whoPick=c.id;picked=null;setTool('select');wp();}},w?'Move':'Place'),
        here&&h('button.btn',{'aria-label':'Remove '+name,onclick:()=>{M.who=M.who.filter(x=>x!==w);commit();wp();}},'Remove'))));});
    if(B.characters.length)kids.push(h('p.hint',{style:'margin:12px 4px'},cs.length?'Drag someone to move them. They stay where you leave them until you move them in a later chapter.':'Drag someone to move them.'),isD()?'':h('button.link',{onclick:()=>go('everyone')},'See every chapter at once'));
    const top=wpanel.scrollTop;wpanel.replaceChildren(...kids);wpanel.scrollTop=top;}
  function setTool(t){mapTool=t;if(t!=='select')placing=null;if(t!=='select')picked=null;tools.querySelectorAll('.tool').forEach(b=>{b.classList.toggle('on',b.dataset.t===t);b.setAttribute('aria-pressed',String(b.dataset.t===t));});
    tip.textContent=TIPS[t]||(STAMPS[t][1]?'Click to place one, or drag to place many.':'Click to place it, then type its name.');if(placing){const c=by(B.characters,placing);tip.textContent=`Click where ${nm(c,'they')} is${whoCh?' in chapter '+chNum(whoCh):''}.`;}cv.style.cursor=placing?'crosshair':t==='hand'?'grab':t==='select'?'default':'crosshair';sw.style.display=t==='shade'?'':'none';props();ftip();draw();}
  const tb=(t,n)=>{const b=h('button.tool',{'data-t':t,onclick:()=>setTool(t)});if(STAMPS[t]){const c=h('canvas',{width:112,height:96}),x=c.getContext('2d');x.setTransform(2.05,0,0,2.05,56,53);stamp(x,{k:t,x:0,y:2,s:1,r:.5});b.append(c);}b.append(n);return b;};
  const colors=(get,set)=>{const d=h('div.sw',null,SHADES.map((c,i)=>h('button',{style:'background:'+c,'aria-label':'Color '+(i+1),class:get()===c?'on':'',onclick:e=>{set(c);[...d.children].forEach(x=>x.classList.toggle('on',x===e.currentTarget));}})));return d;};
  const sizeSay=h('span',{style:'font-weight:400;color:var(--mute)'},pct(mapSize));
  const scaleAll=f=>{M.objs.forEach(o=>{if(o.t==='stamp')o.s=Math.max(.03,Math.min(6,o.s*f));else if(o.t==='label')o.size=Math.max(1,Math.min(200,o.size*f));else if(LINES[o.t])o.w=Math.max(.03,Math.min(6,(o.w||1)*f));});commit();props();toast('Everything on the map is resized.','Undo',()=>{if(view==='map'&&sel.map===M.id)mapUndo();});};
  const allb=h('button.btn.sm',{style:'margin-top:8px','aria-haspopup':'true',onclick:()=>pop(allb,[h('p.poph',null,'Icons, names and lines on this map'),...[['Half the size',.5],['A little smaller',.8],['A little bigger',1.25],['Twice the size',2]].map(([t,f])=>h('button',{onclick:()=>scaleAll(f)},t))])},'Resize all');
  const sw=h('div',{style:'margin-top:8px'},colors(()=>mapShade,c=>mapShade=c));
  tools.append(h('div.tg',null,tb('select','Select'),tb('hand','Move view'),tb('erase','Erase'),tb('label','Name')),h('h3',null,'Land and sea'),h('div.tg',null,tb('land','Land'),tb('water','Water'),tb('shade','Region'),tb('river','River'),M.bg&&M.bg.mode==='map'?tb('cover','Paint out'):null),sw,
    h('h3',null,'Lines'),h('div.tg',null,tb('road','Road'),tb('border','Border'),tb('pen','Pen')),
    h('h3',null,'Size ',sizeSay),h('input',{type:'range',min:0,max:100,step:1,value:fromSize(mapSize),'aria-label':'Size',oninput:e=>{mapSize=toSize(+e.target.value);sizeSay.textContent=pct(mapSize);}}),allb,
    h('h3',null,'Terrain'),h('div.tg',null,Object.keys(STAMPS).filter(k=>STAMPS[k][1]).map(k=>tb(k,STAMPS[k][0]))),h('h3',null,'Places'),h('div.tg',null,Object.keys(STAMPS).filter(k=>!STAMPS[k][1]&&!LEGENDS.includes(k)).map(k=>tb(k,STAMPS[k][0]))),h('h3',null,'Legends and lore'),h('div.tg',null,LEGENDS.map(k=>tb(k,STAMPS[k][0]))));
  const del=()=>{if(!picked)return;M.objs.splice(M.objs.indexOf(picked),1);picked=null;props();commit();};
  function props(focus){prop.replaceChildren();prop.className='';if(!picked)return;prop.className='prop';const o=picked;const kids=[];
    const head=o.t==='stamp'?STAMPS[o.k][0]:({land:'Land',water:'Water',shade:'Region',cover:'Painted out',label:'Name on the map'}[o.t]||LINES[o.t][0]);kids.push(h('h3',{style:'margin-bottom:8px'},head));
    const live=(k)=>e=>{o[k]=e.target.type==='range'?+e.target.value:e.target.value;draw();};
    if(o.t==='stamp')kids.push(h('label.f',null,h('span',null,'Name'),h('input.in',{value:o.name||'',id:'mapname',placeholder:'Optional',oninput:live('name'),onchange:commit,onkeydown:e=>{if(e.key==='Enter')e.target.blur();}})));
    if(o.t==='label')kids.push(h('label.f',null,h('span',null,'Text'),h('input.in',{value:o.text,oninput:live('text'),onchange:commit})),h('label.f',null,h('input',{type:'checkbox',checked:!!o.sea,onchange:e=>{o.sea=e.target.checked;commit();}}),' Sea or water name'));
    const sizer=(name,get,set)=>kids.push(h('label.f',null,h('span',null,name),h('input',{type:'range',min:0,max:100,step:.5,value:Math.max(0,Math.min(100,fromSize(get()))),oninput:e=>{set(toSize(+e.target.value));draw();},onchange:commit})));
    if(o.t==='stamp'){sizer('Size',()=>o.s,x=>o.s=x);sizer('Name size',()=>o.ns||1,x=>o.ns=x);}if(o.t==='label')sizer('Size',()=>o.size/34,x=>o.size=34*x);if(LINES[o.t])sizer('Thickness',()=>o.w||1,x=>o.w=x);if(o.t==='cover')sizer('Width',()=>o.w/34,x=>{o.w=34*x;rev++;});
    if(o.t==='cover')kids.push(h('label.f',null,h('span',null,'Color'),h('input',{type:'color',value:o.c,oninput:e=>{o.c=e.target.value;rev++;draw();},onchange:commit})));if(o.t==='shade')kids.push(h('div',{style:'margin-bottom:10px'},colors(()=>o.c,c=>{o.c=c;commit();})));
    kids.push(h('button.btn.sm',{onclick:del},'Delete'));prop.append(...kids);if(focus)requestAnimationFrame(()=>{const i=$('#mapname');i&&i.focus();});}
  // the color under the pointer, from a small patch so paper grain does not show
  const colorAt=p=>{const c=layer(1,1),x=c.getContext('2d',{willReadFrequently:true}),i=picOf(M.bg,'map');if(!i)return LAND;const k=i.naturalWidth/M.bg.w,s=Math.max(8,30*k),n=21;c.width=c.height=n;x.drawImage(i,(p[0]+M.bg.w/2)*k-s/2,(p[1]+M.bg.h/2)*k-s/2,s,s,0,0,n,n);const d=x.getImageData(0,0,n,n).data,l=[];for(let j=0;j<d.length;j+=4)if(d[j+3]>200)l.push([d[j]*.3+d[j+1]*.59+d[j+2]*.11,d[j],d[j+1],d[j+2]]);if(!l.length)return LAND;
    // the middle value of the patch is the paper, even when the pointer is on an ink line
    l.sort((a,b)=>a[0]-b[0]);const g=l.slice(Math.floor(l.length*.45),Math.ceil(l.length*.6)+1);return '#'+[1,2,3].map(q=>Math.round(g.reduce((t,y)=>t+y[q],0)/g.length).toString(16).padStart(2,'0')).join('');};
  if(mapTool==='cover'&&!(M.bg&&M.bg.mode==='map'))mapTool='select';
  if(M.bg)loadPic(M.bg.pic).then(i=>{if(!i&&M.bg)toast('The picture for this map could not be opened.');rev++;draw();});
  const usePic=async f=>{if(!f)return;let bg;tip.textContent='Opening your map…';try{bg=await readPicture(f);await loadPic(bg.pic);}catch(e){toast('That file could not be opened as a picture. Use a PNG or JPG. If your map is a PDF, save it as a picture first.');setTool(mapTool);return;}
    const here=()=>{const was=M.bg;M.bg=bg;if(was)bg.mode=was.mode==='off'?'map':was.mode;views[M.id]=null;commit();mapTool='select';main();toast('Your map is in. Draw, name places and paint things out right on top of it.');},
      fresh=()=>{const m={id:uid(),name:f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()||'My map',objs:[],who:[],bg};B.maps.push(m);sel.map=m.id;mapTool='select';touch();render();toast('Your map is in. Draw, name places and paint things out right on top of it.');};
    if(M.bg||!M.objs.length)return here();
    modal(close=>[h('h2',{style:'margin-bottom:8px'},'Where should your picture go?'),h('p',{style:'margin:0'},`You have already drawn on “${M.name}”.`),h('div.acts',null,h('button.btn',{onclick:()=>{close();here();}},'Under this drawing'),h('button.btn.go',{onclick:()=>{close();fresh();}},'On a new map'))]).addEventListener('close',()=>setTool(mapTool));};
  const pf=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif',id:'mapfile',hidden:true,onchange:e=>{usePic(e.target.files[0]);e.target.value='';}});
  stage.addEventListener('dragover',e=>{e.preventDefault();});stage.addEventListener('drop',e=>{e.preventDefault();usePic(e.dataTransfer.files[0]);});
  const setMode=k=>{M.bg={...M.bg,mode:k};commit();main();};
  const upb=M.bg?h('button.btn',{'aria-haspopup':'true',onclick:()=>pop(upb,[...[['map','Edit it as my map'],['trace','Trace over it'],['off','Hide it']].map(([k,t])=>h('button',{'aria-pressed':String(M.bg.mode===k),onclick:()=>setMode(k)},(M.bg.mode===k?'✓ ':'')+t)),h('button',{onclick:()=>pf.click()},'Use a different picture'),h('button',{onclick:()=>{delete M.bg;commit();main();toast('Picture taken off this map. What you drew is still here.','Undo',()=>{if(view==='map'&&sel.map===M.id&&mapUndo)mapUndo();});}},'Take the picture off')])},'My picture'):h('button.btn',{onclick:()=>pf.click()},'Upload my map');
  mapUndo=undo;
  const ub=h('button.btn',{onclick:undo},'Undo'),rb=h('button.btn',{onclick:redo},'Redo');const bar=()=>{ub.disabled=!U.u.length;rb.disabled=!U.r.length;};
  mapKeys=e=>{if(e.target.matches('input:not([type=checkbox]):not([type=range]),textarea,select')||$('dialog'))return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(c&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();}else if(c&&k==='y'){e.preventDefault();redo();}else if((k==='delete'||k==='backspace')&&picked)del();else if(k==='escape'){placing=null;whoPick=null;setTool(mapTool);wp();picked=null;props();draw();}};
  stage.append(pf,cv,tip,prop,h('div.zoom',null,h('button.btn',{'aria-label':'Zoom out',onclick:()=>zoom(.8,stage.clientWidth/2,stage.clientHeight/2)},'−'),h('button.btn',{onclick:()=>fit()},'See all'),h('button.btn',{'aria-label':'Zoom in',onclick:()=>zoom(1.25,stage.clientWidth/2,stage.clientHeight/2)},'+'),ub,rb));
  const ms=h('select.in',{style:'width:auto','aria-label':'Map',onchange:e=>{sel.map=e.target.value;render();}},B.maps.map(m=>h('option',{value:m.id},m.name)));ms.value=M.id;
  root.append(h('div.bar',null,h('h1',null,'Map'),h('button.btn',{class:whoOn?'tog':'','aria-pressed':String(whoOn),onclick:()=>{whoOn=!whoOn;faithOn=false;if(whoOn)mapTool='select';main();}},'Where is everyone'),h('button.btn',{class:faithOn?'tog':'','aria-pressed':String(faithOn),onclick:()=>{faithOn=!faithOn;whoOn=false;faithLast=null;mapTool='select';main();}},'Religions'),ms,upb,h('button.btn',{onclick:()=>askText('Name the new map','','Add map',n=>{const m={id:uid(),name:n,objs:[]};B.maps.push(m);sel.map=m.id;touch();render();})},'New map'),
    h('button.btn',{onclick:()=>askText('Rename this map',M.name,'Rename',n=>{M.name=n;touch();render();})},'Rename'),B.maps.length>1&&h('button.btn',{onclick:()=>remove('Map',()=>{B.maps=B.maps.filter(m=>m!==M);sel.map=null;})},'Delete map'),
    h('button.btn',{onclick:async()=>{const r=await disk.png(B.title+' - '+M.name,exportPNG(M.objs,whoOn?M:null,M.bg,6000,faithOn?M:null));if(r.path)toast('Map saved as a picture.');else if(r.error)toast('Could not save the picture: '+r.error);}},'Save as picture')),h('div.mapwrap',null,...[faithOn?null:tools,stage,wpanel].filter(Boolean)));
  const size=()=>{const w=stage.clientWidth,H=stage.clientHeight;if(!w||!H)return;cv.width=Math.round(w*dpr);cv.height=Math.round(H*dpr);cv.style.width=w+'px';cv.style.height=H+'px';if(!v)fit();paint();};
  new ResizeObserver(size).observe(stage);Promise.all(['600 26px Alegreya','italic 600 26px Alegreya'].map(f=>document.fonts.load(f))).then(draw);wp();setTool(mapTool);bar();
}
document.addEventListener('keydown',e=>{if(view==='map'&&mapKeys)mapKeys(e);});
