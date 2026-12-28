'use strict';
/* who is where */
const PCOL=['#a2342c','#2f6f7a','#86620f','#4f6b35','#5d5488','#9b3f68','#2d5a94','#7a4a2b','#3c3f46','#0f766e'];
function colorOf(p){if(p.color==null){const n=PCOL.map((_,i)=>B.characters.filter(x=>x.color===i).length);p.color=n.indexOf(Math.min(...n));}return PCOL[p.color%PCOL.length];}
const why=(p,c)=>c.povId===p.id?'tells':(c.charIds||[]).includes(p.id)?'listed':B.events.some(e=>e.ch===c.id&&(e.charIds||[]).includes(p.id))?'event':B.maps.some(m=>(m.who||[]).some(w=>w.char===p.id&&w.ch===c.id))?'map':'';
const initials=n=>(n||'?').trim().split(/\s+/).map(w=>[...w][0]).slice(0,2).join('').toUpperCase();
function gapsOf(p,cs,min){const seen=cs.map((c,i)=>why(p,c)?i:-1).filter(i=>i>=0),out=[];seen.forEach((s,i)=>{const n=i+1<seen.length?seen[i+1]:cs.length;if(n-s-1>=min)out.push({from:s+1,to:n-1,end:i+1===seen.length});});return {seen,out};}
function everyone(m){
  const cs=chapters(),min=S.gap||3,gp=h('select.in',{style:'width:auto','aria-label':'Point out absences',onchange:e=>{S.gap=+e.target.value;touch();main();}},[2,3,5,8,12].map(n=>h('option',{value:n},`Point out ${n} or more chapters away`)));gp.value=min;
  m.append(h('div.bar',null,h('h1',null,'Where is everyone'),gp,h('button.btn',{onclick:()=>{whoOn=true;faithOn=false;go('map');}},'See them on the map')));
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
        if(w==='map')return toast('They are placed on the map in this chapter.','Open map',()=>{whoOn=true;faithOn=false;whoCh=c.id;sel.map=B.maps.find(m=>(m.who||[]).some(w=>w.char===p.id&&w.ch===c.id)).id;go('map');});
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
 wood:['Misty and old',{o:'br,c,g,d,gw,m,n,r,f,t,ll,b,ca,mor,s,dr',v:'a,e,o,i,ai,y,ei,u',m:'nn,r,ll,dd,g,w,rn,v,dr,l,th,n,gh,rw',f:'wen,eth,a,yn,aidh,wyn,ona,edd',h:'an,och,wyn,or,gan,aith,ric,en',p:'dun,wy,more,glen,avon,loch,mor,bryn',s:'agh,ewin,adoc,ogan,arrow,innis'}],
 /* n: how many middle syllables, j: a mark that breaks the word, x: longest name */
 serpent:['Hissing and serpentine',{o:'s,ss,z,sh,sz,sl,x,sk,ys,ish,ass,zy,sv',v:'i,a,y,e,i,y',m:'ss,sh,zz,sl,z,ks,sth,s,rs,lz',f:'issa,assi,yss,ishe,ezzi,ysha',h:'iss,ath,ossk,yssk,ezz,ash',p:'issk,assar,yssith,oshess,izath',s:'issaal,yzz,ashesk,ossith'}],
 insect:['Clicking and insect-like',{o:'k,t,tk,kr,ch,q,x,tz,ts,kt,r,ik,ak',v:'i,a,e,i,a,u',m:'k,t,tch,kt,rk,q,x,tz,kk,rt',f:'ik,itri,ekka,ixi,atki',h:'ak,ikt,irk,ex,otk,itz',p:'ikkar,atix,ektil,okkit,itzak',s:'iktar,ekkit,arrix,otzik',j:"’:.7",n:.1}],
 giant:['Slow and heavy',{o:'b,g,m,d,h,br,gr,dr,w,b,gl,bl',v:'o,oo,u,ou,o,oa',m:'mb,ld,nd,rm,lm,rr,mm,ng,rd,l',f:'omma,ulda,ourna,unda,oma',h:'om,und,oom,olg,orm,umb',p:'oomund,ombar,uldor,ormoth,oundel',s:'umborn,oldrum,oggund,ormoul',n:.55,x:12}],
 tiny:['Small and bouncy',{o:'p,t,b,n,f,tw,w,m,j,z,sn,fl,d,qu',v:'i,o,e,u,i,a',m:'pp,bb,zz,dd,nk,mb,ck,tt,gg,ff',f:'ie,le,ina,ette,ika,y',h:'in,kin,o,ick,el,ip',p:'inook,burrow,ibble,ettle,underhill,umble',s:'ewhistle,ibottom,ettifoot,umblebee,ickle',n:0,x:8}],
 solid:['Short and solid',{o:'br,d,g,t,b,k,h,st,gr,th,r,j,cr,tr,n',v:'a,o,u,e,a,i',m:'n,m,g,rn,ld,k,l,st,nd,ck',f:'a,e,i,da',h:'k,g,rn,m,n,ld,st,ck,rd,lk',p:'rk,ld,ck,rgen,lm,nst',s:'rnock,ldar,ckstone,gdal,mbeck',n:0,x:6}],
 steppe:['Windswept and galloping',{o:'t,b,al,or,kh,ch,j,t,bat,tem,y,ar,d,s',v:'a,o,e,ö,u,a',m:'g,rk,lt,r,b,rg,m,gt,dz,l,ng',f:'gul,ai,etei,una,imaa,ira',h:'ar,ur,ei,uk,udai,etai,an',p:'orum,agan,istan,ulan,etau,orda',s:'urgen,atai,ogul,ekhan,arslan',n:.4}],
 even:['Even and measured',{o:'k,s,t,h,m,n,y,r,sh,k,ts,h,f',v:'a,i,u,e,o',m:'k,m,n,r,s,t,z,sh,g,d,b,y,w',f:'ko,mi,na,ri,ka,yo',h:'to,ro,shi,ta,ki,zo',p:'mura,saki,yama,gawa,shima,nato',s:'moto,zawa,shiro,hara,bane,tani',n:.35,open:1}],
 ghost:['Whispered and ghostly',{o:'wh,h,sh,f,th,w,v,hu,l,m,sw,n',v:'ue,oi,ai,ou,ei,ie,ea',m:'h,sh,w,f,th,l,m,v,n',f:'esh,aue,ilm,oune,uith',h:'ough,aish,oum,uin,eoth,iell',p:'ulloch,aumes,ewhen,ilough,ouvel',s:'emourn,ouhallow,aivesh,ulhaim',n:.15}],
 fey:['Strange and fey',{o:'ny,qu,ph,x,y,ily,ae,wyr,pr,ny,fl,ori,ix',v:'y,i,e,ae,y,o',m:'x,ph,lph,xw,nyx,rth,ll,qu,st,mbr',f:'yx,ixie,ynne,elphe,iphy,ysm',h:'yx,ylt,uck,obin,arrow,ixt',p:'yxwood,elphame,ymoor,ithering,ollow',s:'nettle,thistlewick,ymbriar,foxglim,ylark',x:11}],
 infernal:['Dark and infernal',{o:'az,bel,mal,z,v,mor,bal,x,n,d,as,ba,gr,ur,le',v:'a,e,o,u,a',m:'z,rg,lz,xar,m,ph,v,gr,dr,th,zm',f:'ilith,ezra,azra,oxia,amet',h:'oth,azar,ubal,ephon,agor,modai',p:'azoth,egoroth,ulgrave,ozzar,ashul',s:'zarael,mordrax,gorath,vexul',x:11}],
 celestial:['Bright and solemn',{o:'ser,ur,ra,cam,j,ga,m,s,ha,ari,za,e,ca,o',v:'a,e,i,u,o,a',m:'ph,r,m,b,dr,n,z,th,ch,l',f:'ielle,iah,aphine,uela,ania',h:'iel,uel,ael,aphim,iah,on',p:'aphon,iel,ethel,oriah,ezion',s:'aniel,ithuel,amiel,ezekar',n:.3,x:11}],
 homely:['Plain and homely',{o:'b,t,w,h,p,r,d,n,g,c,m,f,l,s',v:'a,e,i,o,u,e',m:'ll,rr,nd,bb,ck,tt,mm,rl,gg,pp',f:'y,a,ie,sy,ora,en',h:'er,ton,ard,ny,bert,ick',p:'ford,ham,ton,wick,bury,stead,worth',s:'smith,man,er,field,wood,brook,well',n:0,x:9}],
 rhythm:['Rolling and rhythmic',{o:'mb,nd,z,k,t,b,l,s,ny,ch,ng,d,w,o,a',v:'a,o,e,i,u,a',m:'mb,nd,ng,l,z,k,b,nz,ny,w,t',f:'isa,ele,ola,ani,eka,una',h:'ebo,ani,oro,uka,ade,umo',p:'embe,unda,okoro,anzi,abwe,ombasa',s:'ombe,anga,okolo,uzani,imba',n:.6,x:11}],
 chant:['High and chanting',{o:'tsh,l,r,ny,p,k,ch,d,s,t,g,j,n,ph',v:'e,o,a,u,i,e',m:'m,ng,n,nd,k,r,b,ns,l',f:'mo,ma,den,kyi,lha',h:'en,ung,ok,ing,or,am',p:'dzong,lhasar,tang,gompa,ri,dor',s:'tsen,gyal,wang,pa,dorje',n:.1,j:'-:.45'}],
 temple:['Sun-carved and ancient',{o:'x,tl,tz,c,qu,ch,m,h,n,cu,t,iz,ac,te',v:'a,i,o,e,a,i',m:'tl,c,tz,x,z,ch,hu,l,m,ct,y,p',f:'itl,alli,xochi,icue,ayatl',h:'atl,oc,ean,ohtli,itzin,oatl',p:'titlan,tepec,apan,itza,acalco,huacan',s:'coatl,mazin,telolli,xoctli',n:.45,x:12}],
 machine:['Cold and mechanical',{o:'v,x,t,k,z,d,n,r,s,c,br,ax,ex,or',v:'e,o,i,a,u',m:'x,ct,k,rt,v,d,nt,z,rx,pt',f:'exa,ira,onix,eva,ida',h:'ex,on,ix,ax,or,ek,ot',p:'ector,onix,axis,odeum,ex',s:'ektron,axon,ivex,otrix',n:0,j:'-:.35',x:9}]};
