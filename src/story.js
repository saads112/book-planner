'use strict';
/* storyboard pictures */
const SCENES={mountain:'Mountains',pine:'Pine forest',tree:'Woodland',dune:'Desert',marsh:'Marsh',ship:'At sea',port:'Harbor',village:'Village',city:'City',castle:'Castle',tower:'Tower',hall:'Great hall',camp:'Campfire',battle:'Battle',ruins:'Ruins',cave:'Cave'};
const SKIES={day:['Day','#a9cfd6','#eef0dc'],dusk:['Dusk','#6a5a7d','#efab73'],night:['Night','#122236','#46657c'],storm:['Storm','#4c5a63','#a7b0ad'],winter:['Winter','#c3d3da','#f6f6f2']};
const GROUND={dune:'#e2c38b',marsh:'#93a67c',mountain:'#b9bd8f',pine:'#8fa57c',tree:'#a3b57e',ruins:'#b8b48c',cave:'#a89f8a',battle:'#a59a78',camp:'#7f936d',city:'#c3bd95',castle:'#a9b580',tower:'#a9b580',village:'#b5bd86'};
function scenePic(cv,pic){const c=cv.getContext('2d');c.setTransform(cv.width/320,0,0,cv.height/180,0,0);const [,a,b]=SKIES[pic.sky]||SKIES.day,sky=pic.sky||'day',k=pic.k;
  const g=c.createLinearGradient(0,0,0,130);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,320,180);c.lineJoin=c.lineCap='round';
  if(sky==='night'){c.fillStyle='#fff';for(let i=0;i<34;i++)c.fillRect((i*97)%320,(i*53)%92,1.6,1.6);}
  if(sky!=='storm'){c.beginPath();c.arc(262,sky==='dusk'?88:38,sky==='dusk'?21:14,0,7);c.fillStyle=sky==='night'?'#f4f0da':sky==='dusk'?'#ffd9a0':'#fff6d6';c.fill();}
  const cloud=(x,y,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,34,10,0,0,7);c.ellipse(x-14,y-7,17,10,0,0,7);c.ellipse(x+12,y-9,20,12,0,0,7);c.fill();};
  if(sky==='storm'){cloud(70,30,'#3c484f');cloud(170,20,'#3c484f');cloud(262,34,'#3c484f');c.strokeStyle='#cfd8d8';c.lineWidth=1;for(let i=0;i<40;i++){const x=(i*71)%330,y=(i*43)%120+30;line(c,[[x,y],[x-5,y+15]]);}}else if(sky!=='night'){cloud(70,36,'#ffffff88');cloud(178,26,'#ffffff66');}
  const st=(q,x,y,s,r=.5)=>stamp(c,{k:q,x,y,s,r}),snow=sky==='winter';
  if(k==='hall'){c.fillStyle='#5d5148';c.fillRect(0,0,320,180);c.fillStyle='#8a7a68';c.fillRect(0,128,320,52);c.strokeStyle=INK;c.lineWidth=3;
    for(const x of [70,250]){c.fillStyle=g;c.beginPath();c.moveTo(x-22,100);c.lineTo(x-22,48);c.quadraticCurveTo(x,10,x+22,48);c.lineTo(x+22,100);c.closePath();c.fill();c.stroke();line(c,[[x,28],[x,100]]);}
    poly(c,[[142,140],[142,52],[160,34],[178,52],[178,140]],'#a5483d',1);poly(c,[[134,140],[134,108],[186,108],[186,140]],'#a5483d',1);poly(c,[[112,180],[132,140],[188,140],[208,180]],'#c79a4a',1);
    for(const x of [20,120,200,300])poly(c,[[x-9,180],[x-9,0],[x+9,0],[x+9,180]],'#786a5c',1);return;}
  if(k==='ship'||k==='port'){c.fillStyle=sky==='night'?'#1d4456':sky==='storm'?'#42606a':'#5f9ba5';c.fillRect(0,112,320,68);c.strokeStyle='#ffffff66';c.lineWidth=2;for(let i=0;i<14;i++){const x=(i*61)%320,y=122+(i*17)%52;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+9,y-6,x+18,y);c.stroke();}
    const ship=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=INK;c.lineWidth=2.4;line(c,[[0,0],[0,-66]]);line(c,[[-24,0],[-24,-44]]);poly(c,[[-2,-62],[-2,-14],[32,-14],[24,-40]],'#f2e8cf',1);poly(c,[[-26,-42],[-26,-14],[-46,-14]],'#f2e8cf',1);poly(c,[[0,-66],[16,-61],[0,-56]],'#a5483d',1);poly(c,[[-46,-4],[46,-8],[32,16],[-32,16]],'#85603f',1);c.restore();};
    if(k==='ship')ship(150,122,1.15);else{ship(236,122,.8);poly(c,[[0,180],[0,120],[128,120],[150,132],[150,180]],'#b5ab8a',1);st('village',42,100,1.7);st('village',98,106,1.4);line(c,[[164,140],[164,168]]);line(c,[[190,140],[190,168]]);poly(c,[[150,136],[206,136],[206,142],[150,142]],'#85603f',1);}
  }else{
    c.fillStyle=snow?'#d3dcdf':'#7c9a94';c.globalAlpha=.6;c.beginPath();c.moveTo(0,118);c.quadraticCurveTo(60,84,130,112);c.quadraticCurveTo(210,78,320,110);c.lineTo(320,180);c.lineTo(0,180);c.fill();c.globalAlpha=1;
    c.fillStyle=snow?'#f0f2f0':GROUND[k]||'#a9b580';c.beginPath();c.moveTo(0,128);c.quadraticCurveTo(150,106,320,130);c.lineTo(320,180);c.lineTo(0,180);c.fill();c.strokeStyle=INK;c.lineWidth=2.2;c.beginPath();c.moveTo(0,128);c.quadraticCurveTo(150,106,320,130);c.stroke();
    const row=(q,n,y,s)=>{for(let i=0;i<n;i++)st(q,12+i*(300/(n-1)),y+(i*7)%9,s,(i*.37)%1);};
    if(k==='mountain'){st('mountain',72,100,2.6,.2);st('mountain',246,98,2.9,.7);st('mountain',158,92,4,.5);row('pine',6,150,1.1);}
    else if(k==='pine'||k==='tree'){row(k,8,104,1.5);row(k,6,136,2.1);}
    else if(k==='dune'){st('dune',80,140,2.6);st('dune',220,132,3.2);}
    else if(k==='marsh'){st('tree',52,104,1.6);st('marsh',90,142,2.4);st('marsh',220,132,2.6);st('marsh',160,160,2);}
    else if(k==='village'){st('tree',36,112,1.7);st('village',118,118,2.6);st('village',222,124,3);}
    else if(k==='city'){st('city',62,108,2.4);st('city',258,108,2.4);st('city',160,108,3.8);}
    else if(k==='castle'||k==='tower'){c.fillStyle=snow?'#e4e9e9':'#93a36d';c.beginPath();c.moveTo(60,140);c.quadraticCurveTo(160,74,260,140);c.fill();c.stroke();st(k,160,k==='castle'?72:66,k==='castle'?3.4:3.2);st('pine',48,130,1.7);st('pine',274,134,1.8);}
    else if(k==='ruins'){st('ruins',160,106,4);st('ruins',52,130,1.7);st('tree',276,120,1.8);}
    else if(k==='cave'){st('cave',160,104,5);st('pine',38,126,1.8);}
    else if(k==='camp'){row('pine',7,102,1.6);const gl=c.createRadialGradient(160,140,4,160,140,80);gl.addColorStop(0,'#ffcf7aaa');gl.addColorStop(1,'#ffcf7a00');c.fillStyle=gl;c.fillRect(60,60,200,120);c.strokeStyle=INK;c.lineWidth=2.4;
      poly(c,[[208,160],[236,112],[266,160]],'#c9b48a',1);poly(c,[[228,160],[236,130],[246,160]],INK,1);c.fillStyle='#e8842f';c.beginPath();c.moveTo(146,154);c.quadraticCurveTo(148,132,160,116);c.quadraticCurveTo(174,136,174,154);c.closePath();c.fill();c.stroke();c.fillStyle='#ffd873';c.beginPath();c.ellipse(160,147,6,10,0,0,7);c.fill();c.lineWidth=6;line(c,[[138,160],[182,152]]);line(c,[[138,152],[182,160]]);}
    else if(k==='battle'){c.strokeStyle=INK;c.lineWidth=2.4;[[40,0],[84,1],[236,0],[284,1]].forEach(([x,f])=>{line(c,[[x,150],[x,70]]);poly(c,x<160?[[x,70],[x+30,78],[x,90]]:[[x,70],[x-30,78],[x,90]],x<160?'#a5483d':'#3f6b8a',1);});
      for(const d of [-1,1]){c.save();c.translate(160,108);c.rotate(d*.75);poly(c,[[-5,34],[-5,-48],[0,-60],[5,-48],[5,34]],'#dfe3e2',1);poly(c,[[-17,34],[17,34],[17,40],[-17,40]],'#c79a4a',1);poly(c,[[-4,40],[4,40],[4,58],[-4,58]],'#85603f',1);c.restore();}}
  }
  if(sky==='night'&&k!=='hall'){c.fillStyle=k==='camp'?'#0c1d3030':'#0c1d3066';c.fillRect(0,0,320,180);}
  if(sky==='dusk'){c.fillStyle='#c0603022';c.fillRect(0,0,320,180);}
  if(snow){c.fillStyle='#fff';for(let i=0;i<46;i++){c.beginPath();c.arc((i*83)%320,(i*47)%180,1.7,0,7);c.fill();}}
}
function frame(c,big){const p=c.pic;if(!p)return h('div.pic.none',null,'No picture yet');if(p.img)return h('img.pic',{src:p.img,alt:'',draggable:false});const cv=h('canvas.pic',{width:big||480,height:(big||480)*9/16});scenePic(cv,p);return cv;}
async function ownPicture(c,done){const i=h('input',{type:'file',accept:'image/*'});i.addEventListener('change',async()=>{const f=i.files[0];if(!f)return;try{const b=await createImageBitmap(f),cv=layer(640,360),s=Math.max(640/b.width,360/b.height);
    const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,360);x.drawImage(b,(640-b.width*s)/2,(360-b.height*s)/2,b.width*s,b.height*s);c.pic={img:cv.toDataURL('image/jpeg',.82)};touch();done();}catch{toast('That file could not be opened as a picture. Try a JPG or PNG.');}});i.click();}
