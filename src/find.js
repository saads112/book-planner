'use strict';
/* quick search for anything that can grow long: side lists, menus, dropdowns, kept names, and the wide pages */
const findQ={},LONG=6;
const fits=(t,q)=>{t=t.toLowerCase();return q.toLowerCase().split(/\s+/).every(w=>t.includes(w));};
const FINDS={characters:'Find a character',interactions:'Find a character',party:'Find a player character',npcs:'Find a character',world:'Find a place or entry',magic:'Find magic',religion:'Find a religion',notes:'Find a note',write:'Find a chapter',names:'Find a culture',sessions:'Find a session',quests:'Find a quest',encounters:'Find an encounter'};
function findInput(label,o){return h('input.in.fnd',{type:'search',placeholder:label,'aria-label':label,...o});}
/* a search box above a side list; Enter opens the first match, the arrows walk through them */
function listFind(list){
  const items=()=>[...list.querySelectorAll('.li')];if(items().length<LONG||list.parentNode.classList.contains('lcol'))return;const key=view,none=h('p.hint',{style:'padding:6px 10px',hidden:true},'Nothing matches.');
  const vis=()=>items().filter(e=>!e.hidden);
  const depth=e=>+(/\bms(\d)/.exec(e.className)||[0,0])[1];
  const run=()=>{const all=items(),q=(findQ[key]||'').trim();all.forEach(e=>{const b=e.querySelector('b');e.hidden=!!q&&!fits((b||e).textContent,q);});
    // something inside a bigger system keeps the bigger one in view
    if(q)all.forEach((e,i)=>{if(e.hidden||e.dataset.up)return;let d=depth(e);for(let j=i-1;j>=0&&d>0;j--)if(depth(all[j])<d){d=depth(all[j]);all[j].hidden=false;}});
    for(const g of list.querySelectorAll('.lgroup')){let n=g.nextElementSibling,any=false;while(n&&!n.classList.contains('lgroup')){if(n.classList.contains('li')&&!n.hidden)any=true;n=n.nextElementSibling;}g.hidden=!any;}
    none.hidden=vis().length>0;};
  const first=()=>{const q=(findQ[key]||'').trim();return vis().find(e=>fits((e.querySelector('b')||e).textContent,q));};
  const i=findInput(FINDS[key]||'Find in this list',{value:findQ[key]||'',oninput:()=>{findQ[key]=i.value;run();list.scrollTop=0;},onkeydown:e=>{if(e.key==='Enter'){const f=first();f&&f.click();}else if(e.key==='ArrowDown'){e.preventDefault();const f=first();f&&f.focus();}else if(e.key==='Escape'&&i.value){e.stopPropagation();i.value=findQ[key]='';run();}}});
  list.addEventListener('click',e=>{if(e.target.closest('.li'))findQ[key]='';},true);
  list.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const v=vis(),n=v.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);e.preventDefault();if(n<0)i.focus();else v[n]&&v[n].focus();});
  const c=h('div.lcol.fcol',null,h('div.flt',null,i));list.replaceWith(c);c.append(list);list.append(none);run();
  const on=list.querySelector('.li.on');if(on)requestAnimationFrame(()=>requestAnimationFrame(()=>{const a=on.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)list.scrollTop+=a.top-b.top-b.height/3;}));}
/* long menus get a search box too */
const pop0=pop;pop=function(btn,items,cls){pop0(btn,items,cls);const p=$('.pop');if(!p||p._for!==btn)return;const dlg=btn.closest('dialog');if(dlg)dlg.append(p);
  const bs=[...p.querySelectorAll('button:not(.popd)')];if(bs.length<9)return;const none=h('p.poph',{hidden:true},'Nothing matches.');
  const i=findInput('Search',{oninput:()=>{const q=i.value.trim();bs.forEach(b=>b.hidden=!!q&&!fits(b.lastChild?b.textContent:'',q));none.hidden=bs.some(b=>!b.hidden);},onkeydown:e=>{const f=bs.find(b=>!b.hidden);if(e.key==='Enter'&&f){e.preventDefault();f.click();}if(e.key==='ArrowDown'&&f){e.preventDefault();f.focus();}}});
  const hd=p.querySelector('.poph');hd?hd.after(i,none):p.prepend(i,none);p.addEventListener('keydown',e=>{if(e.target===i||(e.key!=='ArrowDown'&&e.key!=='ArrowUp'))return;e.preventDefault();const v=bs.filter(b=>!b.hidden),n=v.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);n<0?i.focus():v[n]&&v[n].focus();});
  const r=btn.getBoundingClientRect(),H=p.offsetHeight,below=innerHeight-r.bottom-14,above=r.top-14;p.style.minWidth='250px';p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left))+'px';
  if(H<=below||below>=above){p.style.maxHeight=Math.min(480,below)+'px';p.style.top=r.bottom+6+'px';}else{p.style.maxHeight=Math.min(480,above)+'px';p.style.top='auto';p.style.bottom=innerHeight-r.top+6+'px';}i.focus();};
