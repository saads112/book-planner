'use strict';
/* the hero's journey: twelve stages on a wheel, the known world above the line and the strange one below it */
const HJ=[
 ['home','The ordinary world','Life before the story starts. Show what your hero is used to, what they are good at, and what is missing.','What does a normal day look like, and what is wrong with it?',0],
 ['call','The call to adventure','Something breaks the routine. A problem, an offer or a threat that cannot be ignored for long.','What happens, and why does it land on this person?',0],
 ['refusal','Refusing the call','The hero hesitates. This shows what they stand to lose and what they are afraid of.','Why do they say no, and what would staying cost?',0],
 ['mentor','Meeting the mentor','Someone or something gives the hero help: advice, training, a tool, or a push.','Who helps them, and what do they hand over?',0],
 ['threshold','Crossing the threshold','The hero commits and leaves the known world. After this, going back is not simple.','What do they do that they cannot undo?',1],
 ['tests','Tests, allies and enemies','The new world has its own rules. The hero learns them the hard way, and finds out who to trust.','What goes wrong, who joins them, and who is against them?',1],
 ['cave','Nearing the inmost cave','The biggest danger is close. The hero prepares, doubts, or changes the plan.','What are they walking toward, and what scares them most about it?',1],
 ['ordeal','The ordeal','The hero faces their worst fear and comes close to losing everything. Something in them dies here, or someone does.','What do they face, and what does it take from them?',1],
 ['reward','The reward','They survived, and they have something to show for it: an object, the truth, or a new view of themselves.','What do they gain, and is it what they wanted?',1],
 ['back','The road back','The hero turns toward home, but the ordeal has consequences and they are catching up.','What chases them, or pulls them back in?',2],
 ['rebirth','The resurrection','One last test, with more at stake than ever. The hero can only pass it as the person they have become.','What can they do now that they could not have done at the start?',2],
 ['return','The return with the gift','The hero comes home changed, and brings something that helps the people there.','What is different, in them and at home?',2]];
