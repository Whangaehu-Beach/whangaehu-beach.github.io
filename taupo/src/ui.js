const $=i=>document.getElementById(i),KEY='taupo-1',now=()=>nz(Date.now()),T0=()=>Math.floor(now()/D)*D;
const A=['rt','rr','swim','camp'],NAME={rt:'Ride Taupō',rr:'Ride Rotorua',swim:'Swim',camp:'Camp'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let fc=JSON.parse($('snap').textContent),isLive=false,DAYS=[],sel=null,STAY=null,uvWord;
try{const c=JSON.parse(localStorage.getItem(KEY));if(c&&c.at>fc.at&&c.rows?.taupo&&c.rows?.rotorua)fc=c}catch{}
// Days named in the link are remembered on this phone, for the home screen. #all goes back to the days ahead.
function readLink(){let h=location.hash;try{if(h==='#all')localStorage.removeItem('taupo-days');else if(daysIn(h,now()))localStorage.setItem('taupo-days',h);else h=localStorage.getItem('taupo-days')}catch{}STAY=daysIn(h,now());sel=null;
 // An iPhone saves the manifest's plain address, so drop it there and the full link is saved instead
 if(STAY&&'standalone'in navigator)document.querySelector('link[rel=manifest]')?.remove()}
function build(){({days:DAYS,uvWord}=world(fc.rows,now(),STAY));if(sel==null)sel=Math.max(0,DAYS.findIndex(d=>d.t0===T0()));sel=Math.min(sel,DAYS.length-1)}
const tier=n=>n==null?'':n>7?'q-g':n>5?'q-b':n>3?'q-y':'q-r',hue=n=>`<span class="q ${tier(n)}">${n??'–'}</span>`;
const wx=x=>x==null?'No forecast':x>=95?'Thunderstorms':x>=80?'Showers':x>=61?'Rain':x>=51?'Light rain':x>=45?'Fog':x>=3?'Cloudy':x>=2?'Part cloud':x>=1?'Mostly fine':'Fine';
const CLD='<path d="M7 19h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 10.6 4.2 4.2 0 0 0 7 19Z"/>',CLR='<path d="M7 15h10a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 7.9 7.4 3.8 3.8 0 0 0 7 15Z"/>';
const ICON={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',part:'<path d="M9 2v1.8M3.3 4.3l1.3 1.3M1.5 10h1.8M14.7 4.3l-1.3 1.3M5.2 11.2A4 4 0 1 1 12.6 8"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-6.97A4.8 4.8 0 0 0 8.8 12.7 3.7 3.7 0 0 0 9 20Z"/>',cloud:CLD,rain:CLR+'<path d="M8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',storm:CLR+'<path d="M12.8 15.5l-2.3 3.4h3l-2 3.4"/>',fog:CLR+'<path d="M5 18.3h14M7.5 21.3h9"/>'};
const icon=x=>x==null?'':`<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="${wx(x)}">${ICON[x>=95?'storm':x>=51?'rain':x>=45?'fog':x>=3?'cloud':x>=2?'part':'sun']}</svg>`;
const dayName=d=>fmt(d.t0,{weekday:'short'})+' '+fmt(d.t0,{day:'numeric'});
function draw(){
 const d=DAYS[sel],v=d.v,c=v.c;
 $('src').textContent=isLive?'Live, updated '+tm(fc.at):'Not live: forecast from '+fmt(fc.at,{day:'numeric',month:'short'})+', '+tm(fc.at);
 $('days').className=DAYS.length<8?'few':'';$('days').innerHTML=DAYS.map((x,i)=>{const w=x.v;return`<button id="d${i}" aria-pressed="${i===sel}">${x.t0===T0()?'Today':fmt(x.t0,{weekday:'short'})}<b>${fmt(x.t0,{day:'numeric'})}</b>${icon(w.sky)}<span>${w.c?deg(w.c.temp):'–'}</span></button>`}).join('');
 const cell=(a,b)=>`<span><b>${a}</b>${b}</span>`;
 $('wx').hidden=!c;$('none').hidden=!!c;
 if(c){$('wxs').innerHTML=cell(`${Math.round(v.min)}–${deg(c.temp)}`,wx(v.sky))+cell(rainT(c.rain,'–'),c.rain[0]!=null?'Unsettled':v.chance!=null?v.chance+'% chance':'Rain')+cell(windT(c.wind,'–'),'Gusts '+Math.round(c.gust))+cell(v.sun==null?'–':Math.round(v.sun)+' h sun',c.uv==null?'No UV yet':'UV '+Math.round(c.uv)+' '+uvWord(c.uv));
  const T=[7,10,13,16,19,22].map(h=>v.hr[h]),tr=(n,k,f)=>`<tr><th scope="row">${n}</th>${T.map(h=>`<td>${h[k]==null?'–':f(h)}</td>`).join('')}</tr>`;
  $('wxt').innerHTML=`<tr><td></td>${T.map(h=>`<th scope="col">${tm(h.t)}</th>`).join('')}</tr>`+tr('Sky','code',h=>icon(h.code))+tr('Temp','temp',h=>deg(h.temp))+tr('Rain, mm','rain',h=>mm(h.rain))+tr('Chance','chance',h=>h.chance+'%')+tr('Wind','wind',h=>`${Math.round(h.wind)}<small>${dn(h.wdir)}</small>`)+tr('Gusts','gust',h=>Math.round(h.gust))+tr('Cloud','cloud',h=>Math.round(h.cloud)+'%')+tr('UV','uv',h=>Math.round(h.uv));
  $('wxn').textContent=[c.rain[0]!=null&&`Rain forecasts disagree: ${rainT(c.rain)} for the day.`,c.wind[0]!=null&&`Wind forecasts disagree: highest ${windT(c.wind)}.`,fc.src==='met'&&'Gusts are an estimate.'].filter(Boolean).join(' ');$('wxn').hidden=!$('wxn').textContent}
 $('rates').innerHTML=A.map(a=>`<div><dt>${NAME[a]}</dt><dd>${hue(d.a[a].r)}</dd></div>`).join('');
 $('acts').innerHTML=A.map(a=>{const x=d.a[a],when=(a==='camp'?d.last?'Packing up, ':'Overnight, ':'')+span(x.x,x.y);
  const line=[`<b>${when}</b>${x.over?' (passed)':''}`,x.stop&&`<b class="r">${esc(x.stop)}</b>`,x.r==null&&!x.over&&'No forecast yet',...x.notes.map(s=>`<b>${s}</b>`)].filter(Boolean).join('. ')+'.';
  return`<div class="a ${tier(x.r)}"><h3>${NAME[a]}</h3><div class="p" role="img" aria-label="${x.r==null?'No rating':x.r+' out of 10'}">${[...Array(10).keys()].map(i=>`<i class="${x.r!=null&&i<x.r?'on':''}"></i>`).join('')}</div><span class="n">${hue(x.r)}</span><p>${line}</p>${x.stats?`<dl class="st">${x.stats.map(([k,q,s])=>`<div><dt>${k}</dt><dd><span class="n">${q}</span>${s?`<small>${s}</small>`:''}</dd></div>`).join('')}</dl>`:''}</div>`}).join('');
 $('rot').innerHTML='<tr><th scope="col">Day</th><th scope="col">Sky</th><th scope="col">Temp</th><th scope="col">Rain</th><th scope="col">Gusts</th><th scope="col">Rotorua</th><th scope="col">Taupō</th></tr>'+DAYS.map((x,i)=>{const{c,sky}=x.rot;return`<tr><th scope="row"><button data-i="${i}">${dayName(x)}</button></th>${c?`<td>${icon(sky)}</td><td>${deg(c.temp)}</td><td>${rainT(c.rain,'–')}</td><td>${Math.round(c.gust)}</td>`:'<td>–</td>'.repeat(4)}<td class="n">${hue(x.a.rr.r)}</td><td class="n">${hue(x.a.rt.r)}</td></tr>`}).join('');
 $('nights').innerHTML='<tr><th scope="col">Night</th><th scope="col">Low</th><th scope="col">Rain</th><th scope="col">Gusts</th><th scope="col">Camp</th></tr>'+DAYS.filter(x=>STAY?!x.last:x.a.camp.r!=null).map(x=>{const s=x.a.camp.stats;return`<tr><th scope="row">${dayName(x)}</th>${s?`<td>${s[0][1]}</td><td>${s[1][1]}</td><td>${s[2][1].replace(' km/h','')}</td>`:'<td>–</td><td>–</td><td>–</td>'}<td class="n">${hue(x.a.camp.r)}</td></tr>`}).join('');
 bars('cr',x=>x.v.c&&{hi:x.v.c.rain[1],lo:x.v.c.rain[0]},10,mm);bars('cw',x=>x.v.c&&{hi:x.v.c.wind[1],top:x.v.c.gust},40,Math.round);
 $('prov').textContent=(isLive?'Live now. ':'This copy could not reach live data, so it is showing a saved forecast. ')+(fc.src==='met'?'Weather is from MET Norway, which gives no gusts here, so gusts are the average wind plus 50%. It has no past rain either.':'Weather is the GFS and ECMWF forecasts from Open-Meteo.');
 scene(d)}
// The day chart: activity windows, temperature, then sun, rain and wind on one time axis
let geo=null,cur=null;
function scene(d){
 const el=$('scene'),v=d.v,W=el.clientWidth;if(!W)return;
 const G=W<600?62:100,X=t=>G+(t-d.t0)/D*(W-G),list=['rt','swim','camp'],S0=12+list.length*26,TB=S0+150,row=52,Ht=TB+3*row+24,end=d.t0+D;
 el.style.height=Ht+'px';el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);
 const tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`,sr=X(v.sr),ss=X(v.ss),N=now(),today=N>=d.t0&&N<end;
 let g=`<rect width="${W}" height="${Ht}" fill="var(--sky)"/><rect width="${sr}" height="${TB}" fill="var(--night)"/><rect x="${ss}" width="${W-ss}" height="${TB}" fill="var(--night)"/>`;
 list.forEach((a,i)=>{const q=d.a[a],y=10+i*26,x1=X(q.x),x2=Math.min(W,X(q.y)),n=a==='camp'?'Camp':a==='swim'?'Swim':'Ride';
  g+=tx(12,y+15,n)+`<rect x="${x1}" y="${y}" width="${x2-x1}" height="20" rx="4" fill="var(--bar)" opacity="${q.over?.45:1}"/>`+tx((x1+x2)/2,y+15,q.r??'–','class="v" text-anchor="middle"');
  const s=a==='camp'&&!d.last?'from '+tm(q.x):span(q.x,q.y);
  g+=x1-G>W-x2?tx(x1-6,y+15,s,'text-anchor="end"'):tx(x2+6,y+15,s)});
 g+=tx(sr-5,S0+18,tm(v.sr),'text-anchor="end"')+tx(ss+5,S0+18,tm(v.ss).replace(' pm',''));
 // Temperature as a hill line
 const T=v.hr.filter(h=>h.temp!=null);
 if(T.length>12){const lo=Math.min(5,...T.map(h=>h.temp)),hi=Math.max(28,...T.map(h=>h.temp)),Y=t=>TB-22-(t-lo)/(hi-lo)*88,pts=T.map(h=>[X(h.t),Y(h.temp)]);pts.unshift([0,pts[0][1]]);pts.push([W,pts.at(-1)[1]]);
  const m=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('');
  g+=`<path d="${m}V${TB}H0Z" fill="var(--sea)"/><path d="${m}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`+tx(12,TB-10,'Temp','class="t"');
  [[4],[9],[14],[19]].forEach(([h])=>{const q=v.hr[h];if(q.temp!=null)g+=tx(X(q.t),Y(q.temp)+19,deg(q.temp),'class="t" text-anchor="middle"')})}
 g+=`<rect y="${TB}" width="${W}" height="${Ht-TB}" fill="var(--deep)"/>`;
 [[6,'6 am'],[12,'Noon'],[18,'6 pm']].forEach(([h,s])=>{const x=X(d.t0+h*H);g+=`<line x1="${x}" x2="${x}" y1="${TB}" y2="${Ht-20}" stroke="#fff" opacity=".4"/>`+tx(x,Ht-6,s,'class="t" text-anchor="middle"')});
 const cw=(W-G)/24,R=[['Sun','%',h=>h.cloud==null||h.t<v.sr-H/2||h.t>=v.ss-H/2?null:100-h.cloud,100,null],['Rain','mm',h=>h.rain,3,mm],['Wind','km/h',h=>h.wind,40,Math.round]];
 R.forEach(([n,u,f,top,lab],i)=>{const b=TB+(i+1)*row,mx=Math.max(top,...v.hr.map(h=>(n==='Wind'?h.gust:f(h))||0)),z=q=>q/mx*(row-20);
  g+=tx(12,b-19,n,'class="t"')+tx(12,b-4,u,'class="t"')+`<line x1="${G}" x2="${W}" y1="${b}" y2="${b}" stroke="#fff" opacity=".25"/>`;
  const pk=v.hr.reduce((m,h)=>(f(h)??-1)>(f(m)??-1)?h:m);
  v.hr.forEach(h=>{const q=f(h);if(q==null)return;const x=X(h.t);g+=`<rect x="${x+.5}" y="${b-z(q)}" width="${cw-1}" height="${z(q)}" fill="#fff" opacity=".5"/>`;
   if(n==='Wind'&&h.gust!=null)g+=`<path d="M${x+1.5} ${b-z(h.gust)}h${cw-3}" stroke="#fff" stroke-width="2"/>`;
   if(n==='Rain'&&h===pk&&q>=.2)g+=tx(Math.min(W-14,x+cw/2),b-z(q)-4,lab(q),'class="t" text-anchor="middle"')});
  if(n==='Rain'&&(f(pk)??0)<.2)g+=tx(G+6,b-8,f(pk)==null?'No forecast yet':'Dry','class="t"')});
 if(today){const x=X(N);g+=`<path d="M${x} ${S0}V${TB}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 4"/>`+tx(x>W-50?x-5:x+5,S0+34,'Now',x>W-50?'text-anchor="end"':'')}
 el.innerHTML=g+'<g id="cur"></g>';geo={d,v,W,G,Ht};
 el.setAttribute('aria-label',`Taupō, time of day`);
 if(cur!=null&&(cur<d.t0||cur>=end))cur=null;readout()}
