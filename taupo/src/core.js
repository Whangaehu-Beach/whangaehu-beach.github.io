// ---- Rating limits: change them here. Wind in km/h, rain in mm, temperature in °C. ----
const AHEAD=12; // days shown, today included
const PLACE={taupo:{name:'Taupō',lat:-38.69,lon:176.11},rotorua:{name:'Rotorua',lat:-38.16,lon:176.27}};
const LIMITS={
 windGap:18,rainGap:5, // how far apart the two forecasts are before the app shows both
 stopGust:75,
 // Hours are the earliest start and latest finish. Each list is [limits],[points off]. Points come off 10.
 ride:{len:3,hours:{taupo:[8,18],rotorua:[10,17]},rain:[[.5,2,5,10],[1,2,5,7]],before:[[5,15,30],[1,2,3]],gust:[[35,50,60],[1,3,5]],hot:[[25,28,31],[1,2,4]]},
 swim:{len:2,hours:[9,19],cool:[[20,16],[1,2]],wind:[[15,25,35],[1,3,5]],rain:[[.5,2,5],[1,2,4]],cloud:[[60],[1]],uv:[[7.5,10.5],[1,2]]},
 camp:{night:[20,8],pack:[6,10],rain:[[1,5,15],[1,3,5]],gust:[[35,50,65],[1,3,5]],cold:[[12,8],[1,2]]}};
