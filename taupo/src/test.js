// node src/test.js: checks the ratings against hand-worked cases
const fs=require('fs'),assert=require('assert'),c=new Function(fs.readFileSync(__dirname+'/core.js','utf8')+';return{daysIn,world,P,H,D,tm,sun,PLACE}')();
const t=c.P('2027-02-10T00:00'),mkR=(v,f)=>{const R=[];for(let i=-24;i<336;i++){const r={t:t+i*c.H,temp:24,lo:15,feel:14,r1:0,r2:0,rain:0,chance:0,code:1,cloud:20,w1:8,w2:8,wind:8,wdir:270,gust:15,uv:6,...v};R.push(f?f(r,i)||r:r)}return R},mk=(v,f)=>{const R=mkR(v,f);return c.world({taupo:R,rotorua:R},t+c.H).days};
const r=d=>Object.values(d.a).map(x=>x.r).join();
const eq=(n,a,b)=>{assert.deepStrictEqual(a,b,n);console.log('ok',n)};
eq('twelve days',mk({}).length,12);
eq('perfect day',r(mk({})[0]),'10,10,10,10');
eq('gusts 58: ride -3, camp -3',r(mk({gust:58})[0]),'7,7,10,7');
eq('gusts 80 stop all',r(mk({gust:80})[0]),'1,1,1,1');
eq('thunder stops all',r(mk({code:95})[0]),'1,1,1,1');
eq('18 degrees, heated pool: swim -1',r(mk({temp:18})[0]),'10,10,9,10');
eq('10 degree night: camp -1',mk({lo:10})[0].a.camp.r,9);
eq('29 degrees, UV 11: rides -2, swim -2',r(mk({temp:29,uv:11})[0]),'8,8,8,10');
eq('light rain is fine: 0.2 mm an hour, ride -1',mk({r1:.2,r2:.2,rain:.2})[0].a.rt.r,9);
eq('steady rain costs a lot: 2 mm an hour, ride -5, day before 48 mm -3',mk({r1:2,r2:2,rain:2})[1].a.rt.r,2);
eq('20 mm the day before: ride -2',mk({},(q,i)=>{if(i===-6)q.r1=q.r2=q.rain=20})[0].a.rt.r,8);
eq('1 mm an hour all day: ride 3 mm -2, day before 24 mm -2, swim 2 mm -1, camp 12 mm -3',r(mk({r1:1,r2:1,rain:1})[1]),'6,6,9,7');
// Same rain at different times in the two forecasts must not add up
const s=mk({},(q,i)=>{if(i===22)q.r1=q.rain=4;if(i===26)q.r2=q.rain=4})[0].a.camp;eq('rain not double counted',s.stats[1][1],'4 mm');
eq('disagreement shown',mk({},(q,i)=>{if(i===22)q.r1=q.rain=9})[0].a.camp.stats[1][1],'0 to 9 mm');
eq('no data gives no rating',c.world({taupo:[],rotorua:[]},t).days.map(d=>d.a.rt.r),[null]);
const u=c.sun(t,c.PLACE.taupo);console.log('sun 10 Feb',c.tm(u.sr),c.tm(u.ss));
const dd=(h,n)=>c.daysIn(h,c.P(n+'T12:00'))?.map(x=>new Date(x).toISOString().slice(0,10)).join(' ')??null;
eq('days in a link',[dd('#feb10-14','2027-02-01'),dd('#feb10-14','2026-12-20'),dd('#dec30-jan2','2027-01-01'),dd('#feb10-14','2027-02-16'),dd('#all','2027-02-01'),dd('#feb14-10','2027-02-01')],['2027-02-10 2027-02-14','2027-02-10 2027-02-14','2026-12-30 2027-01-02','2027-02-10 2027-02-14',null,null]);
const st=[t+c.D,t+3*c.D],w=c.world({taupo:mkR({lo:5}),rotorua:mkR({lo:5})},t+c.H,st).days;
eq('only the named days, cold not counted on the last morning',[w.length,w[0].t0===st[0],w[0].a.camp.r,w[2].a.camp.r,c.tm(w[2].a.camp.x)],[3,true,8,10,'6 am']);
