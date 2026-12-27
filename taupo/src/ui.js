const $=i=>document.getElementById(i),KEY='taupo-1',now=()=>nz(Date.now()),T0=()=>Math.floor(now()/D)*D;
let fc=JSON.parse($('snap').textContent),isLive=false,DAYS=[],STAY=null;
try{const c=JSON.parse(localStorage.getItem(KEY));if(c&&c.at>fc.at&&c.rows?.taupo&&c.rows?.rotorua)fc=c}catch{}
// Days named in the link are remembered on this phone, for the home screen. #all goes back to the days ahead.
function readLink(){let h=location.hash;try{if(h==='#all')localStorage.removeItem('taupo-days');else if(daysIn(h,now()))localStorage.setItem('taupo-days',h);else h=localStorage.getItem('taupo-days')}catch{}STAY=daysIn(h,now());
 // An iPhone saves the manifest's plain address, so drop it there and the full link is saved instead
 if(STAY&&'standalone'in navigator)document.querySelector('link[rel=manifest]')?.remove()}
const build=()=>{DAYS=world(fc.rows,now(),STAY)};
const wx=x=>x==null?'No forecast':x>=95?'Thunder':x>=80?'Showers':x>=61?'Rain':x>=51?'Light rain':x>=45?'Fog':x>=3?'Cloudy':x>=2?'Part cloud':x>=1?'Mostly fine':'Fine';
const CLD='<path d="M7 19h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 10.6 4.2 4.2 0 0 0 7 19Z"/>',CLR='<path d="M7 15h10a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 7.9 7.4 3.8 3.8 0 0 0 7 15Z"/>';
const ICON={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',part:'<path d="M9 2v1.8M3.3 4.3l1.3 1.3M1.5 10h1.8M14.7 4.3l-1.3 1.3M5.2 11.2A4 4 0 1 1 12.6 8"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-6.97A4.8 4.8 0 0 0 8.8 12.7 3.7 3.7 0 0 0 9 20Z"/>',cloud:CLD,rain:CLR+'<path d="M8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',storm:CLR+'<path d="M12.8 15.5l-2.3 3.4h3l-2 3.4"/>',fog:CLR+'<path d="M5 18.3h14M7.5 21.3h9"/>'};
const icon=x=>{if(x==null)return'';const k=x>=95?'storm':x>=51?'rain':x>=45?'fog':x>=3?'cloud':x>=2?'part':'sun';return`<svg class="ic ${k}" viewBox="0 0 24 24" role="img" aria-label="${wx(x)}">${ICON[k]}</svg>`};
const dayName=d=>d.t0===T0()?'Today':fmt(d.t0,{weekday:'short'})+' '+fmt(d.t0,{day:'numeric'});
const cell=(a,b)=>`<td><b>${a}</b>${b?`<small>${b}</small>`:''}</td>`,none=n=>'<td>–</td>'.repeat(n),row=(cls,h,cells)=>`<tr class="${cls}"><th scope="row">${h}</th>${cells}</tr>`,head=(...h)=>`<tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr>`;
const range=c=>Math.round(c.low)===Math.round(c.temp)?deg(c.temp):`${Math.round(c.low)}–${deg(c.temp)}`,chance=c=>c.chance==null?'':c.chance+'%',gust=c=>c.gust==null?'':'gusts '+Math.round(c.gust),uv=c=>c.uv==null?'':'UV '+Math.round(c.uv);
function draw(){
 $('src').textContent=isLive?'Live, updated '+tm(fc.at):'Not live: forecast from '+fmt(fc.at,{day:'numeric',month:'short'})+', '+tm(fc.at);
 const N=now(),past=d=>d.t0+D<=N?'past':'';
 // Every day at a glance
 $('week').innerHTML=head('Day','','Temp','Rain, mm','Wind, km/h','Sun')+DAYS.map((d,i)=>{const c=d.c;return row(past(d)+(d.t0===T0()?' today':''),`<a href="#d${i}" data-i="${i}"><b>${dayName(d)}</b><small>${c?wx(c.sky):'No forecast yet'}</small></a>`,c?`<td>${icon(c.sky)}</td>`+cell(range(c))+cell(rainT(c.rain),chance(c))+cell(windT(c.wind),gust(c))+cell(d.sun==null?'–':Math.round(d.sun)+' h',uv(c)):none(5))}).join('');
 bars('cr',d=>d.c&&{hi:d.c.rain[1],lo:d.c.rain[0]},10,mm);bars('cw',d=>d.c&&{hi:d.c.wind[1],top:d.c.gust},40,Math.round);
 // Each day in full. Open hour lists stay open when the forecast refreshes.
 const open=new Set([...document.querySelectorAll('#each details[open]')].map(e=>e.dataset.t));
 $('each').innerHTML=DAYS.map((d,i)=>{const c=d.c,apart=c&&[c.rain[0]!=null&&'rain',c.wind[0]!=null&&'wind'].filter(Boolean).join(' and ');
  return`<article id="d${i}" tabindex="-1" class="${past(d)}"><h3>${d.t0===T0()?'Today, ':''}${fmt(d.t0,{weekday:'long'})} ${fmt(d.t0,{day:'numeric'})}</h3><p class="k">${[d.sun!=null&&(d.sun<.5?'Almost no sun':`About ${Math.round(d.sun)} h of sun`),c?.uv!=null&&`UV ${Math.round(c.uv)}, ${uvWord(c.uv)}`,`Sunrise ${tm(d.sr)}, sunset ${tm(d.ss)}`,apart&&`<b>Forecasts disagree on ${apart}</b>`].filter(Boolean).join('. ')}.</p>
  ${c||d.parts.some(p=>p.c)?`<table class="f">${head('','','Temp','Rain, mm','Wind, km/h')}${d.parts.map(p=>row(p.b<=N?'past':'',p.name,p.c?`<td>${icon(p.c.sky)}<small>${wx(p.c.sky)}</small></td>`+cell(range(p.c),'feels '+deg(p.c.feel))+cell(rainT(p.c.rain),chance(p.c))+cell(dn(p.c.wdir)+' '+windT(p.c.wind),gust(p.c)):none(4))).join('')}</table>
  <details data-t="${d.t0}"${open.has(String(d.t0))?' open':''}><summary>Hour by hour</summary><table class="h">${head('','','Temp','Rain','Chance','Wind','Gusts','UV')}${d.hours.map(h=>row(h.t+H<=N?'past':'',tm(h.t),`<td>${icon(h.code)}</td><td>${deg(h.temp)}</td><td>${h.rain==null?'–':h.rain<.05?0:h.rain.toFixed(1)}</td><td>${h.chance==null?'–':h.chance+'%'}</td><td>${dn(h.wdir)} ${Math.round(h.wind)}</td><td>${h.gust==null?'–':Math.round(h.gust)}</td><td>${h.uv==null?'–':Math.round(h.uv)}</td>`)).join('')}</table></details>`:'<p>No forecast for this day yet.</p>'}</article>`}).join('');
 // Nights, then Rotorua in riding hours
 $('nights').innerHTML=head('Night','Low','Rain, mm','Gusts','By morning')+DAYS.filter(d=>d.night&&(STAY||d.night.c)).map(d=>{const{c,morning:m}=d.night;return row(d.t0+NIGHT[1]*H<=N?'past':'',d.t0===T0()?'Tonight':dayName(d),c?cell(deg(c.low),'feels '+deg(c.feel))+cell(rainT(c.rain),chance(c))+cell(c.gust==null?'–':Math.round(c.gust),dn(c.wdir))+cell(m?m.rain[1]<.2?'Dry':rainT(m.rain)+' mm':'–',m?wx(m.sky):''):none(4))}).join('');
 $('rot').innerHTML=head('Day','','Temp','Rain, mm','Wind, km/h','UV')+DAYS.map(d=>{const c=d.rotorua;return row(d.t0+DAYRIDE[1]*H<=N?'past':'',dayName(d),c?`<td>${icon(c.sky)}<small>${wx(c.sky)}</small></td>`+cell(range(c))+cell(rainT(c.rain),chance(c))+cell(windT(c.wind),gust(c))+cell(c.uv==null?'–':Math.round(c.uv)):none(5))}).join('');
 $('prov').textContent=(isLive?'Live now. ':'This copy could not reach live data, so it is showing a saved forecast. ')+(fc.src==='met'?'Weather is from MET Norway, which gives no gusts here, so gusts are the average wind plus 50%.':'Weather is the GFS and ECMWF forecasts from Open-Meteo.')}
// Daily bars. lo draws the lower forecast solid inside an outline of the higher one; top draws a gust mark, with the wind figure above the bar.
function bars(id,f,least,lab){const el=$(id),W=el.clientWidth,h=150,b=h-24;if(!W)return;const V=DAYS.map(f),mx=Math.max(least,...V.map(q=>q?Math.max(q.hi,q.top||0):0)),Y=x=>b-x/mx*(b-20),cw=W/DAYS.length,bw=Math.min(34,cw*.6);el.setAttribute('viewBox',`0 0 ${W} ${h}`);
 el.innerHTML=`<line x2="${W}" y1="${b}" y2="${b}" stroke="var(--rule)"/>`+DAYS.map((x,i)=>{const q=V[i],cx=cw*(i+.5),t=(y,s,c='')=>`<text class="${c}" text-anchor="middle" x="${cx}" y="${y}">${s}</text>`;
  return t(h-6,fmt(x.t0,{day:'numeric'}))+(!q?t(b-6,'–'):`<rect x="${cx-bw/2}" width="${bw}" y="${Y(q.hi)}" height="${b-Y(q.hi)}" ${q.lo!=null?'fill="none" stroke="var(--yellow)" stroke-width="2"':'fill="var(--yellow)"'}/>`+(q.lo!=null?`<rect x="${cx-bw/2}" width="${bw}" y="${Y(q.lo)}" height="${b-Y(q.lo)}" fill="var(--yellow)"/>`:'')+(q.top?`<path d="M${cx-bw/2} ${Y(q.top)}h${bw}" stroke="var(--orange)" stroke-width="3"/>`:'')+(q.top?t(Y(q.hi)-5,lab(q.hi),'v'):q.lo!=null&&Y(q.lo)-Y(q.hi)>=20?t(Y(q.lo)-5,lab(q.lo),'v'):'')+t(Y(q.top||q.hi)-6,q.lo!=null&&!q.top&&Y(q.lo)-Y(q.hi)<20?lab(q.lo)+'–'+lab(q.hi):lab(q.top||q.hi),'v'))}).join('')}
// Going to a day must not replace the days named in the link
// Side by side days open their hours together, so the rows stay level
$('each').addEventListener('toggle',e=>{if(innerWidth<900)return;const a=[...document.querySelectorAll('#each details')],i=a.indexOf(e.target),o=a[i^1];if(o&&o.open!==e.target.open)o.open=e.target.open},true);
$('week').onclick=e=>{const a=e.target.closest('tr')?.querySelector('a');if(!a)return;e.preventDefault();const t=$('d'+a.dataset.i);t.focus({preventScroll:true});t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
// The days shown, plus the small hours after the last night. The forecast reaches 15 days past today, so a later day waits.
const iso=t=>new Date(t).toISOString().slice(0,10),dates=()=>STAY&&STAY[0]-D<=T0()+14*D?`start_date=${iso(STAY[0]-D)}&end_date=${iso(Math.min(STAY[1]+2*D,T0()+14*D))}`:`past_days=1&forecast_days=${AHEAD+1}`;
let busy=false;
async function load(){if(busy)return;busy=true;
 try{const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}},ps=Object.entries(PLACE),each=k=>ps.map(p=>p[1][k]).join(',');
  let src='om',rows;
  // Yesterday is included for rain already on the trails
  try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${each('lat')}&longitude=${each('lon')}&timezone=Pacific%2FAuckland&${dates()}&wind_speed_unit=kmh&models=${MODELS}&hourly=temperature_2m,apparent_temperature,precipitation,precipitation_probability,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index`);rows=j.map(readOpenMeteo)}
  catch{src='met';rows=(await Promise.all(ps.map(([,p])=>get(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${p.lat}&lon=${p.lon}`)))).map(readMet)}
  fc={at:now(),src,rows:Object.fromEntries(ps.map(([k],i)=>[k,rows[i]]))};isLive=true;try{localStorage.setItem(KEY,JSON.stringify(fc))}catch{}
 }catch{isLive=false}
 busy=false;build();draw()}
// Swap in a new version of this page as soon as there is one. Tried once per version, so it cannot loop.
async function fresh(){try{const v=(await(await fetch('version.txt',{cache:'no-store'})).text()).trim(),mine=document.querySelector('meta[name=version]').content;
 if(!/^[0-9a-f]{12}$/.test(v)||v===mine||sessionStorage.getItem('taupo-v')===v)return;sessionStorage.setItem('taupo-v',v);await(await fetch(location.pathname+location.search,{cache:'reload'})).text();location.reload()}catch{}}
readLink();build();draw();load();fresh();
addEventListener('hashchange',()=>{readLink();build();draw();load()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){build();draw();fresh();if(!isLive||now()-fc.at>H)load()}});
setInterval(()=>{if(isLive&&now()-fc.at>2*H)load();else{build();draw()}},6e5);
let rw=0;const ro=new ResizeObserver(()=>{const w=$('cr').clientWidth;if(w!==rw){rw=w;draw()}});ro.observe(document.body);
