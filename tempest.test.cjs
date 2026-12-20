const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize, readStation } = require('./tempest.cjs');
const sample = { timestamp: Math.floor(Date.now()/1000), air_temperature: 20,
  relative_humidity: 0, wind_direction: 270, wind_avg: 5, precip_accum_local_day: 25.4 };
const env = { TEMPEST_STATION_ID:'123', TEMPEST_ZIP:'01234', TEMPEST_TOKEN:'fake-token-for-tests' };

test('unconfigured helper does not contact Tempest',async()=>{
  assert.equal(await readStation({},()=>assert.fail()),null);
  await assert.rejects(readStation({...env,TEMPEST_ZIP:'123'},()=>assert.fail()),/Incomplete/);
});
test('token stays out of URL and browser data',async()=>{
  let endpoint, options;
  const reading=await readStation(env, async (url,opts)=>{
    endpoint=url;options=opts;
    return {ok:true,json:async()=>({obs:[sample],station_id:'private-id'})};
  });
  assert.equal(endpoint,'https://swd.weatherflow.com/swd/rest/observations/station/123');
  assert.equal(options.headers.Authorization,'Bearer '+env.TEMPEST_TOKEN);
  assert.equal(options.redirect,'error');
  assert.doesNotMatch(JSON.stringify(reading),/private-id|fake-token/);
  assert.equal(reading.zip,'01234');
  assert.equal(reading.temp,68);
  assert.equal(reading.rain,1);
  assert.equal(reading.wind,'W 11 mph');
  assert.equal(reading.humidity,0);
  assert.equal(reading.dew,null);
});
test('missing, stale, future and rejected observations fail closed',async()=>{
  for(const obs of [{},{...sample,timestamp:sample.timestamp-1000},{...sample,timestamp:sample.timestamp+200}]){
    assert.throws(()=>normalize({obs:[obs]},'01234'));
  }
  await assert.rejects(readStation(env,async()=>({ok:false})),/unavailable/);
});

test('widget offers Tempest only at the configured ZIP and falls back when stale',()=>{
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'homepage.template.html'),'utf8');
  const widget=source.slice(source.indexOf('let homeReading='),source.indexOf('function displayHomeWeather'));
  const select={querySelector(){return this.option},append(option){this.option=option}};
  const Option=function(){this.remove=()=>{select.option=null}};
  const choose=new Function('provider','Option','localStorage','activeZip','reading','ok',widget+
    ';homeReading=reading;syncHomeSource();return preferredSource(ok)');
  const selectAt=(zip,ok,ms=0)=>choose(select,Option,{getItem:()=> 'tempest'},zip,
    {zip:'73099',time:Date.now()-ms,temp:72},ok);
  assert.equal(selectAt('73099',true),'tempest');
  assert.ok(select.option);
  assert.equal(selectAt('74103',true),'meso');
  assert.ok(!select.option);
  assert.equal(selectAt('10001',false),'nws');
  assert.equal(selectAt('73099',true,960000),'meso');
});
