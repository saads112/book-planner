'use strict';
/* Names tab: magic, spells, and words that only exist in this world */
let nameTab='cultures';
const THEMES={any:['A bit of everything','',''],
 fire:['Fire','ember,ash,cinder,flame,coal,spark,pyre,kiln,smoke','burning,scorched,smouldering,molten'],
 water:['Water and sea','tide,brine,wave,salt,mist,river,foam,reef,rain','drowned,rising,silver,deep'],
 storm:['Air and storm','gale,thunder,cloud,feather,wind,storm,breath,sky','howling,weightless,rolling,restless'],
 earth:['Stone and earth','stone,iron,clay,dust,root,amber,flint,cairn,ore','buried,unmoving,hollow,ancient'],
 light:['Light','dawn,sun,glass,mirror,gold,lantern,ray,candle','bright,gilded,waking,unblinking'],
 dark:['Shadow','night,shade,raven,veil,dusk,ink,gloom,moth','silent,hidden,starless,creeping'],
 life:['Growing things','thorn,moss,blossom,seed,briar,leaf,honey,antler,vine','green,wild,blooming,patient'],
 death:['Death and spirits','bone,grave,ghost,shroud,crypt,bell,worm,barrow','pale,restless,last,forgotten'],
 mind:['Mind and memory','dream,memory,thought,whisper,riddle,echo,sleep,name','waking,stolen,wandering,half-remembered'],
 blood:['Blood and oaths','blood,oath,heart,vein,scar,debt,kin,marrow','crimson,sworn,bitter,unbroken'],
 time:['Time and fate','thread,hour,loom,season,knot,wheel,age,omen','endless,turning,unspun,second'],
 stars:['Stars and moon','star,moon,comet,frost,void,orbit,eclipse,silver','falling,distant,wheeling,cold']};
