'use strict';
/* chapter text is kept as paragraphs of runs: [text, style], style 1 italic, 2 bold */
const BLOCK=/^(P|DIV|H\d|LI|BLOCKQUOTE|TR|SECTION|ARTICLE|UL|OL|TABLE)$/;
function readText(root){const out=[];let cur=null;const open=()=>{if(!cur)out.push(cur=[]);};
  const w=(n,f)=>{if(n.nodeType===3){const t=n.data.replace(/[\r\n\t]+/g,' ').replace(/\u00a0/g,' ');if(!t||(!cur&&!t.trim()))return;open();const l=cur[cur.length-1];if(l&&l[1]===f)l[0]+=t;else cur.push([t,f]);return;}
    if(n.nodeType!==1||/^(STYLE|SCRIPT|HEAD|TITLE|META)$/.test(n.tagName))return;
    if(n.tagName==='BR'){const lone=n.parentNode&&BLOCK.test(n.parentNode.tagName)&&n.parentNode.childNodes.length===1;if(!lone)cur=null;return;}
    const b=BLOCK.test(n.tagName);let g=f;if(/^(I|EM)$/.test(n.tagName)||/italic/.test(n.style.fontStyle))g|=1;if(/^(B|STRONG)$/.test(n.tagName)&&n.style.fontWeight!=='normal'||/bold|[6-9]00/.test(n.style.fontWeight))g|=2;
    if(b){cur=null;if(/^(P|DIV)$/.test(n.tagName)&&!n.textContent.trim()&&!n.querySelector('p,div')){out.push([]);return;}}
    n.childNodes.forEach(c=>w(c,g));if(b)cur=null;};
  root.childNodes.forEach(c=>w(c,0));return out;}
const paras=b=>(b&&b.length?b:[[]]).map(p=>{const e=h('p');for(const [t,f] of p){let n=document.createTextNode(t);if(f&1)n=h('i',null,n);if(f&2)n=h('b',null,n);e.append(n);}if(!p.length)e.append(h('br'));if(p.map(r=>r[0]).join('').trim()==='* * *')e.className='brk';return e;});
const plain=c=>(c.body||[]).map(p=>p.map(r=>r[0]).join('')).join('\n');
const words=c=>(plain(c).match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu)||[]).length;
const written=c=>plain(c).trim().length>0;
let wt,wordState={};
function wordSoon(){clearTimeout(wt);wt=setTimeout(wordNow,2500);}
const wordNow=()=>{clearTimeout(wt);return ready?wordFor(B):undefined;};
async function wordFor(b){if(b.kind==='dnd')return {none:true};const id=b.id,cs=b.acts.flatMap(a=>b.chapters.filter(c=>c.actId===a.id));
  const trim=b=>{b=[...b];while(b.length&&!b[b.length-1].map(r=>r[0]).join('').trim())b.pop();return b;};
  const r=await disk.word({id,title:b.title,chapters:cs.map((c,i)=>({n:i+1,title:c.title,body:c.body||[],w:written(c)})).filter(c=>c.w).map(({n,title,body})=>({n,title,body:trim(body)}))});
  if(id===B.id){wordState=r;wordLabel();}
  if(r.copy)toast(`You had changed the Word file yourself, so that version was kept as “${r.copy}”.`);
  if((r.busy||r.error)&&id===B.id)wt=setTimeout(wordNow,8000);return r;}
