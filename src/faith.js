'use strict';
/* religions: a page for each one, and a colored layer that shows on the map where each is followed */
let faithOn=false,faithTool='land',faithLast=null;
const newFaith=(name='')=>({id:uid(),name,color:(SWATCH.find(c=>!B.faiths.some(f=>f.color===c))||SWATCH[B.faiths.length%SWATCH.length]),gods:[],rules:[],places:[],who:[],users:''});
const areasOf=(m,f)=>(m.faith||[]).filter(a=>a.f===f.id);
const countOf=n=>n===1?'1 area':n+' areas';
function faithUpgrade(b){b.faiths=b.faiths||[];b.faiths.forEach(f=>{f.color=/^#[0-9a-f]{6}$/i.test(f.color||'')?f.color:SWATCH[0];for(const k of ['gods','rules','places','who'])f[k]=f[k]||[];});b.maps.forEach(m=>{m.faith=(m.faith||[]).filter(a=>by(b.faiths,a.f)&&Array.isArray(a.p));});}
function religion(m){
  const add=()=>{const f=newFaith();B.faiths.push(f);sel.faith=f.id;touch();render();focusTitle();};m.append(h('div.bar',null,h('h1',null,'Religion'),h('button.btn.go',{onclick:add},'Add religion')));
  const f=by(B.faiths,sel.faith)||B.faiths[0];if(!f){m.append(h('p.empty',{style:'padding-left:24px'},'No religions yet. Add one, say what its people believe, then color in the parts of your map where it is followed.'));return;}sel.faith=f.id;
  const small=x=>{const n=B.maps.reduce((t,q)=>t+areasOf(q,x).length,0);return n?countOf(n)+' on the map':'Not on the map yet';},dot=x=>h('span.fdot',{style:'background:'+x.color}),up=()=>{const e=document.querySelector(`.li[data-id="${f.id}"]`);if(e){e.querySelector('b').textContent=nm(f,'Unnamed religion');e.querySelector('.fdot').style.background=f.color;}};
  const show=q=>{faithOn=true;whoOn=false;faithTool=areasOf(q,f).length?'hand':'land';sel.map=q.id;go('map');},on=B.maps.filter(q=>areasOf(q,f).length),off=B.maps.filter(q=>!areasOf(q,f).length),places=B.world.filter(w=>w.kind==='place');
  const who=h('div'),dw=()=>{who.replaceChildren(h('div.chips',{style:'margin:0 0 8px'},f.who.map(id=>by(B.characters,id)).filter(Boolean).map(c=>h('button.chip.on',{'aria-label':`Remove ${nm(c,'Unnamed')}`,onclick:()=>{f.who=f.who.filter(i=>i!==c.id);touch();dw();}},nm(c,'Unnamed')+' ✕'))),B.characters.some(c=>!f.who.includes(c.id))?h('select.in',{style:'max-width:260px','aria-label':'Add a character who follows it',onchange:e=>{f.who.push(e.target.value);touch();dw();}},h('option',{value:''},'Add a character'),B.characters.filter(c=>!f.who.includes(c.id)).map(c=>h('option',{value:c.id},nm(c,'Unnamed')))):null);};dw();
  m.append(h('div.body',null,h('div.list',null,B.faiths.map(x=>h('button.li.fli',{class:x===f?'on':'','data-id':x.id,onclick:()=>{sel.faith=x.id;main();}},dot(x),h('span',null,h('b',null,nm(x,'Unnamed religion')),h('small',null,small(x)))))),
    h('div.page',{'data-k':f.id},h('div',null,title(f,'name','Name of the religion',up),
      h('div.sec.fmap',null,h('h2',null,'On your maps'),on.map(q=>h('div.er',null,h('button.bko',{onclick:()=>show(q)},h('b',null,q.name)),h('span.hint',null,countOf(areasOf(q,f).length)),h('button.btn.sm',{onclick:()=>show(q)},'Show on the map'))),
        off.length?h('button.btn'+(on.length?'':'.go'),{style:'margin-top:10px',onclick:e=>off.length===1?show(off[0]):pop(e.currentTarget,off.map(q=>h('button',{onclick:()=>show(q)},q.name)))},on.length?'Put it on another map':'Put it on the map'):null,
        h('div.lab',{style:'margin-top:18px'},'Its color on the map'),colorPick(f.color,c=>{f.color=c;touch();up();})),
      h('div.sec',null,h('h2',null,'What they believe'),field(f,'text','The main beliefs'),field(f,'world','How the world began, and how it ends'),field(f,'death','What happens after death')),
      h('div.sec',null,h('h2',null,'Gods and powers'),lines(f.gods,'God or power','What they rule over, and what they are like',{name:1})),
      h('div.sec',null,h('h2',null,'How it is lived'),field(f,'practice','Prayers, rituals and holy days'),field(f,'symbol','Symbols and clothing'),field(f,'clergy','Priests, leaders and temples'),h('div.lab',null,'Rules and taboos'),lines(f.rules,'Rule','What must be done, or never done')),
      h('div.sec',null,h('h2',null,'Who follows it'),field(f,'users','In general',{line:1,ph:'For example: sailors, or everyone in the north'}),h('div.lab',null,'Characters'),who),
      places.length?h('div.sec',null,h('h2',null,'Holy places'),chips(f,'places',places.map(w=>[w.id,nm(w,'Unnamed place')]))):null,
      h('div.sec',null,h('h2',null,'Its part in the story'),field(f,'history','How it started and spread'),field(f,'others','How it sees other religions, and those with none'),field(f,'secret',isD()?'Secrets the party does not know yet':'Secrets the reader does not know yet'),field(f,'notes','Notes'),
        h('button.btn',{onclick:()=>remove('Religion',()=>{B.faiths=B.faiths.filter(x=>x!==f);B.maps.forEach(q=>q.faith=(q.faith||[]).filter(a=>a.f!==f.id));sel.faith=null;for(const k in undos)delete undos[k];})},'Delete religion'))))));}
function faithPdf({add,H,P,e}){if(!B.faiths.length)return;H('Religions');B.faiths.forEach(f=>{const l=(a,n)=>a.map(x=>P(e((x.name||'').trim()||n),x.text)).join('');add(`<h3>${e(nm(f,'Unnamed religion'))}</h3>`+P('Beliefs',f.text)+P('Beginning and end of the world',f.world)+P('After death',f.death)+l(f.gods,'God or power')+P('Prayers, rituals and holy days',f.practice)+P('Symbols and clothing',f.symbol)+P('Priests, leaders and temples',f.clergy)+l(f.rules,'Rule')+P('Followers',[f.users,...f.who.map(i=>by(B.characters,i)).filter(Boolean).map(c=>nm(c,'Unnamed'))].filter(Boolean).join(', '))+P('Holy places',f.places.map(i=>by(B.world,i)).filter(Boolean).map(c=>nm(c,'Unnamed')).join(', '))+P('History',f.history)+P('How it sees others',f.others)+P('Secrets',f.secret)+P('Notes',f.notes));});}

/* ---- the layer on the map ---- */
function areaPath(c,a){if(a.smooth)return curve(c,a.p[0],1);c.beginPath();for(const r of a.p){r.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();}}
const inArea=(c,a,p)=>{c.save();c.setTransform(1,0,0,1,0,0);areaPath(c,a);const y=c.isPointInPath(p[0],p[1],'evenodd');c.restore();return y;};
// everything that counts as land right now, so color never spills into the sea
function landLayer(objs,v,w,hh,bg){const m=layer(w,hh),c=m.getContext('2d',{willReadFrequently:true});c.setTransform(v.z,0,0,v.z,v.x,v.y);c.fillStyle='#000';if(picOf(bg,'map'))c.fillRect(-bg.w/2,-bg.h/2,bg.w,bg.h);
  for(const o of objs)if(o.t==='land'||o.t==='water'){c.globalCompositeOperation=o.t==='land'?'source-over':'destination-out';curve(c,o.p,1);c.fill();}return m;}
function drawFaith(ctx,M,v,w,hh,k){
  const L=B.faiths.filter(f=>!f.hide&&areasOf(M,f).length);if(!L.length)return;const land=landLayer(M.objs,v,w,hh,M.bg),any=M.objs.some(o=>o.t==='land')||picOf(M.bg,'map');
  const masks=L.map(f=>{const m=layer(w,hh),c=m.getContext('2d');c.setTransform(v.z,0,0,v.z,v.x,v.y);c.fillStyle=f.color;for(const a of areasOf(M,f)){areaPath(c,a);c.fill('evenodd');}if(any){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.drawImage(land,0,0);}return m;});
  const op=M.faithOp||.6,put=(src,al)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=al;ctx.drawImage(src,0,0);ctx.globalAlpha=1;};
  // a solid edge in the religion's own color
  const edge=src=>{const q=layer(w,hh),d=q.getContext('2d');d.drawImage(src,0,0);const r=2.4*k,n=12,s=layer(w,hh),e=s.getContext('2d');e.drawImage(src,0,0);e.globalCompositeOperation='destination-in';for(let i=0;i<n;i++)e.drawImage(src,Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r);d.globalCompositeOperation='destination-out';d.drawImage(s,0,0);return q;};
  masks.forEach((m,i)=>{const others=layer(w,hh),o=others.getContext('2d');masks.forEach((x,j)=>j!==i&&o.drawImage(x,0,0));
    const solo=layer(w,hh),a=solo.getContext('2d');a.drawImage(m,0,0);if(masks.length>1){a.globalCompositeOperation='destination-out';a.drawImage(others,0,0);}put(solo,op);
    if(masks.length>1){ // where religions share land, their colors take turns in stripes
      const sh=layer(w,hh),b=sh.getContext('2d'),W=11*k,n=masks.length;b.drawImage(m,0,0);b.globalCompositeOperation='destination-in';b.drawImage(others,0,0);const st=layer(w,hh),t=st.getContext('2d');t.strokeStyle='#000';t.lineWidth=W;const D=W*n*Math.SQRT2,off=i*W*Math.SQRT2;t.beginPath();for(let x=-hh-D+off;x<w+D;x+=D){t.moveTo(x,hh+W);t.lineTo(x+hh+W,0);}t.stroke();b.drawImage(st,0,0);put(sh,Math.min(1,op+.15));}});
  masks.forEach(m=>put(edge(m),.95));}
function faithLegend(ctx,M,w,hh,k){const L=B.faiths.filter(f=>!f.hide&&areasOf(M,f).length);if(!L.length)return;ctx.setTransform(1,0,0,1,0,0);ctx.font=`700 ${17*k}px ASans, sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';const W=Math.max(...L.map(f=>ctx.measureText(nm(f,'Unnamed religion')).width))+58*k,H=L.length*28*k+16*k,x=18*k,y=hh-H-18*k;ctx.fillStyle='#fffdf6ee';ctx.strokeStyle=INK;ctx.lineWidth=1.5*k;ctx.fillRect(x,y,W,H);ctx.strokeRect(x,y,W,H);L.forEach((f,i)=>{const Y=y+22*k+i*28*k;ctx.fillStyle=f.color;ctx.fillRect(x+12*k,Y-8*k,22*k,16*k);ctx.fillStyle=INK;ctx.fillText(nm(f,'Unnamed religion'),x+43*k,Y+k);});}

/* clicking a landmass: drawn land is followed exactly; on a picture the fill spreads until it meets an ink line or a new color */
function landFill(M,p,reach=40){
  const pic=picOf(M.bg,'map'),land=M.objs.filter(o=>o.t==='land');if(!pic&&!land.length)return {why:'There is no land here yet. Draw some first, or use “Draw an area”.'};
  let [a,b,c,d]=pic?bounds([...land,{p:[picBox(M.bg).slice(0,2),picBox(M.bg).slice(2)]}]):bounds(land);if(pic){a+=10;b+=10;c-=10;d-=10;}const z=Math.min(1100/Math.max(c-a,d-b),4),W=Math.ceil((c-a)*z),H=Math.ceil((d-b)*z),v={z,x:-a*z,y:-b*z},sx=Math.floor((p[0]-a)*z),sy=Math.floor((p[1]-b)*z);if(sx<1||sy<1||sx>=W-1||sy>=H-1)return {why:'That is outside the map.'};
  const lay=landLayer(M.objs,v,W,H,M.bg).getContext('2d').getImageData(0,0,W,H).data,ok=new Uint8Array(W*H);for(let i=0;i<ok.length;i++)ok[i]=lay[i*4+3]>127?1:0;if(!ok[sy*W+sx])return {why:'That is water. Click on land.'};
  if(pic){const cv=layer(W,H),x=cv.getContext('2d',{willReadFrequently:true});drawBase(x,M.objs.filter(o=>o.t!=='shade'),v,W,H,M.bg);const im=x.getImageData(0,0,W,H).data,bl=layer(W,H),y=bl.getContext('2d',{willReadFrequently:true});y.filter=`blur(${Math.round(Math.max(W,H)/90)}px)`;y.drawImage(cv,0,0);const bg=y.getImageData(0,0,W,H).data;
    const lum=(q,i)=>q[i]*.3+q[i+1]*.59+q[i+2]*.11;let s=[];for(let dy=-7;dy<=7;dy++)for(let dx=-7;dx<=7;dx++){const X=sx+dx,Y=sy+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*4;s.push([lum(im,i),im[i],im[i+1],im[i+2]]);}s.sort((m,n)=>m[0]-n[0]);const S0=s[Math.floor(s.length*.6)];
    const dark=8+reach*.45,far=16+reach*1.05;
    for(let i=0;i<ok.length;i++){if(!ok[i])continue;const j=i*4,near=Math.hypot(im[j]-S0[1],im[j+1]-S0[2],im[j+2]-S0[3]);if(lum(im,j)<lum(bg,j)-dark&&lum(im,j)<S0[0]-dark*.6||near>far+dark)ok[i]=0;}}
  // spread out from the click
  const flood=(seeds,can,out)=>{const st=seeds.slice();for(const i of st)out[i]=1;while(st.length){const i=st.pop(),x=i%W;for(const n of [x&&i-1,x<W-1&&i+1,i-W,i+W])if(n!==false&&n>=0&&n<W*H&&!out[n]&&can(n)&&!(n===0&&!x)){out[n]=1;st.push(n);}}};
  let seed=sy*W+sx;if(!ok[seed]){let best=1e9,at=-1;for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){const X=sx+dx,Y=sy+dy,i=Y*W+X,r=dx*dx+dy*dy;if(X>=0&&Y>=0&&X<W&&Y<H&&ok[i]&&r<best){best=r;at=i;}}if(at<0)return {why:'Could not tell what to fill there. Try clicking a clearer spot, or use “Draw an area”.'};seed=at;}
  const grow1=i0=>{let m=new Uint8Array(W*H);flood([i0],i=>ok[i],m);
    if(pic)for(let r=0;r<2;r++){const n=m.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i]&&(m[i-1]||m[i+1]||m[i-W]||m[i+W])&&lay[i*4+3]>127)n[i]=1;}m=n;} // reach the middle of the ink line
    const outside=new Uint8Array(W*H),rim=[];let touch=false,area=0;for(let x=0;x<W;x++)for(const i of [x,(H-1)*W+x])m[i]?touch=true:rim.push(i);for(let y=0;y<H;y++)for(const i of [y*W,y*W+W-1])m[i]?touch=true:rim.push(i);flood(rim,i=>!m[i],outside);for(const q of m)area+=q;if(pic&&!touch)for(let k=2;k<4;k++){for(let x=k;x<W-k;x+=2)if(m[k*W+x]||m[(H-1-k)*W+x])touch=true;for(let y=k;y<H-k;y+=2)if(m[y*W+k]||m[y*W+W-1-k])touch=true;}
    // close over icons and writing inside, but keep real lakes
    for(let i=0;i<m.length;i++)if(!m[i]&&!outside[i]){outside[i]=1;const all=[i];let wet=0;for(let k=0;k<all.length;k++){const j=all[k];if(lay[j*4+3]<128)wet++;for(const n of [j-1,j+1,j-W,j+W])if(!m[n]&&!outside[n]){outside[n]=1;all.push(n);}}if(pic&&wet<all.length/2&&all.length<area*(touch?.004:.05))for(const j of all)m[j]=1;}
    return {m,area,touch};};
  let got=grow1(seed);
  // a click between mountains or letters lands in a small pocket: use the land around it when that land closes over it
  if(pic&&got.area<W*H*.03&&!got.touch){const x0=seed%W,y0=Math.floor(seed/W),tried=got.m.slice(),R=Math.round(Math.max(W,H)*.09);let best=null,n=0;for(let r=4;r<R&&n<14;r+=5)for(let t=0;t<16&&n<14;t++){const X=Math.round(x0+Math.cos(t/16*6.283)*r),Y=Math.round(y0+Math.sin(t/16*6.283)*r),i=Y*W+X;if(X<1||Y<1||X>=W-1||Y>=H-1||!ok[i]||tried[i])continue;n++;const g=grow1(i);g.m.forEach((q,k)=>{if(q)tried[k]=1;});if(!g.touch&&g.m[seed]&&g.area>got.area&&(!best||g.area>best.area))best=g;}if(best)got=best;}
  const m=got.m,area=got.area;
  // walk the border into outlines
  const next=new Map(),N=W+1,key=(x,y)=>y*N+x,put=(x1,y1,x2,y2)=>{const k=key(x1,y1);next.has(k)?next.get(k).push(key(x2,y2)):next.set(k,[key(x2,y2)]);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m[y*W+x])continue;if(!y||!m[(y-1)*W+x])put(x,y,x+1,y);if(x===W-1||!m[y*W+x+1])put(x+1,y,x+1,y+1);if(y===H-1||!m[(y+1)*W+x])put(x+1,y+1,x,y+1);if(!x||!m[y*W+x-1])put(x,y+1,x,y);}
  const rings=[];for(const [k0] of next){while(next.has(k0)){const r=[];let k=k0;do{r.push([k%N,Math.floor(k/N)]);const l=next.get(k);if(!l)break;const n=l.pop();if(!l.length)next.delete(k);k=n;}while(k!==k0);let A=0;r.forEach((q,i)=>{const n=r[(i+1)%r.length];A+=q[0]*n[1]-n[0]*q[1];});if(Math.abs(A)/2<24||r.length<4)continue;
      const sm=r.map((q,i)=>{const e=r[(i+r.length-1)%r.length],n=r[(i+1)%r.length];return [(e[0]+2*q[0]+n[0])/4,(e[1]+2*q[1]+n[1])/4];}),half=Math.floor(sm.length/2),t=[...simplify(sm.slice(0,half+1),.7),...simplify([...sm.slice(half),sm[0]],.7).slice(1,-1)];rings.push(t.map(([x,y])=>[Math.round((x/z+a)*10)/10,Math.round((y/z+b)*10)/10]));}}
  if(!rings.length||area<40)return {why:'That spot is too small to fill. Try a clearer spot, or use “Draw an area”.'};return {p:rings,sea:!!pic&&got.touch&&area/(W*H)>.3};}
