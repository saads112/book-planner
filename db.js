// The library database: one SQLite file. Books, and every chapter, character, map and so on, are rows of their own,
// so a save only touches what changed and either happens completely or not at all.
const {DatabaseSync}=require('node:sqlite');
const SCHEMA=1;
const isList=v=>Array.isArray(v)&&(!v.length||v.every(x=>x&&typeof x==='object'&&!Array.isArray(x)));
const err=(m,c)=>Object.assign(Error(m),{bp:c});
function open(file,{readOnly=false}={}){
  const d=new DatabaseSync(file,{readOnly,timeout:4000});
  try{
    if(d.prepare('PRAGMA quick_check(1)').get().quick_check!=='ok')throw err('The database is damaged.','damaged');
    const v=d.prepare('PRAGMA user_version').get().user_version;if(v>SCHEMA)throw err('newer','newer');
    if(!readOnly){d.exec('PRAGMA journal_mode=DELETE;PRAGMA synchronous=FULL;');
      d.exec(`BEGIN;CREATE TABLE IF NOT EXISTS settings(name TEXT PRIMARY KEY,value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS books(id TEXT PRIMARY KEY,position INTEGER NOT NULL,kind TEXT NOT NULL,title TEXT,data TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS items(book_id TEXT NOT NULL,type TEXT NOT NULL,id TEXT NOT NULL,position INTEGER NOT NULL,title TEXT,data TEXT NOT NULL,PRIMARY KEY(book_id,type,id));
        CREATE TABLE IF NOT EXISTS pictures(id TEXT PRIMARY KEY,mime TEXT NOT NULL,bytes BLOB NOT NULL);PRAGMA user_version=${SCHEMA};COMMIT;`);}
    else if(!d.prepare("SELECT 1 FROM sqlite_master WHERE name='books'").get())throw err('Not a Book Planner database.','damaged');
  }catch(e){d.close();throw e;}
  return {d,seen:null};
}
const rows=s=>{ // the whole library as rows, keyed so two versions can be compared
  const set=new Map(),books=new Map(),items=new Map();
  for(const k in s)if(k!=='books'&&s[k]!==undefined)set.set(k,JSON.stringify(s[k]));
  s.books.forEach((b,i)=>{const rest={},lists=[];
    for(const k in b){if(!isList(b[k])){rest[k]=b[k];continue;}lists.push(k);const used=new Set();
      b[k].forEach((x,n)=>{let id=typeof x.id==='string'&&x.id&&x.id[0]!=='#'?x.id:'#'+n;if(used.has(id))id='#'+n;used.add(id);
        items.set(JSON.stringify([b.id,k,id]),[b.id,k,id,n,String(x.title||x.name||'').slice(0,200),JSON.stringify(x)]);});}
    if(books.has(b.id))throw Error('Two books share an id.');
    books.set(b.id,[b.id,i,b.kind==='dnd'?'campaign':'book',String(b.title||''),JSON.stringify({rest,lists})]);});
  return {set,books,items};};
const same=(a,b)=>a&&a.length===b.length&&a.every((x,i)=>x===b[i]);
function write(L,s){const n=rows(s),o=L.seen||rows(read(L)||{books:[]}),d=L.d;
  d.exec('BEGIN IMMEDIATE');
  try{
    const p=q=>d.prepare(q),S=p('INSERT OR REPLACE INTO settings VALUES(?,?)'),S0=p('DELETE FROM settings WHERE name=?'),K=p('INSERT OR REPLACE INTO books VALUES(?,?,?,?,?)'),K0=p('DELETE FROM books WHERE id=?'),I=p('INSERT OR REPLACE INTO items VALUES(?,?,?,?,?,?)'),I0=p('DELETE FROM items WHERE book_id=? AND type=? AND id=?');
    for(const k of o.set.keys())if(!n.set.has(k))S0.run(k);for(const [k,v] of n.set)if(o.set.get(k)!==v)S.run(k,v);
    for(const k of o.books.keys())if(!n.books.has(k))K0.run(k);for(const [k,v] of n.books)if(!same(o.books.get(k),v))K.run(...v);
    for(const [k,v] of o.items)if(!n.items.has(k))I0.run(v[0],v[1],v[2]);for(const [k,v] of n.items)if(!same(o.items.get(k),v))I.run(...v);
    d.exec('COMMIT');
  }catch(e){try{d.exec('ROLLBACK')}catch{}L.seen=null;throw e;}
  L.seen=n;}
function read(L){const d=L.d,B=d.prepare('SELECT * FROM books ORDER BY position').all();if(!B.length)return null;
  const s={};for(const r of d.prepare('SELECT * FROM settings').all())s[r.name]=JSON.parse(r.value);
  const m=new Map();s.books=B.map(r=>{const {rest,lists}=JSON.parse(r.data);for(const k of lists)rest[k]=[];m.set(r.id,rest);return rest;});
  for(const r of d.prepare('SELECT * FROM items ORDER BY book_id,type,position').all()){const b=m.get(r.book_id);if(b&&b[r.type])b[r.type].push(JSON.parse(r.data));}
  return s;}
const copyTo=(L,to)=>L.d.prepare('VACUUM INTO ?').run(to);
const addPicture=(L,id,mime,bytes)=>L.d.prepare('INSERT OR IGNORE INTO pictures VALUES(?,?,?)').run(id,mime,bytes);
const picture=(L,id)=>L.d.prepare('SELECT mime,bytes FROM pictures WHERE id=?').get(id)||null;
const pictureIds=L=>L.d.prepare('SELECT id FROM pictures').all().map(r=>r.id);
// pictures no map uses any more go at startup, when nothing is left that could undo their removal
function tidy(L,s){const used=new Set(s.books.flatMap(b=>(b.maps||[]).map(m=>m.bg&&m.bg.pic)));for(const id of pictureIds(L))if(!used.has(id))L.d.prepare('DELETE FROM pictures WHERE id=?').run(id);}
module.exports={open,write,read,copyTo,addPicture,picture,pictureIds,tidy,close:L=>{try{L.d.close()}catch{}}};