const COIN={
 places:{label:'Places',form:'made',hint:'Names for nations, regions, cities and everything else on your map.',types:{
  nation:['Nation or country',['The {r} Kingdom','The {a} Realm','The {r} Throne','The {a} Isles','{r}+land','{r}+mark','The Free {r} States','The {r} Dominion','The Three {r} Crowns'],['{l}','{l}','{l}','{w}'],['The Kingdom of {l}','{l} Dominion','The {l} Empire','The Republic of {l}','Greater {l}','The {l} Crownlands','United {l}']],
  region:['Region or province',['The {a} Marches','{r}+shire','{r}+vale','{r}+moor','The {a} Reach','{r}+march','The {r} Lowlands','The {a} Quarter'],['{l}','{l}','{w}'],['The {l} Marches','Upper {l}','Lower {l}','{l} Vale','The {l} Reach','The {l} Lowlands']],
  city:['City',['{r}+gate','{r}+haven','{r}+hold','{r}+spire','{r}+crown','{r}+market','{r}+bridge','{r}+port','{a} Harbor'],['{l}'],['{l} Gate','Port {l}','New {l}','Old {l}','{l}-on-the-{r}','High {l}','Fort {l}']],
  town:['Town or village',['{r}+ford','{r}+ton','{r}+wick','{r}+field','{r}+well','{r}+stead','{r}+mill','{r} Crossing','{r}+brook','Little {r}'],['{l}','{w}'],['{l} Ford','Little {l}','{l} Crossing','{l} Mill','Nether {l}','{l} Green']],
  strong:['Castle or landmark',['{r}+keep','{r}+watch','{r}+tower','The {a} Citadel','The {r} Gate','{r}+hall','The {a} Bridge','{r}+rest','The {a} Library'],['{l}'],['{l} Keep','Castle {l}','The {l} Gate','{l}’s Watch','Tower of {l}','{l} Hall']],
  wild:['Mountain or forest',['The {a} Peaks','{r}+horn','{r}+ridge','{r}+wood','The {a} Wood','{r}+fell','The {r} Teeth','{r}+crag','The {a} Pass'],['{l}'],['Mount {l}','The {l} Peaks','{l} Wood','The {l} Range','{l} Pass','The Forest of {l}']],
  sea:['River, lake or sea',['The {a} Sea','{r}+water','{r}+mere','The {r} Straits','{r}+run','The {a} Gulf','Lake {r}','{r} Sound','The {a} Fork'],['{w}','{l}'],['The {l} Sea','River {w}','Lake {w}','The Gulf of {l}','{l} Bay','The {w} Straits']]}},
 magic:{label:'Magic systems',hint:'Names for a whole magic system, and for the smaller branches inside it.',types:{
  system:['Whole system',['{r}+binding','{r}+weaving','{r}+craft','{r}+calling','{r}+lore','{r}+speech','{r}+song','{r}+wright','The {a} Art','The {a} Tongue','The {r} Way','The Law of {r}'],['{w}','{w}','The {w}'],['{w} Craft','The {w} Art','{w}+binding']],
  branch:['Branch or school',['{r}+mending','{r}+reading','{r}+walking','{r}+shaping','{r}+keeping','{r}+turning','The {r} School','The {a} Path','The {a} Hand','The {r} Discipline','The Third {r}'],['{w}','{w}'],['{w} Path','The {w} School','{r}+{w}']],
  users:['People who use it',['{r} Callers','{r} Singers','{r}+wardens','{r}+binders','{r}+speakers','{r} Walkers','The {a} Order','The {a} Ones','Children of {r}','Keepers of the {r}','{r}+touched'],['The {w}','{w}+i'],['The {w} Order','{w} Callers','Keepers of {w}']]}},
 spells:{label:'Spells',hint:'Names for spells, curses, wards and the words spoken to cast them.',types:{
  spell:['Spell',['{r}+lash','{r}+fall','{r}+step','{r}+call','{a} Veil','{a} Hand','{r}’s Reach','Breath of {r}','Wake the {r}','Loose the {r}','Second {r}','{a} {r}'],['{w}','{w} {w2}'],['{w}’s {r}','{r} of {w}','{w}’s Reach']],
  ward:['Ward or protection',['{r}+ward','{r}+shield','{r}+wall','{r}+lock','Circle of {r}','Skin of {r}','The {a} Door','Hold the {r}','{a} Mantle'],['{w}','{w} {w2}'],['{w}’s Ward','{w}+ward','Circle of {w}']],
  curse:['Curse',['{r}+rot','{r}+blight','{r}+bane','{r}+sickness','The {a} Sleep','The {a} Debt','Mouth of {r}','{r} in the Blood','The {a} Guest'],['{w}','{w} {w2}'],['{w}’s Curse','The {w} Sleep','{w}+bane']],
  heal:['Healing',['{r}+mend','{r}+balm','{r}+rest','{r}+knit','{a} Breath','Return to {r}','Quiet the {r}','Gift of {r}'],['{w}','{w} {w2}'],['{w}’s Mercy','{w}+mend','Gift of {w}']],
  chant:['Spoken words',['By {r} and {r2}','{r}, wake and answer','{r} to {r2}, {r2} to me','Hear me, {a} {r}','I name you {r}'],['{w} {w2}','{w} {w2} {w3}','{w}, {w2}'],['{w}, by {r}','{w} {w2}, {r}']]}},
 things:{label:'Items and actions',hint:'Words for things and actions that only exist in your world.',types:{
  object:['Item',['{r}+glass','{r}+lamp','{r}+stone','{r}+bell','{r}+key','{r}+box','{r}+needle','{r}+coin','{r} Compass','{a} Mirror'],['{w}'],['{w} stone','{w}+glass','{w} lamp']],
  weapon:['Weapon',['{r}+fang','{r}+blade','{r}+bow','{r}+hook','{r}+spike','{r}+cutter','{a} Edge','{r}+hammer','{r}+dart'],['{w}'],['{w} blade','{w}+fang','{w} bow']],
  stuff:['Material',['{r}+steel','{r}+iron','{r}+silk','{r}+wood','{r}+leather','{r}+wax','{r}+cloth','{r}+salt','{r}+resin'],['{w}'],['{w} steel','{w}+wood','{w} silk']],
  plant:['Plant or animal',['{r}+wort','{r}+bloom','{r}+thistle','{r}+cap','{r}+moss','{r}+berry','{r}+hound','{r}+finch','{r}+eel','{r}+back'],['{w}'],['{w} root','{w}+wort','{w} hound']],
  food:['Food or drink',['{r} bread','{r}+wine','{r} tea','{r}+cake','{r} broth','{r}+ale','{r} dumplings','{r}+brandy'],['{w}'],['{w} bread','{w} tea','{w}+wine']],
  action:['Action',['to {r}+walk','to {r}+read','to {r}+swear','to {r}+mark','to {r}+trade','to {r}+speak','to {r}+drink','to give {r}','to carry the {r}','to go {a}'],['to {w}'],['to {w}+walk','to give {w}','to swear by {w}']],
  custom:['Custom or festival',['{r}+night','{r}+giving','{r}+tide','{r}+fast','Feast of {r}','The {a} Vigil','The {a} Supper','The {r} Walk','First {r}'],['{w}'],['The {w} Feast','{w}+night','The Vigil of {w}']],
  job:['Job or title',['{r}+wright','{r}+monger','{r}+warden','{r}+reeve','{r}+teller','{r}+keeper','{r}+finder','{r}+smith','Master of {r}'],['{w}'],['{w}+wright','{w} keeper','High {w}']]}}};
