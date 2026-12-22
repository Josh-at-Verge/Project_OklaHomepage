'use strict';
// No URL, HTML, or credentials are accepted from the dashboard.
function allowed(sender) {
  if (sender.id !== chrome.runtime.id || sender.frameId !== 0 || !sender.url) return false;
  const u = new URL(sender.url);
  if (u.protocol === 'file:') return /\/(Ver\.02|index)\.html$/.test(u.pathname);
  return u.origin === 'https://josh-at-verge.github.io' &&
    /^\/Project_OklaHomepage\/(index\.html)?$/.test(u.pathname);
}
const clean = s => s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim();
function rows(html) {
  return Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), row =>
    Array.from(row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi), cell => clean(cell[1])));
}
const number = value => /^\d+$/.test(value) && Number.isSafeInteger(+value) ? +value : null;
function parse(page, html) {
  const table = rows(html);
  const field = key => table.find(r => r[0] === key)?.[1] || '';
  const link = key => ({up:'Up',down:'Down'})[field(key).toLowerCase()] || null;
  if (page === 'broadbandstatistics') {
    const rx = number(field('Receive Bytes')), tx = number(field('Transmit Bytes'));
    if (!link('Broadband Connection') && rx === null && tx === null) return {};
    return {wan:link('Broadband Connection'), speed:number(field('Current Speed (Mbps)')),
      rx,tx,receivedAt:Date.now(),rxErrors:number(field('Receive Errors')),txErrors:number(field('Transmit Errors')),
      rxDrops:number(field('Receive Drops')),txDrops:number(field('Transmit Drops'))};
  }
  if (page === 'fiberstat') {
    const headings = Array.from(html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi),m=>clean(m[1]));
    function reading(key, factor=1) {
      const prefix = key+' Currently ';
      const v = headings.find(t=>t.startsWith(prefix))?.slice(prefix.length);
      return /^-?\d+(\.\d+)?$/.test(v) ? Number(v)/factor : null;
    }
    return {fiber:link('Link State'),temp:reading('Temperature'),lightIn:reading('Rx Power',10),lightOut:reading('Tx Power',10)};
  }
  if (page === 'sysinfo') {
    const up = field('Time Since Last Reboot');
    return {uptime:/^\d+:\d{2}:\d{2}:\d{2}$/.test(up)?up:null};
  }
  const statuses = table.filter(r=>r[0]==='Status' && /^(on|off)$/i.test(r[1]));
  return {devices:statuses.length?statuses.filter(r=>r[1].toLowerCase()==='on').length:null};
}
async function read(page) {
  try {
    const r = await fetch('http://192.168.1.254/cgi-bin/'+page+'.ha',{
      credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(9000)
    });
    if (!r.ok || !r.headers.get('content-type')?.includes('text/html')) return {};
    return parse(page,await r.text());
  } catch { return {}; }
}
let cached, pending;
async function sample() {
  if (pending) return pending;
  if (cached && Date.now()-cached.at < 15000) return cached;
  pending = (async()=>{
    const data = {};
    for (const page of ['broadbandstatistics','fiberstat','sysinfo','devices']) Object.assign(data,await read(page));
    cached = {...data,at:Date.now()};
    return cached;
  })();
  try {return await pending} finally {pending=null}
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if (!allowed(sender) || msg !== 'ATT_MODEM_SAMPLE') return false;
  sample().then(reply,()=>reply({}));
  return true;
});
