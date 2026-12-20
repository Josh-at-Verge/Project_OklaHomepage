const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
process.chdir(__dirname);
const json = x => JSON.stringify(x).replaceAll('<','\\u003c');
const read = file => fs.readFileSync(file,'utf8');
async function download(url, hash) {
  const r = await fetch(url,{signal:AbortSignal.timeout(45000)});
  if(!r.ok) throw Error(new URL(url).hostname+' returned '+r.status);
  const bytes = Buffer.from(await r.arrayBuffer());
  if(hash && createHash('sha256').update(bytes).digest('hex')!==hash) throw Error('Unexpected library checksum: '+url);
  return bytes;
}
async function text(url,hash) {return (await download(url,hash)).toString('utf8')}
const map = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/';
const hls = 'https://cdn.jsdelivr.net/npm/hls.js@1.6.13/';
async function libraries(){
  const [js,css,license,player,notice]=await Promise.all([
    text(map+'dist/maplibre-gl.js','1525f971223d81f169f049f1ce50083e6f1643aa6b0ea0716653a550d2d57fc2'),
    text(map+'dist/maplibre-gl.css','43c1d886b5fdf0aac4e7135bd6f84b823d9f48283a648012665f9be52c01389f'),
    text(map+'LICENSE.txt','ee5fc05a0677eaf69601d2c7db0d9ecd6cc27c3abc1d0733bc9ed34707cf8ef2'),
    text(hls+'dist/hls.min.js','7c47cd97d7a6e7b98d9623dd8ed9a6d45af4be4085e0c2001cd7175c2b4cfb07'),
    text(hls+'LICENSE','ca8773cf798c7ed997d4dd7c8e23c348699f8d5b7462636694cc14de6cda12db')
  ]);
  const bundle=(code,terms)=>'/*'+terms+'*/\n'+code.split('//# sourceMappingURL')[0];
  return {MAP_LIBRARY:'<style>'+css+'</style><script>'+bundle(js,license)+'\n</script>',HLS_PLAYER:json(bundle(player,notice))};
}
async function locations(){
  const [zip,stations]=await Promise.all([
    download('https://download.geonames.org/export/zip/US.zip'),
    text('https://www.mesonet.org/index.php/api/siteinfo/from_all_active_with_geo_fields/format/json')
  ]);
  const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'homepage-'));
  const places={};
  try {
    fs.writeFileSync(path.join(tmp,'US.zip'),zip);
    const lines=execFileSync(process.platform==='win32'?'tar':'unzip',process.platform==='win32'?['-xOf','US.zip','US.txt']:['-p','US.zip','US.txt'],{cwd:tmp,encoding:'utf8',maxBuffer:16000000});
    for(const row of lines.split('\n')){
      const [,code,city,,state,,,,,lat,lon]=row.split('\t');
      if(/^\d{5}$/.test(code)&&+lat&&+lon&&!places[code])places[code]=[+lat,+lon,city,state];
    }
  } finally {fs.rmSync(path.join(tmp,'US.zip'),{force:true});fs.rmdirSync(tmp)}
  const sites=Object.values(JSON.parse(stations)).filter(s=>s.datd==='20991231').map(s=>[s.stid,[+s.nlat,+s.elon,s.name]]);
  if(!places['73099']||!sites.length)throw Error('Missing location data');
  return {ZIP_DATA:json(places),STATION_DATA:json(sites)};
}
async function cameras(){
  const filter={include:[{relation:'mapCameras',scope:{include:'streamDictionary',where:{status:{neq:'Out Of Service'},type:'Web',blockAtis:{neq:'1'}}}}]};
  const [k,n,odot]=await Promise.allSettled([
    text('https://kfor.com/kfor-weather-camera-network/'),
    text('https://www.news9.com/skycam-network'),
    text('https://oktraffic.org/api/CameraPoles?filter='+encodeURIComponent(JSON.stringify(filter)))
  ]);
  const found=[];
  for(const [,src,title] of (k.value||'').matchAll(/<iframe\s+src="(https:\/\/plynexstar[^"]+)"\s+title="([^"]+)"/g))
    found.push(['KFOR',title.replace(' City Camera',''),src.replaceAll('&amp;','&')]);
  const news=[...(n.value||'').matchAll(/data-video-src="([^"]+)"\s+data-title="([^"]+)"/g)];
  news.forEach(([,src,name],i)=>found.push(['News 9',name+(i>=15?' · NE OK':''),src]));
  const cams=[],points=[],catalog=require('./locations.json');
  for(const [network,name,url] of found){
    const idx=catalog.findIndex(c=>c[0]===network&&c[1]===name);
    if(idx<0||!/^https:\/\/(plynexstar\.videstra\.live|api\.wetmet\.net)[/?]/.test(url))continue;
    points.push(catalog.splice(idx,1)[0].slice(2));cams.push([name,url,network]);
  }
  const roads=[];
  for(const pole of JSON.parse(odot.value||'[]')){
    const angles=[];
    for(const c of pole.mapCameras||[]){
      const stream=c.streamDictionary?.streamSrc;
      if(c.needsTimeoutPlayer||c.status!=='Free'||c.holdIncident||!/^https:\/\/stream\.oktraffic\.org\//.test(stream))continue;
      if(!Number.isFinite(+c.latitude)||!Number.isFinite(+c.longitude))continue;
      angles.push([c.direction,stream,+c.latitude,+c.longitude]);
    }
    if(angles.length)roads.push([pole.name,pole.id,angles]);
  }
  console.log(cams.length,'weather cameras,',roads.length,'traffic locations');
  if(!cams.length||!roads.length)throw Error('Camera directory unavailable. Retry later or check station page formats.');
  return {CAMERA_POINTS:json(points),CAMERA_DATA:json(cams),ROAD_DATA:json(roads)};
}
async function build(){
  let html=read('homepage.template.html');
  const values=Object.assign({},...await Promise.all([libraries(),locations(),cameras()]));
  for(const [key,value] of Object.entries(values)){
    if(!html.includes(key))throw Error('Missing '+key);
    html=html.replace(key,()=>value);
  }
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(match[1]);
  fs.writeFileSync('Project Homepage.html',html);
}
build().catch(e=>{console.error(e.message);process.exitCode=1});
