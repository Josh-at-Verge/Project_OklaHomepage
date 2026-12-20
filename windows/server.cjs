const http=require('node:http');
let pending;
process.stdin.on('end',()=>process.exit()).resume();
const server=http.createServer(async(q,r)=>{
 r.setHeader('Cache-Control','no-store');
 r.setHeader('X-Content-Type-Options','nosniff');
 r.setHeader('X-Frame-Options','DENY');
 if(q.headers.host!=='127.0.0.1:'+server.address().port||q.method!=='GET')return r.writeHead(403).end();
 if(q.url==='/traffic'){
  await pending;
  return r.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(state))
 }
 if(!Object.hasOwn(assets,q.url))return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':(q.url==='/'?'text/html':'text/plain')+'; charset=utf-8'}).end(assets[q.url])
});
server.listen(process.argv.includes('--check')?0:48778,'127.0.0.1',()=>{
 pending=refresh();
 setInterval(()=>pending=refresh(),120000);
 console.log(server.address().port)
});