const H=36e5,D=864e5;
// Every time is NZ wall-clock held as if it were UTC, so a phone in any time zone shows local time.
const P=s=>Date.parse(s+'Z');
const NZF=new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const nz=u=>{const p={};NZF.formatToParts(new Date(u)).forEach(x=>p[x.type]=x.value);return P(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`)};
const DIRS='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
const dn=d=>d==null?'':DIRS[Math.round(d/22.5)%16];
const fmt=(t,o)=>new Intl.DateTimeFormat('en-NZ',{timeZone:'UTC',...o}).format(t);
const tm=t=>{const d=new Date(Math.round(t/6e4)*6e4),h=d.getUTCHours(),m=d.getUTCMinutes();return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' am':' pm')};
const span=(a,b)=>{const x=tm(a),y=tm(b);return (x.slice(-2)===y.slice(-2)&&b-a<12*H?x.slice(0,-3):x)+' to '+y};
// A link can name the days to show, such as #feb10-14 or #jan30-feb2. The nearest such dates are used. No dates gives the days ahead.
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
function daysIn(hash,N){const q=/^#([a-z]{3})(\d{1,2})-([a-z]{3})?(\d{1,2})$/i.exec(hash||'');if(!q)return null;const m=MON.indexOf(q[1].toLowerCase()),n=q[3]?MON.indexOf(q[3].toLowerCase()):m;if(m<0||n<0)return null;
 const y=new Date(N).getUTCFullYear(),all=[y-1,y,y+1].map(y=>[Date.UTC(y,m,+q[2]),Date.UTC(n<m?y+1:y,n,+q[4])]),r=all.reduce((a,b)=>Math.abs(b[0]-N)<Math.abs(a[0]-N)?b:a);return r[1]>=r[0]&&r[1]-r[0]<=13*D?r:null}
const max=a=>a.length?Math.max(...a):null,min=a=>a.length?Math.min(...a):null,sum=a=>a.reduce((x,y)=>x+y,0);
const over=(v,[l,o])=>{let p=0;l.forEach((x,i)=>{if(v>x)p=o[i]});return p};
const under=(v,[l,o])=>{let p=0;l.forEach((x,i)=>{if(v<x)p=o[i]});return p};
// A pair [lo, hi] when the two forecasts are far apart, otherwise [null, hi]
const pair=(a,b,gap)=>a!=null&&b!=null&&Math.abs(a-b)>=gap?[Math.min(a,b),Math.max(a,b)]:[null,max([a,b].filter(x=>x!=null))];
const mm=x=>x<.2?'0':x<10?x.toFixed(1).replace('.0',''):String(Math.round(x));
const rainT=(r,to=' to ')=>r[1]==null?'–':r[0]==null&&r[1]<.2?'Dry':(r[0]==null?'':mm(r[0])+to)+mm(r[1])+' mm';
const windT=(w,to=' to ')=>w[1]==null?'–':(w[0]==null?'':Math.round(w[0])+to)+Math.round(w[1])+' km/h';
const deg=x=>x==null?'–':Math.round(x)+'°';

// Sunrise and sunset, standard NOAA method
function sun(day,{lat,lon}){
 const r=Math.PI/180,n=(day+12*H-Date.UTC(2000,0,1,12))/D-lon/360,J=Math.round(n)-lon/360;
 const M=(357.5291+.98560028*J)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+.0003*Math.sin(3*M*r),L=(M+C+180+102.9372)%360;
 const T=J+.0053*Math.sin(M*r)-.0069*Math.sin(2*L*r),dec=Math.asin(Math.sin(L*r)*Math.sin(23.44*r)),w=Math.acos((Math.sin(-.833*r)-Math.sin(lat*r)*Math.sin(dec))/(Math.cos(lat*r)*Math.cos(dec)))/r;
 let a=nz(Date.UTC(2000,0,1,12)+(T-w/360)*D),b=nz(Date.UTC(2000,0,1,12)+(T+w/360)*D);
 while(a<day){a+=D;b+=D}while(a>=day+D){a-=D;b-=D}return{sr:a,ss:b}}

// ---- Forecast readers. Two forecasts are kept side by side: w1/w2 wind, r1/r2 rain. ----
const MODELS=['gfs_seamless','ecmwf_ifs025'];
// A rain symbol with next to no rain becomes cloud
const dryCode=(c,r)=>c>=51&&c<95&&(r??0)<.1?3:c;
function readOpenMeteo(j){const h=j.hourly,g=(k,i)=>MODELS.map(m=>h[k+'_'+m]?.[i]??null),v=(k,i,f)=>{const a=g(k,i).filter(x=>x!=null);return a.length?f(a):null},mean=a=>sum(a)/a.length;
 return h.time.map((t,i)=>{const w=g('wind_speed_10m',i),r=g('precipitation',i),top=w[1]!=null&&(w[0]==null||w[1]>w[0])?1:0;
  return{t:P(t),temp:v('temperature_2m',i,mean),feel:v('apparent_temperature',i,mean),lo:v('temperature_2m',i,min),r1:r[0],r2:r[1],rain:max(r.filter(x=>x!=null)),chance:v('precipitation_probability',i,max),code:dryCode(v('weather_code',i,max),max(r.filter(x=>x!=null))),cloud:v('cloud_cover',i,mean),
   w1:w[0],w2:w[1],wind:max(w.filter(x=>x!=null)),wdir:g('wind_direction_10m',i)[top],gust:v('wind_gusts_10m',i,max),uv:v('uv_index',i,max)}})}
const SYM=s=>!s?null:/thunder/.test(s)?95:/heavyrain/.test(s)?65:/showers/.test(s)?80:/lightrain|drizzle/.test(s)?51:/rain|sleet/.test(s)?61:/fog/.test(s)?45:/^cloudy/.test(s)?3:/partly/.test(s)?2:/fair/.test(s)?1:0;
function readMet(j){const s=j.properties.timeseries.map(x=>({t:nz(x.time),d:x.data.instant.details,n:x.data.next_1_hours,s:x.data.next_6_hours})),o=[];
 s.forEach((a,i)=>{const b=s[i+1];if(!b||b.t-a.t>7*H)return;const n=Math.round((b.t-a.t)/H),q=n===1&&a.n?a.n:a.s,r=q?.details?.precipitation_amount;
  for(let k=0;k<n;k++){const f=k/n,mix=x=>a.d[x]==null||b.d[x]==null?a.d[x]??null:a.d[x]+(b.d[x]-a.d[x])*f,w=mix('wind_speed')*3.6,temp=mix('air_temperature'),rain=r==null?null:r/(q===a.n?1:Math.max(n,6));
   o.push({t:a.t+k*H,temp,lo:temp,feel:mix('apparent_air_temperature'),r1:rain,r2:null,rain,chance:null,code:SYM(q?.summary?.symbol_code),cloud:mix('cloud_area_fraction'),w1:w,w2:null,wind:w,wdir:(f<.5?a:b).d.wind_from_direction,gust:w*1.5,uv:a.d.ultraviolet_index_clear_sky??null})}});return o}

// ---- Ratings, 1 to 10. A warning rates 1. ----
function world(rowsBy,N,stay){
 const by={};for(const p in PLACE){by[p]={};(rowsBy[p]||[]).forEach(r=>by[p][r.t]=r)}
 const rows=(p,a,b)=>{const o=[];for(let t=a;t<b;t+=H)if(by[p][t])o.push(by[p][t]);return o};
 const col=(R,k)=>R.map(r=>r[k]).filter(x=>x!=null);
 // Rain is totalled per forecast, then compared, so showers timed differently are not counted twice.
 const total=(R,n)=>{const f=k=>{const a=col(R,k);return a.length>=n*.75?sum(a):null};return pair(f('r1'),f('r2'),LIMITS.rainGap)};
 const cond=(p,a,b)=>{const R=rows(p,a,b),n=(b-a)/H;if(col(R,'wind').length<n*.75||col(R,'temp').length<n*.75)return null;const rain=total(R,n);if(rain[1]==null)return null;
  const top=R.reduce((x,r)=>(r.wind??-1)>(x.wind??-1)?r:x),cl=col(R,'cloud');
  return{rain,wind:pair(max(col(R,'w1')),max(col(R,'w2')),LIMITS.windGap),wdir:top.wdir,gust:max(col(R,'gust'))??0,temp:max(col(R,'temp')),low:min(col(R,'lo')),feel:min(col(R,'feel')),cloud:cl.length?sum(cl)/cl.length:null,uv:max(col(R,'uv')),code:max(col(R,'code'))??0}};
 const finish=(c,off,stats,more=[])=>({r:c.code>=95||c.gust>=LIMITS.stopGust?1:Math.max(1,10-off),
  stop:c.code>=95?'Thunder forecast':c.gust>=LIMITS.stopGust?`Gusts to ${Math.round(c.gust)} km/h`:null,stats,
  notes:[c.rain[0]!=null&&'Rain forecasts disagree',c.wind[0]!=null&&'Wind forecasts disagree',...more].filter(Boolean)});
 const gusts=c=>['Wind',windT(c.wind),`${dn(c.wdir)}, gusts ${Math.round(c.gust)}`],rainF=c=>['Rain',rainT(c.rain),''];
 const sunny=c=>c.cloud==null?'–':c.cloud<25?'Sunny':c.cloud<60?'Some sun':c.cloud<85?'Mostly cloudy':'Cloudy';
 const rate={
  ride(p,x,y){const c=cond(p,x,y),L=LIMITS.ride;if(!c)return null;const b=total(rows(p,x-D,x),24);
   return finish(c,over(c.rain[1],L.rain)+over(b[1]??0,L.before)+over(c.gust,L.gust)+over(c.temp,L.hot),[rainF(c),['Rain, day before',rainT(b),''],gusts(c),['Temp',deg(c.temp),sunny(c)+(c.uv==null?'':', UV '+Math.round(c.uv))]])},
  swim(p,x,y){const c=cond(p,x,y),L=LIMITS.swim;if(!c)return null;
   return finish(c,under(c.temp,L.cool)+over(c.wind[1],L.wind)+over(c.rain[1],L.rain)+over(c.cloud??0,L.cloud)+over(c.uv??0,L.uv),[['Air temp',deg(c.temp),sunny(c)],rainF(c),gusts(c),['UV',c.uv==null?'–':Math.round(c.uv),c.uv==null?'':uvWord(c.uv)]])},
  camp(p,x,y,pack){const c=cond(p,x,y),L=LIMITS.camp;if(!c)return null;
   return finish(c,over(c.rain[1],L.rain)+over(c.gust,L.gust)+(pack?0:under(c.low,L.cold)),[pack?['Temp',deg(c.temp),sunny(c)]:['Low',deg(c.low),'feels '+deg(c.feel)],rainF(c),['Gusts',Math.round(c.gust)+' km/h',''],pack?['Wind',windT(c.wind),dn(c.wdir)]:morning(p,y)])}};
 const morning=(p,y)=>{const c=cond(p,y-2*H,y+2*H);return['Morning',c?rainT(c.rain):'–',c&&c.rain[1]<.2?'6 to 10 am, dry to pack up':'6 to 10 am']};
 // Best window of the hours left in the day; earlier wins a tie only if it is also the drier one
 function best(kind,p,t0,len,[a,b]){const all=[];for(let h=a;h+len<=b;h++){const x=t0+h*H,y=x+len*H;all.push({x,y,p,r:null,...(rate[kind](p,x,y)||{notes:[]})})}
  const left=all.filter(q=>q.x>=N-H/2),pool=left.length?left:all,mid=t0+13*H,v=q=>(q.stop?0:q.r??-1)-Math.abs((q.x+q.y)/2-mid)/D;
  return{...pool.reduce((m,q)=>v(q)>v(m)?q:m),over:!left.length}}
 const uvWord=u=>u<3?'low':u<6?'moderate':u<8?'high':u<11?'very high':'extreme';
 // Rain only names the sky if it matters, otherwise the middle hour by cloud
 function skyOf(R){const s=R.filter(h=>h.code!=null);if(!s.length)return null;const wet=s.filter(h=>h.code>=51),top=max(s.map(h=>h.code));
  return top>=95||wet.length*2>=s.length?top:sum(wet.map(h=>h.rain||0))>=.5?80:s.map(h=>h.code>=51?3:h.code).sort((x,y)=>x-y)[s.length>>1]}
 function day(t0){const C=LIMITS.camp,last=!!stay&&t0===stay[1],x=t0+(last?C.pack[0]:C.night[0])*H,y=last?t0+C.pack[1]*H:t0+D+C.night[1]*H,L=LIMITS.ride;
  const d={t0,last,v:{},a:{rt:best('ride','taupo',t0,L.len,L.hours.taupo),rr:best('ride','rotorua',t0,L.len,L.hours.rotorua),swim:best('swim','taupo',t0,LIMITS.swim.len,LIMITS.swim.hours),camp:{x,y,p:'taupo',r:null,over:N>=y,...(rate.camp('taupo',x,y,last)||{notes:[]})}}};
  // Rotorua is a day ride, so only its riding hours count
  const [ra,rb]=L.hours.rotorua;d.rot={c:cond('rotorua',t0+ra*H,t0+rb*H),sky:skyOf(rows('rotorua',t0+ra*H,t0+rb*H))};
  {const p='taupo',s=sun(t0,PLACE[p]),R=rows(p,t0,t0+D),c=cond(p,t0,t0+D),light=R.filter(r=>r.t>=s.sr-H/2&&r.t<s.ss-H/2&&r.cloud!=null);
   d.v={...s,hr:[...Array(24).keys()].map(i=>by[p][t0+i*H]||{t:t0+i*H}),c,min:min(col(R,'temp')),chance:max(col(R,'chance')),sky:skyOf(R.filter(r=>r.t>=t0+8*H&&r.t<=t0+19*H)),
    // Hours of sun, from cloud cover: the forecasts' own sunshine totals stay high on fully cloudy days
    sun:light.length>=10?sum(light.map(r=>1-r.cloud/100)):null}}
  return d}
 if(stay){const days=[];for(let t=stay[0];t<=stay[1];t+=D)days.push(day(t));return{days,uvWord}}
 const t0=Math.floor(N/D)*D,days=[...Array(AHEAD).keys()].map(i=>day(t0+i*D)),n=days.findLastIndex(d=>d.v.c||d.rot.c);return{days:days.slice(0,Math.max(1,n+1)),uvWord}}