const HJP=['Leaving home','In the strange world','Coming back'];
const newJourney=()=>({id:uid(),charId:null,name:'',steps:HJ.map(([key])=>({id:uid(),key,text:'',ch:null}))});
const hjOf=s=>HJ.find(x=>x[0]===s.key),hjTitle=s=>s.key?(s.name||'').trim()||hjOf(s)[1]:s.title||'Your own stage',hjDone=s=>!!(s.text||'').trim();
const hjHero=j=>{const c=by(B.characters,j.charId);return c?nm(c,'Unnamed'):(j.name||'').trim();};
function journeyUpgrade(b){b.journeys=b.journeys||[];b.journeys.forEach(j=>{j.steps=j.steps||[];j.steps.forEach(s=>{if(s.ch&&!by(b.chapters,s.ch))s.ch=null;});if(j.charId&&!by(b.characters,j.charId))j.charId=null;});}
// the twelve keep their places on the wheel; a stage of your own sits between its neighbors
function hjAngles(st){const a=st.map(s=>s.key?HJ.findIndex(x=>x[0]===s.key)*30:null);a.forEach((v,i)=>{if(v!=null)return;let p=i,n=i;while(p>=0&&a[p]==null)p--;while(n<st.length&&st[n].key==null)n++;const A=p<0?-30:HJ.findIndex(x=>x[0]===st[p].key)*30,Z=n>=st.length?360:HJ.findIndex(x=>x[0]===st[n].key)*30;a[i]={A,Z,k:i-p,n:n-p};});return a.map(v=>typeof v==='number'?v:v.A+(v.Z-v.A)*v.k/v.n);}
function journey(m){
  if(!B.journeys.length)B.journeys.push(newJourney());const j=by(B.journeys,sel.hj)||B.journeys[0];sel.hj=j.id;const st=j.steps,ang=hjAngles(st);
  const label=x=>hjHero(x)||'Unnamed hero',js=B.journeys.length>1?h('select.in',{'aria-label':'Which journey',style:'width:auto',onchange:e=>{sel.hj=e.target.value;main();}},B.journeys.map(x=>h('option',{value:x.id,selected:x===j},label(x)))):null;
  m.append(h('div.bar',null,h('h1',null,'Hero’s journey'),js,h('button.btn',{onclick:()=>{const x=newJourney();B.journeys.push(x);sel.hj=x.id;touch();render();}},'Add another hero')));
  const R=146,C=190,pt=(a,r=R)=>[C+Math.sin(a*Math.PI/180)*r,C-Math.cos(a*Math.PI/180)*r],mid=h('div.hjm'),wheel=h('div.hjw');
  wheel.innerHTML=`<svg viewBox="0 0 380 380" aria-hidden="true"><path class="deep" d="M${C-R} ${C}A${R} ${R} 0 0 0 ${C+R} ${C}Z"/><circle class="ring" cx="${C}" cy="${C}" r="${R}"/><path class="line" d="M6 ${C}H374"/></svg>`;
  wheel.append(h('span.hjk.up',null,'The known world'),h('span.hjk.dn',null,'The strange world'),mid);
  const rest=()=>{const l=st.filter(s=>!s.skip),n=l.filter(hjDone).length;mid.replaceChildren(h('b',null,hjHero(j)||'Your hero'),h('span',null,n===l.length&&n?'The journey is complete':`${n} of ${l.length} stages filled in`));};
  const nodes=st.map((s,i)=>{const [x,y]=pt(ang[i]),say=()=>mid.replaceChildren(h('b',null,hjTitle(s)),h('span',null,s.skip?'Left out':s.ch&&by(B.chapters,s.ch)?chName(by(B.chapters,s.ch)):hjDone(s)?'Filled in':'Nothing here yet'));
    return h('button.hjn',{'data-n':s.id,class:s.key?'':'own',style:`left:${x/3.8}%;top:${y/3.8}%`,onmouseenter:say,onmouseleave:rest,onfocus:say,onblur:rest,onclick:()=>{const e=document.querySelector(`.hjs[data-id="${s.id}"]`);e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});const f=e.querySelector('textarea');f&&f.focus({preventScroll:true});}},s.key?String(HJ.findIndex(q=>q[0]===s.key)+1):'+');});wheel.append(...nodes);
  const mark=()=>{st.forEach((s,i)=>{const n=nodes[i];n.classList.toggle('full',hjDone(s)&&!s.skip);n.classList.toggle('out',!!s.skip);n.setAttribute('aria-label',`${hjTitle(s)}, ${s.skip?'left out':hjDone(s)?'filled in':'empty'}`);});rest();};
  // the classic name is there to start with; clearing a new name brings it back
  const nameBox=(s,d)=>{const back=h('button.link',{title:`Change it back to “${d[1]}”`,onclick:()=>{s.name='';touch();main();}},'Use the original name'),i=h('input.in.hjnm',{value:hjTitle(s),'aria-label':`Name of stage ${HJ.indexOf(d)+1}`,oninput:()=>{const v=i.value.trim();s.name=v===d[1]?'':i.value;back.hidden=!(s.name||'').trim();touch();mark();},onblur:()=>{if(!i.value.trim())i.value=d[1];},onkeydown:e=>{if(e.key==='Enter')i.blur();}});back.hidden=!(s.name||'').trim();return [i,back,h('button.link',{'aria-label':`Rename ${hjTitle(s)}`,onclick:()=>{i.focus();i.select();}},'Rename')];};
  const list=h('div'),chs=chapters();let part=-1;
  st.forEach((s,i)=>{const d=s.key&&hjOf(s);if(d&&d[4]!==part){part=d[4];list.append(h('h2.hjp',null,HJP[part]));}
    const c=h('div.hjs',{'data-id':s.id,class:s.skip?'out':''},h('div.hjt',null,h('span.hjnum',null,s.key?String(HJ.findIndex(q=>q[0]===s.key)+1):'+'),s.key?(s.skip?h('h3',null,hjTitle(s)):nameBox(s,d)):field(s,'title','Name of this stage',{line:1,bare:1,ph:'Name your own stage',on:mark}),
        h('button.link',{onclick:()=>{if(s.key){s.skip=!s.skip;touch();main();}else remove('Stage',()=>st.splice(i,1));}},s.key?(s.skip?'Put it back':'Leave it out'):'Delete')),
      s.skip?null:[d&&h('p.hjd',null,d[2]),field(s,'text',hjTitle(s),{bare:1,ph:d?d[3]:'What happens here?',on:mark}),
        h('div.hjc',null,chs.length?pick(s,'ch','Happens in',chs.map(x=>[x.id,chName(x)]),{none:'No chapter yet',bare:1,on:main}):null,s.ch&&by(B.chapters,s.ch)?h('button.link',{style:'text-decoration:underline',onclick:()=>go('outline','ch',s.ch)},'Open chapter'):null,h('button.link',{onclick:()=>{const x={id:uid(),key:null,title:'',text:'',ch:null};st.splice(i+1,0,x);touch();main();const e=document.querySelector(`.hjs[data-id="${x.id}"]`);e.scrollIntoView({block:'center'});e.querySelector('input').focus({preventScroll:true});}},'Add your own stage after this'))]);
    list.append(c);});
  m.append(h('div.body.hjb',null,h('div.hjl',{'data-k':'wheel'},wheel,B.characters.length?pick(j,'charId','Whose journey is it?',B.characters.map(c=>[c.id,nm(c,'Unnamed')]),{none:'Choose a character',on:main}):field(j,'name','Whose journey is it?',{line:1,ph:'Your hero’s name',on:rest}),h('p.hint',{style:'margin:0 0 14px'},'Fill in the stages in any order. Leave out the ones your story does not need, or add your own.'),B.journeys.length>1?h('button.btn',{onclick:()=>remove('Hero’s journey',()=>{B.journeys=B.journeys.filter(x=>x!==j);sel.hj=null;})},'Delete this journey'):null),h('div.page',{'data-k':'hj'+j.id},list)));mark();}
function journeyPdf({add,H,P,e}){const L=B.journeys.filter(j=>j.steps.some(hjDone));if(!L.length)return;H('Hero’s journey');L.forEach(j=>{add(`<h3>${e(hjHero(j)||'The hero')}</h3>`);j.steps.filter(s=>hjDone(s)&&!s.skip).forEach(s=>{const c=by(B.chapters,s.ch);add(P(e(hjTitle(s))+(c?` (${e(chName(c))})`:''),s.text));});});}
