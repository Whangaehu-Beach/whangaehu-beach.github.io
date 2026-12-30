// ---- Scoring limits: change them here. ----
const LIMITS={
 rainGap:[5,1], // mm between the two forecasts' rain, over a day (or night) and in one hour, before the app shows both
 windGap:10, // knots between the two forecasts' highest wind (or gusts) before the app shows both
 stop:{gust:34,surfSea:3.0,beachSea:2.5,boatSea:2.5,diveSea:1.5,heavyRain:25},
 // allDay false goes back to rating Surf only 1 hour either side of the rising mid tide. offTide is points off at other times.
 surf:{allDay:true,offTide:.5,size:[[1.8001,3],[1.2,4],[.9,3],[.6,2],[.4,1]],longPeriod:11,shortPeriod:7,strong:2.0,windOk:5,onshoreBad:10,windBad:20},
 // Boat windows run from first light to dusk (twilight minutes before sunrise and after sunset).
 // day:[8,18] goes back to the printed chart's 8 am to 6 pm.
 // Boat fishing: 5 points (rated 10), less the off points below. Each point is 2 on the 1 to 10 scale.
 // Wind is the forecast 5 km out, where the beach's shelter ends. White caps start at about 12 knots. The steps are fitted to the family's own ratings on 28 to 30 December.
 fish:{day:null,twilight:30,whiteCaps:12,wind:[6,10,12,18,22],windOff:[.5,1,2,3,4],gust:[15,20,25],sea:[1.25,1.5,2],off:[1,2,3],hours:[2,4],shortOff:[1.5,.5]},
 // Rise and fall in metres: small below the first, big from the second. Each size is about a third of days, 2027 to 2029
 tideSize:[1.13,1.36],
 beach:{start:2,moon:.5,duskMinutes:65,wind:[15,20],sea:1.5},
 // Swimming starts at 10. Points off are on the 1 to 10 scale. Air and water count when below the figure.
 // Hot air and light wind matter most; sea temperature is mainly information.
 swim:{waves:[1,1.5,2,2.5,3,3.5],wavesOff:[1,2,4,6,8,10],bigWaves:1.5,wind:[10,15,20],windOff:[2,4,6],shelteredWind:[15,20],shelteredOff:[2,4],airBelow:[24,21,18],airOff:[2,4,6],waterBelow:[17],waterOff:[1]},
 dive:{sea:[.5,1],seaOff:[1,3],wind:[10,15],windOff:[1,2],period:12},
 camp:{gust:[21,27],gustOff:[1,3],rain:[2,10],rainOff:[1,2],coldNight:10}};