function picPicker(c,up){const box=h('div');const draw=()=>{const p=c.pic||{},set=o=>{c.pic={k:p.k||'mountain',sky:p.sky||'day',...o};touch();draw();up();};
    box.replaceChildren(h('div.lab',null,'Storyboard picture'),h('div.scg',null,Object.entries(SCENES).map(([k,t])=>{const cv=h('canvas',{width:160,height:90});scenePic(cv,{k,sky:p.sky||'day'});return h('button',{class:p.k===k?'on':'',title:t,'aria-label':t,'aria-pressed':String(p.k===k),onclick:()=>set({k})},cv);})),
      h('div.chips',{style:'margin:8px 0'},Object.entries(SKIES).map(([k,v])=>h('button.chip',{class:p.k&&p.sky===k?'on':'',onclick:()=>set({sky:k})},v[0]))),
      h('div',{style:'display:flex;gap:6px;margin-bottom:18px'},h('button.btn.sm',{onclick:()=>ownPicture(c,()=>{draw();up();})},'Use my own picture'),c.pic&&h('button.btn.sm',{onclick:()=>{c.pic=null;touch();draw();up();}},'Remove picture')));};draw();return box;}
/* the storyboard timeline */
const ACTC=['#2f6f7a','#a2342c','#86620f','#4f6b35','#5d5488'],LANEC=['#a2342c','#2f7f8c','#b0831f','#6b8a45','#7a6fae','#b0627f'];
let follow='';
const evCol=e=>by(B.chapters,e.ch)?e.ch:null;
const eventsInOrder=()=>[null,...chapters().map(c=>c.id)].flatMap(id=>B.events.filter(e=>evCol(e)===id));
function addEvent(ch,lane){const cur=by(B.events,sel.ev);const e={id:uid(),title:'',when:'',text:'',lane:lane||(cur?cur.lane:B.lanes[0].id),charIds:[],ch:ch!==undefined?ch:cur?cur.ch:(sel.tlch||(chapters()[0]||{}).id||null)};
  const i=cur&&cur.ch===e.ch&&cur.lane===e.lane?B.events.indexOf(cur)+1:B.events.length;B.events.splice(i,0,e);sel.ev=e.id;touch();render();focusTitle();}
