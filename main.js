const {app,BrowserWindow,ipcMain,dialog,Menu,shell,screen}=require('electron');
const fs=require('fs'),path=require('path');
if(process.env.BP_USERDATA) app.setPath('userData',process.env.BP_USERDATA);
const dir=process.env.BP_DIR||path.join(app.getPath('documents'),'Book Planner');
const file=path.join(dir,'books.json'), bdir=path.join(dir,'Backups');
const wordSync=require('./word');
let win,queue=Promise.resolve(),closing=false;
// only the main window may write the books; popped-out windows send it their changes
const fromMain=e=>win&&!win.isDestroyed()&&e.sender===win.webContents,NOTMAIN={ok:false,error:'Only the main window saves.'};
ipcMain.handle('word',(e,b)=>!fromMain(e)?{}:queue=queue.then(()=>wordSync(dir,b)));
ipcMain.handle('open-word',async(e,p)=>{if(path.dirname(p)!==dir||!p.endsWith('.docx'))return 'Not a book file';return process.env.BP_DIR?'':shell.openPath(p);});
if(!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
const valid=t=>{const d=JSON.parse(t);if(!d||!Array.isArray(d.books))throw Error('not a planner file');return d;};
const db=require('./db'),{isDeepStrictEqual}=require('util');
const dbFile=path.join(dir,'books.db');
const FORMAT=1; // raise only when an older app could no longer read the books
let L=null; // the open database
function connect(){if(!L){fs.mkdirSync(dir,{recursive:true});L=db.open(dbFile);}return L;}
const quiet=f=>{try{f()}catch{}};
// a whole copy of the database, pictures included; it only gets its name once it is complete
function copyDb(name){fs.mkdirSync(bdir,{recursive:true});const to=path.join(bdir,name),tmp=to+'.tmp';fs.rmSync(tmp,{force:true});db.copyTo(connect(),tmp);fs.renameSync(tmp,to);prune();}
function prune(){const l=backups();for(const x of [l.filter(b=>/^books-before-/.test(b.f)).slice(20),l.filter(b=>/^books-\d{4}-/.test(b.f)).slice(30)])x.forEach(b=>quiet(()=>fs.unlinkSync(path.join(bdir,b.f))));}
function write(text){
  const data=valid(text);connect();
  const d=new Date(),day=`books-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  // the first save of a day keeps the books as they stood before that day's work
  if(!['.json','.db'].some(x=>fs.existsSync(path.join(bdir,day+x)))&&db.read(L))copyDb(day+'.db');
  db.write(L,data);
}
function backups(){let l=[];try{l=fs.readdirSync(bdir)}catch{}
  return l.filter(f=>/^books-.*\.(json|db)$/.test(f)).map(f=>{const m=f.match(/-(\d{13})\.(json|db)$/),st=fs.statSync(path.join(bdir,f));return {f,at:m?+m[1]:st.mtimeMs,why:f.includes('before-update')?'Before an update':f.includes('before-restore')?'Before a restore':f.includes('from-older')?'From an older version of the app':'Daily backup'};}).sort((a,b)=>b.at-a.at);}
// backups are databases now, and text files from before version 2
function readBackup(f,use){const p=path.join(bdir,f);if(f.endsWith('.json'))return valid(fs.readFileSync(p,'utf8'));
  const b=db.open(p,{readOnly:true});try{const d=db.read(b);if(!d)throw Error('empty');use&&use(b);return d;}finally{db.close(b);}}
const takePictures=b=>{for(const id of db.pictureIds(b)){const p=db.picture(b,id);db.addPicture(L,id,p.mime,p.bytes);}};
ipcMain.handle('version',()=>app.getVersion());
ipcMain.handle('backups',()=>backups().map(b=>{try{const d=readBackup(b.f);return {...b,books:d.books.map(x=>x.title),chapters:d.books.reduce((n,x)=>n+(x.chapters||[]).length,0)}}catch{return null}}).filter(Boolean));
ipcMain.handle('restore',(e,f)=>{try{if(!fromMain(e))throw Error(NOTMAIN.error);if(!backups().some(b=>b.f===f))throw Error('That backup is no longer there.');
  connect();const d=readBackup(f,takePictures);if((d.version||1)>FORMAT)throw Error('That backup is from a newer version of Book Planner.');
  if(db.read(L))copyDb(`books-before-restore-${Date.now()}.db`);d.app=app.getVersion();write(JSON.stringify(d));return {data:d};}catch(x){return {error:x.message}}});
const NEWER='These books were saved by a newer version of Book Planner. Install the latest version to open them. Nothing has been changed.';
const setAside=(from,name)=>{fs.mkdirSync(bdir,{recursive:true});const to=path.join(bdir,name);fs.copyFileSync(from,to);valid(fs.readFileSync(to,'utf8'));quiet(()=>fs.unlinkSync(from));};
function recover(what){for(const {f} of backups()){try{connect();const data=readBackup(f,takePictures);db.write(L,data);return {data,dir,notice:`${what} was damaged, so this is the latest backup. The damaged file was kept.`}}catch{}}
  return {data:null,dir,notice:`${what} was damaged and there was no backup to open. The damaged file was kept in your Book Planner folder.`};}
function load(){
  const v=app.getVersion(),old=fs.existsSync(file);let data=null;
  if(fs.existsSync(dbFile)){
    try{connect();data=db.read(L);if(!data&&!old&&backups().length)throw Object.assign(Error(),{bp:'damaged'});}
    catch(e){if(e.bp==='newer')return {error:NEWER,dir};
      if(e.bp!=='damaged'&&![11,26].includes(e.errcode)&&!(e instanceof SyntaxError))return {error:'Your books are locked by another program, or the folder cannot be opened. Close that program, then reopen Book Planner.',dir};
      if(L){db.close(L);L=null;}const t=Date.now();
      for(const x of ['','-journal'])if(fs.existsSync(dbFile+x))fs.renameSync(dbFile+x,path.join(dir,`books-damaged-${t}.db${x}`));
      return recover('Your book database');}
  }
  if(data){
    if((data.version||1)>FORMAT)return {error:NEWER,dir};
    let notice;
    // a text file beside the database means an older version of the app was used again
    if(old)quiet(()=>{const o=valid(fs.readFileSync(file,'utf8'));if(!isDeepStrictEqual({...o,app:0},{...data,app:0}))notice='Some work saved by an older version of the app was found. It is in Settings, under Backups.';setAside(file,`books-from-older-version-${Date.now()}.json`);});
    let updated;if(data.app!==v){copyDb(`books-before-update-to-${v}-${Date.now()}.db`);data.app=v;data.version=FORMAT;updated=v;}
    db.tidy(L,data);return {data,dir,notice,updated};
  }
  if(!old)return {data:null,dir};
  // first start with the database: move the books in, read them back, and only then put the old file away
  let text;try{text=fs.readFileSync(file,'utf8');data=valid(text);}
  catch(e){if(e.code)return {error:'Your book file is open or locked by another program. Close that program, then reopen Book Planner.',dir};
    const t=Date.now();if(L){db.close(L);L=null;}fs.renameSync(file,path.join(dir,`books-damaged-${t}.json`));return recover('Your book file');}
  if((data.version||1)>FORMAT)return {error:NEWER,dir};
  if(!data.books.length){return {data:null,dir};}
  connect();db.write(L,data);L.seen=null;
  if(!isDeepStrictEqual(db.read(L),JSON.parse(text))){db.close(L);L=null;fs.rmSync(dbFile,{force:true});throw Error('The books could not be moved into the database. Nothing was changed.');}
  setAside(file,`books-before-update-to-${v}-${Date.now()}.json`);
  const updated=data.app!==v?v:undefined;data.app=v;data.version=FORMAT;return {data,dir,updated};
}
ipcMain.handle('load',e=>{try{if(!fromMain(e))throw Error(NOTMAIN.error);return load()}catch(e){return {error:'Your books could not be opened. '+e.message,dir}}});
ipcMain.handle('add-picture',(e,mime,bytes)=>{try{if(!/^image\/(png|jpeg|webp)$/.test(mime))throw Error('Not a picture.');const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);db.addPicture(connect(),id,mime,Buffer.from(bytes));return {id}}catch(x){return {error:x.message}}});
ipcMain.handle('picture',(e,id)=>{try{return db.picture(connect(),id)}catch{return null}});
app.on('will-quit',()=>{if(L){db.close(L);L=null;}});
ipcMain.handle('save',(e,t)=>{if(!fromMain(e))return NOTMAIN;try{write(t);return {ok:true}}catch(x){return {ok:false,error:x.message}}});
ipcMain.on('save-sync',(e,t)=>{if(!fromMain(e)){e.returnValue=NOTMAIN;return;}try{write(t);e.returnValue={ok:true}}catch(x){e.returnValue={ok:false,error:x.message}}});
ipcMain.handle('folder',()=>{fs.mkdirSync(dir,{recursive:true});return shell.openPath(dir);});
async function ask(name,ext,label,e){
  if(process.env.BP_OUT) return path.join(process.env.BP_OUT,'out.'+ext);
  const r=await dialog.showSaveDialog(BrowserWindow.fromWebContents(e.sender)||win,{defaultPath:path.join(app.getPath('documents'),name.replace(/[<>:"/\\|?*]/g,' ').trim()+'.'+ext),filters:[{name:label,extensions:[ext]}]});
  return r.canceled?null:r.filePath;
}
ipcMain.handle('png',async(e,name,url)=>{const p=await ask(name,'png','Picture',e);if(!p)return {cancel:true};
  try{fs.writeFileSync(p,Buffer.from(url.split(',')[1],'base64'));return {path:p}}catch(x){return {error:x.message}}});
ipcMain.handle('pdf',async(e,name,html)=>{const p=await ask(name,'pdf','PDF',e);if(!p)return {cancel:true};
  const tmp=path.join(app.getPath('temp'),`bookplan-${Date.now()}.html`);
  const w=new BrowserWindow({show:false,webPreferences:{javascript:false,sandbox:true}});
  try{fs.writeFileSync(tmp,html);await w.loadFile(tmp);
    fs.writeFileSync(p,await w.webContents.printToPDF({pageSize:'Letter',printBackground:true,margins:{top:.8,bottom:.8,left:.85,right:.85}}));return {path:p}}
  catch(x){return {error:x.message}}finally{w.destroy();try{fs.unlinkSync(tmp)}catch{}}});
const WEB={preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,spellcheck:true,backgroundThrottling:false};
function wire(w){const c=w.webContents;
  c.setWindowOpenHandler(()=>({action:'deny'}));c.on('will-navigate',e=>e.preventDefault());
  c.on('context-menu',(e,p)=>{
    if(!p.isEditable&&!p.selectionText)return;
    const m=p.dictionarySuggestions.map(s=>({label:s,click:()=>c.replaceMisspelling(s)}));
    if(p.misspelledWord)m.push({label:'Add to dictionary',click:()=>c.session.addWordToSpellCheckerDictionary(p.misspelledWord)},{type:'separator'});
    m.push({role:'cut',enabled:p.editFlags.canCut},{role:'copy',enabled:p.editFlags.canCopy},{role:'paste',enabled:p.editFlags.canPaste});
    Menu.buildFromTemplate(m).popup({window:w});
  });}
/* popped-out tabs: each is a window of its own that comes back where it was last left */
const pops=new Map(),placeFile=()=>path.join(app.getPath('userData'),'windows.json');
const places=()=>{try{return JSON.parse(fs.readFileSync(placeFile(),'utf8'))||{}}catch{return {}}};
const toWin=(id,m)=>{if(win&&!win.isDestroyed())win.webContents.send('pop-msg',id,m);};
const tellPops=()=>toWin(null,{t:'pops',list:[...pops].map(([id,p])=>({id,view:p.view}))});
function placeFor(v){const all=screen.getAllDisplays(),p=places()[v],hit=(a,b)=>Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)>200&&a.y+20>=b.y&&a.y<b.y+b.height-80;
  if(p&&p.bounds&&all.some(d=>hit(p.bounds,d.workArea)))return p;
  const here=screen.getDisplayMatching(win.getBounds()),other=all.find(d=>d.id!==here.id),a=(other||here).workArea,w=Math.min(1240,Math.round(a.width*.9)),hh=Math.min(860,Math.round(a.height*.9)),n=pops.size*28;
  return {bounds:{x:a.x+Math.round((a.width-w)/2)+n,y:a.y+Math.round((a.height-hh)/2)+n,width:w,height:hh},max:!!other&&!pops.size};}
ipcMain.on('pop-open',(e,v,ui)=>{if(!fromMain(e)||!/^[a-z]+$/.test(v))return;
  const old=[...pops].find(([,p])=>p.view===v);if(old){const w=old[1].w;old[1].ui=ui;w.webContents.send('pop-msg',null,{t:'show',view:v,ui});if(w.isMinimized())w.restore();w.focus();return;}
  const p=placeFor(v),w=new BrowserWindow({...p.bounds,minWidth:560,minHeight:420,autoHideMenuBar:true,show:false,backgroundColor:'#16282d',title:'Book Planner',webPreferences:WEB}),id=w.webContents.id;
  pops.set(id,{w,view:v,ui});wire(w);w.once('ready-to-show',()=>{if(p.max&&!process.env.BP_DIR)w.maximize();w.show();});
  // remembered as it moves, because a window can go without a close
  let keepT;const keep=()=>{clearTimeout(keepT);if(w.isDestroyed()||w.isMinimized())return;quiet(()=>{const all=places(),max=w.isMaximized()||w.isFullScreen();all[v]={bounds:max?w.getNormalBounds():w.getBounds(),max};fs.writeFileSync(placeFile(),JSON.stringify(all));});},later=()=>{clearTimeout(keepT);keepT=setTimeout(keep,250);};
  for(const n of ['move','resize','maximize','unmaximize'])w.on(n,later);w.on('close',keep);
  w.on('closed',()=>{pops.delete(id);tellPops();});
  w.webContents.on('render-process-gone',()=>w.destroy());
  w.loadFile('src/index.html',{query:{pop:v}});tellPops();});
ipcMain.on('to-main',(e,m)=>{const p=pops.get(e.sender.id);if(!p)return;if(m.t==='join')e.sender.send('pop-msg',null,{t:'show',view:p.view,ui:p.ui});toWin(e.sender.id,m);});
ipcMain.on('to-pops',(e,id,m,not)=>{if(fromMain(e))for(const [i,p] of pops)if((id==null||i===id)&&i!==not&&!p.w.isDestroyed())p.w.webContents.send('pop-msg',null,m);});
// before closing, every popped-out window hands over its last changes
const flushPops=()=>Promise.race([Promise.all([...pops].map(([id,p])=>new Promise(r=>{const f=e=>{if(e.sender.id===id){ipcMain.removeListener('pop-flushed',f);r();}};ipcMain.on('pop-flushed',f);p.w.once('closed',r);p.w.webContents.send('pop-msg',null,{t:'flush'});}))),new Promise(r=>setTimeout(r,1500))]);
app.whenReady().then(()=>{
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'File',submenu:[{label:'Open my book folder',click:()=>{fs.mkdirSync(dir,{recursive:true});shell.openPath(dir)}},{type:'separator'},{role:'quit'}]},
    {role:'editMenu'},{label:'View',submenu:[{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{type:'separator'},{role:'togglefullscreen'}]}]));
  win=new BrowserWindow({width:1360,height:860,minWidth:980,minHeight:620,autoHideMenuBar:true,show:false,backgroundColor:'#16282d',title:'Book Planner',
    webPreferences:WEB});
  win.once('ready-to-show',()=>{if(!process.env.BP_DIR)win.maximize();win.show();});
  win.on('close',e=>{
    if(closing)return;e.preventDefault();if(win.closeAsked)return;win.closeAsked=true;
    const done=(x,r)=>{clearTimeout(t);ipcMain.removeListener('flushed',done);
      if(r&&!r.ok&&dialog.showMessageBoxSync(win,{type:'warning',message:'Your latest changes could not be saved.',detail:r.error,buttons:['Keep Book Planner open','Close anyway'],cancelId:0})===0){win.closeAsked=false;return;}
      closing=true;for(const p of [...pops.values()])p.w.close();win.destroy();};
    let t;flushPops().then(()=>{t=setTimeout(done,8000);ipcMain.on('flushed',done);win.webContents.send('flush');});
  });
  wire(win);
  win.loadFile('src/index.html');
});
app.on('window-all-closed',()=>app.quit());
