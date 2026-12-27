// Keeps one Word file per book, holding only the written chapters.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,Footer,PageNumber}=require('docx');
const sha=b=>crypto.createHash('sha1').update(b).digest('hex');
const busy=e=>['EBUSY','EPERM','EACCES'].includes(e.code);
const clean=t=>(t.replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'')||'My book').slice(0,100);
function build(title,chapters){
  const font='Times New Roman',body=[new Paragraph({heading:HeadingLevel.TITLE,alignment:AlignmentType.CENTER,spacing:{before:4000},children:[new TextRun(title)]})];
  for(const c of chapters){
    body.push(new Paragraph({heading:HeadingLevel.HEADING_1,pageBreakBefore:true,alignment:AlignmentType.CENTER,spacing:{before:1200,after:480},children:[new TextRun(`Chapter ${c.n}${c.title?': '+c.title:''}`)]}));
    let first=true;
    for(const p of c.body){const txt=p.map(r=>r[0]).join('');const brk=txt.trim()==='* * *';
      body.push(new Paragraph({alignment:brk?AlignmentType.CENTER:AlignmentType.LEFT,indent:brk||first?undefined:{firstLine:720},spacing:{line:480},
        children:p.flatMap(([t,f])=>t.split('\n').map((s,i)=>new TextRun({text:s,italics:!!(f&1),bold:!!(f&2),break:i?1:undefined})))}));first=brk;}
  }
  const head=(size)=>({run:{font,size,bold:true,color:'000000'}});
  return Packer.toBuffer(new Document({title,creator:'',styles:{default:{document:{run:{font,size:24}},title:head(48),heading1:head(32)}},
    sections:[{properties:{titlePage:true,page:{size:{width:12240,height:15840},margin:{top:1440,bottom:1440,left:1440,right:1440}}},footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({children:[PageNumber.CURRENT]})]})]})},children:body}]}));
}
module.exports=async function sync(dir,{id,title,chapters}){
  const idx=path.join(dir,'word-files.json');let I={};try{I=JSON.parse(fs.readFileSync(idx,'utf8'))}catch{}
  const mine=I[id],key=sha(JSON.stringify([title,chapters]));
  const at=n=>path.join(dir,n),has=n=>fs.existsSync(at(n));
  if(!chapters.length&&!mine)return {none:true};
  if(mine&&mine.key===key&&has(mine.name))return {path:at(mine.name),at:mine.at};
  try{
    let name=clean(title)+'.docx',n=2;
    while((!mine||mine.name!==name)&&has(name))name=`${clean(title)} ${n++}.docx`;
    let copy;
    if(mine&&has(mine.name)){
      const cur=fs.readFileSync(at(mine.name));
      if(sha(cur)!==mine.hash){ // changed in Word: never write over it
        const base=mine.name.replace(/\.docx$/,'')+' - edited in Word';copy=base+'.docx';let k=2;while(has(copy))copy=`${base} ${k++}.docx`;fs.writeFileSync(at(copy),cur);}
    }
    const buf=await build(title,chapters);fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(at(name),buf);
    if(mine&&mine.name!==name&&has(mine.name))try{fs.unlinkSync(at(mine.name))}catch{}
    I[id]={name,hash:sha(buf),key,at:Date.now()};fs.writeFileSync(idx,JSON.stringify(I));
    return {path:at(name),at:I[id].at,copy};
  }catch(e){return busy(e)?{busy:true}:{error:e.message};}
};
