// node src/test.js: checks the forecast summaries against hand-worked cases
const fs=require('fs'),assert=require('assert'),c=new Function(fs.readFileSync(__dirname+'/core.js','utf8')+';return{daysIn,world,rainT,windT,P,H,D,tm}')();
const t=c.P('2027-02-10T00:00'),mk=(f,stay)=>{const R=[];for(let i=-24;i<336;i++){const r={t:t+i*c.H,temp:i%24===4?11:i%24===15?24:18,feel:14,r1:0,r2:0,rain:0,chance:10,code:1,cloud:25,w1:8,w2:8,wind:8,wdir:270,gust:15,uv:6};f?.(r,i);R.push(r)}return c.world({taupo:R,rotorua:R},t+c.H,stay)};
const eq=(n,a,b)=>{assert.deepStrictEqual(a,b,n);console.log('ok',n)};
eq('twelve days ahead',mk().length,12);
const d=mk()[1];eq('day range, sun and sky',[d.c.low,d.c.temp,Math.round(d.sun),d.c.sky],[11,24,10,1]);
eq('four parts, low falls overnight',d.parts.map(p=>[p.name,p.c.low]),[['Morning',18],['Afternoon',18],['Evening',18],['Overnight',11]]);
const s=mk((q,i)=>{if(i===22)q.r1=q.rain=4;if(i===26)q.r2=q.rain=4})[0].night.c;eq('rain not double counted',c.rainT(s.rain),'4');
eq('rain range when forecasts disagree',c.rainT(mk((q,i)=>{if(i===22)q.r1=q.rain=9})[0].night.c.rain),'0–9');
eq('wind range when forecasts disagree',c.windT(mk(q=>{q.w1=10;q.w2=q.wind=30})[0].c.wind),'10–30');
eq('dry reads 0',c.rainT(d.c.rain),'0');
eq('thunder names the day',mk((q,i)=>{if(i===15)q.code=95})[0].c.sky,95);
const w=mk(null,[t+c.D,t+3*c.D]);eq('camping days and one either side, nights only while camping',[w.length,w[0].t0,w.map(x=>!!x.night).join()],[5,t,'false,true,true,false,false']);
eq('no data',c.world({taupo:[],rotorua:[]},t).map(x=>x.c),[null]);
const dd=(h,n)=>c.daysIn(h,c.P(n+'T12:00'))?.map(x=>new Date(x).toISOString().slice(0,10)).join(' ')??null;
eq('days in a link',[dd('#feb10-14','2027-02-01'),dd('#feb10-14','2026-12-20'),dd('#jan30-feb2','2027-02-01'),dd('#feb10-14','2027-02-16'),dd('#all','2027-02-01'),dd('#feb14-10','2027-02-01')],['2027-02-10 2027-02-14','2027-02-10 2027-02-14','2027-01-30 2027-02-02','2027-02-10 2027-02-14',null,null]);