function readout(){const{d,v,W,G,Ht}=geo;if(cur==null){$('read').textContent='Slide along the chart to see any time.';$('cur').innerHTML='';$('scene').setAttribute('aria-valuetext','No time chosen');return}
 const h=v.hr[Math.min(23,Math.floor((cur-d.t0)/H))],x=G+(cur-d.t0)/D*(W-G),s=h.temp==null?'No forecast yet':`${deg(h.temp)}, ${h.rain<.05?'dry':h.rain.toFixed(1)+' mm'}, wind ${Math.round(h.wind)} ${dn(h.wdir)}, gusts ${Math.round(h.gust)}`;
 $('read').innerHTML=`<b>${tm(cur)}</b> ${s}`;$('cur').innerHTML=`<path d="M${x} 4V${Ht-20}" stroke="#fff" stroke-width="5"/><path d="M${x} 4V${Ht-20}" stroke="var(--red)" stroke-width="2"/>`;
 $('scene').setAttribute('aria-valuetext',tm(cur)+'. '+s);$('scene').setAttribute('aria-valuenow',Math.round((cur-d.t0)/6e4))}
const seek=t=>{cur=Math.max(geo.d.t0,Math.min(geo.d.t0+D-H/2,Math.round(t/(H/2))*H/2));readout()};
const inX=e=>e.clientX-$('scene').getBoundingClientRect().left-geo.G,seekX=e=>seek(geo.d.t0+inX(e)/(geo.W-geo.G)*D);
let was=null;$('scene').onpointercancel=()=>{cur=was;if(geo)readout()};
$('scene').onpointerdown=e=>{was=cur;if(geo&&inX(e)>=0){try{$('scene').setPointerCapture(e.pointerId)}catch{}seekX(e)}};
$('scene').onpointermove=e=>{if(geo&&(e.buttons||e.pointerType==='mouse')&&inX(e)>=0)seekX(e)};
$('scene').onkeydown=e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();seek((cur??geo.d.t0+12*H)+k*H/2)}};
// Daily bars. lo draws the lower forecast as a solid part under a fainter top; top draws a gust mark.
function bars(id,f,least,lab){const el=$(id),W=el.clientWidth,h=150,b=h-24;if(!W)return;const V=DAYS.map(f),mx=Math.max(least,...V.map(q=>q?Math.max(q.hi,q.top||0):0)),Y=x=>b-x/mx*(b-20),cw=W/DAYS.length,bw=Math.min(34,cw*.6);el.setAttribute('viewBox',`0 0 ${W} ${h}`);
 el.innerHTML=`<line x2="${W}" y1="${b}" y2="${b}" stroke="var(--line)"/>`+DAYS.map((x,i)=>{const q=V[i],cx=cw*(i+.5),t=(y,s,c='')=>`<text class="${c}" text-anchor="middle" x="${cx}" y="${y}">${s}</text>`;
  return t(h-6,fmt(x.t0,{day:'numeric'}))+(!q?t(b-6,'–'):`<rect x="${cx-bw/2}" width="${bw}" y="${Y(q.hi)}" height="${b-Y(q.hi)}" fill="var(--fill)" opacity="${q.lo!=null?.45:1}"/>`+(q.lo!=null?`<rect x="${cx-bw/2}" width="${bw}" y="${Y(q.lo)}" height="${b-Y(q.lo)}" fill="var(--fill)"/>`:'')+(q.top?`<path d="M${cx-bw/2} ${Y(q.top)}h${bw}" stroke="var(--soft)" stroke-width="3"/>`:'')+t(Y(q.top||q.hi)-6,lab(q.top||q.hi),'v'))}).join('')}
