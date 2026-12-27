'use strict';
/* who is where */
const PCOL=['#a2342c','#2f6f7a','#86620f','#4f6b35','#5d5488','#9b3f68','#2d5a94','#7a4a2b','#3c3f46','#0f766e'];
function colorOf(p){if(p.color==null){const n=PCOL.map((_,i)=>B.characters.filter(x=>x.color===i).length);p.color=n.indexOf(Math.min(...n));}return PCOL[p.color%PCOL.length];}
const why=(p,c)=>c.povId===p.id?'tells':(c.charIds||[]).includes(p.id)?'listed':B.events.some(e=>e.ch===c.id&&(e.charIds||[]).includes(p.id))?'event':B.maps.some(m=>(m.who||[]).some(w=>w.char===p.id&&w.ch===c.id))?'map':'';
const initials=n=>(n||'?').trim().split(/\s+/).map(w=>[...w][0]).slice(0,2).join('').toUpperCase();
function gapsOf(p,cs,min){const seen=cs.map((c,i)=>why(p,c)?i:-1).filter(i=>i>=0),out=[];seen.forEach((s,i)=>{const n=i+1<seen.length?seen[i+1]:cs.length;if(n-s-1>=min)out.push({from:s+1,to:n-1,end:i+1===seen.length});});return {seen,out};}
function everyone(m){
  const cs=chapters(),min=S.gap||3,gp=h('select.in',{style:'width:auto','aria-label':'Point out absences',onchange:e=>{S.gap=+e.target.value;touch();main();}},[2,3,5,8,12].map(n=>h('option',{value:n},`Point out ${n} or more chapters away`)));gp.value=min;
  m.append(h('div.bar',null,h('h1',null,'Where is everyone'),gp,h('button.btn',{onclick:()=>{whoOn=true;go('map');}},'See them on the map')));
  if(!B.characters.length||!cs.length){m.append(h('p.empty',{style:'padding-left:24px'},!B.characters.length?'Add some characters first. Then this shows which chapters each one is in, and who drops out of the story for too long.':'Add some chapters to your outline first. Then this shows which ones each character is in.'),h('div',{style:'padding-left:28px'},h('button.btn',{onclick:()=>go(B.characters.length?'outline':'characters')},B.characters.length?'Go to the outline':'Go to characters')));return;}
  const rows=B.characters.map(p=>({p,...gapsOf(p,cs,min)}));const rg=g=>g.from===g.to?`chapter ${g.from+1}`:`chapters ${g.from+1} to ${g.to+1}`;
  const notes=rows.flatMap(r=>!r.seen.length?[[r.p,'is not in any chapter yet']]:r.out.map(g=>[r.p,g.end?`is not seen after chapter ${g.from}`:`is missing from ${rg(g)}`]));
  const g=h('div.eg',{style:`grid-template-columns:230px repeat(${cs.length},46px)`});const at=(el,c,r,n=1)=>{el.style.gridColumn=`${c+2}/span ${n}`;el.style.gridRow=r;g.append(el);return el;};
  const cor=h('div.en');cor.style.gridColumn=1;cor.style.gridRow='1/span 2';g.append(cor);
  B.acts.forEach((a,i)=>{const l=cs.filter(c=>c.actId===a.id);if(l.length)at(h('div.ea',{style:'--a:'+ACTC[i%ACTC.length],title:a.title},a.title),cs.indexOf(l[0]),1,l.length);});
  cs.forEach((c,i)=>at(h('button.ec',{title:chName(c),'aria-label':'Open '+chName(c),onclick:()=>go('outline','ch',c.id)},String(i+1)),i,2));
  rows.forEach(({p,seen,out},r)=>{const col=colorOf(p),row=r+3,nmc=h('button.en',{onclick:()=>go('characters','char',p.id)},h('span.tok',{style:'background:'+col},initials(p.name)),h('span',null,h('b',null,nm(p,'Unnamed')),h('small',null,`${seen.length} of ${cs.length} chapters`)));nmc.style.gridColumn=1;nmc.style.gridRow=row;g.append(nmc);
    if(seen.length>1)at(h('div.el',{style:'--a:'+col}),seen[0],row,seen[seen.length-1]-seen[0]+1);
    cs.forEach((c,i)=>{const w=why(p,c);at(h('button.ex',{class:w,style:'--a:'+col,'aria-pressed':String(!!w),'aria-label':`${nm(p,'Unnamed')}, ${chName(c)}`,title:`${chName(c)}${w==='tells'?' (tells this chapter)':w==='event'?' (in a timeline event)':w==='map'?' (placed on the map)':''}`,
      onclick:()=>{if(w==='tells')return toast(`${nm(p,'This character')} tells this chapter, so they are always in it.`,'Open chapter',()=>go('outline','ch',c.id));if(w==='event')return toast('They are in a timeline event in this chapter.','Open event',()=>{const e=B.events.find(e=>e.ch===c.id&&(e.charIds||[]).includes(p.id));go('timeline','ev',e.id);});
        if(w==='map')return toast('They are placed on the map in this chapter.','Open map',()=>{whoOn=true;whoCh=c.id;sel.map=B.maps.find(m=>(m.who||[]).some(w=>w.char===p.id&&w.ch===c.id)).id;go('map');});
        c.charIds=w?c.charIds.filter(x=>x!==p.id):[...(c.charIds||[]),p.id];touch();main();}},h('i')),i,row);});
    out.forEach(q=>{const n=q.to-q.from+1;at(h('div.gap',{class:q.end?'end':''},n<3?String(n):q.end?'not seen again':n+' away'),q.from,row,n);});});
  m.append(h('div.tl',null,notes.length?h('div.enote',null,notes.slice(0,5).map(([p,t])=>h('p',null,h('b',null,nm(p,'Unnamed')),' '+t+'.')),notes.length>5&&h('p.hint',null,`And ${notes.length-5} more, marked below.`)):h('p.hint',{style:'margin:0 0 14px'},'Nobody drops out of the story for long.'),g,
    h('p.hint',{style:'margin-top:14px'},'Click a square to put someone in a chapter or take them out. A ring means they tell the chapter. Placing someone on the map in a chapter counts too.')));
}
/* characters on the map */
let whoOn=false,whoCh=null,whoPath=true;
const whoNum=w=>w.ch?chNum(w.ch):0;
const stops=(M,id)=>M.who.filter(w=>w.char===id).sort((a,b)=>whoNum(a)-whoNum(b));
function whoAt(M,id){const n=whoCh?chNum(whoCh):0;return stops(M,id).filter(w=>whoNum(w)<=n).pop()||null;}
function whoTokens(M,v,k){const out=[],c=by(B.chapters,whoCh);B.characters.forEach(p=>{const w=whoAt(M,p.id);if(!w)return;const ax=w.x*v.z+v.x,ay=w.y*v.z+v.y;let y=ay,x=ax;while(out.some(o=>Math.abs(o.x-x)<100*k&&Math.abs(o.y-y)<32*k))y+=33*k;
    out.push({p,w,x,y,ax,ay,here:!c||!!why(p,c)});});return out;}