/* a dropdown with many choices opens as a searchable menu */
document.addEventListener('mousedown',e=>{const s=e.target.closest&&e.target.closest('select');if(!s||s.disabled||s.multiple||s.options.length<12||e.button)return;e.preventDefault();s.focus();
  pop(s,[...s.options].map(o=>h('button',{class:o.selected?'cur':'',onclick:()=>{if(s.value===o.value)return;s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));}},o.textContent)));},true);
/* kept names */
function keptFind(kept){const i=findInput('Find a kept name',{style:'max-width:300px;margin:0 0 6px',oninput:()=>run()}),none=h('p.hint',{hidden:true},'Nothing matches.');
  const run=()=>{const rows=[...kept.querySelectorAll('.kw,.nc')],show=rows.length>=LONG;i.hidden=!show;const q=show?i.value.trim():'';rows.forEach(r=>{const t=r.classList.contains('kw')?[...r.querySelectorAll('input')].map(x=>x.value).join(' '):r.querySelector('b').textContent;r.style.display=q&&!fits(t,q)?'none':'';});
    kept.querySelectorAll('.lab').forEach(l=>{let n=l.nextElementSibling,any=false;while(n&&!n.classList.contains('lab')){if([n,...n.querySelectorAll('.nc')].some(x=>x.matches('.kw,.nc')&&x.style.display!=='none'))any=true;n=n.nextElementSibling;}l.style.display=any?'':'none';});none.hidden=!q||rows.some(r=>r.style.display!=='none');};
  new MutationObserver(run).observe(kept,{childList:true});run();return h('div',null,i,none,kept);}
/* a Find button for the pages that spread sideways */
const showIt=q=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const e=typeof q==='string'?document.querySelector(q):q();if(e){e.scrollIntoView({block:'center',inline:'center'});e.classList.add('found');setTimeout(()=>e.classList.remove('found'),1600);}}));
function pageFind(m){const bar=m.querySelector('.bar');if(!bar)return;let label,items=[];
  if(view==='outline'){label='Find chapter';items=chapters().map(c=>[chName(c),()=>{sel.ch=c.id;main();showIt(`.ch[data-id="${c.id}"]`);}]);}
  else if(view==='timeline'){label='Find';items=[...chapters().map(c=>[chName(c),()=>{sel.ev=null;sel.tlch=c.id;main();showIt('.sb .sp.on');}]),...eventsInOrder().map(v=>[v.title||'Untitled event',()=>{sel.tlch=null;sel.ev=v.id;main();showIt('.sb .ev.on');}])];}
  else if(view==='everyone'){label='Find character';const en=[...m.querySelectorAll('button.en')];items=B.characters.map((p,i)=>[nm(p,'Unnamed'),()=>showIt(()=>en[i])]);}
  else if(view==='family'){label='Find someone';const T=by(B.trees,sel.tree);items=T?T.people.map(k=>[kinName(k),()=>{sel.kin=k.id;main();showIt(`.kin[data-kin="${k.id}"]`);}]):[];}
  else if(view==='map'){label='Find place';const M=by(B.maps,sel.map);items=M?M.objs.filter(o=>o.name||(o.t==='label'&&o.text)).map(o=>[o.name||o.text,()=>{const s=document.querySelector('.stage'),z=Math.max(1.3,(views[M.id]||{}).z||1),x=o.x??o.p[0][0],y=o.y??o.p[0][1];views[M.id]={z,x:s.clientWidth/2-x*z,y:s.clientHeight/2-y*z};main();}]):[];}
  if(items.length<LONG)return;items.sort((a,b)=>view==='outline'||view==='timeline'?0:a[0].localeCompare(b[0]));
  const b=h('button.btn',{'aria-haspopup':'true',onclick:()=>pop(b,items.map(([t,f])=>h('button',{onclick:f},t)))},label),go1=bar.querySelector('.btn.go');if(view==='map'){m.querySelector('.zoom').prepend(b);return;}const at=[...bar.children].find(e=>e.matches('select,.btn'));at?at.before(b):bar.append(b);}
const main1=main;main=function(){main1();if(query.trim()||view==='home')return;const m=$('#main');m.querySelectorAll('.list').forEach(listFind);pageFind(m);};