const pick=i=>{sel=i;draw();$('d'+i).focus({preventScroll:true})};
$('days').onclick=e=>{const b=e.target.closest('button');if(b){const s=$('days').scrollLeft;pick(+b.id.slice(1));$('days').scrollLeft=s}};
$('rot').onclick=e=>{const b=e.target.closest('button');if(b){pick(+b.dataset.i);scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
// Yesterday to the end of the days shown. The forecast reaches 15 days past today, so a later day waits.
const iso=t=>new Date(t).toISOString().slice(0,10),range=()=>STAY&&STAY[0]-D<=T0()+14*D?`start_date=${iso(STAY[0]-D)}&end_date=${iso(Math.min(STAY[1]+D,T0()+14*D))}`:`past_days=1&forecast_days=${AHEAD+1}`;
let busy=false;
async function load(){if(busy)return;busy=true;
 try{const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}},ps=Object.entries(PLACE),each=k=>ps.map(p=>p[1][k]).join(',');
  let src='om',rows;
  // Yesterday is included for rain already on the trails
  try{const j=await get(`https://api.open-meteo.com/v1/forecast?latitude=${each('lat')}&longitude=${each('lon')}&timezone=Pacific%2FAuckland&${range()}&wind_speed_unit=kmh&models=${MODELS}&hourly=temperature_2m,apparent_temperature,precipitation,precipitation_probability,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index`);rows=j.map(readOpenMeteo)}
  catch{src='met';rows=(await Promise.all(ps.map(([,p])=>get(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${p.lat}&lon=${p.lon}`)))).map(readMet)}
  fc={at:now(),src,rows:Object.fromEntries(ps.map(([k],i)=>[k,rows[i]]))};isLive=true;try{localStorage.setItem(KEY,JSON.stringify(fc))}catch{}
 }catch{isLive=false}
 busy=false;build();draw()}
readLink();build();draw();load();
addEventListener('hashchange',()=>{readLink();build();draw();load()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){build();draw();if(!isLive||now()-fc.at>H)load()}});
setInterval(()=>{if(isLive&&now()-fc.at>2*H)load();else{build();draw()}},6e5);
let rw=0;const ro=new ResizeObserver(()=>{const w=$('scene').clientWidth;if(w!==rw){rw=w;draw()}});ro.observe(document.body);
