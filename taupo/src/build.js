// node src/build.js <Open-Meteo download>: writes ../version.txt and ../index.html, one self-contained file with that forecast as its saved copy
const fs=require('fs'),f=process.argv[2],core=fs.readFileSync(__dirname+'/core.js','utf8'),api=new Function(core+';return{readOpenMeteo,PLACE,nz}')();
const j=JSON.parse(fs.readFileSync(f)),rows={};Object.keys(api.PLACE).forEach((k,i)=>rows[k]=api.readOpenMeteo(j[i]).map(r=>Object.fromEntries(Object.entries(r).map(([a,b])=>[a,b==null||a==='t'?b:Math.round(b*10)/10]))));
const snap=JSON.stringify({at:api.nz(fs.statSync(f).mtimeMs),src:'om',rows});
let p=fs.readFileSync(__dirname+'/page.html','utf8');for(const[k,v]of[['/*CORE*/',core],['/*UI*/',fs.readFileSync(__dirname+'/ui.js','utf8')],['__SNAP__',snap]])p=p.split(k).join(v);
const v=require('crypto').createHash('sha256').update(p).digest('hex').slice(0,12);p=p.replace('__VERSION__',v);fs.writeFileSync(__dirname+'/../version.txt',v+'\n');fs.writeFileSync(__dirname+'/../index.html',p);console.log(p.length,'bytes');
