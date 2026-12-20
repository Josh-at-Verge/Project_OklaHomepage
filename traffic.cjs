const fs=require('node:fs'),path=require('node:path'),net=require('node:net');
const paths={"events":"WazeAlerts?filter=%7B%22order%22%3A%5B%22pubMillis%20DESC%22%5D%2C%22where%22%3A%7B%22and%22%3A%5B%7B%22confidence%22%3A%7B%22gt%22%3A0%7D%7D%2C%7B%22or%22%3A%5B%7B%22type%22%3A%22ROAD_CLOSED%22%7D%2C%7B%22type%22%3A%22ACCIDENT%22%7D%2C%7B%22type%22%3A%22JAM%22%7D%5D%7D%5D%7D%7D","signDetail":"Signs?filter=%7B%22include%22%3A%5B%7B%22relation%22%3A%22device%22%2C%22scope%22%3A%7B%22include%22%3A%7B%22relation%22%3A%22address%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22name%22%2C%22city%22%2C%22latitude%22%2C%22longitude%22%2C%22direction%22%5D%7D%7D%7D%7D%2C%7B%22relation%22%3A%22signType%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22modulePerLine%22%5D%7D%7D%2C%7B%22relation%22%3A%22dmsStatus%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22message%22%2C%22recordTime%22%5D%7D%7D%5D%7D"};
const target=path.join(__dirname,'traffic-data.js');
const state={};
function clean(message){
return message.replace(/\[hc20\]/gi,' ').replace(/\[nl\d*\]/gi,'\n').replace(/\[np\]/gi,'\n—\n').replace(/\[[^\]]*\]/g,'').replace(/[ \t]+/g,' ').trim().slice(0,650)
}
function valid(x){return x.lat>33&&x.lat<38&&x.lon< -94&&x.lon> -104}
async function pull(k){
const r=await fetch('https://oktraffic.org/api/'+paths[k],{signal:AbortSignal.timeout(18000),cache:'no-store'});
if(!r.ok)throw Error(k+' '+r.status);
const data=await r.json();
if(!Array.isArray(data))throw Error('Invalid data');
let rows=k==='events'?data.filter(x=>!x.dismissedAt).map(x=>({id:x.uuid,lat:+x.latitude,lon:+x.longitude,kind:x.type,level:x.subtype,street:x.street||'Road report',city:x.city,reported:x.pubMillis,updated:Date.parse(x.date)})):
data.filter(x=>x.device?.address&&x.dmsStatus).map(x=>{const a=x.device.address;return {lat:+a.latitude,lon:+a.longitude,name:a.name,city:a.city,msg:clean(x.dmsStatus.message||''),time:x.dmsStatus.recordTime}});
state[k]={at:Date.now(),rows:rows.filter(valid)}
}
async function refresh(){
state.tempest=null;
try {state.tempest=await require('./tempest.cjs').readStation()}
catch {console.warn('Tempest unavailable. Check station settings and observation age.')}
const results=await Promise.allSettled(Object.keys(paths).map(pull));
for(const r of results)if(r.status==='rejected')console.error(r.reason.message);
if(!Object.keys(state).length)return;
const tmp=target+'.tmp';
fs.writeFileSync(tmp,'window.receiveTraffic?.('+JSON.stringify(state).replaceAll('<','\\u003c')+');');
fs.renameSync(tmp,target);
console.log(new Date().toLocaleTimeString(),'Updated OKTraffic reports and signs');
}
const lock=net.createServer(s=>s.end());
lock.on('error',e=>{if(e.code!=='EADDRINUSE')console.error(e.message)});
lock.listen(process.platform==='win32'?'\\\\.\\pipe\\ProjectHomepageTraffic-v1':{host:'127.0.0.1',port:48777},()=>{refresh().catch(console.error);setInterval(()=>refresh().catch(console.error),120000)})
