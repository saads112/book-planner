'use strict';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function h(tag,props,...kids){
  const [t,...cls]=tag.split('.');const el=document.createElement(t||'div');if(cls.length)el.className=cls.join(' ');
  for(const [k,v] of Object.entries(props||{})){if(v==null||v===false)continue;
    if(k.startsWith('on'))el.addEventListener(k.slice(2),v);else if(k==='class')el.className+=' '+v;else if(k==='style')el.style.cssText=v;
    else if(k in el&&k!=='list')el[k]=v;else el.setAttribute(k,v);}
  el.append(...kids.flat(9).filter(x=>x!=null&&x!==false));return el;
}
const $=s=>document.querySelector(s);
const POP=new URLSearchParams(location.search).get('pop'); // set in a window that shows one popped-out tab
let S,B,ready=false,view='outline',sel={},dirty=false,timer,seq=0;
const newBook=title=>({id:uid(),title,acts:['Act one','Act two','Act three'].map(t=>({id:uid(),title:t})),chapters:[],characters:[],
  maps:[{id:uid(),name:'Main map',objs:[]}],lanes:['Main story','Side story','Backstory'].map(t=>({id:uid(),title:t})),events:[],world:[],cultures:[],trees:[],magic:[],journeys:[],feelCols:{},faiths:[],okay:[],coin:{},coined:[],notes:[]});
function status(t,bad){const e=$('#save');if(e){e.textContent=t;e.className=bad?'bad':'';}}
function touch(){if(!ready)return;dirty=true;seq++;status('Saving…');clearTimeout(timer);timer=setTimeout(save,500);wordSoon();}
async function save(){clearTimeout(timer);const n=seq;const r=await disk.save(JSON.stringify(S));
  if(r.ok){if(n===seq){dirty=false;status('Saved');}}else{status('Not saved: '+r.error,true);timer=setTimeout(save,4000);}}
window.addEventListener('beforeunload',e=>{if(POP){push();return;}if(dirty&&ready){const r=disk.saveSync(JSON.stringify(S));if(r.ok)dirty=false;}});
let tt;function toast(msg,label,fn){const t=$('#toast');t.replaceChildren(h('span',null,msg));
  if(fn)t.append(h('button',{onclick:()=>{t.className='';fn();}},label));t.className='on';clearTimeout(tt);tt=setTimeout(()=>t.className='',fn?9000:4500);}
// deleting never asks first, it offers undo instead
function remove(what,fn){const before=JSON.stringify(B),id=B.id,s0={...sel};fn();touch();render();
  toast(`${what} deleted.`,'Undo',()=>{const i=S.books.findIndex(b=>b.id===id);if(i<0)return;S.books[i]=JSON.parse(before);B=S.books.find(b=>b.id===S.current)||S.books[i];sel=s0;touch();render();});}