const TYPES=[['any','Anyone'],['f','Feminine'],['m','Masculine'],['s','Family or house'],['p','Place']];
const newCulture=(name,style)=>({id:uid(),name:name||'',style:style||'flowing',seed:Math.floor(Math.random()*1e9),samples:'',kept:[]});
function rng(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
// Each culture keeps a fixed, small set of sounds, so everything it produces sounds related.
function soundsOf(c){const st=(STYLES[c.style]||STYLES.flowing)[1],r=rng(c.seed),take=(k,n)=>{const a=[...new Set(st[k].split(',').map(x=>x.trim()))];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);};
  const z={o:take('o',8),v:take('v',4),m:take('m',7),f:take('f',4),h:take('h',4),p:take('p',4),s:take('s',3),e:[],n:st.n,j:st.j,x:st.x,open:st.open};
  const ex=(c.samples||'').toLowerCase().split(/[\s,;\n]+/).filter(w=>/^[\p{L}'’\-]{2,}$/u.test(w));
  if(ex.length>=3){const V=/[aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+/u,o=[],v=[],m=[],e=[];ex.forEach(w=>{const parts=w.match(/[aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+|[^aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüýÿāēīōū]+/gu)||[];const vs=parts.map(x=>V.test(x));
      if(!vs[0])o.push(parts[0]);else o.push('');parts.forEach((x,i)=>{if(vs[i])v.push(x);else if(i&&i<parts.length-1)m.push(x);});const li=vs.lastIndexOf(true);if(li>0)e.push(parts.slice(li).join(''));});
    if(o.length)z.o=o;if(v.length)z.v=v;if(m.length>2)z.m=m;z.e=e;z.n=z.j=z.x=z.open=undefined;}
  return z;}
const NOPE=/vulva|^piss|^poop|semen|fuck|shit|cunt|rape|nazi|slut|whor|dick|cock|arse|anus$|penis|vagin|nig+[ae]|fag|kike|porn|tits|^ass|(.)\1\1/i,KNOWN=new Set('frodo,bilbo,gandalf,aragorn,arwen,legolas,sauron,elrond,geralt,arya,sansa,daenerys,eragon,drizzt,rohan,mordor,gondor,elsa,moana,islam,hitler,jesus,muhammad,moses,buddha,allah'.split(','));
// some languages break a word with a mark, such as K’tikka or Tshe-ling
const brk=(w,z)=>{if(!z.j)return w;const [m,p]=z.j.split(':');return Math.random()<+p?w+m:w;};
function makeNames(c,type,n){const z=soundsOf(c),R=a=>a[Math.floor(Math.random()*a.length)],isV=s=>/^[aeiouyæ]/.test(s),endV=s=>/[aeiouyæ]$/.test(s);
  const used=new Set([...B.characters,...B.world].map(x=>(x.name||'').toLowerCase()).concat(B.cultures.flatMap(x=>x.kept.map(k=>k.text.toLowerCase()))).flatMap(s=>[s,...s.split(' ')])),out=[];
  for(let t=0;t<n*80&&out.length<n;t++){const k=type==='any'?(Math.random()<.5?'f':'h'):type==='m'?'h':type;let w=R(z.o);if(!endV(w)||!w)w+=R(z.v);const mids=Math.random()<(z.n??(k==='p'||k==='s'?.45:.3))?1:0;w=brk(w,z);
    for(let i=0;i<mids;i++)w+=R(z.m)+R(z.v);let e=(k==='f'||k==='h')&&z.e.length&&Math.random()<(type==='any'?.85:.5)?R(z.e):R(z[k]);if(isV(e)){w+=R(z.m);}else if(!z.open&&Math.random()<.35)w+=R(z.m).slice(-1);w+=e;
    w=w.replace(/(.)\1\1+/g,'$1$1').replace(/([aeiouy]{2})[aeiouy]+/g,'$1');const name=w[0].toUpperCase()+w.slice(1);
    if(w.length<3||w.length>(k==='p'||k==='s'?Math.max(12,z.x||0):z.x||9)||/[^aeiouyæ'’\-àáâäãåèéêëìíîïòóôöõøùúûüýÿāēīōū]{4,}/.test(w)||NOPE.test(w)||KNOWN.has(w)||used.has(w)||out.includes(name)||(t<n*50&&out.filter(x=>x.slice(0,2)===name.slice(0,2)).length>=2))continue;out.push(name);}
  return out;}
let nameType='any';const batches={};
const pvw={};
function cultureTab(m,tabs){
  const add=()=>{const k=Object.keys(STYLES),c=newCulture('',k[B.cultures.length%k.length]);B.cultures.push(c);sel.cult=c.id;touch();render();focusTitle();};
  m.append(h('div.bar',null,h('h1',null,'Names'),h('button.btn.go',{onclick:add},'Add culture')),tabs);const c=by(B.cultures,sel.cult)||B.cultures[0];
  if(!c){m.append(h('p.empty',{style:'padding-left:24px'},'Start here. Add a culture from your world and choose how its language sounds. Then the other tabs can make people, places, spells and items that all sound like they come from there.'));return;}
  sel.cult=c.id;const up=()=>{const e=document.querySelector(`.li[data-id="${c.id}"] b`);if(e)e.textContent=c.name||'Unnamed culture';};
  const eg=h('div'),fresh=()=>{delete pvw[c.id];for(const k in batches)if(k.startsWith(c.id))delete batches[k];for(const k in coinBatch)delete coinBatch[k];},
    de=()=>{const p=pvw[c.id]=pvw[c.id]||{any:makeNames(c,'any',6),s:makeNames(c,'s',3),p:makeNames(c,'p',4)};eg.replaceChildren(...[['any','People'],['s','Families'],['p','Places']].map(([k,l])=>h('p.egs',null,h('span',null,l),p[k].join(', '))));};de();
  m.append(h('div.body',null,h('div.list',null,B.cultures.map(x=>h('button.li',{class:x===c?'on':'','data-id':x.id,onclick:()=>{sel.cult=x.id;main();}},h('b',null,x.name||'Unnamed culture'),h('small',null,(STYLES[x.style]||STYLES.flowing)[0])))),
    h('div.page',{'data-k':c.id},h('div',null,title(c,'name','Culture',up),h('div.two',null,h('div',null,pick(c,'style','How it sounds',Object.entries(STYLES).map(([k,v])=>[k,v[0]]),{must:1,on:()=>{fresh();main();}}),h('button.btn.sm',{style:'margin:-4px 0 14px',onclick:()=>{c.seed=Math.floor(Math.random()*1e9);fresh();touch();de();}},'Try a different mix of sounds')),
      field(c,'samples','Names you already like from here',{ph:'Three or more, separated by commas. New names will copy their sound.',on:()=>{fresh();clearTimeout(names.t);names.t=setTimeout(()=>{if(view==='names'&&nameTab==='cultures'&&sel.cult===c.id)de();},500);}})),
      h('div.sec',null,h('h2',null,'How it comes out'),eg,h('button.btn',{style:'margin-top:8px',onclick:()=>{nameTab='people';main();}},'Make names from this culture')),
      h('div.sec',null,h('button.btn',{onclick:()=>remove('Culture',()=>{B.cultures=B.cultures.filter(x=>x!==c);sel.cult=null;B.characters.forEach(p=>{if(p.cultureId===c.id)p.cultureId=null;});})},'Delete culture'))))));}
/* a name of the writer's own, typed fresh or started from a suggestion */
const ownText={};
function ownBox(key,keep,extra){const i=h('input.in',{value:ownText[key]||'',placeholder:'Type one, or choose Edit below',maxLength:80,oninput:e=>{ownText[key]=e.target.value;}});
  const take=f=>()=>{const v=i.value.trim().replace(/\s+/g,' ');if(!v){toast('Type a name first.');i.focus();return;}if(f(v)!==false){ownText[key]='';i.value='';}};i.addEventListener('keydown',e=>{if(e.key==='Enter')take(keep)();});
  const el=h('div.own',null,h('label.f',null,h('span',null,'Your own version'),i),h('button.btn',{onclick:take(keep)},'Keep for later'),extra&&h('button.btn',{onclick:take(extra[1])},extra[0]));
  return {el,edit:t=>{ownText[key]=i.value=t;i.focus();i.setSelectionRange(t.length,t.length);el.scrollIntoView({block:'nearest'});}};}
function peopleNames(m,tabs){
  m.append(h('div.bar',null,h('h1',null,'Names')),tabs);const c=by(B.cultures,sel.cult)||B.cultures[0];
  if(!c){m.append(h('p.empty',{style:'padding-left:24px'},'Names for people come from a culture, so they sound like they belong together. Add your first one to begin.'),h('div',{style:'padding-left:28px'},h('button.btn.go',{onclick:()=>{nameTab='cultures';main();}},'Go to Cultures')));return;}
  sel.cult=c.id;if(nameType==='p')nameType='any';const key=c.id+nameType,res=h('div.ng'),kept=h('div');
  const use=(text,type)=>{if(type==='p'){const w={id:uid(),kind:'place',name:text};B.world.push(w);touch();side();toast(`${text} added to your world.`,'Open',()=>go('world','world',w.id));}else{const p=newChar();p.name=text;p.cultureId=c.id;B.characters.push(p);touch();side();toast(`${text} added to your characters.`,'Open',()=>go('characters','char',p.id));}dk();dr();};
  const keepIt=(text,type)=>{if(c.kept.some(k=>k.text===text)){toast(`${text} is already in your kept names.`);return false;}c.kept.push({id:uid(),text,type});touch();dr();dk();};
  const own=ownBox('people',t=>{if(keepIt(t,nameType)!==false)toast(`${t} kept.`);},nameType==='s'?null:['New character',t=>use(t,nameType)]);
  const editBtn=t=>h('button.link',{'aria-label':'Edit '+t,onclick:()=>own.edit(t)},'Edit'),useBtn=(t,ty)=>ty==='s'?null:h('button.link',{onclick:()=>use(t,ty)},ty==='p'?'New place':'New character');
  function dr(){const l=batches[key]=batches[key]||makeNames(c,nameType,12);const has=t=>c.kept.some(k=>k.text===t);res.replaceChildren(...l.map(t=>h('div.nc',null,h('b',null,t),h('div',null,editBtn(t),h('button.link',{disabled:has(t),onclick:()=>keepIt(t,nameType)},has(t)?'Kept':'Keep'),useBtn(t,nameType)))));}
  function dk(){kept.replaceChildren(...(c.kept.length?TYPES.map(([k,t])=>{const l=c.kept.filter(x=>x.type===k);return l.length?h('div',null,h('div.lab',{style:'margin-top:12px'},t),h('div.ng',null,l.map(x=>h('div.nc',null,h('b',null,x.text),h('div',null,editBtn(x.text),useBtn(x.text,k),h('button.link',{'aria-label':'Remove '+x.text,onclick:()=>{c.kept=c.kept.filter(y=>y!==x);touch();dk();dr();}},'Remove')))))):null;}).filter(Boolean):[h('p.hint',{style:'margin:0'},'Names you keep are listed here, ready when you need them.')]));}
  dr();dk();const o={c:c.id},cp=pick(o,'c','From this culture',B.cultures.map(x=>[x.id,x.name||'Unnamed culture']),{must:1,on:()=>{sel.cult=o.c;main();}});cp.style.maxWidth='300px';
  m.append(h('div.page',{'data-k':'people',style:'padding-left:24px'},h('div',null,cp,h('div',{style:'display:flex;align-items:flex-start;gap:10px'},h('div.chips',{style:'flex:1;margin:0'},TYPES.filter(t=>t[0]!=='p').map(([k,t])=>h('button.chip',{class:nameType===k?'on':'','aria-pressed':String(nameType===k),onclick:()=>{nameType=k;main();}},t))),h('button.btn.go',{onclick:()=>{delete batches[key];dr();}},'New names')),own.el,res,
    h('div.sec',null,h('h2',null,'Kept names'),keptFind(kept)))));
}
function nameHelp(p,done){const box=h('div');const row=h('div',{style:'display:flex;gap:8px;align-items:flex-end;margin-bottom:14px'});
  if(!B.cultures.length)return h('p.hint',{style:'margin:0 0 14px'},'Need a name? ',h('button.link',{style:'text-decoration:underline',onclick:()=>go('names','cult',null)},'Set up a culture in Names'));
  const show=()=>{const c=by(B.cultures,p.cultureId);if(!c){toast('Choose a culture first.');return;}out.replaceChildren(...makeNames(c,'any',8).map(t=>h('button.chip',{onclick:()=>{p.name=t;touch();done(t);}},t)));out.style.marginBottom='14px';};
  const out=h('div.chips',{style:'margin:0'}),pk=pick(p,'cultureId','Culture',B.cultures.map(c=>[c.id,c.name||'Unnamed culture']),{on:()=>out.replaceChildren()});pk.style.cssText='margin:0;width:260px';row.append(pk,h('button.btn',{onclick:show},'Suggest names'));box.append(row,out);return box;}