function drawWho(ctx,M,v,k,pick){ctx.save();const n=whoCh?chNum(whoCh):0;
  if(whoPath){ctx.setTransform(v.z,0,0,v.z,v.x,v.y);B.characters.forEach(p=>{const s=stops(M,p.id).filter(w=>whoNum(w)<=n);if(s.length<2)return;ctx.lineCap='round';for(const [c,w] of [['#ffffffcc',5],[colorOf(p),2.6]]){ctx.strokeStyle=c;ctx.lineWidth=w*k/v.z;ctx.setLineDash([7*k/v.z,7*k/v.z]);line(ctx,s.map(w=>[w.x,w.y]));}ctx.setLineDash([]);
      s.slice(0,-1).forEach(w=>{ctx.beginPath();ctx.arc(w.x,w.y,4.5*k/v.z,0,7);ctx.fillStyle=colorOf(p);ctx.fill();ctx.lineWidth=1.5*k/v.z;ctx.strokeStyle='#fff';ctx.stroke();});});}
  ctx.setTransform(1,0,0,1,0,0);ctx.textBaseline='middle';
  for(const t of whoTokens(M,v,k)){if(t.y!==t.ay){ctx.strokeStyle=INK;ctx.lineWidth=1.5*k;line(ctx,[[t.ax,t.ay],[t.x,t.y]]);}
    const name=nm(t.p,'Unnamed'),sub=t.here?'':` (last seen ${t.w.ch?'ch. '+chNum(t.w.ch):'at the start'})`;ctx.font=`700 ${14*k}px ASans, sans-serif`;const w1=ctx.measureText(name).width;ctx.font=`400 ${13*k}px ASans, sans-serif`;const w2=sub?ctx.measureText(sub).width:0;
    ctx.globalAlpha=t.here?1:.82;ctx.fillStyle='#fffdf6';ctx.strokeStyle=t.p.id===pick?'#a2342c':'#00000040';ctx.lineWidth=(t.p.id===pick?2.5:1)*k;ctx.beginPath();ctx.roundRect(t.x,t.y-12*k,w1+w2+28*k,24*k,6*k);ctx.fill();ctx.stroke();
    ctx.textAlign='left';ctx.fillStyle='#1b2a2e';ctx.font=`700 ${14*k}px ASans, sans-serif`;ctx.fillText(name,t.x+20*k,t.y+k);ctx.fillStyle='#55686b';ctx.font=`400 ${13*k}px ASans, sans-serif`;ctx.fillText(sub,t.x+20*k+w1,t.y+k);
    ctx.globalAlpha=1;ctx.beginPath();ctx.arc(t.x,t.y,15*k,0,7);ctx.fillStyle=t.here?colorOf(t.p):'#fffdf6';ctx.fill();ctx.lineWidth=2.5*k;ctx.strokeStyle=t.here?'#fff':colorOf(t.p);ctx.stroke();ctx.fillStyle=t.here?'#fff':colorOf(t.p);ctx.textAlign='center';ctx.font=`700 ${13*k}px ASans, sans-serif`;ctx.fillText(initials(t.p.name),t.x,t.y+k);}
  ctx.restore();}
