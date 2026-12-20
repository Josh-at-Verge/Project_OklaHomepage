const fs=require('fs'),path=require('path'),z=require('zlib'),cp=require('child_process');
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Use Windows x64 Node.js');
process.chdir(__dirname);
const read=f=>fs.readFileSync('../'+f,'utf8');
const out=fs.mkdtempSync(path.join(require('os').tmpdir(),'OklaBuild-'));
async function build(){
let page=read('Project Homepage.html');
const start=page.indexOf('function readTraffic(){'),end=page.indexOf("window.addEventListener('zipchange'",start);
if(start<0||end<start)throw Error('Missing traffic reader');
page=(page.slice(0,start)+"async function readTraffic(){try{window.receiveTraffic(await (await fetch('/traffic')).json())}catch{publish();renderRoads()}}\n"+page.slice(end))
.replaceAll('Run Start Homepage.cmd','Retrying automatically').replace('Sources and credits</a>','Sources and credits</a> · <a href="/license" target="_blank">Runtime licenses</a>');
if(page.includes('traffic-data.js'))throw Error('External traffic file');
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const h=read('traffic.cjs'),a=h.indexOf('const paths='),b=h.indexOf('const tmp=target');
if(a<0||b<a)throw Error('Missing traffic parser');
const license=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):await fetch('https://raw.githubusercontent.com/nodejs/node/'+process.version+'/LICENSE').then(r=>{if(!r.ok)throw Error('Node license');return r.text()});
const assets={'/':page,'/license':license,'/CREDITS.md':read('CREDITS.md')};
const script=h.slice(a,b).replace(/^const target=.*$/m,'')+'}\nconst assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('server.cjs','utf8');
new Function(script);
fs.writeFileSync(path.join(out,'server.gz'),z.gzipSync(script));
fs.writeFileSync(path.join(out,'node.gz'),z.gzipSync(fs.readFileSync(process.execPath),{level:3}));
cp.execFileSync(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),['/nologo','/target:winexe','/platform:x64','/optimize+','/r:System.ServiceProcess.dll','/resource:node.gz,node.exe','/resource:server.gz,server.cjs','/out:'+path.resolve('../OklaHomepage.exe'),path.resolve('Homepage.cs')],{cwd:out,stdio:'inherit'});
}
build().finally(()=>fs.rmSync(out,{recursive:true,force:true}));
