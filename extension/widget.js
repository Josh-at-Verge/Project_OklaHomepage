'use strict';
(()=>{
  const card=document.getElementById('attModem');
  const host=document.getElementById('attReadings');
  if(!card||!host||!card.contains(host)||!document.querySelector('meta[name="okla-homepage"][content="1"]'))return;
  // Keep readings in the extension's isolated world and out of page scripts.
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=`
  <style>
    :host{display:block;color:inherit;font:inherit}
    .status,footer,header,.rates{display:flex;align-items:center;justify-content:space-between;gap:8px}
    .status,footer{font-size:.8em;flex-wrap:wrap}
    #state{padding:5px 9px;border-radius:24px;background:#899d9b33}
    #state.up{background:#b6edd5;color:#123d36}
    #state.down{background:#ffdfcd;color:#842811}
    .rates{margin:12px 0;padding:13px;border-radius:10px;color:white;background:linear-gradient(130deg,#124d48,#236d59)}
    .rates div{flex:1;font-size:.8em}
    .rates strong{display:block;margin-top:5px;font-size:1.35em}
    dl{display:grid;grid-template-columns:1fr auto;gap:7px;font-size:.88em}
    dd{margin:0;font-weight:600;text-align:right}
    footer{border-top:1px solid #899d9b66;padding-top:10px}
    button{border:none;border-radius:12px;padding:6px 11px;cursor:pointer;background:#d6ebde;color:#123d36}
    #info{font-size:.8em;margin:8px 0;line-height:1.4}
  </style>
  <div class="status"><span>Nokia BGW320-505</span><strong id="state">Connecting…</strong></div>
  <div class="rates"><div>↓ Download<strong id="down">—</strong></div><div>↑ Upload<strong id="up">—</strong></div></div>
  <dl></dl>
  <p id="info" role="status"></p>
  <footer><span id="stamp">Local gateway</span><button>Refresh</button></footer>`;
  const get=id=>root.getElementById(id),button=root.querySelector('button');
  let last,busy=false,timer;
  const fmt=(n,unit='')=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:2})+unit:'—';
  const pair=(x,y,unit)=>fmt(x,unit)+' / '+fmt(y,unit);
  function render(d){
    const now=Date.now(),dt=d.receivedAt-last?.receivedAt;
    const fresh=dt>0&&dt<=150000;
    function rate(k){
      if(!fresh||!Number.isFinite(d[k])||!Number.isFinite(last[k])||last[k]>d[k])return '—';
      return fmt((d[k]-last[k])*8/dt/1000,' Mbps');
    }
    get('down').textContent=rate('rx');
    get('up').textContent=rate('tx');
    const state=get('state');
    state.textContent=d.wan==='Up'?'WAN online':d.wan==='Down'?'WAN down':'Unavailable';
    state.className=d.wan==='Up'?'up':d.wan==='Down'?'down':'';
    const duration=d.uptime?.split(':');
    const list=root.querySelector('dl');
    list.replaceChildren();
    for(const [name,value] of [
      ['WAN link',fmt(d.speed,' Mbps')],['Fiber link',d.fiber],['Devices online',fmt(d.devices)],
      ['Uptime',duration?duration[0]+'d '+duration[1]+'h '+duration[2]+'m':null],
      ['Fiber temperature',fmt(d.temp,' °C')],['Optical RX / TX',pair(d.lightIn,d.lightOut,' dBm')],
      ['IPv4 received',fmt(d.rx/1e9,' GB')],['IPv4 sent',fmt(d.tx/1e9,' GB')],
      ['Errors RX / TX',pair(d.rxErrors,d.txErrors)],['Drops RX / TX',pair(d.rxDrops,d.txDrops)]
    ]){
      const term=document.createElement('dt'),reading=document.createElement('dd');
      term.textContent=name;reading.textContent=value||'—';list.append(term,reading);
    }
    get('info').textContent=!d.wan?'Cannot read broadband status. Check the local network and extension permissions.':
      fresh?'Average IPv4 traffic since the previous sample.':'Traffic rates need two samples. Updates every 60 seconds.';
    get('stamp').textContent='Checked '+new Date(d.at||now).toLocaleTimeString();
    if(d.receivedAt!==last?.receivedAt)last=d;
  }
  function active(){return !document.hidden&&!card.hidden&&card.getClientRects().length>0}
  async function refresh(){
    clearTimeout(timer);
    if(!active()||busy)return;
    busy=button.disabled=true;
    try{
      const d=await chrome.runtime.sendMessage('ATT_MODEM_SAMPLE');
      render(d||{});
    }catch{
      render({});get('info').textContent='Reload Project Homepage to reconnect ATT Modem.';
    }finally{
      busy=button.disabled=false;
      if(active())timer=setTimeout(refresh,60000);
    }
  }
  button.onclick=refresh;
  document.addEventListener('visibilitychange',refresh);
  new MutationObserver(refresh).observe(card,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  refresh();
})();
