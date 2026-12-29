'use strict';
/* More than one window. The main window holds the library and is the only one that saves it.
   A popped-out window keeps a copy, and the two sides send each other only what changed. */
const plainObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const idList=a=>Array.isArray(a)&&a.every(x=>plainObj(x)&&typeof x.id==='string'&&x.id)&&new Set(a.map(x=>x.id)).size===a.length;
const copyOf=x=>x===undefined?null:JSON.parse(JSON.stringify(x));
// what turns a into b: {v} a new value, {o,x} changed and removed fields, {a} changes to a list whose items have ids
function diff(a,b){
  if(a===b)return null;
  if(plainObj(a)&&plainObj(b)){const o={},x=[];let n=0;for(const k in b){if(b[k]===undefined)continue;const p=a[k]===undefined?{v:copyOf(b[k])}:diff(a[k],b[k]);if(p){o[k]=p;n++;}}
    for(const k in a)if(a[k]!==undefined&&b[k]===undefined)x.push(k);return n||x.length?{o,x}:null;}
  if(Array.isArray(a)&&Array.isArray(b)){
    if(!a.length&&!b.length)return null;
    if(idList(a)&&idList(b)){const A=new Map(a.map(x=>[x.id,x])),K=new Set(b.map(x=>x.id)),r={x:a.filter(x=>!K.has(x.id)).map(x=>x.id),n:[],c:{}};let n=r.x.length;
      for(const y of b){const was=A.get(y.id);if(!was){r.n.push(copyOf(y));n++;}else{const p=diff(was,y);if(p){r.c[y.id]=p;n++;}}}
      const left=[...a.filter(x=>K.has(x.id)).map(x=>x.id),...r.n.map(x=>x.id)];if(left.some((id,i)=>id!==b[i].id)){r.s=b.map(x=>x.id);n++;}
      return n?{a:r}:null;}
    if(a.length===b.length&&JSON.stringify(a)===JSON.stringify(b))return null;return {v:copyOf(b)};}
  return JSON.stringify(a)===JSON.stringify(b)?null:{v:copyOf(b)};}
// objects are changed where they stand, so a field that is open keeps writing to the right place
function patch(cur,p){
  if('v' in p)return copyOf(p.v);
  if(p.o){if(!plainObj(cur))cur={};for(const k of p.x)delete cur[k];for(const k in p.o)cur[k]=patch(cur[k],p.o[k]);return cur;}
  const {x,n,c,s}=p.a;if(!Array.isArray(cur))cur=[];let l=cur.filter(y=>!x.includes(y.id));
  for(const y of n){const i=l.findIndex(z=>z.id===y.id);if(i<0)l.push(copyOf(y));else l[i]=copyOf(y);}
  for(const id in c){const y=l.find(z=>z.id===id);if(y)patch(y,c[id]);}
  if(s){let at=-1;const pos=new Map(l.map(y=>{const i=s.indexOf(y.id);if(i>=0)at=i;return [y,i>=0?i:at+.5];}));l.sort((a,b)=>pos.get(a)-pos.get(b));}
  cur.splice(0,cur.length,...l);return cur;}
const leaves=(p,at,out)=>{if(p.o){for(const k in p.o)leaves(p.o[k],at?at+'.'+k:k,out);p.x.forEach(k=>out.push(at?at+'.'+k:k));}else if(p.a){for(const id in p.a.c)leaves(p.a.c[id],at,out);if(p.a.x.length||p.a.n.length||p.a.s)out.push(at);}else out.push(at);return out;};

// Undo puts back only what the deletion took, so work done since then, in any window, stays
remove=function(what,fn){const was=copyOf(B),id=B.id,s0={...sel};fn();const back=diff(B,was);touch();render();
  toast(`${what} deleted.`,'Undo',()=>{const b=by(S.books,id);if(!b||!back)return;patch(b,back);B=by(S.books,S.current)||b;sel=s0;touch();render();});};