const FORMS=[['plain','Real words'],['made','Invented words'],['mix','A mix of both']];
const typeName=(tab,t)=>((COIN[tab]||{types:{}}).types[t]||['Other'])[0];
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function coinSet(tab){const c=B.coin[tab]=B.coin[tab]||{};c.type=COIN[tab].types[c.type]?c.type:Object.keys(COIN[tab].types)[0];c.theme=THEMES[c.theme]?c.theme:'any';if(c.form===undefined&&COIN[tab].form==='made'&&c.lang===undefined&&B.cultures[0])c.lang=B.cultures[0].id;c.form=c.form||COIN[tab].form||'plain';c.words=c.words||'';if(c.lang&&!by(B.cultures,c.lang))c.lang=null;return c;}
const PLAINW=new Set('nein,seat,lure,neck,main,mean,none,nine,race,sane,late,same,name,male,mate,dane,hair,mail,rain,said,sail,wait,kill,hell,hate,dead,mama,papa,mental,anal,semen,rear,bare,dare,care,mare,nail,tail,fail,lame,lane,cane,cave,camera,manila,vagina,corona,malaria,marina,regina,taco,toga,yoga,sari,soda,sofa'.split(','));
function forge(z){const R=a=>a[Math.floor(Math.random()*a.length)];for(let t=0;t<60;t++){let w=R(z.o);if(!w||!/[aeiouyæ]$/.test(w))w+=R(z.v);const n=z.n!=null?(Math.random()<z.n+.35?1:0):Math.random()<.55?1:Math.random()<.5?2:0;if(n)w=brk(w,z);for(let i=0;i<n;i++)w+=R(z.m)+R(z.v);if(!z.open&&(n===0||Math.random()<.6))w+=R(z.m).slice(-1);w=w.toLowerCase().replace(/(.)\1\1+/g,'$1$1').replace(/([aeiouy]{2})[aeiouy]+/g,'$1');
    if(w.length>=4&&w.length<=9&&!PLAINW.has(w)&&!/[^aeiouyæ'’\-àáâäãåèéêëìíîïòóôöõøùúûüýÿāēīōū]{4,}|(.)\1$/.test(w)&&!NOPE.test(w)&&!KNOWN.has(w))return w;}return 'vael';}
const placeWord=z=>{for(let i=0;i<40;i++){const R=a=>a[Math.floor(Math.random()*a.length)];let a=R(z.o);if(!a||!/[aeiouyæ]$/.test(a))a+=R(z.v);if(Math.random()<.35)a+=R(z.m)+R(z.v);const e=R(z.p),v=/^[aeiouy]/.test(e);if(v)a+=R(z.m);else if(Math.random()<.4)a+=R(z.m).slice(-1);const w=(a+e).toLowerCase().replace(/(.)\1\1+/g,'$1$1').replace(/([aeiouy]{2})[aeiouy]+/g,'$1');if(w.length>4&&w.length<12&&!/[^aeiouyæ'’\-àáâäãåèéêëìíîïòóôöõøùúûüýÿāēīōū]{4,}/.test(w)&&!NOPE.test(w)&&!KNOWN.has(w))return w;}return forge(z);};
const taken=()=>new Set([...B.coined,...B.world,...B.characters].map(x=>(x.name||'').toLowerCase()).concat(B.magic.flatMap(function f(x){return [(x.title||'').toLowerCase(),...(x.powers||[]).map(q=>(q.name||'').toLowerCase()),...magKids(x).flatMap(f)];})));
function coinNames(tab,n=12){const c=coinSet(tab),def=COIN[tab].types[c.type],R=a=>a[Math.floor(Math.random()*a.length)],own=c.words.toLowerCase().split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean),th=c.theme==='any'?Object.keys(THEMES).slice(1):[c.theme];
  const cu=by(B.cultures,c.lang),keys=Object.keys(STYLES),used=taken(),out=[],pats=c.form==='plain'?def[1]:c.form==='made'?def[2]:def[3],chant=c.type==='chant',cnt={},roots={};
  // with no culture chosen, each name borrows a different set of sounds
  const sounds=()=>soundsOf(cu||{style:R(keys),seed:Math.floor(Math.random()*1e9),samples:''});
  for(let t=0;t<n*60&&out.length<n;t++){const T=THEMES[R(th)],pool=T[1].split(','),z=sounds(),p=R(pats);const root=()=>own.length&&Math.random()<.75?R(own):R(pool),r=root();let r2=root();for(let i=0;i<6&&r2===r;i++)r2=R(pool);const a=R(T[2].split(',')),V={r,r2,a,w:forge(z),w2:forge(z),w3:forge(z),l:placeWord(z)};
    let s=p.replace(/\{(\w+)\}\+(?:(\w+)|\{(\w+)\})/g,(m,x,suf,y)=>{const h1=V[x],h2=suf||V[y];if(suf==='i')return h1.replace(/[aeiouy]+$/,'')+'i';return h1.includes(' ')||h1.length+h2.length>12||h1.slice(-1)===h2[0]?h1+(c.type==='action'?'-':' ')+h2:h1+h2;}).replace(/\{(\w+)\}/g,(m,x)=>V[x]);
    if(c.type==='action'||chant)s=chant?cap1(s):s;else s=s.split(' ').map((w,i)=>i&&/^(of|the|in|to|and)$/.test(w)?w:cap1(w)).join(' ');
    s=s.replace(/-on-the-(.)/,(m,x)=>'-on-the-'+x.toUpperCase());
    const lk=s.toLowerCase();if(used.has(lk)||out.includes(s)||NOPE.test(s.replace(/ /g,''))||(t<n*40&&((cnt[p]||0)>=Math.ceil(n/pats.length)||c.form!=='made'&&p.includes('{r}')&&(roots[r]||0)>=(own.length?Math.ceil(n/own.length):2))))continue;cnt[p]=(cnt[p]||0)+1;roots[r]=(roots[r]||0)+1;out.push(s);}
  return out;}
const coinBatch={};
function names(m){
  if(sel.coin){nameTab=COIN[sel.coin.split(':')[0]]?sel.coin.split(':')[0]:'cultures';sel.coin=null;}
  const tabs=h('div.subtabs',{role:'tablist'},[['cultures','Cultures'],['people','People'],...Object.entries(COIN).map(([k,v])=>[k,v.label])].map(([k,t])=>h('button',{role:'tab',class:nameTab===k?'on':'','aria-selected':String(nameTab===k),onclick:()=>{nameTab=k;main();}},t)));
  if(nameTab==='cultures')cultureTab(m,tabs);else if(nameTab==='people')peopleNames(m,tabs);else coinTab(m,tabs,nameTab);}
function coinTab(m,tabs,tab){
  const c=coinSet(tab),D=COIN[tab],key=()=>tab+c.type,res=h('div.ng'),kept=h('div'),fresh=()=>{for(const k in coinBatch)if(k.startsWith(tab))delete coinBatch[k];};
  const sys=(magAt(sel.coinSys)||{}).x||B.magic[0];
  // where a name goes when it is used: a magic system, a part of one, or the world list
  const useOf=type=>tab==='things'||tab==='places'?(['action','custom','job'].includes(type)?null:['Add to World',(n,mean)=>{const w={id:uid(),kind:tab==='places'?'place':type==='plant'?'creature':'item',name:n,text:mean||(tab==='places'?D.types[type][0]+'.':'')};B.world.push(w);return ['your world',()=>go('world','world',w.id)];}])
    :type==='system'?['New magic system',(n,mean)=>{const x={...newPart(n),hard:2,text:mean||''};B.magic.push(x);return ['your magic systems',()=>go('magic','mag',x.id)];}]
    :sys?[`Add to ${sys.title||'your magic'}`,(n,mean)=>{if(tab==='magic'&&type!=='users'){const s=addSub(sys,n,mean);return [magName(sys)+' as a smaller system',()=>go('magic','mag',s.id)];}if(tab==='spells'){sys.powers.push({id:uid(),name:n,text:mean||''});return [magName(sys)+' as a power',()=>go('magic','mag',sys.id)];}const box='Who can use it';let p=sys.parts.find(x=>x.title===box);if(!p){p=newPart(box);sys.parts.push(p);}const q=newPart(n);q.text=mean||'';p.parts.push(q);p.shut=false;return [sys.title||'your magic',()=>go('magic','mag',sys.id)];}]:null;
  const use=(n,type,mean)=>{const u=useOf(type);const [where,open]=u[1](n,mean);touch();side();toast(`${n} added to ${where}.`,'Open',open);dr();dk();};
  const inUse=n=>B.world.some(w=>w.name===n)||B.magic.some(function f(x){return x.title===n||(x.powers||[]).some(q=>q.name===n)||magKids(x).some(f);});
  const useBtn=(n,type,mean)=>{const u=useOf(type);return !u?null:h('button.link',{disabled:inUse(n),onclick:()=>use(n,type,mean&&mean())},inUse(n)?'Added':u[0]);};
  const keep=n=>{if(B.coined.some(k=>k.name===n)){toast(`${n} is already in your kept names.`);return false;}B.coined.push({id:uid(),name:n,tab,type:c.type,mean:''});touch();dr();dk();toast(`${n} kept.`);},uo=useOf(c.type),own=ownBox(tab,keep,uo&&[uo[0],n=>{if(inUse(n)){toast(`${n} is already there.`);return false;}use(n,c.type);}]);
  function dr(){const l=coinBatch[key()]=coinBatch[key()]||coinNames(tab);res.replaceChildren(...l.map(n=>{const has=B.coined.some(k=>k.name===n);return h('div.nc',null,h('b',{class:n.length>18?'long':''},n),h('div',null,h('button.link',{'aria-label':'Edit '+n,onclick:()=>own.edit(n)},'Edit'),h('button.link',{disabled:has,onclick:()=>{B.coined.push({id:uid(),name:n,tab,type:c.type,mean:''});touch();dr();dk();}},has?'Kept':'Keep'),useBtn(n,c.type)));}));}
  function dk(){const all=B.coined.filter(k=>k.tab===tab);kept.replaceChildren(...(all.length?Object.keys(D.types).flatMap(t=>{const l=all.filter(k=>k.type===t);return l.length?[h('div.lab',{style:'margin-top:14px'},D.types[t][0]),...l.map(k=>h('div.kw',null,field(k,'name','Name',{line:1,bare:1}),field(k,'mean','What it means',{line:1,bare:1,ph:'What it is or what it does'}),h('span',null,useBtn(k.name,t,()=>k.mean),h('button.link',{'aria-label':'Remove '+k.name,onclick:()=>remove('Name',()=>{B.coined=B.coined.filter(x=>x!==k);})},'Remove'))))]:[];}):[h('p.hint',{style:'margin:0'},'Names you keep are listed here. You can write what each one means beside it.')]));}
  const redo=()=>{fresh();touch();dr();};
  const langs=pick(c,'lang','Sounds like',B.cultures.map(x=>[x.id,x.name||'Unnamed culture']),{none:'Any language',on:redo});
  dr();dk();
  m.append(h('div.bar',null,h('h1',null,'Names')),tabs,h('div.page',{'data-k':tab,style:'padding-left:24px'},h('div',null,h('p',{style:'margin:0 0 14px'},D.hint),
    h('div.chips',null,Object.entries(D.types).map(([k,v])=>h('button.chip',{class:c.type===k?'on':'','aria-pressed':String(c.type===k),onclick:()=>{c.type=k;touch();main();}},v[0]))),
    h('div.three',null,pick(c,'form','Made from',FORMS,{must:1,on:()=>{redo();main();}}),c.form!=='made'?pick(c,'theme','Theme',Object.entries(THEMES).map(([k,v])=>[k,v[0]]),{must:1,on:redo}):langs,c.form==='mix'?langs:h('span')),
    c.form!=='made'?field(c,'words','Your own words to build from',{line:1,ph:'For example: salt, crown, memory',on:()=>{clearTimeout(names.t);names.t=setTimeout(()=>{if(view==='names'&&nameTab===tab)redo();else fresh();},500);}}):null,
    c.form!=='plain'&&!B.cultures.length?h('p.hint',{style:'margin:-4px 0 14px'},'Add a culture in the Cultures tab, and these can be made in its language.'):null,
    h('div',{style:'display:flex;gap:12px;align-items:flex-end;justify-content:space-between;margin-bottom:12px'},(tab==='spells'||tab==='magic'&&c.type!=='system')&&allMag().length>1?(()=>{const o={s:sys.id};const e=pick(o,'s','Add them to',allMag().map(y=>[y.x.id,'\u2003'.repeat(y.d)+magName(y.x)]),{must:1,on:()=>{sel.coinSys=o.s;main();}});e.style.cssText='margin:0;width:260px';return e;})():(tab==='spells'||tab==='magic'&&c.type!=='system')&&!B.magic.length?h('span.hint',null,'Once you have a magic system, you can add these straight to it.'):h('span'),h('button.btn.go',{onclick:()=>{delete coinBatch[key()];dr();}},'New names')),own.el,res,
    h('div.sec',null,h('h2',null,'Kept names'),keptFind(kept)))));
}