const by=(a,id)=>a.find(x=>x.id===id);
const chapters=()=>B.acts.flatMap(a=>B.chapters.filter(c=>c.actId===a.id));
const chNum=id=>chapters().findIndex(c=>c.id===id)+1;
const chName=c=>`${chNum(c.id)}. ${c.title||'Untitled chapter'}`;
const nm=(o,d)=>o.name||o.title||d;
function grow(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';}
function field(o,k,label,opt={}){
  const el=opt.line?h('input.in',{value:o[k]||'',placeholder:opt.ph||''}):h('textarea.in',{value:o[k]||'',placeholder:opt.ph||'',rows:1});
  el.addEventListener('input',()=>{o[k]=el.value;if(!opt.line)grow(el);touch();opt.on&&opt.on();});
  if(!opt.line)requestAnimationFrame(()=>grow(el));
  if(opt.bare){el.setAttribute('aria-label',label);return el;}
  return h('label.f',null,h('span',null,label,opt.hint&&h('em',null,' '+opt.hint)),el);
}
function title(o,k,ph,on){const e=h('input.in.title',{value:o[k]||'',placeholder:ph,'aria-label':ph,id:'title'});e.addEventListener('input',()=>{o[k]=e.value;touch();on&&on();});return e;}
function pick(o,k,label,items,opt={}){
  const s=h('select.in',{onchange:e=>{o[k]=e.target.value||null;touch();opt.on&&opt.on();}},!opt.must&&h('option',{value:''},opt.none||'Not set'),items.map(([v,t])=>h('option',{value:v},t)));
  s.value=o[k]||'';if(opt.bare){s.setAttribute('aria-label',label);return s;}return h('label.f',null,h('span',null,label),s);
}
const chOpts=()=>chapters().map(c=>[c.id,chName(c)]);
function chips(o,k,items,on){o[k]=o[k]||[];const box=chipBox(o,k,items,on);if(items.length<12)return box;const i=h('input.in.chf',{type:'search',placeholder:'Search','aria-label':'Search these',oninput:()=>{const q=i.value.trim();[...box.children].forEach(c=>c.hidden=!!q&&!fits(c.textContent,q)&&!c.classList.contains('on'));}});return h('div',null,i,box);}
function chipBox(o,k,items,on){return h('div.chips',null,items.map(([id,t])=>h('button.chip',{class:o[k].includes(id)?'on':'','aria-pressed':String(o[k].includes(id)),
  onclick:e=>{o[k]=o[k].includes(id)?o[k].filter(x=>x!==id):[...o[k],id];const y=o[k].includes(id);e.currentTarget.classList.toggle('on',y);e.currentTarget.setAttribute('aria-pressed',String(y));touch();on&&on();}},t)));}
function modal(kids){const d=h('dialog',{onclose:()=>d.remove()});d.append(...kids(()=>d.close()).filter(Boolean));document.body.append(d);d.showModal();return d;}
function askText(head,val,ok,cb){modal(close=>{const i=h('input.in',{value:val||'','aria-label':head});const go=()=>{const v=i.value.trim();if(!v){i.focus();return;}close();cb(v);};
  i.addEventListener('keydown',e=>{if(e.key==='Enter')go();});return [h('h2',{style:'margin-bottom:12px'},head),i,h('div.acts',null,h('button.btn',{onclick:close},'Cancel'),h('button.btn.go',{onclick:go},ok))];}).querySelector('input').select();}

// Books from any earlier version get whatever fields newer features expect. Nothing is removed.
function upgrade(b){const d=newBook('Untitled');for(const k in d)if(b[k]==null)b[k]=d[k];
  if(!b.acts.length)b.acts=d.acts;if(!b.lanes.length)b.lanes=d.lanes;if(!b.maps.length)b.maps=d.maps;
  b.chapters.forEach(c=>{c.charIds=c.charIds||[];c.scenes=c.scenes||[];c.status=c.status||'idea';if(!by(b.acts,c.actId))c.actId=b.acts[0].id;});
  b.characters.forEach(p=>{for(const k of ['start','now','end'])p[k]=p[k]||{text:'',ch:null};p.steps=p.steps||[];p.rels=p.rels||[];p.role=p.role||'main';});
  b.events.forEach(e=>{e.charIds=e.charIds||[];if(!by(b.lanes,e.lane))e.lane=b.lanes[0].id;});b.maps.forEach(m=>{m.objs=m.objs||[];m.who=(m.who||[]).filter(w=>by(b.characters,w.char));});b.cultures.forEach(c=>c.kept=c.kept||[]);b.trees.forEach(t=>{t.people=t.people||[];t.people.forEach(k=>{k.parents=k.parents||[];k.partners=k.partners||[];});});const fixPart=x=>{x.rules=x.rules||[];x.parts=x.parts||[];x.who=x.who||[];x.subs=x.subs||[];x.users=x.users||'';x.powers=x.powers||[];x.parts.forEach(fixPart);x.subs.forEach(fixPart);};b.magic.forEach(x=>{fixPart(x);if(!(x.hard>=0&&x.hard<=4))x.hard=2;});b.world.forEach(w=>w.kind=w.kind||'place');journeyUpgrade(b);faithUpgrade(b);b.feelCols=b.feelCols||{};if(b.kind==='dnd')dUpgrade(b);return b;}
async function backupList(){const l=await disk.backups();const when=t=>new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
  modal(close=>[h('h2',{style:'margin-bottom:6px'},'Backups'),h('p',{style:'margin:0 0 14px'},l.length?'Restoring brings back all your books as they were then. Your current version is kept as a backup first.':'No backups yet. One is made each day you work, and before every update.'),
    ...l.map(b=>h('div.bk',{style:'align-items:center'},h('div',{style:'flex:1'},h('b',null,when(b.at)),h('div.hint',null,`${b.why}, ${b.chapters} chapter${b.chapters===1?'':'s'}`)),h('button.btn',{onclick:async()=>{close();
      if(dirty)await save();if(dirty){toast('Your current work could not be saved, so nothing was restored.');return;}
      ready=false;clearTimeout(timer);const r=await disk.restore(b.f);ready=true;if(r.error){toast('Could not restore: '+r.error);return;}
      const o=S;S=r.data;S.days={...S.days,...o.days};S.goal=o.goal;S.rest=o.rest;S.look=o.look;S.dark=o.dark;S.books.forEach(upgrade);B=by(S.books,S.current)||S.books[0];S.current=B.id;sel={};undoClear();touch();render();wordNow();toast('Restored the backup from '+when(b.at)+'.');}},'Restore'))),
    h('div.acts',null,h('button.btn',{onclick:close},'Close'))]);}