let base=null,pushT;const joined=new Set();let popped=[];
const live=()=>POP?ready:joined.size>0;
function push(){clearTimeout(pushT);pushT=0;if(!live()||!base)return;const p=diff(base,S);if(POP){dirty=false;}if(!p)return;const t=JSON.stringify(p);base=patch(base,p);
  if(POP)disk.toMain({t:'patch',p:t});else disk.toPops(null,{t:'patch',p:t});}
const touch1=touch;touch=function(){touch1();if(live()&&!pushT)pushT=setTimeout(push,120);};
addEventListener('blur',push);

/* redraw after a change made in another window, but never under someone's hands */
let stale=false,down=false,staleT;
addEventListener('pointerdown',()=>down=true,true);for(const e of ['pointerup','pointercancel','dragend','blur'])addEventListener(e,()=>down=false,true);
const EDIT='input,textarea,select,[contenteditable="true"]';
const inHand=()=>{const a=document.activeElement;return down||drag||$('dialog')||$('.pop')||(document.hasFocus()&&a&&$('#main').contains(a)&&a.matches(EDIT));};
function keepPlace(f){const m=$('#main'),a=document.activeElement,l=[...m.querySelectorAll(EDIT)],i=l.indexOf(a);if(i<0)return f();
  const tag=a.tagName,name=a.getAttribute('aria-label');let at=null;
  if(a.isContentEditable){const s=getSelection();if(s.rangeCount&&a.contains(s.focusNode)){const r=document.createRange();r.selectNodeContents(a);r.setEnd(s.focusNode,s.focusOffset);at=r.toString().length;}}else try{at=[a.selectionStart,a.selectionEnd];}catch{}
  f();const n=[...m.querySelectorAll(EDIT)],ok=e=>e&&e.tagName===tag&&e.getAttribute('aria-label')===name,e=ok(n[i])?n[i]:n.find(ok);if(!e)return;e.focus({preventScroll:true});
  if(e.isContentEditable){if(at==null)return;const w=document.createTreeWalker(e,4);let t,left=at;while((t=w.nextNode())){if(left<=t.length){getSelection().collapse(t,left);return;}left-=t.length;}}else if(at&&at[0]!=null)try{e.setSelectionRange(...at);}catch{}}
function fresh(){clearTimeout(staleT);if(!stale)return;if(inHand()){staleT=setTimeout(fresh,250);return;}stale=false;keepPlace(render);}
const TEXTY=/^(days|app|last|books\.(lastCh|chapters\.body))(\.|$)/,ONMAP=/^(current|look|dark|books)$|^books\.(kind|title|maps|faiths|acts|chapters$|chapters\.(title|actId)|characters$|characters\.name)(\.|$)/;
function matters(l){if(l.every(x=>TEXTY.test(x)))return ['write','goals','home','check'].includes(view);if(view==='map')return l.some(x=>ONMAP.test(x));return true;}
const viewFor={};
function take(t){const p=JSON.parse(t),l=leaves(p,'',[]),was=B.id,kind=kindOf(B);
  patch(S,p);base=patch(base,JSON.parse(t));B=by(S.books,S.current)||S.books[0];
  if(l.some(x=>x.startsWith('books.maps')))undoClear();
  if(l.some(x=>x==='look'||x==='dark'))applyLook();
  if(B.id!==was){sel={};trail.length=0;viewFor[kind]=view;view=viewFor[kindOf(B)]||(isD()?dView(view):bView(view));stale=true;}
  if(matters(l))stale=true;if(stale){clearTimeout(staleT);staleT=setTimeout(fresh,80);}}

const uiNow=()=>({sel,nameTab,charTab,whoOn,whoCh,whoPath,faithOn});
const uiSet=u=>{sel={...u.sel};nameTab=u.nameTab;charTab=u.charTab;whoOn=u.whoOn;whoCh=u.whoCh;whoPath=u.whoPath;faithOn=u.faithOn;};
const tabName=v=>{const a=areaOf(v);return (a[2].find(t=>t[0]===v)||a[2][0])[1];};
const openOut=v=>{push();disk.popOpen(v,uiNow());};