const H=36e5,D=864e5,LAT=-40.4,LON=176.64,KEYS=['temp','rain','code','wind','wdir','gust','uv','sea','seaLo','swell','per','sdir','sst','hum','w1','w2','g1','g2','r1','r2','owind','ogust','owdir','ow1','ow2','og1','og2'];
// Every time is NZ wall-clock held as if it were UTC, so a phone in any time zone shows beach time.
const P=s=>Date.parse(s+'Z');
const NZF=new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const nz=u=>{const p={};NZF.formatToParts(new Date(u)).forEach(x=>p[x.type]=x.value);return P(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`)};
const DIRS='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
const dn=d=>d==null?'':DIRS[Math.round(d/22.5)%16];
const fmt=(t,o)=>new Intl.DateTimeFormat('en-NZ',{timeZone:'UTC',...o}).format(t);
const tm=t=>{const d=new Date(Math.round(t/6e4)*6e4),h=d.getUTCHours();return (h%12||12)+':'+String(d.getUTCMinutes()).padStart(2,'0')+(h<12?' am':' pm')};
const hr=t=>tm(t).replace(':00','').replace('12 pm','noon');
const span=(a,b)=>{const x=tm(a),y=tm(b);return (x.slice(-2)===y.slice(-2)&&b-a<12*H?x.slice(0,-3):x)+' to '+y};
// Display units. Rules always work in metres and knots; only the text converts.
const UNIT={ft:false,kph:false};
const len=x=>UNIT.ft?x*3.28084:x,spd=x=>UNIT.kph?x*1.852:x,lenU=()=>UNIT.ft?' ft':' m',spdU=()=>UNIT.kph?' kph':' kn';
const m1=x=>len(x).toFixed(1)+lenU(),kn=x=>Math.round(spd(x))+spdU();
// Wind text: the midpoint alone, or both forecasts when they disagree (apart gives [lower, higher], or null when they agree)
const apart=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)>=LIMITS.windGap?[Math.min(a,b),Math.max(a,b)]:null;
const knR=(two,mid,to=' to ')=>two?Math.round(spd(two[0]))+to+kn(two[1]):kn(mid);
const mmGap=(a,b,g)=>a!=null&&b!=null&&Math.abs(a-b)>=g?[Math.min(a,b),Math.max(a,b)]:null;
const mmR=(two,mid,to=' to ')=>two?Math.round(two[0])+to+Math.round(two[1])+' mm':mid<.2?'Dry':(mid<10?mid.toFixed(1):Math.round(mid))+' mm';
const max=a=>a.length?Math.max(...a):null,min=a=>a.length?Math.min(...a):null;

// Tides: LINZ Napier, moved to Cape Turnagain (high 10 min earlier, low 12), heights scaled as LINZ lists.
function tides(txt){
 const lines=txt.trim().split('\n'),t0=P(lines[0]+'T00:00'),ev=[];
 lines[1].split('|').forEach((d,i)=>{for(let j=0;j<d.length;j+=6)ev.push({t:t0+i*D+(+d.slice(j,j+2)*60+ +d.slice(j+2,j+4))*6e4,h:+d.slice(j+4,j+6)/10})});
 return ev.map((e,i)=>{const n=ev[i+1]||ev[i-1],k=e.h>n.h?1:0;return{k,t:e.t-(k?10:12)*6e4,h:Math.max(0,(e.h-1.01)*.94+.9)}})}
// Sunrise and sunset, standard NOAA method
function sun(day){
 const r=Math.PI/180,n=(day+12*H-Date.UTC(2000,0,1,12))/D-LON/360,J=Math.round(n)-LON/360-.0;
 const M=(357.5291+.98560028*J)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+.0003*Math.sin(3*M*r),L=(M+C+180+102.9372)%360;
 const T=J+.0053*Math.sin(M*r)-.0069*Math.sin(2*L*r),dec=Math.asin(Math.sin(L*r)*Math.sin(23.44*r)),w=Math.acos((Math.sin(-.833*r)-Math.sin(LAT*r)*Math.sin(dec))/(Math.cos(LAT*r)*Math.cos(dec)))/r;
 let a=nz(Date.UTC(2000,0,1,12)+(T-w/360)*D),b=nz(Date.UTC(2000,0,1,12)+(T+w/360)*D);
 while(a<day){a+=D;b+=D}while(a>=day+D){a-=D;b-=D}return{sr:a,ss:b}}
// New moon, Meeus with the main corrections (good to a few minutes)
function newMoon(k){const r=Math.PI/180,M=(2.5534+29.1053567*k)*r,m=(201.5643+385.81693528*k)*r,F=(160.7108+390.67050284*k)*r;
 return nz((2451550.09766+29.530588861*k-.4072*Math.sin(m)+.17241*Math.sin(M)+.01608*Math.sin(2*m)+.01039*Math.sin(2*F)+.00739*Math.sin(m-M)-.00514*Math.sin(m+M)+.00208*Math.sin(2*M)-2440587.5)*D-69e3)}
function moon(day){const n=day+12*H;let k=Math.floor((n-Date.UTC(2000,0,6))/D/29.530588861)-1;while(newMoon(k+1)<=n)k++;
 const a=newMoon(k),b=newMoon(k+1),p=(n-a)/(b-a),dd=x=>Math.round((day-Math.floor(x/D)*D)/D),near=[dd(a),dd(b)];
 return{p,pts:near.some(x=>x>=-2&&x<=1)?LIMITS.beach.moon:0,name:p<.034||p>.966?'New moon':p<.216?'Waxing crescent':p<.284?'First quarter':p<.466?'Waxing gibbous':p<.534?'Full moon':p<.716?'Waning gibbous':p<.784?'Last quarter':'Waning crescent'}}

// ---- Forecast readers. Where models disagree, take the higher sea and the midpoint of air temperature, rain, wind and gusts.
// Both wind forecasts are kept (w1, w2, g1, g2) to show them and so that gust warnings use the higher one. ----
const pickKeys=(h,b)=>Object.keys(h).filter(k=>k===b||k.startsWith(b+'_ncep')||k.startsWith(b+'_ecmwf')||k.startsWith(b+'_gfs'));
const at=(h,b,i,f)=>{const v=pickKeys(h,b).map(k=>h[k][i]).filter(x=>x!=null);return v.length?f(v):null};
const first=v=>v[0],mean=v=>v.reduce((x,y)=>x+y,0)/v.length;
// The wind direction comes from whichever model has the stronger wind, so strength and direction belong together.
// The sky icon and the rain figure must agree. Below 0.05 mm the figure reads 0, so the icon goes by cloud instead.
const skyCode=(code,rain,cloud)=>code==null||rain==null||code>=95?code:rain>=.05?Math.max(code,51):code<51?code:cloud==null?3:cloud<20?0:cloud<50?1:cloud<80?2:3;
function readOpenMeteo(j){const h=j.hourly,ws=pickKeys(h,'wind_speed_10m'),wd=pickKeys(h,'wind_direction_10m'),gs=pickKeys(h,'wind_gusts_10m');const cs=pickKeys(h,'weather_code');return h.time.map((t,i)=>{const mm=at(h,'precipitation',i,mean),rs=pickKeys(h,'precipitation'),w=ws.map(k=>h[k][i]??null),top=w.indexOf(max(w.filter(x=>x!=null)));return{t:P(t),temp:at(h,'temperature_2m',i,mean),rain:mm,code:max(cs.map(k=>skyCode(h[k][i]??null,mm,h[k.replace('weather_code','cloud_cover')]?.[i])).filter(x=>x!=null)),wind:at(h,'wind_speed_10m',i,mean),wdir:h[wd[top]]?.[i]??at(h,'wind_direction_10m',i,first),w1:w[0]??null,w2:w[1]??null,g1:h[gs[0]]?.[i]??null,g2:h[gs[1]]?.[i]??null,r1:h[rs[0]]?.[i]??null,r2:h[rs[1]]?.[i]??null,gust:at(h,'wind_gusts_10m',i,mean),uv:at(h,'uv_index',i,max),hum:at(h,'relative_humidity_2m',i,first)}})}
const SYM=s=>!s?null:/thunder/.test(s)?95:/heavyrain/.test(s)?65:/showers/.test(s)?80:/lightrain|drizzle/.test(s)?51:/rain|sleet/.test(s)?61:/fog/.test(s)?45:/^cloudy/.test(s)?3:/partly/.test(s)?2:/fair/.test(s)?1:0;
function readMet(j){const s=j.properties.timeseries.map(x=>({t:nz(x.time),d:x.data.instant.details,n:x.data.next_1_hours,s:x.data.next_6_hours})),o=[];
 s.forEach((a,i)=>{const b=s[i+1];if(!b||b.t-a.t>7*H)return;const n=Math.round((b.t-a.t)/H),q=n===1&&a.n?a.n:a.s,r=q?.details?.precipitation_amount;
  for(let k=0;k<n;k++){const mm=r==null?null:r/(q===a.n?1:Math.max(n,6)),f=k/n,mix=x=>a.d[x]==null||b.d[x]==null?a.d[x]??null:a.d[x]+(b.d[x]-a.d[x])*f,w=mix('wind_speed')*1.94384;
   o.push({t:a.t+k*H,temp:mix('air_temperature'),rain:mm,code:skyCode(SYM(q?.summary?.symbol_code),mm,mix('cloud_area_fraction')),wind:w,wdir:(f<.5?a:b).d.wind_from_direction,gust:w*1.5,uv:a.d.ultraviolet_index_clear_sky??null,hum:mix('relative_humidity')})}});return o}
// out is the same forecast 5 km out, for the boat. Without it, Boat uses the wind at the beach.
function combine(wx,src,m,sst,when,out){
 const O={};(out||[]).forEach(r=>O[r.t]={owind:r.wind,ogust:r.gust,owdir:r.wdir,ow1:r.w1,ow2:r.w2,og1:r.g1,og2:r.g2});
 const M={},h=m.hourly;h.time.forEach((t,i)=>{M[P(t)]={sea:at(h,'wave_height',i,max),seaLo:at(h,'wave_height',i,min),swell:at(h,'swell_wave_height',i,first),per:at(h,'swell_wave_period',i,first),sdir:at(h,'swell_wave_direction',i,first)}});
 const T={};sst?.hourly?.time.forEach((t,i)=>T[P(t)]=sst.hourly.sea_surface_temperature[i]);
 const rows=wx.map(x=>({...x,...(M[x.t]||{}),...(O[x.t]||{}),sst:T[x.t]??null}));
 if(!rows.some(r=>r.sea!=null&&r.wind!=null))throw Error('no usable forecast');
 return{at:when,src,gustEst:src==='met',rows}}

// ---- Rules ----
// Each activity shows the same way: up to four figures as [name, value, small print], then short notes.
const deg=x=>x==null?'–':Math.round(x)+'°',windF=(c,more)=>['Wind',knR(c.two,c.wind),[dn(c.wdir),more].filter(Boolean).join(', ')],swellF=c=>['Swell',m1(c.sea),''],perF=c=>['Swell period',c.per==null?'–':Math.round(c.per)+' s',''];
const notes=(two,...more)=>[!two?'':'Wind forecasts disagree',...more].filter(Boolean);
const shore=(k,d)=>{if(k<=LIMITS.surf.windOk)return'light';let x=Math.abs(d-285);x=Math.min(x,360-x);return x<=60?'offshore':x<=115?'cross-shore':'onshore'};
// Points run 0 to 5 inside the rules. The app shows 1 to 10; a warning (thunder, big sea, strong gusts) rates 1.
const rating=x=>x.s==null?null:x.stop?1:Math.max(1,Math.round(x.s*2));
const steps=(v,l,o)=>{let p=0;l.forEach((x,i)=>{if(v>x)p=o[i]});return p};
const below=(v,l,o)=>{let p=0;l.forEach((x,i)=>{if(v<x)p=o[i]});return p};
const clamp=x=>Math.max(0,Math.min(5,x));
function world(fc,EX){
 const by={};fc.rows.forEach(r=>by[r.t]=r);
 const vals=(k,a,b)=>{const o=[];for(let t=Math.ceil((a-H/2)/H)*H;t<=b+H/2;t+=H){const v=by[t]?.[k];if(v!=null)o.push(v)}return o};
 const twoOf=(k,a,b)=>apart(max(vals(k+1,a,b)),max(vals(k+2,a,b)));
 const cond=(a,b,boat)=>{const g=k=>vals(k,a,b),sea=g('sea'),need=Math.max(1,Math.floor((b-a)/H*.75)),o=boat&&g('owind').length>=need?'o':'',w=g(o+'wind');if(sea.length<need||w.length<need)return null;
  const mid=by[Math.round((a+b)/2/H)*H]||{},wind=max(w);let gust=max(g(o+'gust')),est=fc.gustEst;if(gust==null){gust=wind*1.5;est=true}
  const gustTop=max([gust,...vals('g1',a,b),...vals('g2',a,b)]);
  return{sea:max(sea),swell:mid.swell,per:mid.per,sdir:mid.sdir,wind,two:twoOf(o+'w',a,b),gustTwo:twoOf(o+'g',a,b),gustTop,far:!!o,peak:o&&wind-min(w)>=4?by[Math.ceil((a-H/2)/H)*H]&&fc.rows.find(r=>r.t>=a-H/2&&r.t<=b+H/2&&r.owind===wind)?.t:null,wdir:mid[o+'wdir'],gust,est,code:max(g('code'))??0,temp:max(g('temp')),sst:mid.sst}};
 const stopAll=c=>c.code>=95?'Thunder forecast':c.gustTop>=LIMITS.stop.gust?`Gusts to ${kn(c.gustTop)}`:null;
 // Rain from each forecast over a stretch, when they are far apart and both cover all of it
 const rainTwo=(a,b)=>{const p=vals('r1',a,b),q=vals('r2',a,b),s=v=>v.reduce((x,y)=>x+y,0);return p.length&&p.length===q.length?mmGap(s(p),s(q),LIMITS.rainGap[0]):null};
 // Heavy rain in the last 3 days, on the higher forecast each hour. null when the forecast has no history to check.
 const wet=t=>{const a=t-3*D,r=[];for(let x=a;x<=t;x+=H)r.push(max([by[x]?.r1,by[x]?.r2,by[x]?.rain].filter(z=>z!=null)));const known=r.filter(x=>x!=null).length>=r.length*.9;let hit=false;for(let i=0;i<r.length;i++){let s=0;for(let j=i;j<Math.min(r.length,i+24);j++)s+=r[j]||0;if(s>=LIMITS.stop.heavyRain)hit=true}return hit?true:known?false:null};
 const S={
  surf(c,tide,off=0){const L=LIMITS.surf;let stop=stopAll(c)||(c.sea>=LIMITS.stop.surfSea?`${m1(c.sea)} swell`:null);if(c.swell==null||c.per==null||c.sdir==null)return null;
   const k=shore(c.wind,c.wdir),base=c.swell<.4?0:L.size.find(x=>c.swell>=x[0])[1];let s=base;
   if(base){if(c.per>=L.longPeriod)s++;if(c.per<L.shortPeriod)s--;if(c.sdir<78.75||c.sdir>213.75)s-=2;else if(c.sdir>191.25)s-=1;
    s-=c.wind>L.windBad||(k==='onshore'&&c.wind>L.onshoreBad)?2:k==='cross-shore'||k==='onshore'?1:0}
   return{s:clamp(s-off),stop,stats:[['Swell',c.sea-c.swell>=.1?len(c.swell).toFixed(1)+' to '+m1(c.sea):m1(c.swell),'from the '+dn(c.sdir)],perF(c),windF(c,k),tide],notes:notes(c.two)}},
  fish(c,hrs,low,size){const L=LIMITS.fish;
   const wind=Math.max(steps(c.wind,L.wind,L.windOff),steps(c.gust,L.gust,L.off)),short=hrs<L.hours[0]-.01?L.shortOff[0]:hrs<L.hours[1]-.01?L.shortOff[1]:0;
   return{s:clamp(5-wind-steps(c.sea,L.sea,L.off)-short),stop:stopAll(c)||(c.sea>=LIMITS.stop.boatSea?`${m1(c.sea)} swell`:null),stats:[windF(c,c.far?'5 km out'+(c.peak!=null?', highest '+hr(c.peak):''):''),['Gusts',knR(c.gustTwo,c.gust),c.est?'estimate':c.far?'5 km out':''],swellF(c),['Low tide',tm(low.t),m1(low.h)+(size?`, ${size} tide`:'')]],notes:notes(c.two||c.gustTwo,c.wind>L.whiteCaps?'White caps likely':'',short?`Short window, ${+hrs.toFixed(1)} h`:'','Launch call is yours')}},
  beach(c,hi,d){const L=LIMITS.beach;const stop=stopAll(c)||(c.sea>=LIMITS.stop.beachSea?`${m1(c.sea)} swell`:null),dusk=Math.min(Math.abs(hi-d.sr),Math.abs(hi-d.ss))<=L.duskMinutes*6e4;
   return{s:clamp(L.start+(dusk?1:0)+d.moon.pts-steps(c.wind,L.wind,[1,2])-(c.sea>L.sea?1:0)),stop,stats:[['High tide',tm(hi),dusk?(Math.abs(hi-d.sr)<Math.abs(hi-d.ss)?'near dawn':'near dusk'):''],windF(c),swellF(c),['Moon',d.moon.name,d.moon.pts&&d.moon.name!=='New moon'?'near new moon':'']],notes:notes(c.two)}},
  water(a,c,t,d){const L=LIMITS[a],r=wet(t),swim=a==='swim',stop=stopAll(c)||(!swim&&c.sea>LIMITS.stop.diveSea?`${m1(c.sea)} swell`:r?'Heavy rain in the last 3 days':null);
   if(swim){if(c.temp==null||c.sst==null)return null;
    const lee=shore(c.wind,c.wdir)==='offshore',off=steps(c.sea,L.waves,L.wavesOff)+(lee?steps(c.wind,L.shelteredWind,L.shelteredOff):steps(c.wind,L.wind,L.windOff))+below(c.temp,L.airBelow,L.airOff)+below(c.sst,L.waterBelow,L.waterOff);
    return{s:clamp((10-off)/2),stop,note:c.sea>L.bigWaves?`${m1(c.sea)} swell`:null,stats:[['Air temp',deg(c.temp),''],['Sea temp',deg(c.sst),''],windF(c),swellF(c)],notes:notes(c.two,r==null?'Recent rain not checked':'')}}
   return{s:clamp(5-steps(c.sea,L.sea,L.seaOff)-steps(c.wind,L.wind,L.windOff)-(c.per>=L.period?1:0)),stop,stats:[swellF(c),perF(c),windF(c),['Sea temp',deg(c.sst),'']],notes:notes(c.two,r==null?'Recent rain not checked':'','Visibility not known: check at the beach')}},
  camp(a,b,d){const c=cond(a,b);if(!c)return null;const L=LIMITS.camp,rain=vals('rain',a,b).reduce((x,y)=>x+y,0),rt=rainTwo(a,b),n=min(vals('temp',d.ss,d.sr+D));
   return{s:clamp(5-steps(c.gust,L.gust,L.gustOff)-steps(rain,L.rain,L.rainOff)-(n!=null&&n<L.coldNight?1:0)),stop:stopAll(c),stats:[['Gusts',knR(c.gustTwo,c.gust),c.est?'estimate':''],['Rain',mmR(rt,rain),''],['Overnight low',deg(n),''],['Sky',{sky:skyOf(rowsIn(a,b))},'']],notes:notes(c.gustTwo,rt?'Rain forecasts disagree':'')}}};
 // A stretch of sky in one code: rain only if it matters, otherwise the middle hour by cloud
 const rowsIn=(a,b)=>fc.rows.filter(x=>x.t>=a&&x.t<=b);
 function skyOf(rows){const sk=rows.filter(h=>h.code!=null);if(!sk.length)return null;const wetH=sk.filter(h=>h.code>=51),mm=wetH.reduce((x,h)=>x+(h.rain||0),0),top=max(sk.map(h=>h.code));
  return top>=95?top:mm>=.2?(wetH.length*2>=sk.length?top:80):sk.map(h=>h.code>=51?3:h.code).sort((x,y)=>x-y)[sk.length>>1]}
 // The longest unbroken run of the best-rated hours still to come. With least > 1, a short peak gives way to a
 // longer run at the next rating down, and the run takes its lowest rating.
 function bestRun(hrs,N,least=1){if(!hrs.length)return null;const left=hrs.filter(q=>q.y>N+15*6e4),pool=left.length?left:hrs,v=q=>q.s==null?-2:q.stop?-1:q.s;
  const runAt=b=>{let run=[],best=[];pool.forEach(q=>{run=v(q)<b?[]:run.length&&run.at(-1).y===q.x?[...run,q]:[q];if(run.length>best.length)best=run});return best};
  const levels=[...new Set(pool.map(v))].sort((x,y)=>y-x),b=levels.find(l=>runAt(l).length>=least)??levels[0],best=runAt(b),low=best.filter(q=>v(q)===b),m=low[low.length>>1];
  return{...m,x:best[0].x,y:best.at(-1).y,over:!left.length}}
 function day(t0,N){
  const d={t0,...sun(t0),moon:moon(t0),a:{},all:{},w:{surf:[],fish:[],beach:[]}},put=(a,l)=>{const left=l.filter(q=>q.y>N+15*6e4),pool=left.length?left:l;d.all[a]=pool;const v=q=>q.s==null?-2:q.stop?-1:q.s,mid=q=>{const m=(q.x+q.y)/2;return(m>d.sr&&m<d.ss?.1:0)+(q.hrs||0)*.01};d.a[a]=pool.length?{...pool.reduce((p,q)=>v(q)+mid(q)>v(p)+mid(p)?q:p),over:!left.length}:{s:null,none:1}};
  const rg=EX.slice(1).map((e,i)=>[(e.t+EX[i].t)/2,Math.abs(e.h-EX[i].h)]).filter(q=>q[0]>=t0&&q[0]<t0+D).map(q=>q[1]),mv=rg.length?mean(rg):null,TS=LIMITS.tideSize;
  d.tide=mv==null?null:{range:mv,size:mv<TS[0]?'small':mv<TS[1]?'average':'big'};
  const sf=[],fi=[];EX.forEach((e,i)=>{const p=EX[i-1];if(e.t<t0-D||e.t>t0+2*D||!p||!e.k)return;
   const m=(e.t+p.t)/2;if(m-H>=d.sr-6e4&&m+H<=d.ss+6e4){d.w.surf.push([m-H,m+H]);const c=cond(m-H,m+H);sf.push({x:m-H,y:m+H,s:null,...(c&&S.surf(c,['Mid tide',tm(m),'rising']))})}
   if(e.t>=t0&&e.t<t0+D){const x=e.t-2*H,y=e.t+H,c=cond(x,y);d.w.beach.push([x,y]);fi.push({x,y,s:null,...(c&&S.beach(c,e.t,d))})}});
  // Surf at other states of the tide: the longest run of the best daylight hours outside the mid tide windows
  if(LIMITS.surf.allDay){const hrs=[];for(let t=Math.ceil((d.sr-6e4)/H)*H;t+H<=d.ss+6e4;t+=H){if(sf.some(q=>t<q.y&&t+H>q.x))continue;const c=cond(t,t+H/3),e=EX.find(e=>e.t>t+H/2);hrs.push({x:t,y:t+H,s:null,...(c&&e&&S.surf(c,['Tide',e.k?'Rising':'Falling',(e.k?'high ':'low ')+tm(e.t)],LIMITS.surf.offTide))})}
   const r=bestRun(hrs,N,2);if(r)sf.push(r)}
  put('surf',sf);put('beach',fi);
  for(const a of['swim','dive']){const hrs=[];for(let t=t0+8*H;t<Math.min(t0+19*H,d.ss-H/2);t+=H){const c=cond(t,t+H/3);hrs.push({x:t,y:t+H,s:null,...(c&&S.water(a,c,t,d))})}
   d.a[a]=bestRun(hrs,N)}
  d.a.camp={x:t0,y:t0+D,s:null,...(S.camp(Math.max(t0,Math.min(N,t0+18*H)),t0+D+5*H,d)||S.camp(Math.max(t0,Math.min(N,t0+18*H)),t0+D-H,d))};
  // Boat fishing: 2 h either side of low tide, first light to dusk. A rating only, the family decides at the beach.
  const FD=LIMITS.fish.day,B0=FD?t0+FD[0]*H:d.sr-LIMITS.fish.twilight*6e4,B1=FD?t0+FD[1]*H:d.ss+LIMITS.fish.twilight*6e4,lw=EX.filter(e=>!e.k&&e.t>t0-3*H&&e.t<t0+D+3*H).map(e=>[Math.max(e.t-2*H,B0),Math.min(e.t+2*H,B1),e]).filter(x=>x[1]-x[0]>=H/4);
  d.w.fish=lw;put('fish',lw.map(([x,y,e])=>{const c=cond(x,y,true),hrs=(y-x)/H;return{x,y,hrs,c,s:null,...(c&&S.fish(c,hrs,e,d.tide?.size))}}));
  d.hr=[...Array(24).keys()].map(i=>({t:t0+i*H,...by[t0+i*H]}));
  const r=(k,...f)=>{const a=vals(k,t0,t0+D-H),b=[k,...f].flatMap(x=>vals(x,t0,t0+D-H));return a.length>=Math.min(12,Math.max(1,Math.floor((t0+D-N)/H)-1))?[min(b),max(a)]:null};
  const day8=d.hr.filter(h=>h.t>=t0+8*H&&h.t<=t0+18*H&&h.code!=null),sky=skyOf(day8.length?day8:d.hr);
  // For the whole day, also show both peaks when the forecasts are far apart at any hour from 8 am to 7 pm
  const dayTwo=k=>{const p=[max(vals(k+1,t0,t0+D-H)),max(vals(k+2,t0,t0+D-H))].sort((x,y)=>x-y);return twoOf(k,t0,t0+D-H)||(p[1]-p[0]>=LIMITS.windGap/2&&d.hr.some((h,i)=>i>7&&i<20&&apart(h[k+1],h[k+2]))?p:null)};
  d.v={sea:r('sea','seaLo','swell'),wind:r('wind'),windTwo:dayTwo('w'),gust:r('gust'),gustTwo:dayTwo('g'),temp:r('temp'),sky,uv:by[t0+13*H]?.uv==null&&N<t0+13*H?null:max(vals('uv',t0,t0+D)),owind:r('owind'),oTwo:dayTwo('ow'),sst:max(vals('sst',t0+12*H,t0+13*H)),rain:r('rain')?vals('rain',t0,t0+D-H).reduce((x,y)=>x+y,0):null,rainTwo:rainTwo(t0,t0+D-H),noon:by[t0+13*H]||by[Math.ceil(N/H)*H]};
  return d}
 return{day,S,cond}}
