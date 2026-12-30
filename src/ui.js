const $=i=>document.getElementById(i),TOP=['surf','fish','swim','dive','camp'],A=[...TOP,'beach'],NAME={surf:'Surf',fish:'Boat',beach:'Surfcast',swim:'Swim',dive:'Dive',camp:'Camp'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const EX=tides($('tides').textContent),S0=JSON.parse($('snap').textContent),now=()=>nz(Date.now());
const SNAP={at:S0.at,src:S0.src,gustEst:S0.gustEst,rows:S0.rows.temp.map((_,i)=>{const r={t:S0.t0+i*H};KEYS.forEach(k=>r[k]=S0.rows[k]?.[i]??null);return r})};
let fc=SNAP,isLive=false,sel=0,DAYS=[];
try{const c=JSON.parse(localStorage.getItem('whangaehu-2'));if(c&&c.at>SNAP.at&&Array.isArray(c.rows))fc=c}catch{}
const T0=()=>Math.floor(now()/D)*D;
function build(){const w=world(fc,EX),N=now(),t0=T0();DAYS=[];for(let i=0;i<10;i++){const d=w.day(t0+i*D,N);if(d.w.beach.length&&(i<7||A.some(a=>d.a[a].s!=null)))DAYS.push(d)}sel=Math.min(sel,Math.max(0,DAYS.length-1))}
const nameOf=d=>{const n=Math.round((d.t0-T0())/D);return n===0?'Today':n===1?'Tomorrow':fmt(d.t0,{weekday:'long'})};
const num=x=>rating(x)??'–';
// Rating colours: 8 to 10 green, 6 and 7 blue, 4 and 5 yellow, 1 to 3 red.
const tier=n=>n==null?'':n>7?'q-g':n>5?'q-b':n>3?'q-y':'q-r',hue=x=>`<span class="q ${tier(rating(x))}">${num(x)}</span>`;
const known=d=>A.some(a=>d.a[a].s!=null);
// Weather words and icons, from the WMO code
const wx=x=>x==null?'No forecast':x>=95?'Thunderstorms':x>=80?'Showers':x>=61?'Rain':x>=51?'Light rain':x>=45?'Fog':x>=3?'Cloudy':x>=2?'Part cloud':x>=1?'Mostly fine':'Fine';
const CLD='<path d="M7 19h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 10.6 4.2 4.2 0 0 0 7 19Z"/>',CLR='<path d="M7 15h10a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 7.9 7.4 3.8 3.8 0 0 0 7 15Z"/>';
const ICON={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',part:'<path d="M9 2v1.8M3.3 4.3l1.3 1.3M1.5 10h1.8M14.7 4.3l-1.3 1.3M5.2 11.2A4 4 0 1 1 12.6 8"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-6.97A4.8 4.8 0 0 0 8.8 12.7 3.7 3.7 0 0 0 9 20Z"/>',cloud:CLD,rain:CLR+'<path d="M8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',storm:CLR+'<path d="M12.8 15.5l-2.3 3.4h3l-2 3.4"/>',fog:CLR+'<path d="M5 18.3h14M7.5 21.3h9"/>'};
const icon=x=>x==null?'':`<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="${wx(x)}">${ICON[x>=95?'storm':x>=51?'rain':x>=45?'fog':x>=3?'cloud':x>=2?'part':'sun']}</svg>`;
function draw(){
 const d=DAYS[sel];if(!d){$('why').hidden=false;$('why').textContent='No tides stored for this date.';$('main').hidden=true;return}
 const nm=nameOf(d),age=(now()-fc.at)/D,near=Math.round((d.t0-T0())/D)<2;
 $('src').textContent=isLive?'Live, updated '+tm(fc.at):'Not live: forecast from '+(age<1&&Math.floor(fc.at/D)*D===T0()?'':fmt(fc.at,{day:'numeric',month:'short'})+', ')+tm(fc.at);
 
 $('rates').innerHTML=['surf','fish','beach','swim','dive','camp'].map(a=>`<div><dt>${NAME[a]}</dt><dd>${hue(d.a[a])}</dd></div>`).join('');
 $('days').innerHTML=DAYS.map((x,i)=>{const q=!known(x)?'Tides only':`Surf ${hue(x.a.surf)}<br>Boat ${hue(x.a.fish)}`;return`<button id="d${i}" aria-pressed="${i===sel}">${i===0?'Today':fmt(x.t0,{weekday:'short'})}<b>${fmt(x.t0,{day:'numeric'})}${icon(x.v.sky)}</b>${q}</button>`}).join('');
 $('sh').textContent=near?nm+'’s ratings':nm+' ratings';
 $('acts').innerHTML=A.map(a=>{const x=d.a[a],n=rating(x),
  gone=x.none?a==='fish'?'No low tide window in daylight':'No daylight window at the right tide':x.s==null?'No rating: a needed forecast is missing':'',
  others=a==='fish'?(d.all.fish||[]).filter(q=>q.x!==x.x).map(q=>span(q.x,q.y)+(q.s==null?'':', rated '+rating(q))).join(', '):'',
  // The time, then only what changes how the rating reads: warnings in red, and forecasts that disagree in bold
  line=[x.none?'':`<b>${a==='camp'?'Through the night':span(x.x,x.y)}</b>${x.over?' (passed)':''}`,...[x.stop,x.note].filter(Boolean).map(s=>`<b class="r">${esc(s)}</b>`),gone,...(gone?[]:x.notes).map(s=>/disagree/.test(s)?`<b>${s}</b>`:esc(s)),others&&'Also '+others].filter(Boolean).join('. ')+'.',
  st=gone?'':`<dl class="st">${x.stats.map(([k,q,s])=>`<div><dt>${k}</dt><dd><span class="n">${q?.sky!==undefined?wx(q.sky):q}</span>${s?`<small>${s}</small>`:''}</dd></div>`).join('')}</dl>`;
  return`<div class="a ${a} ${tier(n)}"><h3>${NAME[a]}</h3><div class="p" role="img" aria-label="${n==null?'No rating':n+' out of 10'}">${[...Array(10).keys()].map(i=>`<i class="${n!=null&&i<n?'on':''}"></i>`).join('')}</div><span class="n">${hue(x)}</span><p>${line}</p>${st}</div>`}).join('');
 const v=d.v,R=(p,u,f=Math.round)=>p?(f(p[0])===f(p[1])?f(p[0]):f(p[0])+' to '+f(p[1]))+u:'No forecast',ex=EX.filter(e=>e.t>=d.t0&&e.t<d.t0+D),c=v.noon||{},est=fc.gustEst?' (estimate)':'';
 const row=(t,n,s)=>`<div><dt>${t}</dt><dd><span class="n">${n}</span><small>${s}</small></dd></div>`,tide=k=>row(k?'High tide':'Low tide',ex.filter(e=>e.k===k).map(e=>tm(e.t)).join('<br>'),ex.filter(e=>e.k===k).map(e=>m1(e.h)).join(' and '));
 $('ch').textContent=near?nm+'’s conditions':nm+' conditions';
 // Weather row, with the table through the day behind a tap
 const dry=!known(d)||!v.temp;$('wx').hidden=dry;$('why').hidden=!dry;$('why').textContent='Tides only. No weather forecast for this day yet.';
 if(!dry){const cell=(a,b)=>`<span><b>${a}</b>${b}</span>`,uv=v.uv==null?null:Math.round(v.uv);
  $('wxs').innerHTML=`<span class="k0">${icon(v.sky)}${cell(R(v.temp,'°').replace(' to ','–'),wx(v.sky))}</span>`+cell(v.wind?`${knR(v.windTwo,v.wind[1],'–')} ${dn(c.wdir)}`:'No forecast',v.windTwo?'Forecasts disagree':v.gust?'Gusts '+knR(v.gustTwo,v.gust[1],'–'):'Wind')+cell(v.rain==null?'No forecast':mmR(v.rainTwo,v.rain,'–'),'Rain')+cell(uv??'–',uv==null?'No UV yet':'UV '+(uv<3?'low':uv<6?'moderate':uv<8?'high':uv<11?'very high':'extreme'));
  let gap=false;const num2=(two,x)=>{if(two)gap=true;return two?two.map(q=>Math.round(spd(q))).join('–'):Math.round(spd(x))};const T=[9,12,15,18].map(h=>d.hr[h]),no='<td>–</td>',tr=(n,f)=>`<tr><th scope="row">${n}</th>${T.map((h,i)=>f(h,i)??no).join('')}</tr>`;
  $('wxt').innerHTML=`<tr><td></td>${T.map(h=>`<th scope="col">${tm(h.t).replace(':00','').replace('12 pm','Noon')}</th>`).join('')}</tr>`+tr('Sky',h=>h.code==null?null:`<td>${icon(h.code)}</td>`)+tr('Temp',h=>h.temp==null?null:`<td>${Math.round(h.temp)}°</td>`)+tr('Wind,'+spdU(),h=>{if(h.wind==null)return null;const two=apart(h.w1,h.w2);return`<td>${num2(two,h.wind)}<small>${dn(h.wdir)}</small></td>`})+tr('Gusts,'+spdU(),h=>h.gust==null?null:`<td>${num2(apart(h.g1,h.g2),h.gust)}</td>`)+(d.hr.some(h=>h.owind!=null)?tr('5 km out,'+spdU(),h=>h.owind==null?null:`<td>${num2(apart(h.ow1,h.ow2),h.owind)}<small>${dn(h.owdir)}</small></td>`):'')+tr('Rain, mm',h=>{if(h.rain==null)return null;const two=mmGap(h.r1,h.r2,LIMITS.rainGap[1]);if(two)gap=true;return`<td>${two?two.map(x=>x<.05?0:x.toFixed(1)).join('–'):h.rain<.05?0:h.rain.toFixed(1)}</td>`})+tr('Humidity',h=>h.hum==null?null:`<td>${Math.round(h.hum)}%</td>`)+tr('UV',h=>h.uv==null?null:`<td>${Math.round(h.uv)}</td>`);
  $('wxn').textContent=((v.windTwo&&v.gust?`Wind forecasts disagree: the highest wind is ${knR(v.windTwo,v.wind[1])}. Gusts to ${knR(v.gustTwo,v.gust[1])}. `:'')+(v.rainTwo?`Rain forecasts disagree: ${mmR(v.rainTwo)} over the day. `:'')+(gap&&!v.windTwo&&!v.rainTwo?'A range means the forecasts disagree. ':'')+(fc.gustEst?'Gusts are an estimate. ':'')+($('wxt').innerHTML.includes('<td>–</td>')?'A dash means the current weather source has no figure for that time.':'')).trim();$('wxn').hidden=!$('wxn').textContent}
 $('cond').innerHTML=row('Swell',R(v.sea,lenU(),x=>len(x).toFixed(1)),v.sea&&c.sdir!=null?`from the ${dn(c.sdir)} at ${Math.round(c.per)} s`:'')
 +row(v.owind?'Wind at the beach':'Wind',v.windTwo?knR(v.windTwo,v.wind[1]):R(v.wind,spdU(),x=>Math.round(spd(x))),v.gust?(v.windTwo?'highest wind, <b>forecasts disagree</b><br>':'')+`${dn(c.wdir)}${c.t!=null?' at '+tm(c.t).replace(':00',''):''}, gusts to ${knR(v.gustTwo,v.gust[1])}${est}`:'')
 +(v.owind?row('Wind 5 km out',v.oTwo?knR(v.oTwo,v.owind[1]):R(v.owind,spdU(),x=>Math.round(spd(x))),v.oTwo?'highest wind, <b>forecasts disagree</b>':'used for Boat'):'')+tide(1)+tide(0)+(d.tide?row('Tide size',d.tide.size[0].toUpperCase()+d.tide.size.slice(1),`about ${m1(d.tide.range)} between high and low`):'')
 +row('Weather',v.temp?R(v.temp,'°'):'No forecast',v.temp?wx(v.sky)+(v.rain!=null?', '+(v.rainTwo?mmR(v.rainTwo)+', <b>forecasts disagree</b>':mmR(null,v.rain).replace('Dry','dry')):''):'')
 +row('UV index',v.uv==null?'No forecast':Math.round(v.uv),v.uv==null?'':Math.round(v.uv)>=3?'cover up, sunscreen on':'low')
 +row('Water',v.sst==null?'No forecast':Math.round(v.sst)+'°','at the surface')
 +row('Sun',tm(d.sr),'sets '+tm(d.ss))+row('Moon',d.moon.name,Math.round((1-Math.cos(2*Math.PI*d.moon.p))*50)+'% lit');
 const F=DAYS.filter(known),bar=(x,a)=>{const q=rating(x.a[a]);return q==null?'<span>No rating</span>':a==='surf'?`<i class="${tier(q)}" style="width:${q*8.5}%"></i><span class="q ${tier(q)}">${q}</span>`:`<span class="q ${tier(q)}">${q}</span><i class="${tier(q)}" style="width:${q*8.5}%"></i>`};
 $('mirror').innerHTML='<strong>Boat</strong><span></span><strong>Surf</strong>'+F.map(x=>`<div class="l">${bar(x,'fish')}</div><button data-i="${DAYS.indexOf(x)}">${fmt(x.t0,{weekday:'short'})} ${fmt(x.t0,{day:'numeric'})}</button><div>${bar(x,'surf')}</div>`).join('')+'<em>Tap a day to see it in full.</em>';
 $('prov').textContent=(isLive?'Live now. ':'This copy could not reach live data, so it is showing a saved forecast. ')+'Waves are the GFS and ECMWF models from Open-Meteo. '+(fc.src==='met'?'Weather is from MET Norway, which gives no gusts here, so gusts are the average wind plus 50%. It also gives no past rain, so the heavy rain warning is only partly checked.':'Weather is from Open-Meteo.');
 scene(d);$('hs').textContent='Highest swell, '+(UNIT.ft?'feet':'metres');$('hw').textContent='Highest wind at the beach, with gusts above, '+(UNIT.kph?'kph':'knots');
 const cv=(k,u)=>x=>x.v[k]&&x.v[k].map(u);bars('cs',F,cv('sea',len),null,UNIT.ft?10:3.2,UNIT.ft?3:1,x=>x.toFixed(1));bars('cw',F,cv('wind',spd),cv('gust',spd),UNIT.kph?60:30,UNIT.kph?20:10,Math.round)}
// The day chart. All rows share one time axis, with names in the space left of midnight.
let geo=null,cur=null;
const tideAt=t=>{for(let i=1;i<EX.length;i++)if(EX[i].t>=t&&EX[i-1].t<=t){const a=EX[i-1],b=EX[i];return{h:a.h+(b.h-a.h)*(1-Math.cos(Math.PI*(t-a.t)/(b.t-a.t)))/2,up:b.k}}return{h:.9,up:1}};
const barTime=(a,b)=>span(a,b).replace(/:00/g,'');
function scene(d){
 const el=$('scene'),W=el.clientWidth,G=W<600?92:120,X=t=>G+(t-d.t0)/D*(W-G),list=A.filter(a=>a!=='camp'),S0=10+list.length*26,Y=h=>S0+126-h/1.9*62,TB=S0+184,row=50,out=d.hr.some(h=>h.owind!=null),Ht=TB+(out?3:2)*row+26,end=d.t0+D;
 el.style.height=Ht+'px';el.setAttribute('viewBox',`0 0 ${W} ${Ht}`);
 const N=now(),today=N>=d.t0&&N<end,sr=X(d.sr),ss=X(d.ss),tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`;
 let p='';const from=d.t0-G/(W-G)*D;for(let i=0;i<=120;i++){const t=from+(end-from)*i/120;p+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(tideAt(t).h).toFixed(1)}
 let g=`<rect width="${W}" height="${Ht}" fill="var(--sky)"/><rect width="${sr}" height="${TB}" fill="var(--night)"/><rect x="${ss}" width="${W-ss}" height="${TB}" fill="var(--night)"/>`;
 let bars='',cols='';
 list.forEach((a,i)=>{const y=10+i*26,c='var(--bar)',x=d.a[a],all=d.all[a]||[x];
  bars+=tx(12,y+15,NAME[a]);
  if(x.none){bars+=tx(G,y+15,'No window today');return}
  all.forEach(q=>{const best=q.x===x.x,x1=Math.max(G,X(q.x)),x2=Math.min(W,X(q.y));if(x2<=G||x1>=W)return;const w=Math.max(18,x2-x1),l=Math.min(x1,W-w),op=x.over?.45:best?1:.6;
   if(['surf','fish','beach'].includes(a)&&best&&!x.over)cols+=`<path d="M${x1} ${y+20}H${x2}V${TB}H${x1}Z" fill="${c}" opacity=".16"/>`;
   bars+=`<rect x="${l}" y="${y}" width="${w}" height="20" rx="4" fill="${c}" opacity="${op}"/>`+tx(l+w/2,y+15,num(q),'class="v" text-anchor="middle"');
   if(!best)return;
   const others=all.filter(o=>o!==q).map(o=>[X(o.x),X(o.y)]),R0=Math.min(W,...others.filter(o=>o[0]>=l).map(o=>o[0])),L0=Math.max(G,...others.filter(o=>o[1]<=l+w).map(o=>o[1])),rr=R0-l-w-10,lr=l-L0-10;
   let s=barTime(q.x,q.y)+(x.over?', passed':'');const need=()=>s.length*6.5;if(need()>Math.max(rr,lr))s=s.replace(/ [ap]m (?=to)/,' ');if(need()>Math.max(rr,lr))s=s.replace(/ [ap]m/g,'');if(need()>Math.max(rr,lr))s='';
   if(s)bars+=rr>=lr?tx(l+w+5,y+15,s):tx(l-5,y+15,s,'text-anchor="end"')})});
 g+=cols+bars;
 // Sunrise and sunset where the background changes
 g+=tx(sr-5,S0+20,'Sunrise','text-anchor="end"')+tx(sr-5,S0+35,tm(d.sr),'text-anchor="end"');
 const nx=today?X(N):-1,near=nx>ss-95&&nx<ss+45,sx=near&&nx>ss-55?Math.min(nx,ss)-5:ss-5,sy=near?10:0;g+=near&&EX.some(e=>e.k&&e.t<end&&X(e.t)>W-24)?tx(sx,S0+27,'Sunset '+tm(d.ss),'text-anchor="end"'):tx(sx,S0+20+sy,'Sunset','text-anchor="end"')+tx(sx,S0+35+sy,tm(d.ss),'text-anchor="end"');
 g+=`<path d="${p}V${TB}H0Z" fill="var(--sea)"/><path d="${p}" fill="none" stroke="#fff" stroke-width="3"/>`;
 g+=d.tide?tx(12,TB-27,d.tide.size[0].toUpperCase()+d.tide.size.slice(1),'class="t"')+tx(12,TB-12,'tide','class="t"'):tx(12,TB-12,'Tide','class="t"');
 EX.filter(e=>e.t>=d.t0&&e.t<end).forEach(e=>{const x=Math.max(G-14,Math.min(W-30,X(e.t))),y=Y(e.h);
  // A high tide too near the edge to fit under the curve is labelled above it
  if(e.k&&Math.abs(x-X(e.t))>6){const r=x>W/2,o=r?'text-anchor="end"':'',ex=r?W-4:G-34;g+=tx(ex,y-24,tm(e.t),o)+tx(ex,y-9,'High '+m1(e.h),o);return}
  [e.k?'High':'Low',tm(e.t),m1(e.h)].forEach((s,i)=>g+=tx(x,y+19+i*15,s,'class="t" text-anchor="middle"'))});
 // Wind and swell, hour by hour
 g+=`<rect y="${TB}" width="${W}" height="${Ht-TB}" fill="var(--deep)"/>`;
 [[6,'6 am'],[12,'Noon'],[18,'6 pm']].forEach(([h,s])=>{const x=X(d.t0+h*H);g+=`<line x1="${x}" x2="${x}" y1="${TB}" y2="${Ht-20}" stroke="#fff" opacity=".5"/>`+tx(x,Ht-6,s,'class="t" text-anchor="middle"')});
 // Both winds share one scale. The number sits on the highest hour of the Boat window in the 5 km out row, so it matches the Boat rating.
 const boat=d.a.fish,inB=d.hr.map((h,j)=>j).filter(j=>out&&boat.x!=null&&d.hr[j].owind!=null&&d.hr[j].t>=boat.x-H/2&&d.hr[j].t<=boat.y+H/2),pk=inB.length?inB.reduce((p,j)=>d.hr[j].owind>d.hr[p].owind?j:p):null,topW=Math.max(20,...d.hr.map(h=>Math.max(h.wind||0,h.owind||0)));
 [[out?'Beach wind':'Wind','wind',spd,topW,Math.round],out&&['5 km out','owind',spd,topW,Math.round],['Swell','sea',len,2.5,v=>v.toFixed(1)]].filter(Boolean).forEach(([n,k,u,top,lab],i)=>{const b=TB+(i+1)*row,mx=Math.max(top,...d.hr.map(h=>h[k]||0)),cw=(W-G)/24,mark=j=>k==='owind'&&pk!=null?j===pk||(j%6===3&&Math.abs(j-pk)>2):j%6===3;
  g+=tx(12,b-18,n,'class="t"')+tx(12,b-3,k!=='sea'?(UNIT.kph?'kph':'knots'):(UNIT.ft?'feet':'metres'),'class="t"');
  if(!d.hr.some(h=>h[k]!=null))g+=tx(G,b-6,'No forecast yet','class="t"');
  d.hr.forEach((h,j)=>{if(h[k]==null)return;const z=h[k]/mx*(row-22);g+=`<rect x="${X(h.t)+.5}" y="${b-z}" width="${cw-1}" height="${z}" fill="#fff" opacity=".45"/>`;if(mark(j))g+=tx(X(h.t)+cw/2,b-z-4,lab(u(h[k])),'class="t" text-anchor="middle"')})});
 if(today){const x=X(N),r=x>W-60;g+=`<path d="M${x} ${S0}V${Y(tideAt(N).h)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 4"/>`+tx(x+(r?-5:5),S0+10,'Now',r?'text-anchor="end"':'')}
 g+='<g id="cur"></g>';
 el.innerHTML=g;geo={d,W,G,S0,Ht};
 el.setAttribute('aria-label','Time of day. '+list.filter(a=>!d.a[a].none).map(a=>`${NAME[a]} ${num(d.a[a])} out of 10, ${span(d.a[a].x,d.a[a].y)}`).join('. '));
 if(cur!=null&&(cur<d.t0||cur>=end))cur=null;readout()}
function readout(){
 const{d,W,G,Ht}=geo;if(cur==null){$('read').textContent='Slide along the chart to see any time.';$('cur').innerHTML='';$('scene').setAttribute('aria-valuetext','No time chosen');return}
 const q=tideAt(cur),h=d.hr[Math.max(0,Math.min(23,Math.round((cur-d.t0)/H)))],x=G+(cur-d.t0)/D*(W-G);
 const s=`Tide ${m1(q.h)} ${q.up?'rising':'falling'}`+(h.sea!=null?`, swell ${m1(h.sea)}`:''),w=h.wind==null?'':`Wind ${knR(apart(h.w1,h.w2),h.wind,'–')} ${dn(h.wdir)}`+(h.owind!=null?` at the beach, ${knR(apart(h.ow1,h.ow2),h.owind,'–')} ${dn(h.owdir)} 5 km out`:'');
 $('read').innerHTML=`<b>${tm(cur)}</b> ${s}${w?'<br>'+w:''}`;$('cur').innerHTML=`<path d="M${x} 4V${Ht-20}" stroke="#fff" stroke-width="5"/><path d="M${x} 4V${Ht-20}" stroke="var(--red)" stroke-width="2"/>`;
 $('scene').setAttribute('aria-valuetext',tm(cur)+'. '+s+'. '+w);$('scene').setAttribute('aria-valuenow',Math.round((cur-d.t0)/6e4))}
const seek=t=>{cur=Math.max(geo.d.t0,Math.min(geo.d.t0+D-6e4,Math.round(t/3e5)*3e5));readout()};
const seekX=e=>{const r=$('scene').getBoundingClientRect();seek(geo.d.t0+(e.clientX-r.left-geo.G)/(geo.W-geo.G)*D)};
// A swipe that turns into a page scroll must not leave the line behind, so put back what was there.
let was=null;$('scene').onpointercancel=()=>{cur=was;if(geo)readout()};
$('scene').onpointerdown=e=>{was=cur;if(geo&&e.clientX-$('scene').getBoundingClientRect().left>=geo.G){try{$('scene').setPointerCapture(e.pointerId)}catch{}seekX(e)}};
$('scene').onpointermove=e=>{if(geo&&(e.buttons||e.pointerType==='mouse')&&e.clientX-$('scene').getBoundingClientRect().left>=geo.G)seekX(e)};
$('scene').onkeydown=e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();seek((cur??geo.d.t0+12*H)+k*H/2)}};
function bars(id,F,f,g,top,step,lab){const el=$(id),W=el.clientWidth,H0=176,b=H0-24,n=F.length;if(!n||!W)return;top=Math.max(top,...F.map(x=>(g?g(x):f(x))?.[1]||0));const Y=v=>b-v/top*(b-18),cw=(W-22)/n,bw=Math.min(20,cw*.55);el.setAttribute('viewBox',`0 0 ${W} ${H0}`);let s='';
 for(let v=0;v<=top;v+=step)s+=`<line x1="22" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}">${v}</text>`;
 F.forEach((x,i)=>{const r=f(x),q=g&&g(x),cx=22+cw*(i+.5);if(!r)return;if(q)s+=`<path d="M${cx} ${Y(q[1])}V${Y(r[1])}M${cx-5} ${Y(q[1])}h10" stroke="var(--soft)" stroke-width="2"/>`;
  s+=`<rect x="${cx-bw/2}" width="${bw}" y="${Y(r[1])}" height="${b-Y(r[1])}" fill="var(--fish)"/><text class="v" text-anchor="middle" x="${cx}" y="${Y((q||r)[1])-5}">${lab((q||r)[1])}</text><text text-anchor="middle" x="${cx}" y="${H0-6}">${fmt(x.t0,{day:'numeric'})}</text>`});el.innerHTML=s}
$('days').onclick=e=>{const b=e.target.closest('button');if(b){const s=$('days').scrollLeft;sel=+b.id.slice(1);draw();$('days').scrollLeft=s;$('d'+sel).focus({preventScroll:true})}};
$('mirror').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.i;draw();$('d'+sel).focus({preventScroll:true});scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
const Q='?latitude=-40.40&longitude=176.65&timezone=Pacific%2FAuckland&forecast_days=10&past_days=3';
let busy=false;
async function load(){if(busy)return;busy=true;
 try{const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}},sea='https://marine-api.open-meteo.com/v1/marine'+Q;
  const weather=async()=>{try{return[readOpenMeteo(await get('https://api.open-meteo.com/v1/forecast'+Q+'&wind_speed_unit=kn&models=gfs_seamless,ecmwf_ifs025&hourly=temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,relative_humidity_2m')),'om']}catch{return[readMet(await get('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=-40.40&lon=176.64')),'met']}};
  const[w,m,s,o]=await Promise.all([weather(),get(sea+'&models=ncep_gfswave025,ecmwf_wam&hourly=wave_height,swell_wave_height,swell_wave_period,swell_wave_direction'),get(sea+'&hourly=sea_surface_temperature').catch(()=>null),
   get('https://api.open-meteo.com/v1/forecast'+Q.replace('-40.40','-40.42').replace('176.65','176.72')+'&wind_speed_unit=kn&cell_selection=nearest&models=gfs_seamless,ecmwf_ifs025&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m').then(readOpenMeteo).catch(()=>null)]);
  fc=combine(w[0],w[1],m,s,now(),o);isLive=true;try{localStorage.setItem('whangaehu-2',JSON.stringify(fc))}catch{}
 }catch{isLive=false}
 busy=false;build();draw()}
