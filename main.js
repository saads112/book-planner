const {app,BrowserWindow,ipcMain,dialog,Menu,shell}=require('electron');
const fs=require('fs'),path=require('path');
if(process.env.BP_USERDATA) app.setPath('userData',process.env.BP_USERDATA);
const dir=process.env.BP_DIR||path.join(app.getPath('documents'),'Book Planner');
const file=path.join(dir,'books.json'), bdir=path.join(dir,'Backups');
const wordSync=require('./word');
let win,queue=Promise.resolve(),closing=false;
ipcMain.handle('word',(e,b)=>queue=queue.then(()=>wordSync(dir,b)));
ipcMain.handle('open-word',async(e,p)=>{if(path.dirname(p)!==dir||!p.endsWith('.docx'))return 'Not a book file';return process.env.BP_DIR?'':shell.openPath(p);});
if(!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
const valid=t=>{const d=JSON.parse(t);if(!d||!Array.isArray(d.books))throw Error('not a planner file');return d;};
function write(text){
  valid(text);
  fs.mkdirSync(bdir,{recursive:true});
  const d=new Date(),day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const b=path.join(bdir,`books-${day}.json`);
  // the first save of a day keeps the file as it stood before that day's work
  if(!fs.existsSync(b)&&fs.existsSync(file)){fs.copyFileSync(file,b);
    fs.readdirSync(bdir).filter(f=>/^books-\d{4}-\d\d-\d\d\.json$/.test(f)).sort().slice(0,-30).forEach(f=>{try{fs.unlinkSync(path.join(bdir,f))}catch{}});}
  const tmp=file+'.tmp';
  fs.writeFileSync(tmp,text);
  try{fs.renameSync(tmp,file);}catch{fs.copyFileSync(tmp,file);try{fs.unlinkSync(tmp)}catch{}}
}
const FORMAT=1; // raise only when an older app could no longer read the file
function keepCopy(name){fs.mkdirSync(bdir,{recursive:true});const to=path.join(bdir,name);fs.copyFileSync(file,to);valid(fs.readFileSync(to,'utf8'));
  const x=backups().filter(b=>b.f.startsWith('books-before-'));x.slice(20).forEach(b=>{try{fs.unlinkSync(path.join(bdir,b.f))}catch{}});}
function backups(){let l=[];try{l=fs.readdirSync(bdir)}catch{}
  return l.filter(f=>/^books-.*\.json$/.test(f)).map(f=>{const m=f.match(/-(\d{13})\.json$/),st=fs.statSync(path.join(bdir,f));return {f,at:m?+m[1]:st.mtimeMs,why:f.includes('before-update')?'Before an update':f.includes('before-restore')?'Before a restore':'Daily backup'};}).sort((a,b)=>b.at-a.at);}
ipcMain.handle('version',()=>app.getVersion());
ipcMain.handle('backups',()=>backups().map(b=>{try{const d=valid(fs.readFileSync(path.join(bdir,b.f),'utf8'));return {...b,books:d.books.map(x=>x.title),chapters:d.books.reduce((n,x)=>n+(x.chapters||[]).length,0)}}catch{return null}}).filter(Boolean));
ipcMain.handle('restore',(e,f)=>{try{if(!backups().some(b=>b.f===f))throw Error('That backup is no longer there.');
  const t=fs.readFileSync(path.join(bdir,f),'utf8'),d=valid(t);if((d.version||1)>FORMAT)throw Error('That backup is from a newer version of Book Planner.');
  if(fs.existsSync(file))keepCopy(`books-before-restore-${Date.now()}.json`);d.app=app.getVersion();write(JSON.stringify(d));return {data:d};}catch(x){return {error:x.message}}});
ipcMain.handle('load',()=>{
  if(!fs.existsSync(file)) return {data:null,dir};
  try{
    const data=valid(fs.readFileSync(file,'utf8')),v=app.getVersion();
    if((data.version||1)>FORMAT)return {error:'These books were saved by a newer version of Book Planner. Install the latest version to open them. Nothing has been changed.',dir};
    // first run after an update: keep an untouched copy before anything is saved
    if(data.app!==v){keepCopy(`books-before-update-to-${v}-${Date.now()}.json`);data.app=v;data.version=FORMAT;return {data,dir,updated:v};}
    return {data,dir};
  }
  catch(e){
    if(['EACCES','EBUSY','EPERM'].includes(e.code)) return {error:'Your book file is open or locked by another program. Close that program, then reopen Book Planner.',dir};
    const keep=path.join(dir,`books-damaged-${Date.now()}.json`);
    fs.copyFileSync(file,keep);
    for(const {f} of backups()){try{return {data:valid(fs.readFileSync(path.join(bdir,f),'utf8')),dir,notice:`Your book file was damaged, so this is the latest backup. The damaged file was kept.`}}catch{}}
    return {data:null,dir,notice:'Your book file was damaged and there was no backup to open. The damaged file was kept in your Book Planner folder.'};
  }
});
ipcMain.handle('save',(e,t)=>{try{write(t);return {ok:true}}catch(x){return {ok:false,error:x.message}}});
ipcMain.on('save-sync',(e,t)=>{try{write(t);e.returnValue={ok:true}}catch(x){e.returnValue={ok:false,error:x.message}}});
ipcMain.handle('folder',()=>{fs.mkdirSync(dir,{recursive:true});return shell.openPath(dir);});
async function ask(name,ext,label){
  if(process.env.BP_OUT) return path.join(process.env.BP_OUT,'out.'+ext);
  const r=await dialog.showSaveDialog(win,{defaultPath:path.join(app.getPath('documents'),name.replace(/[<>:"/\\|?*]/g,' ').trim()+'.'+ext),filters:[{name:label,extensions:[ext]}]});
  return r.canceled?null:r.filePath;
}
ipcMain.handle('png',async(e,name,url)=>{const p=await ask(name,'png','Picture');if(!p)return {cancel:true};
  try{fs.writeFileSync(p,Buffer.from(url.split(',')[1],'base64'));return {path:p}}catch(x){return {error:x.message}}});
ipcMain.handle('pdf',async(e,name,html)=>{const p=await ask(name,'pdf','PDF');if(!p)return {cancel:true};
  const tmp=path.join(app.getPath('temp'),`bookplan-${Date.now()}.html`);
  const w=new BrowserWindow({show:false,webPreferences:{javascript:false,sandbox:true}});
  try{fs.writeFileSync(tmp,html);await w.loadFile(tmp);
    fs.writeFileSync(p,await w.webContents.printToPDF({pageSize:'Letter',printBackground:true,margins:{top:.8,bottom:.8,left:.85,right:.85}}));return {path:p}}
  catch(x){return {error:x.message}}finally{w.destroy();try{fs.unlinkSync(tmp)}catch{}}});
app.whenReady().then(()=>{
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'File',submenu:[{label:'Open my book folder',click:()=>{fs.mkdirSync(dir,{recursive:true});shell.openPath(dir)}},{type:'separator'},{role:'quit'}]},
    {role:'editMenu'},{label:'View',submenu:[{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{type:'separator'},{role:'togglefullscreen'}]}]));
  win=new BrowserWindow({width:1360,height:860,minWidth:980,minHeight:620,autoHideMenuBar:true,show:false,backgroundColor:'#16282d',title:'Book Planner',
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,spellcheck:true}});
  win.once('ready-to-show',()=>{if(!process.env.BP_DIR)win.maximize();win.show();});
  win.on('close',e=>{
    if(closing)return;e.preventDefault();if(win.closeAsked)return;win.closeAsked=true;
    const done=(x,r)=>{clearTimeout(t);ipcMain.removeListener('flushed',done);
      if(r&&!r.ok&&dialog.showMessageBoxSync(win,{type:'warning',message:'Your latest changes could not be saved.',detail:r.error,buttons:['Keep Book Planner open','Close anyway'],cancelId:0})===0){win.closeAsked=false;return;}
      closing=true;win.destroy();};
    const t=setTimeout(done,8000);ipcMain.on('flushed',done);win.webContents.send('flush');
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.on('context-menu',(e,p)=>{
    if(!p.isEditable&&!p.selectionText)return;
    const m=p.dictionarySuggestions.map(s=>({label:s,click:()=>win.webContents.replaceMisspelling(s)}));
    if(p.misspelledWord)m.push({label:'Add to dictionary',click:()=>win.webContents.session.addWordToSpellCheckerDictionary(p.misspelledWord)},{type:'separator'});
    m.push({role:'cut',enabled:p.editFlags.canCut},{role:'copy',enabled:p.editFlags.canCopy},{role:'paste',enabled:p.editFlags.canPaste});
    Menu.buildFromTemplate(m).popup();
  });
  win.loadFile('src/index.html');
});
app.on('window-all-closed',()=>app.quit());