/* names */
const STYLES={
 flowing:['Flowing and graceful',{o:'l,el,il,s,th,f,n,v,c,m,ael,r,g,l,sil,cal',v:'a,e,i,ae,ia,ie,o,ea',m:'l,r,n,th,l,v,nd,ll,r,s,lin,ril,m,dr',f:'iel,ara,ienne,wen,ira,elle,ia,aeth',h:'ion,aer,orin,iel,as,anor,ir,eth',p:'lorien,athil,emar,ielle,anor,dell,othiel,mere',s:'avel,indar,ethil,amor,isse,orael'}],
 north:['Northern and rugged',{o:'h,th,br,sk,st,g,k,r,v,sv,b,fr,hr,t,d,gr',v:'a,o,u,ei,e,i,y,au',m:'r,ld,rn,gr,lf,rd,nn,g,lv,rk,st,m,dr,sk',f:'hild,a,run,dis,ga,veig,na,rika',h:'gar,ulf,mund,var,rik,ar,stein,brand',p:'heim,vik,gard,fell,stad,dal,holt,ness',s:'sson,dahl,skar,berg,strand,vold'}],
 desert:['Desert and sunlit',{o:'z,s,q,k,n,h,r,j,t,d,m,sh,kh,f,y,b',v:'a,i,u,aa,a,ee,o,ai',m:'r,h,z,m,l,sh,q,d,rr,n,b,kh,f,hr',f:'ira,ama,isa,eh,ila,ana,una,iya',h:'im,ar,an,ir,ud,eem,ash,oun',p:'abad,ishar,un,ahra,amat,esh,arran,ikhet',s:'zahir,rani,mazar,shadi,qesh,hadar'}],
 harsh:['Harsh and guttural',{o:'g,kr,z,gr,dr,k,b,ur,sk,m,th,v,gh,r,sh,n',v:'a,u,o,a,u,i,aa,e',m:'g,z,kk,rg,zg,r,gr,th,rk,zz,gh,b,k,dr',f:'a,ka,ush,ra,zha,ga,ith,na',h:'uk,ak,or,ash,ug,oth,ar,okh',p:'gath,mok,dur,krag,zhul,goroth,nakh,barr',s:'gash,mog,drak,rukh,zod,karn'}],
 empire:['Old empire',{o:'c,m,v,au,t,l,j,p,s,val,ma,d,cor,f,n,oct',v:'a,i,e,u,o,ae,a,i',m:'r,l,t,v,ss,n,rc,ll,c,d,lv,nt,x,st',f:'ia,ina,illa,ora,ena,ula,ana,ela',h:'us,ius,anus,ax,o,ian,or,erus',p:'ium,ona,entia,ara,polis,antium,oria,essa',s:'anus,ianus,ovar,entis,aro,ellian'}],
 island:['Island and open',{o:'k,m,n,l,h,t,w,p,k,ka,m,r,ma,f,v,s',v:'a,o,i,u,e,ai,ao,ea',m:'l,n,k,m,h,l,w,n,t,p,r,v,ng,k',f:'ani,ea,ina,alei,ua,ela,ora,ini',h:'oa,eko,anu,ako,imo,ai,ono,aro',p:'loa,mana,nui,wai,hiva,moana,roa,teki',s:'kalo,manu,tane,waru,lani,pono'}],
 wood:['Misty and old',{o:'br,c,g,d,gw,m,n,r,f,t,ll,b,ca,mor,s,dr',v:'a,e,o,i,ai,y,ei,u',m:'nn,r,ll,dd,g,w,rn,v,dr,l,th,n,gh,rw',f:'wen,eth,a,yn,aidh,wyn,ona,edd',h:'an,och,wyn,or,gan,aith,ric,en',p:'dun,wy,more,glen,avon,loch,mor,bryn',s:'agh,ewin,adoc,ogan,arrow,innis'}]};