if(!POP){
  disk.onPop((id,m)=>{
    if(m.t==='pops'){popped=m.list;for(const i of joined)if(!popped.some(p=>p.id===i))joined.delete(i);if(!joined.size)base=null;markOut();}
    else if(m.t==='join'){if(!ready)return;push();if(!joined.size)base=copyOf(S);joined.add(id);disk.toPops(id,{t:'state',s:JSON.stringify(S),word:wordState,v:appV});}
    else if(m.t==='patch'&&joined.has(id)){push();take(m.p);touch1();disk.toPops(null,{t:'patch',p:m.p},id);}
    else if(m.t==='word'){Promise.resolve(wordNow()).then(()=>disk.toPops(id,{t:'word',w:wordState}));}});
  const wf1=wordFor;wordFor=async b=>{const r=await wf1(b);if(joined.size)disk.toPops(null,{t:'word',w:wordState});return r;};
  const st1=status;status=(t,bad)=>{st1(t,bad);if(bad&&joined.size)disk.toPops(null,{t:'bad',m:t});};
  ICO.popout='M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9';
  const isOut=v=>popped.some(p=>p.view===v);
  const outTitle=v=>isOut(v)?`${tabName(v)} is open in its own window. Click to bring it forward`:`Open ${tabName(v)} in its own window`;
  const markOut=()=>{const b=$('.popb');if(b){b.classList.toggle('on',isOut(view));b.title=outTitle(view);b.setAttribute('aria-label',b.title);}};
  const outMenu=(btn,v)=>pop(btn,[h('button',{onclick:()=>openOut(v)},icon('popout'),isOut(v)?'Bring its window forward':'Open in its own window')]);
  const main1=main;main=function(){main1();if(query.trim())return;const m=$('#main'),bar=m.querySelector('.bar'),b=h('button.popb',{onclick:()=>openOut(view)},icon('popout',18),h('span',null,'Pop out'));
    if(bar)bar.append(b);else if(view==='home'){b.classList.add('lone');m.append(b);}
    markOut();m.querySelectorAll('.areas>button').forEach((t,i)=>t.addEventListener('contextmenu',e=>{e.preventDefault();outMenu(t,areaOf(view)[2][i][0]);}));};
  const side1=side;side=function(){side1();document.querySelectorAll('#side .nav[data-v]').forEach(n=>n.addEventListener('contextmenu',e=>{e.preventDefault();const a=areas().find(x=>x[0]===n.dataset.v);outMenu(n,lastTab[a[0]]||a[2][0][0]);}));};
}else{
  document.documentElement.classList.add('popped');
  side=function(){document.title=`${tabName(view)} - ${B.title}`;};
  wordSoon=()=>{};let told;wordFor=()=>{push();disk.toMain({t:'word'});return new Promise(r=>{told=r;setTimeout(r,6000);});};
  save=async()=>push();backupList=()=>{};
  disk.onPop((id,m)=>{
    if(m.t==='state'){S=JSON.parse(m.s);base=JSON.parse(m.s);wordState=m.word||{};appV=m.v;B=by(S.books,S.current)||S.books[0];ready=true;applyLook();render();}
    else if(m.t==='show'){view=m.view;uiSet(m.ui);query='';trail.length=0;if(ready)render();}
    else if(!ready)return;
    else if(m.t==='patch'){push();take(m.p);}
    else if(m.t==='word'){wordState=m.w;wordLabel();if(told){told();told=null;}}
    else if(m.t==='bad')toast(m.m);
    else if(m.t==='flush'){const a=document.activeElement;if(a&&a.blur)a.blur();push();disk.popFlushed();}});
}