const showUnits=()=>document.querySelectorAll('#units button').forEach(b=>b.setAttribute('aria-pressed',UNIT[b.dataset.k]===(b.dataset.v==='1')));
// The old web address passes on a phone's unit choice as #units=ft,kph
try{const q=location.hash.match(/^#units=(m|ft),(kn|kph)$/);if(q){history.replaceState(null,'',location.pathname);if(!localStorage.getItem('whangaehu-units'))localStorage.setItem('whangaehu-units',JSON.stringify({ft:q[1]==='ft',kph:q[2]==='kph'}))}}catch{}
try{const u=JSON.parse(localStorage.getItem('whangaehu-units'));if(u){UNIT.ft=!!u.ft;UNIT.kph=!!u.kph}}catch{}
$('units').onclick=e=>{const b=e.target.closest('button');if(!b)return;UNIT[b.dataset.k]=b.dataset.v==='1';try{localStorage.setItem('whangaehu-units',JSON.stringify(UNIT))}catch{}showUnits();build();draw()};
showUnits();build();draw();load();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){build();draw();if(!isLive||now()-fc.at>H)load()}});
setInterval(()=>{if(isLive&&now()-fc.at>2*H)load();else{build();draw()}},6e5);
let rw=0;const ro=new ResizeObserver(()=>{const w=$('scene').clientWidth;if(w!==rw){rw=w;draw()}});ro.observe(document.body);