const TYPES=[['any','Anyone'],['f','Feminine'],['m','Masculine'],['s','Family or house'],['p','Place']];
const newCulture=(name,style)=>({id:uid(),name:name||'',style:style||'flowing',seed:Math.floor(Math.random()*1e9),samples:'',kept:[]});
function rng(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
// Each culture keeps a fixed, small set of sounds, so everything it produces sounds related.
function soundsOf(c){const st=(STYLES[c.style]||STYLES.flowing)[1],r=rng(c.seed),take=(k,n)=>{const a=[...new Set(st[k].split(',').map(x=>x.trim()))];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);};
  const z={o:take('o',8),v:take('v',4),m:take('m',7),f:take('f',4),h:take('h',4),p:take('p',4),s:take('s',3),e:[]};
  const ex=(c.samples||'').toLowerCase().split(/[\s,;\n]+/).filter(w=>/^[\p{L}'’\-]{2,}$/u.test(w));
  if(ex.length>=3){const V=/[aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+/u,o=[],v=[],m=[],e=[];ex.forEach(w=>{const parts=w.match(/[aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+|[^aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+/gu)||[];const vs=parts.map(x=>V.test(x));
      if(!vs[0])o.push(parts[0]);else o.push('');parts.forEach((x,i)=>{if(vs[i])v.push(x);else if(i&&i<parts.length-1)m.push(x);});const li=vs.lastIndexOf(true);if(li>0)e.push(parts.slice(li).join(''));});
    if(o.length)z.o=o;if(v.length)z.v=v;if(m.length>2)z.m=m;z.e=e;}
  return z;}
const NOPE=/fuck|shit|cunt|rape|nazi|slut|whor|dick|cock|arse|anus$|penis|vagin|nig+[ae]|fag|kike|porn|tits|^ass|(.)\1\1/i,KNOWN=new Set('frodo,bilbo,gandalf,aragorn,arwen,legolas,sauron,elrond,geralt,arya,sansa,daenerys,eragon,drizzt,rohan,mordor,gondor,elsa,moana,islam,hitler,jesus,muhammad,moses,buddha,allah'.split(','));
function makeNames(c,type,n){const z=soundsOf(c),R=a=>a[Math.floor(Math.random()*a.length)],isV=s=>/^[aeiouyæ]/.test(s),endV=s=>/[aeiouyæ]$/.test(s);
  const used=new Set([...B.characters,...B.world].map(x=>(x.name||'').toLowerCase()).concat(B.cultures.flatMap(x=>x.kept.map(k=>k.text.toLowerCase()))).flatMap(s=>[s,...s.split(' ')])),out=[];
  for(let t=0;t<n*80&&out.length<n;t++){const k=type==='any'?(Math.random()<.5?'f':'h'):type==='m'?'h':type;let w=R(z.o);if(!endV(w)||!w)w+=R(z.v);const mids=k==='p'||k==='s'?(Math.random()<.45?1:0):(Math.random()<.3?1:0);
    for(let i=0;i<mids;i++)w+=R(z.m)+R(z.v);let e=(k==='f'||k==='h')&&z.e.length&&Math.random()<(type==='any'?.85:.5)?R(z.e):R(z[k]);if(isV(e)){w+=R(z.m);}else if(Math.random()<.35)w+=R(z.m).slice(-1);w+=e;
    w=w.replace(/(.)\1\1+/g,'$1$1').replace(/([aeiouy]{2})[aeiouy]+/g,'$1');const name=w[0].toUpperCase()+w.slice(1);
    if(w.length<3||w.length>(k==='p'||k==='s'?12:9)||/[^aeiouyæ'’\-àáâäãåèéêëìíîïòóôöõøùúûüýÿāēīōū]{4,}/.test(w)||NOPE.test(w)||KNOWN.has(w)||used.has(w)||out.includes(name)||(t<n*50&&out.filter(x=>x.slice(0,2)===name.slice(0,2)).length>=2))continue;out.push(name);}
  return out;}
let nameType='any';const batches={};
function peopleNames(m,tabs){
  const add=()=>{const k=Object.keys(STYLES),c=newCulture('',k[B.cultures.length%k.length]);B.cultures.push(c);sel.cult=c.id;touch();render();focusTitle();};
  m.append(h('div.bar',null,h('h1',null,'Names'),h('button.btn.go',{onclick:add},'Add culture')),tabs);const c=by(B.cultures,sel.cult)||B.cultures[0];
  if(!c){m.append(h('p.empty',{style:'padding-left:24px'},'Add a culture from your world and choose how its language sounds. Every name it makes will sound like it comes from the same place, and the other tabs can use its sounds too.'));return;}
  sel.cult=c.id;const up=()=>{const e=document.querySelector(`.li[data-id="${c.id}"] b`);if(e)e.textContent=c.name||'Unnamed culture';};
  const key=c.id+nameType;const fresh=()=>{for(const k in batches)if(k.startsWith(c.id))delete batches[k];};const res=h('div.ng'),kept=h('div');
  const use=(text,type)=>{if(type==='p'){const w={id:uid(),kind:'place',name:text};B.world.push(w);touch();side();toast(`${text} added to your world.`,'Open',()=>go('world','world',w.id));}else{const p=newChar();p.name=text;p.cultureId=c.id;B.characters.push(p);touch();side();toast(`${text} added to your characters.`,'Open',()=>go('characters','char',p.id));}dk();dr();};
  const keepIt=(text,type)=>{c.kept.push({id:uid(),text,type});touch();dr();dk();};
  const useBtn=(t,ty)=>ty==='s'?null:h('button.link',{onclick:()=>use(t,ty)},ty==='p'?'New place':'New character');
  function dr(){const l=batches[key]=batches[key]||makeNames(c,nameType,12);const has=t=>c.kept.some(k=>k.text===t);res.replaceChildren(...l.map(t=>h('div.nc',null,h('b',null,t),h('div',null,h('button.link',{disabled:has(t),onclick:()=>keepIt(t,nameType)},has(t)?'Kept':'Keep'),useBtn(t,nameType)))));}
  function dk(){kept.replaceChildren(...(c.kept.length?TYPES.map(([k,t])=>{const l=c.kept.filter(x=>x.type===k);return l.length?h('div',null,h('div.lab',{style:'margin-top:12px'},t),h('div.ng',null,l.map(x=>h('div.nc',null,h('b',null,x.text),h('div',null,useBtn(x.text,k),h('button.link',{'aria-label':'Remove '+x.text,onclick:()=>{c.kept=c.kept.filter(y=>y!==x);touch();dk();dr();}},'Remove')))))):null;}).filter(Boolean):[h('p.hint',{style:'margin:0'},'Names you keep are listed here, ready when you need them.')]));}
  dr();dk();
  m.append(h('div.body',null,h('div.list',null,B.cultures.map(x=>h('button.li',{class:x===c?'on':'','data-id':x.id,onclick:()=>{sel.cult=x.id;main();}},h('b',null,x.name||'Unnamed culture'),h('small',null,(STYLES[x.style]||STYLES.flowing)[0])))),
    h('div.page',{'data-k':c.id},h('div',null,title(c,'name','Culture',up),h('div.two',null,h('div',null,pick(c,'style','How it sounds',Object.entries(STYLES).map(([k,v])=>[k,v[0]]),{must:1,on:()=>{fresh();main();}}),h('button.btn.sm',{style:'margin:-4px 0 14px',onclick:()=>{c.seed=Math.floor(Math.random()*1e9);fresh();touch();dr();}},'Try a different mix of sounds')),
      field(c,'samples','Names you already like from here',{ph:'Three or more, separated by commas. New names will copy their sound.',on:()=>{fresh();clearTimeout(names.t);names.t=setTimeout(()=>{if(view==='names'&&nameTab==='people'&&sel.cult===c.id)dr();},500);}})),
      h('div.sec',null,h('div',{style:'display:flex;align-items:flex-start;gap:10px'},h('div.chips',{style:'flex:1'},TYPES.filter(t=>t[0]!=='p').map(([k,t])=>h('button.chip',{class:nameType===k?'on':'','aria-pressed':String(nameType===k),onclick:()=>{nameType=k;main();}},t))),h('button.btn.go',{onclick:()=>{delete batches[key];dr();}},'New names')),res),
      h('div.sec',null,h('h2',null,'Kept names'),kept),h('div.sec',null,h('button.btn',{onclick:()=>remove('Culture',()=>{B.cultures=B.cultures.filter(x=>x!==c);sel.cult=null;B.characters.forEach(p=>{if(p.cultureId===c.id)p.cultureId=null;});})},'Delete culture'))))));
}
function nameHelp(p,done){const box=h('div');const row=h('div',{style:'display:flex;gap:8px;align-items:flex-end;margin-bottom:14px'});
  if(!B.cultures.length)return h('p.hint',{style:'margin:0 0 14px'},'Need a name? ',h('button.link',{style:'text-decoration:underline',onclick:()=>go('names','cult',null)},'Set up a culture in Names'));
  const show=()=>{const c=by(B.cultures,p.cultureId);if(!c){toast('Choose a culture first.');return;}out.replaceChildren(...makeNames(c,'any',8).map(t=>h('button.chip',{onclick:()=>{p.name=t;touch();done(t);}},t)));out.style.marginBottom='14px';};
  const out=h('div.chips',{style:'margin:0'}),pk=pick(p,'cultureId','Culture',B.cultures.map(c=>[c.id,c.name||'Unnamed culture']),{on:()=>out.replaceChildren()});pk.style.cssText='margin:0;width:260px';row.append(pk,h('button.btn',{onclick:show},'Suggest names'));box.append(row,out);return box;}