function placeEvent(id,ch,lane,ref,after){const e=by(B.events,id);if(!e||e.id===ref)return;B.events.splice(B.events.indexOf(e),1);e.ch=ch;e.lane=lane;const i=ref?B.events.findIndex(x=>x.id===ref)+(after?1:0):B.events.length;B.events.splice(i,0,e);touch();render();}
function nudge(e,d){const cell=B.events.filter(x=>evCol(x)===evCol(e)&&x.lane===e.lane),i=cell.indexOf(e),o=cell[i+d];if(o)return placeEvent(e.id,e.ch,e.lane,o.id,d>0);
  const cols=[null,...chapters().map(c=>c.id)],n=cols[cols.indexOf(evCol(e))+d];if(n===undefined)return;const next=B.events.filter(x=>evCol(x)===n&&x.lane===e.lane);placeEvent(e.id,n,e.lane,d>0&&next.length?next[0].id:null,false);}
let refreshStory=()=>{};
function timeline(m){
  const cs=chapters(),small=!!S.tlSmall,[ft,fid]=follow.split(':'),fc=ft==='c'&&by(B.characters,fid),fl=ft==='l'&&by(B.lanes,fid);if(follow&&!fc&&!fl)follow='';
  const fs=h('select.in',{style:'width:auto','aria-label':'Follow',onchange:e=>{follow=e.target.value;main();}},h('option',{value:''},'Show everything'),h('optgroup',{label:'Follow a thread'},B.lanes.map(l=>h('option',{value:'l:'+l.id},l.title))),B.characters.length&&h('optgroup',{label:'Follow a character'},B.characters.map(c=>h('option',{value:'c:'+c.id},nm(c,'Unnamed')))));fs.value=follow;
  const cur=()=>by(B.chapters,sel.tlch);
  m.append(h('div.bar',null,h('h1',null,'Timeline'),fs,h('button.btn',{onclick:()=>{S.tlSmall=!small;touch();main();}},small?'Larger panels':'Smaller panels'),h('button.btn',{onclick:()=>{B.lanes.push({id:uid(),title:'New thread'});touch();render();}},'Add thread'),
    h('button.btn',{onclick:()=>addEvent()},'Add event'),h('button.btn.go',{onclick:()=>{const c=cur();sel.ev=null;addChapter(c?c.actId:B.acts[B.acts.length-1].id);}},'Add chapter')));
  // columns: loose events first, then every act's chapters (an empty act keeps one open column)
  const loose=B.events.some(e=>!evCol(e)),cols=[],spans=[];if(loose){spans.push({title:'Outside the book',from:0,n:1,c:'#66787a'});cols.push({ch:null});}
  B.acts.forEach((a,i)=>{const l=cs.filter(c=>c.actId===a.id);spans.push({a,from:cols.length,n:Math.max(1,l.length),c:ACTC[i%ACTC.length]});if(l.length)l.forEach(c=>cols.push({ch:c,c:ACTC[i%ACTC.length]}));else cols.push({empty:a});});
  const W=small?176:268,rows=B.lanes.length,g=h('div.sb',{class:small?'small':'',style:`grid-template-columns:176px repeat(${cols.length},${W}px)`});
  const at=(el,c,r,cs=1,rs=1)=>{el.style.gridColumn=`${c+2}/span ${cs}`;el.style.gridRow=`${r}/span ${rs}`;g.append(el);return el;};
  const side=(r,...k)=>{const e=h('div.sl',null,...k);e.style.gridColumn=1;e.style.gridRow=r;g.append(e);return e;};
  side(1);side('2/span 2',h('b',null,'Chapters'));
  spans.forEach(s=>{const b=at(h('div.band',{style:'--a:'+s.c}),s.from,2,s.n,rows+2);b.setAttribute('aria-hidden','true');
    at(h('div.acth2',{style:'--a:'+s.c},h('div.stk',null,h('b',null,s.a?s.a.title:s.title),s.a&&h('button',{onclick:()=>{sel.ev=null;addChapter(s.a.id);}},'+ Chapter'))),s.from,1,s.n);});
  const involved=c=>!fc||(c.charIds||[]).includes(fc.id)||c.povId===fc.id||B.events.some(e=>e.ch===c.id&&(e.charIds||[]).includes(fc.id));
  const panel=c=>{const el=h('button.sp',{class:(sel.tlch===c.id&&!sel.ev?'on ':'')+(involved(c)?'':'dim'),draggable:true,'data-sp':c.id,onclick:()=>{sel.ev=null;sel.tlch=c.id;main();},
      ondragstart:e=>{drag=c.id;e.dataTransfer.setData('text/plain',c.id);},ondragend:()=>drag=null,
      ondragover:e=>{if(!drag)return;e.preventDefault();const r=el.getBoundingClientRect(),a=by(B.chapters,drag)&&e.clientX>r.left+r.width/2;const ch=!!by(B.chapters,drag);el.classList.toggle('aft',ch&&a);el.classList.toggle('bef',ch&&!a);el.classList.toggle('into',!ch);},ondragleave:()=>el.classList.remove('aft','bef','into'),
      ondrop:e=>{e.preventDefault();if(!drag)return;const r=el.getBoundingClientRect();if(by(B.chapters,drag))moveCh(drag,c.actId,c.id,e.clientX>r.left+r.width/2);else{const v=by(B.events,drag);v&&placeEvent(drag,c.id,v.lane);}}},
    frame(c),h('b',null,c.title||'Untitled chapter'),!small&&h('p',{class:c.summary?'':'faint'},c.summary||'What happens here?'));return el;};
  const node=(c,col)=>h('div.node',{style:'--a:'+col,'data-node':c.id},h('span.num',null,String(chNum(c.id))),c.when&&h('span.wh',null,c.when));
  const first=cols.findIndex(c=>c.ch),last=cols.length-1-[...cols].reverse().findIndex(c=>c.ch);
  if(first>=0)at(h('div.spine'),first,3,last-first+1).style.setProperty('--w',W/2+'px');
  cols.forEach((c,i)=>{if(c.ch){at(panel(c.ch),i,2);at(node(c.ch,c.c),i,3);}
    else if(c.empty){const a=c.empty,e=at(h('button.sp.blank',{onclick:()=>{sel.ev=null;addChapter(a.id);},ondragover:x=>{if(by(B.chapters,drag)){x.preventDefault();e.classList.add('into');}},ondragleave:()=>e.classList.remove('into'),ondrop:x=>{x.preventDefault();if(by(B.chapters,drag))moveCh(drag,a.id);}},'Add the first chapter of '+a.title),i,2);}});
  const evCard=(e,col)=>{const el=h('button.ev',{class:(sel.ev===e.id?'on ':'')+(fc&&!(e.charIds||[]).includes(fc.id)?'dim':''),draggable:true,'data-ev':e.id,onclick:()=>{sel.ev=e.id;main();},ondragstart:x=>{drag=e.id;x.dataTransfer.setData('text/plain',e.id);x.stopPropagation();},ondragend:()=>drag=null},e.when&&h('span.wh',null,e.when),h('b',null,e.title||'Untitled event'),!small&&e.text&&h('p',null,e.text));return el;};
  B.lanes.forEach((l,r)=>{const color=LANEC[r%LANEC.length],has=cols.map(c=>c.empty?[]:B.events.filter(e=>evCol(e)===(c.ch?c.ch.id:null)&&e.lane===l.id)),used=has.map((x,i)=>x.length?i:-1).filter(i=>i>=0),row=r+4,dim=fl&&fl!==l?'dim':'';
    side(row,h('i',{style:'background:'+color}),h('input',{value:l.title,'aria-label':'Thread name',oninput:e=>{l.title=e.target.value;touch();}}),!used.length&&B.lanes.length>1&&h('button.link',{'aria-label':'Delete '+l.title,onclick:()=>remove('Thread',()=>B.lanes=B.lanes.filter(x=>x!==l))},'✕')).classList.toggle('dim',!!dim);
    if(used.length>1)at(h('div.thread',{class:dim,style:`--a:${color};margin:0 ${W/2}px`}),used[0],row,used[used.length-1]-used[0]+1);
    cols.forEach((c,i)=>{if(c.empty)return;const id=c.ch?c.ch.id:null,cell=h('div.cl',{class:dim,style:'--a:'+color,ondragover:e=>{if(by(B.events,drag)){e.preventDefault();cell.classList.add('over');}},ondragleave:e=>{if(!cell.contains(e.relatedTarget))cell.classList.remove('over');},
        ondrop:e=>{e.preventDefault();if(!by(B.events,drag))return;const t=e.target.closest('.ev');let after=false;if(t){const q=t.getBoundingClientRect();after=e.clientY>q.top+q.height/2;}placeEvent(drag,id,l.id,t&&t.dataset.ev,after);}},
      has[i].length?h('span.pin'):null,has[i].map(evCard),h('button.plus',{'aria-label':`Add event to ${l.title}${c.ch?', chapter '+chNum(id):''}`,onclick:()=>addEvent(id,l.id)},'+ Event'));at(cell,i,row);});});
  const tl=h('div.tl.story',null,g);tl.addEventListener('wheel',e=>{if(!e.shiftKey&&!e.ctrlKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&tl.scrollHeight<=tl.clientHeight+1){e.preventDefault();tl.scrollLeft+=e.deltaY;}},{passive:false});
  const body=h('div.body',null,tl);m.append(body);
  refreshStory=c=>{const e=document.querySelector(`[data-sp="${c.id}"]`),n=document.querySelector(`[data-node="${c.id}"]`);if(e){const x=panel(c);x.style.gridColumn=e.style.gridColumn;x.style.gridRow=e.style.gridRow;e.replaceWith(x);}if(n){const x=node(c,n.style.getPropertyValue('--a'));x.style.gridColumn=n.style.gridColumn;x.style.gridRow=n.style.gridRow;n.replaceWith(x);}};
  const e=by(B.events,sel.ev),c=!e&&cur();
  if(e){const up=()=>{const o=document.querySelector(`[data-ev="${e.id}"]`);o&&o.replaceWith(evCard(e));},all=eventsInOrder().filter(x=>x.lane===e.lane),colI=[null,...cs.map(x=>x.id)].indexOf(evCol(e));
    body.append(h('div.panel',{'data-k':e.id},h('div.top',null,h('button.btn',{disabled:all[0]===e&&colI===0,onclick:()=>nudge(e,-1)},'Earlier'),h('button.btn',{disabled:all[all.length-1]===e&&colI===cs.length,onclick:()=>nudge(e,1)},'Later'),h('button.btn',{onclick:()=>{sel.ev=sel.tlch=null;main();}},'Close')),title(e,'title','Event name',up),
      pick(e,'ch','Happens in',chOpts(),{none:'Before or outside the book',on:render}),pick(e,'lane','Thread',B.lanes.map(l=>[l.id,l.title]),{must:1,on:render}),field(e,'when','When',{line:1,ph:'Year 312, spring, day 4',on:up}),field(e,'text','What happens',{on:up}),
      B.characters.length?[h('div.lab',null,'Characters involved'),chips(e,'charIds',B.characters.map(c=>[c.id,nm(c,'Unnamed')]),up)]:null,h('button.btn',{onclick:()=>remove('Event',()=>{B.events=B.events.filter(x=>x!==e);sel.ev=null;})},'Delete event')));}
  else if(c)body.append(chPanel(c));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const o=document.querySelector(e?`[data-ev="${e.id}"]`:c?`[data-sp="${c.id}"]`:'#none');if(!o)return;const a=o.getBoundingClientRect(),b=tl.getBoundingClientRect();if(a.right>b.right)tl.scrollLeft+=a.right-b.right+16;else if(a.left<b.left+182)tl.scrollLeft-=b.left+182-a.left;if(a.bottom>b.bottom)tl.scrollTop+=Math.min(a.bottom-b.bottom+12,a.top-b.top-50);}));
}