function wordLabel(){const e=$('#wordst');if(!e)return;const r=wordState;$('#openword').disabled=!r.path;
  e.textContent=r.busy?'The Word file is open. Close it in Word and it will catch up. Your writing is safe here.':r.error?'Word file not saved: '+r.error:r.path?'Word file saved '+new Date(r.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'The Word file appears once you start writing.';}
function write(m){
  const cs=chapters();const c=by(cs,sel.ch)||cs[0];const total=h('span.hint');const tot=()=>{total.textContent=cs.reduce((n,x)=>n+words(x),0).toLocaleString()+' words in the book';};tot();
  m.append(h('div.bar',null,h('h1',null,'Write'),total,goalStrip(),h('button.btn',{id:'openword',onclick:async()=>{await wordNow();if(wordState.path){const e=await disk.openWord(wordState.path);if(e)toast(e);}}},'Open Word file'),
    h('button.btn.go',{onclick:()=>{const cur=by(cs,sel.ch);const n={id:uid(),actId:cur?cur.actId:B.acts[0].id,title:'',summary:'',status:'idea',charIds:[],scenes:[]};const i=cur?B.chapters.indexOf(cur)+1:B.chapters.length;B.chapters.splice(i,0,n);sel.ch=n.id;touch();render();focusTitle();}},'Add chapter')));
  if(!c){m.append(h('p.empty',{style:'padding-left:24px'},'Add a chapter to start writing. What you write here is also saved to a Word file, without any of your planning.'),h('p.hint',{id:'wordst',style:'padding-left:28px'}));wordLabel();return;}
  sel.ch=c.id;const li=x=>h('button.li',{class:x===c?'on':'','data-id':x.id,onclick:()=>{sel.ch=x.id;main();}},h('b',null,chName(x)),h('small',null,words(x).toLocaleString()+' words'));
  const up=()=>{const e=document.querySelector(`.li[data-id="${c.id}"]`);e&&e.replaceWith(li(c));tot();};
  const ed=h('div.ed',{contentEditable:'true',spellcheck:true,role:'textbox','aria-multiline':'true','aria-label':'Chapter text','data-ph':'Start writing…'});ed.append(...paras(c.body));
  const mark=()=>{ed.classList.toggle('blank',!ed.textContent.trim()&&ed.children.length<2);[...ed.children].forEach(p=>{if(p.tagName==='P')p.className=p.textContent.trim()==='* * *'?'brk':'';});};mark();
  ed.addEventListener('focus',()=>{document.execCommand('defaultParagraphSeparator',false,'p');document.execCommand('styleWithCSS',false,false);});
  let pasting=false;ed.addEventListener('input',ev=>{const w0=words(c);if(!ed.firstChild){ed.append(...paras());getSelection().collapse(ed.firstChild,0);}c.body=readText(ed);logWords(c.id,words(c)-w0,pasting?'Paste':ev.inputType);mark();touch();up();});
  const insert=b=>{const d=h('div');d.append(...paras(b));document.execCommand('insertHTML',false,b.length===1?d.firstChild.innerHTML:d.innerHTML);};
  ed.addEventListener('paste',e=>{e.preventDefault();const html=e.clipboardData.getData('text/html');let b;if(html)b=readText(new DOMParser().parseFromString(html,'text/html').body);else b=e.clipboardData.getData('text/plain').replace(/\r/g,'').split(/\n+/).map(t=>t?[[t,0]]:[]);b=b.filter(p=>p.length);if(b.length){pasting=true;try{insert(b);}finally{pasting=false;}}});
  ed.addEventListener('drop',e=>e.preventDefault());
  const cmd=(t,x,l)=>h('button.btn',{'aria-label':l,title:l,onmousedown:e=>e.preventDefault(),onclick:()=>{ed.focus();x();}},t);
  const plan=S.showPlan!==false;
  const bar=h('div.wb',null,cmd(h('b',null,'B'),()=>document.execCommand('bold'),'Bold'),cmd(h('i',null,'I'),()=>document.execCommand('italic'),'Italic'),cmd('Scene break',()=>{insert([[['* * *',0]],[]]);},'Scene break'),h('span.hint',{id:'wordst',style:'margin:0 auto 0 8px'}),
    h('button.btn',{onclick:()=>{S.showPlan=!plan;touch();main();}},plan?'Hide plan':'Show plan'));
  const pp=by(B.characters,c.povId),wh=by(B.world,c.placeId);const P=(l,t)=>t?[h('div.lab',null,l),h('p',{style:'margin:0 0 14px;white-space:pre-wrap'},t)]:null;
  const has=c.summary||c.scenes.length||c.conflict||c.change||pp||wh||c.notes;
  m.append(h('div.body',null,h('div.list',null,cs.map(li)),h('div.wcol',null,bar,h('div.page.paper',{'data-k':c.id},h('div',null,title(c,'title','Chapter title',up),ed))),
    plan&&h('div.panel.plan',{'data-k':'p'+c.id},h('h2',{style:'margin-bottom:12px'},'Plan for this chapter'),has?[P('Told by',pp&&nm(pp,'Unnamed')),P('Where',wh&&nm(wh,'Unnamed')),P('What happens',c.summary),c.scenes.length?[h('div.lab',null,'Scenes'),h('ol',{style:'margin:0 0 14px;padding-left:22px'},c.scenes.map(s=>h('li',null,s.text||'Not described yet')))]:null,P('What stands in the way',c.conflict),P('What is different by the end',c.change),P('Notes',c.notes)]:h('p.hint',null,'Nothing planned for this chapter yet.'),h('button.btn',{onclick:()=>go('outline','ch',c.id)},'Edit plan'))));
  wordLabel();
}
