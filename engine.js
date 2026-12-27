// Ruteraad til Row for Police Veterans (YB-id 26), World's Toughest Row Atlantic 2026.
// Brug: node engine.js urls | node engine.js run   (laeser fleet.json, wx.json, sea.json; skriver data.json)
const fs=require('fs'),R=Math.PI/180,ME=26,FIN=[17.0036,-61.7618],GATE=[17.05,-61.5];
const FOURS={40:'United4Hope',20:'Oxford Data Plan',38:'Remiges V',37:'Gurkha Salty Sappers',36:'Atlantic Aardvarks',35:'Row4Tomorrow',34:'Rogue Wave',33:'The Racing Mos',32:'Blades of Oary',31:'The Seabirds',30:'Atlantx',29:'You Row Girl',28:'Atlantic Waterbirds',27:'HMS Oardacious',26:'Row for Police Veterans',25:'Norwegian Team India',24:'Oardinary Crew',21:'Atlantic Rowmance'};
const rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return null}};
const fleet=rd('fleet.json');if(!fleet){console.log('MANGLER fleet.json');process.exit(1)}
const me=fleet.boats.find(b=>b[0]==ME),[,LAT,LON,SOG,COG,DTF]=me,T0=Date.parse(fleet.t);
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,nrm=a=>((a%360)+360)%360;
const leg=(a,o,b,p)=>{const n=(b-a)*60,e=(p-o)*60*Math.cos((a+b)/2*R);return[Math.hypot(n,e),nrm(Math.atan2(e,n)/R)]};
const KOMP=d=>['N','NNØ','NØ','ØNØ','Ø','ØSØ','SØ','SSØ','S','SSV','SV','VSV','V','VNV','NV','NNV'][Math.round(nrm(d)/22.5)%16];
// vejrgitter: 5 laengder (3 grader) x 4 bredder (2 grader) foran baaden
const top=Math.max(21,Math.min(24,Math.ceil(LAT+0.5))),gl=[],go=[];
for(let i=0;i<5;i++)for(let j=0;j<4;j++){gl.push(top-2*j);go.push(Math.max(-62,Math.round(LON)-3*i))}
if(process.argv[2]=='urls'){
console.log('WX  https://api.open-meteo.com/v1/forecast?latitude='+gl.join(',')+'&longitude='+go.join(',')+'&daily=wind_speed_10m_mean,wind_direction_10m_dominant&wind_speed_unit=kn&forecast_days=9&timezone=UTC');
const al=[0,1,2,3].map(i=>{const lo=Math.max(-61,Math.round(LON)-3*i);return[r1(LAT+(GATE[0]-LAT)*(lo-LON)/(GATE[1]-LON)),lo]}),ml=[al[0],[Math.round(al[1][0]-0.3),al[1][1]-1],[Math.round(al[2][0]-0.6),al[2][1]-2]].map(p=>[Math.round(p[0]),Math.max(-61,p[1])]);
console.log('MOD https://api.open-meteo.com/v1/forecast?latitude='+ml.map(p=>p[0]).join(',')+'&longitude='+ml.map(p=>p[1]).join(',')+'&daily=wind_speed_10m_mean,wind_direction_10m_dominant,wind_gusts_10m_max&models=ecmwf_ifs025,gfs_seamless,icon_seamless&wind_speed_unit=kn&forecast_days=8&timezone=UTC');
console.log('HR  https://api.open-meteo.com/v1/forecast?latitude='+al[0][0]+','+r1((al[0][0]+al[1][0])/2)+'&longitude='+r1(LON)+','+r1(LON-1.5)+'&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&temporal_resolution=hourly_6&wind_speed_unit=kn&forecast_days=3&timezone=UTC');
console.log('SEA https://marine-api.open-meteo.com/v1/marine?latitude='+al.map(p=>p[0]).join(',')+',17.2&longitude='+al.map(p=>p[1]).join(',')+',-60.5&current=wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction&daily=swell_wave_height_max,swell_wave_direction_dominant,swell_wave_period_max,wind_wave_height_max,wind_wave_direction_dominant&forecast_days=7&timezone=UTC');
process.exit(0)}
const wxr=rd('wx.json'),sj=rd('sea.json'),st=rd('state.json')||{};
// wx.json: {t:[datoer],p:[[lat,lon,[kn],[grader]],...]}
// mod.json: {t:[datoer],p:[[lat,lon,[ecmwf kn],[ecmwf gr],[gfs kn],[gfs gr],[icon kn],[icon gr],[ecmwf vindstoed]],...]}
// sea.json: {boat:[hoejde,retning,periode],cur:[[lat,lon,km/t,retning],...],sw:{d,h,dir,per,wwh,wwd},ant:{d,h,dir}}
const mod=rd('mod.json');let SCALE=null,SS=3;
// hr.json: {t:["2026-12-25T00:00",...],p:[[lat,lon,[kn],[grader],[stoed]],[lat,lon,[kn],[grader],[stoed]]]} 6-timers vind ved baaden og 1,5 grad laengere vest
const HR=rd('hr.json'),HT=HR?HR.t.map(x=>Date.parse(x+':00Z')):[];
function hrAt(la,lo,t){if(!HR||t<HT[0]||t>HT[HT.length-1])return null;const a=HR.p[0],b=HR.p[1];if(lo>a[1]+1||lo<b[1]-1.5||Math.abs(la-a[0])>2)return null;let i=0;while(i<HT.length-2&&HT[i+1]<t)i++;const ft=(t-HT[i])/(HT[i+1]-HT[i]),fx=Math.min(1,Math.max(0,(lo-a[1])/(b[1]-a[1]))),o=[0,0,0];
 for(const[p,wp]of[[a,1-fx],[b,fx]])for(const[j,wt]of[[i,1-ft],[i+1,ft]]){const q=p[2][j],d=p[3][j]*R,w=wp*wt;o[0]+=-q*Math.sin(d)*w;o[1]+=-q*Math.cos(d)*w;o[2]+=(p[4][j]||0)*w}return o}
const wx=wxr&&wxr.p?wxr.p.map(p=>({latitude:p[0],longitude:p[1],daily:{time:wxr.t,wind_speed_10m_mean:p[2],wind_direction_10m_dominant:p[3]}})):[];
const D0=wx.length?Date.parse(wx[0].daily.time[0]+'T00:00:00Z'):T0,ND=wx.length?wx[0].daily.time.length:0;
const ip=(x,t)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*Math.max(0,(x-a[0])/(b[0]-a[0]))}return t[t.length-1][1]};
// klimatologi (januar-passat) naar prognosen ikke raekker
function clim(la,lo){const s=ip(la,[[14,15],[18,15],[20,14],[22,12.5],[24,10.5],[26,8.5]]),d=ip(-lo,[[40,75],[50,82]])*R;return[-s*Math.sin(d),-s*Math.cos(d)]}
// vind som vektor [oest,nord] i knob (retning vinden blaeser MOD)
function wind(la,lo,t){const hq=hrAt(la,lo,t);if(hq)return[hq[0],hq[1]];const c=clim(la,lo);if(!ND)return c;let k=Math.floor((t-D0)/864e5);if(k<0)k=0;
 let wf=k<=5?1:k>=ND?0:1-(k-5)/(ND-5)*0.7;if(k>=ND){k=ND-1;wf=0}if(!wf)return c;
 const ds=wx.map(p=>{const d=Math.hypot(p.latitude-la,(p.longitude-lo)*Math.cos(la*R));return[d,p]}).sort((a,b)=>a[0]-b[0]).slice(0,4);
 if(ds[0][0]>4)wf*=Math.max(0,1-(ds[0][0]-4)/3);let u=0,v=0,w=0;
 for(const[d,p]of ds){const q=1/(d*d+0.05),s=p.daily.wind_speed_10m_mean[k],a=p.daily.wind_direction_10m_dominant[k]*R;if(s==null)continue;u+=-s*Math.sin(a)*q;v+=-s*Math.cos(a)*q;w+=q}
 if(!w)return c;const sc=SCALE&&SCALE[k]?SCALE[k]:1;return[u/w*wf*sc+c[0]*(1-wf),v/w*wf*sc+c[1]*(1-wf)]}
// stroem: maalt/modelleret ved punkter foran baaden, ellers Nordaekvatorialstroem mod vest
const CP=(sj&&sj.cur||[]).filter(p=>p[2]!=null);
function cur(la,lo){const d=[-ip(la,[[20,0.25],[24,0.1]]),0];if(!CP.length)return d;let u=0,v=0,w=0,dm=9;for(const p of CP){const q=Math.hypot(p[0]-la,(p[1]-lo)*Math.cos(la*R));dm=Math.min(dm,q);const k=1/(q*q+0.05),s=p[2]/1.852,a=p[3]*R;u+=s*Math.sin(a)*k;v+=s*Math.cos(a)*k;w+=k}
 const f=Math.max(0,1-dm/2.5);return[u/w*f+d[0]*(1-f),v/w*f+d[1]*(1-f)]}
// baadmodel: roning r kn gennem vandet (mindre effektiv paa tvaers/imod vinden) + 5 % af vinden + stroem
let Rw=st.r||2.0;const K=0.05;
function solve(c,W,la,lo,r=Rw){const ws=Math.hypot(W[0],W[1]),dw=Math.atan2(W[0],W[1]),C=cur(la,lo),px=K*W[0]+C[0],py=K*W[1]+C[1],sc=Math.sin(c*R),cc=Math.cos(c*R);
 let best=-9,bh=c,pc=null,pa=0;for(let h=0;h<=360;h+=SS){const hr=h*R,e=Math.max(0.2,1-0.7*Math.min(1.5,ws/20)*(1-Math.cos(hr-dw))/2),x=r*e*Math.sin(hr)+px,y=r*e*Math.cos(hr)+py,cr=x*cc-y*sc,al=x*sc+y*cc;
  if(pc!==null&&(pc<=0)!=(cr<=0)){const f=pc/(pc-cr),a=pa+(al-pa)*f;if(a>best){best=a;bh=h-SS+SS*f}}pc=cr;pa=al}
 return[best,nrm(bh)]}
// kalibrer rofart fra seneste fix
(function(){if(SOG<0.8||st.t==fleet.t)return;const W=wind(LAT,LON,T0),C=cur(LAT,LON),x=SOG*Math.sin(COG*R)-K*W[0]-C[0],y=SOG*Math.cos(COG*R)-K*W[1]-C[1],ws=Math.hypot(W[0],W[1]),th=Math.atan2(x,y)-Math.atan2(W[0],W[1]);
 const e=Math.max(0.2,1-0.7*Math.min(1.5,ws/20)*(1-Math.cos(th))/2),est=Math.hypot(x,y)/e;Rw=Math.min(2.8,Math.max(1.4,st.r?0.75*st.r+0.25*est:0.5*2+0.5*est))})();
// nordvind/ankomst: gulv og loft de sidste 5 laengdegrader foer Antigua
let north={alert:false,txt:'For tidligt for en konkret prognose ved Antigua. Standardbuffer: hold jer nord for 17° N og kom ind østfra.'};
if(ND&&LON<-49.5){const bad=[];for(let k=0;k<ND;k++){const W=wind(17.3,-60,D0+k*864e5+432e5),s=Math.hypot(W[0],W[1]),f=nrm(Math.atan2(-W[0],-W[1])/R);if(s>=10&&(f<50||f>320))bad.push(wx[0].daily.time[k].slice(5)+' '+KOMP(f)+' '+Math.round(s)+' kn')}
 north=bad.length?{alert:true,txt:'NORDVIND ved Antigua: '+bad.join(', ')+'. Bufferen mod nord er øget – kom ikke under linjen.'}:{alert:false,txt:'Ingen nordvind over 10 kn i prognosen ved Antigua de næste '+ND+' dage. Standardbuffer gælder.'}}
const SL=north.alert?0.16:0.10;
const ok=(la,lo,strict)=>{if(la<15.5||la>27)return false;const x=lo+61.5;if(x>5)return true;return(!strict||la>=17+SL*x)&&la<=17.15+0.35*x};
// dynamisk programmering vestpaa: kolonner for hver 1,5 grad laengde, 0,125 grad bredde, hvert ben i 3 delstraek
function route(la0,lo0,t0,strict=true){const cols=[lo0];for(let l=Math.floor((lo0-0.6)/1.5)*1.5;l>-61.5;l-=1.5)cols.push(l);if(lo0>-61.5)cols.push(-61.5);const N=105,LA=i=>14+i*0.125;
 let cur_=[{la:la0,t:0,p:null,lo:lo0}],fin=null;
 for(let i=0;i<cols.length-1;i++){const lo1=cols[i],lo2=cols[i+1],mx=Math.max(0.4,1.4*(lo1-lo2)),nx=new Array(N).fill(null),last=i==cols.length-2;
  for(const s of cur_){if(!s)continue;
   for(let b=0;b<N;b++){const la2=LA(b);if(Math.abs(la2-s.la)>mx||!ok(la2,lo2,strict))continue;if(last&&(la2<17||la2>17.13))continue;
    const[d,c]=leg(s.la,lo1,la2,lo2);let t=s.t,bad=false;for(let k=0;k<3;k++){const f=k/3,la=s.la+(la2-s.la)*f,lo=lo1+(lo2-lo1)*f;if(!ok(la,lo,strict)){bad=true;break}const v=solve(c,wind(la,lo,t0+t*36e5),la,lo)[0];if(v<0.4){bad=true;break}t+=d/3/v}
    if(bad)continue;if(!nx[b]||t<nx[b].t)nx[b]={la:la2,lo:lo2,t,p:s}}}
  cur_=nx}
 for(const s of cur_){if(!s)continue;const[d,c]=leg(s.la,s.lo,FIN[0],FIN[1]),v=Math.max(0.5,solve(c,wind(s.la,s.lo,t0+s.t*36e5),s.la,s.lo)[0]),t=s.t+d/v;if(!fin||t<fin.t)fin={la:FIN[0],lo:FIN[1],t,p:s}}
 if(!fin)return null;const out=[];for(let s=fin;s;s=s.p)out.unshift([r2(s.la),r2(s.lo),r1(s.t)]);return out}
// simuler en fast rute gennem waypoints (3-timers skridt)
function sim(la,lo,wps,t0,maxH=2400){let t=0;const tr=[[r2(la),r2(lo),0]];for(const w of wps){for(;;){const[d,c]=leg(la,lo,w[0],w[1]);if(d<4)break;const W=wind(la,lo,t0+t*36e5);let[v]=solve(c,W,la,lo);const dt=Math.min(3,d/Math.max(v,0.3));
  if(v<0.3){la+=K*W[1]*0.3*dt/60;lo+=K*W[0]*0.3*dt/60/Math.cos(la*R)}else{la+=v*dt*Math.cos(c*R)/60;lo+=v*dt*Math.sin(c*R)/60/Math.cos(la*R)}
  t+=dt;if(Math.round(t)%24<3)tr.push([r2(la),r2(lo),r1(t)]);if(t>maxH)return{t,tr,la,lo}}}return{t,tr,la,lo}}
const at=(rt,h)=>{for(let i=1;i<rt.length;i++)if(rt[i][2]>=h){const a=rt[i-1],b=rt[i],f=(h-a[2])/(b[2]-a[2]||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}return rt[rt.length-1]};
const warn=[],dn=x=>x.k.slice(8)+'/'+x.k.slice(5,7);let opt=route(LAT,LON,T0);
if(!opt){opt=route(LAT,LON,T0,false);warn.push('I er under den anbefalede nordlinje mod Antigua. Vind nordover nu, mens det er muligt.')}
if(!opt){const s=sim(LAT,LON,[GATE,FIN],T0);opt=s.tr.concat([[FIN[0],FIN[1],r1(s.t)]]);warn.push('Ingen farbar rute i modellen lige nu (modvind). Overvej paraanker og vent på vindskifte.')}
// foerste doegn i to ben a 12 timer: proev kurspar, find baandet inden for 2 timer af det bedste. Bliv paa baadens kurs, hvis den ligger i baandet; drej kun efter 12 timer, hvis det giver mindst 1 time.
function leg12(la,lo,c,h0){for(let h=h0;h<h0+12;h+=3){const v=Math.max(0.3,solve(c,wind(la,lo,T0+h*36e5),la,lo)[0]);la+=v*3*Math.cos(c*R)/60;lo+=v*3*Math.sin(c*R)/60/Math.cos(la*R)}return[la,lo]}
function pair(c1,c2,full){const a=leg12(LAT,LON,c1,0),b=leg12(a[0],a[1],c2,12);SS=full?3:6;const rt=route(b[0],b[1],T0+864e5)||route(b[0],b[1],T0+864e5,false);SS=3;return rt?{c1,c2,a,b,t:24+rt[rt.length-1][2],rt}:null}
let band=null,band2=null,hold=null,pick=null,sens=null,imp=null;const C0=Math.round(COG);
if(DTF>150){const CS=[228,240,252,264,276,288],P=[];for(const c1 of CS)for(const c2 of CS){const p=pair(c1,c2);if(p)P.push(p)}
 if(SOG>=0.8&&C0>=200&&C0<=310)for(const c2 of CS.concat([C0])){const p=pair(C0,c2);if(p)P.push(p)}
 if(P.length){const best=Math.min(...P.map(p=>p.t)),m1=c=>Math.min(...P.filter(p=>p.c1==c).map(p=>p.t)),c1s=[...new Set(P.map(p=>p.c1))].sort((x,y)=>x-y),inb=c1s.filter(c=>m1(c)<=best+2);
  const own=c1s.includes(C0)&&P.some(p=>p.c1==C0)?m1(C0):null;if(own!==null)hold=r1(Math.max(0,own-best));
  const c1=own!==null&&own<=best+2?C0:c1s.reduce((p,c)=>m1(c)<m1(p)?c:p),row=P.filter(p=>p.c1==c1),bt=Math.min(...row.map(p=>p.t));let same=row.find(p=>p.c2==c1)||pair(c1,c1);
  const p2=same&&same.t<=bt+1?same:row.reduce((p,x)=>x.t<p.t?x:p),in2=row.filter(p=>p.t<=bt+2).map(p=>p.c2);
  const t24=c=>{const p=P.find(p=>p.c1==c&&p.c2==c)||(c==c1?same:null);return p?r1(Math.max(0,p.t-best)):null};sens=c1s.map(c=>[c,r1(Math.max(0,m1(c)-best)),t24(c)]);
  const near=sens.filter(x=>Math.abs(x[0]-c1)>=8&&Math.abs(x[0]-c1)<=26),base=m1(c1)-best,dv=near.length?Math.max(...near.map(x=>x[1]))-base:0,dv24=near.length?Math.max(...near.map(x=>x[2]==null?0:x[2]))-(t24(c1)||0):0;
  imp={lab:dv24<2?'lav':dv24<6?'middel':'høj',h12:r1(Math.max(0,dv)),h24:r1(Math.max(0,dv24))};
  band=[Math.min(c1,...inb),Math.max(c1,...inb)];band2=[Math.min(p2.c2,...in2),Math.max(p2.c2,...in2)];pick=pair(p2.c1,p2.c2,true)||p2;
  opt=[[r2(LAT),r2(LON),0],[r2(pick.a[0]),r2(pick.a[1]),12]].concat(pick.rt.map(p=>[p[0],p[1],r1(p[2]+24)]))}}
const ETA=opt[opt.length-1][2],w12=at(opt,12),w24=at(opt,24),w72=at(opt,72),d24=leg(LAT,LON,w12[0],w12[1])[0]+leg(w12[0],w12[1],w24[0],w24[1])[0],c24=pick?pick.c1:leg(LAT,LON,w24[0],w24[1])[1],c2=pick&&pick.c2!=pick.c1?pick.c2:null,p6=at(opt,6),p18=at(opt,18),Wn=wind(p6[0],p6[1],T0+6*36e5),[v24,h24]=solve(c24,Wn,p6[0],p6[1]),h2=c2?Math.round(solve(c2,wind(p18[0],p18[1],T0+18*36e5),p18[0],p18[1])[1]):null;
const direct=sim(LAT,LON,[GATE,FIN],T0),south=sim(LAT,LON,[[19.5,-35],[18.2,-50],[17.5,-56.5],GATE,FIN].filter(w=>w[1]<LON-2),T0);
// dag-for-dag langs den anbefalede rute
const days=[];for(let d=0;d<Math.min(9,Math.ceil(ETA/24));d++){const p=at(opt,d*24),q=at(opt,Math.min(ETA,d*24+24)),m=at(opt,d*24+12),A=wind(m[0],m[1],T0+(d*24+6)*36e5),B=wind(m[0],m[1],T0+(d*24+18)*36e5),W=[(A[0]+B[0])/2,(A[1]+B[1])/2];days.push({k:new Date(T0+(d*24+12)*36e5-6e4).toISOString().slice(0,10),n:d,d:new Date(T0+d*864e5).toISOString().slice(5,10),la:r2(p[0]),lo:r2(p[1]),ws:Math.round(Math.hypot(W[0],W[1])),wd:Math.round(nrm(Math.atan2(-W[0],-W[1])/R)),run:Math.round(leg(p[0],p[1],q[0],q[1])[0]),cog:Math.round(leg(p[0],p[1],q[0],q[1])[1])})}
days.forEach(x=>{const ang=Math.abs(((x.wd+180-x.cog+540)%360)-180);if(x.ws>=10&&ang>110)warn.push(dn(x)+': modvind '+KOMP(x.wd)+' '+x.ws+' kn på ruten. Forvent lav fart, hav paraankeret klar.');if(x.ws>=24)warn.push(dn(x)+': hård vind '+x.ws+' kn (middel). Surf-forhold, sikr alt på dæk.');if(x.ws<=5)warn.push(dn(x)+': næsten vindstille ('+x.ws+' kn). Ren rofart.')});
// doenning, vindstoed og modellernes enighed pr. doegn
const adiff=(a,b)=>Math.abs(((a-b+540)%360)-180),sw=sj&&sj.sw;
days.forEach(x=>{if(sw){const i=sw.d.indexOf(x.k);if(i>=0&&sw.h[i]!=null){const rel=nrm(sw.dir[i]-x.cog),side=adiff(sw.dir[i],x.cog)<45?'forfra':adiff(sw.dir[i],x.cog)>135?'agterind':rel<180?'styrbord':'bagbord';
  x.sw=[sw.h[i],sw.dir[i],sw.per[i],side];x.ww=[sw.wwh[i],sw.wwd[i]];if(sw.h[i]>=1.4&&sw.wwh[i]>=1.4&&adiff(sw.dir[i],sw.wwd[i])>=55){x.cross=1;warn.push(dn(x)+': krydssø. Dønning '+sw.h[i].toFixed(1).replace('.',',')+' m fra '+KOMP(sw.dir[i])+' mod vindsø '+sw.wwh[i].toFixed(1).replace('.',',')+' m fra '+KOMP(sw.wwd[i])+'. Svært at styre, risiko for at blive slået på tværs.')}
  else if(sw.h[i]>=2.5&&side=='forfra')warn.push(dn(x)+': dønning '+sw.h[i].toFixed(1).replace('.',',')+' m forfra, bremser.')}}
 if(mod){const i=mod.t.indexOf(x.k),p=mod.p[Math.min(mod.p.length-1,Math.floor(x.n/3))];if(i>=0&&p){const S=[p[2][i],p[4][i],p[6][i]],Dr=[p[3][i],p[5][i],p[7][i]],s=S.filter(v=>v!=null),dr=Dr.filter(v=>v!=null);x.gust=p[8]?p[8][i]:null;
  if(s.length>1){const sp=Math.max(...s)-Math.min(...s);let ds=0;for(const a of dr)for(const b of dr)ds=Math.max(ds,adiff(a,b));x.m={s:S,sp:r1(sp),ds:Math.round(ds),lab:sp<=4&&ds<=25?'enige':sp<=8&&ds<=45?'delvist':'uenige'};if(x.gust>=32)warn.push(dn(x)+': vindstød op til '+Math.round(x.gust)+' kn.')}}}});
// ankomstspaend: samme rute sejlet med GFS- og ICON-vindstyrke
let range=null;if(mod){const wps=opt.slice(1).map(p=>[p[0],p[1]]),run=()=>sim(LAT,LON,wps,T0).t,base=run(),ts=[0];for(const j of[4,6]){SCALE=mod.t.map((_,k)=>{const q=mod.p.map(p=>p[j][k]!=null&&p[2][k]?p[j][k]/p[2][k]:null).filter(v=>v!=null);return q.length?q.reduce((a,b)=>a+b)/q.length:1});ts.push(run()-base)}SCALE=null;range=[r1(ETA+Math.min(...ts)),r1(ETA+Math.max(...ts))]}
const un=days.filter(x=>x.m&&x.m.lab!='enige');
// 6-timers blokke de naeste 48 timer langs ruten
const h6=[];if(HR)for(let i=0;i<HT.length;i++){const h=(HT[i]-T0)/36e5;if(h<-6||h>48)continue;const hm=Math.max(0,h+3),p=at(opt,hm),q=hrAt(p[0],p[1],Math.min(HT[HT.length-1],Math.max(HT[0],T0+hm*36e5)));if(!q)continue;
 const bc=Math.round(hm<12?c24:hm<24?(c2||c24):leg(p[0],p[1],...at(opt,hm+6))[1]);
 h6.push({hdg:Math.round(solve(bc,[q[0],q[1]],p[0],p[1])[1]),t:HR.t[i],ws:r1(Math.hypot(q[0],q[1])),wd:Math.round(nrm(Math.atan2(-q[0],-q[1])/R)),g:Math.round(q[2]),cog:Math.round(hm<12?c24:hm<24?(c2||c24):leg(p[0],p[1],...at(opt,hm+6))[1])})}
// feltets doegndistance mod maal, fra gemte positioner
const fh=(st.fh||[]).filter(e=>T0-Date.parse(e[0])<31*36e5&&e[0]!=fleet.t),nowD={};fleet.boats.forEach(b=>nowD[b[0]]=b[5]);let f24=null,my24=null;
{const tg=T0-864e5,e=fh.slice().sort((a,b)=>Math.abs(Date.parse(a[0])-tg)-Math.abs(Date.parse(b[0])-tg))[0];if(e&&Math.abs(Date.parse(e[0])-tg)<4.1*36e5){const hh=(T0-Date.parse(e[0]))/36e5;f24=fleet.boats.filter(b=>e[1][b[0]]!=null).map(b=>[b[0],r1((e[1][b[0]]-b[5])*24/hh)]).sort((a,b)=>b[1]-a[1]);const m=f24.find(x=>x[0]==ME);my24=m?m[1]:null}}
fh.push([fleet.t,nowD]);
// forsigtig ankomst: tempoet siden start (start 16/12 08:28 UTC, 2558 sm)
const vmg0=(2558.1-DTF)/((T0-1797409680e3)/36e5),paceH=vmg0>0.5?DTF/vmg0:null;
// feltet (firere)
const fo=fleet.boats.filter(b=>FOURS[b[0]]).sort((a,b)=>a[5]-b[5]),all=[...fleet.boats].sort((a,b)=>a[5]-b[5]),ri=fo.findIndex(b=>b[0]==ME),mean=a=>a.length?r2(a.reduce((s,b)=>s+b[3],0)/a.length):null;
const rank={four:ri+1,fours:fo.length,all:all.findIndex(b=>b[0]==ME)+1,n:all.length,ahead:ri>0?[FOURS[fo[ri-1][0]],r1(DTF-fo[ri-1][5]),fo[ri-1][3]]:null,behind:ri<fo.length-1?[FOURS[fo[ri+1][0]],r1(fo[ri+1][5]-DTF),fo[ri+1][3]]:null,
 d24:my24,f24,r24:f24?f24.filter(x=>FOURS[x[0]]).findIndex(x=>x[0]==ME)+1:null,sSouth:mean(fo.filter(b=>b[1]<LAT-0.75)),sNear:mean(fo.filter(b=>Math.abs(b[1]-LAT)<=0.75&&b[0]!=ME)),nSouth:fo.filter(b=>b[1]<LAT-0.75).length};
const fmt=p=>Math.abs(p[0]).toFixed(1).replace('.',',')+'° N '+Math.abs(p[1]).toFixed(1).replace('.',',')+'° V',dd=h=>Math.floor(h/24)+' d '+Math.round(h%24)+' t';
const why=[];const dlat=w72[0]-LAT;
why.push('Næste 72 timer går ruten '+(dlat<-0.4?'mod sydvest':dlat>0.4?'mod nordvest':'næsten stik vest')+' til '+fmt(w72)+'.');
if(days[0])why.push('Vind på ruten: '+days.slice(0,4).map(x=>dn(x)+' '+KOMP(x.wd)+' '+x.ws+' kn').join(' · ')+'.');
if(0)why.push('Beregnet ankomst om '+dd(ETA)+' (direkte linje: '+dd(direct.t)+(south.t<2400?', sydlig standardrute: '+dd(south.t):'')+').');
if(band)why.push('De første 12 timer giver alle kurser mellem '+band[0]+'° og '+band[1]+'° samme ankomst inden for 2 timer. Rådet følger bådens egen kurs, så længe den ligger i båndet.');
if(c2)why.push('Efter '+new Date(T0+432e5).toISOString().slice(11,16)+' UTC betaler det sig at dreje til '+c2+'° (bånd '+band2[0]+'–'+band2[1]+'°), når vinden er drejet.');
if(hold!==null&&hold>2)why.push('Bådens nuværende kurs '+Math.round(COG)+'° koster ca. '+Math.round(hold)+' timer, hvis den holdes i 12 timer mere.');
if(paceH)why.push('Ankomst: modellen siger '+new Date(T0+ETA*36e5).toISOString().slice(5,10).split('-').reverse().join('/')+', men med tempoet siden start ('+String(r2(vmg0)).replace('.',',')+' kn mod mål) bliver det '+new Date(T0+paceH*36e5).toISOString().slice(5,10).split('-').reverse().join('/')+'. Regn med et sted imellem.');
if(my24!=null)why.push('Seneste døgn: '+String(my24).replace('.',',')+' sømil mod mål, nr. '+(f24.filter(x=>FOURS[x[0]]).findIndex(x=>x[0]==ME)+1)+' af '+f24.filter(x=>FOURS[x[0]]).length+' firere.');
if(rank.sSouth&&rank.nSouth>=3)why.push('Firerne længere mod syd ror '+String(rank.sSouth).replace('.',',')+' kn i snit mod jeres '+String(SOG).replace('.',',')+' kn (de hurtigste hold ligger også der).');
const s0=sj&&sj.boat,cb=cur(LAT,LON);
if(mod)why.push(un.length?'Vejrmodellerne (ECMWF, GFS, ICON) er ikke helt enige '+un.map(dn).join(', ')+': forskel op til '+String(Math.max(...un.map(x=>x.m.sp))).replace('.',',')+' kn. Ankomsttiden er usikker, kursen er mindre følsom.':'Vejrmodellerne ECMWF, GFS og ICON er enige om vinden på ruten.');
const out={gen:new Date().toISOString(),fix:{t:fleet.t,lat:LAT,lon:LON,sog:SOG,cog:COG,dtf:DTF},r:r2(Rw),
 advice:{sens,imp,hdg2:h2,band,band2,cog2:c2,turn:new Date(T0+432e5).toISOString(),wp12:[r2(w12[0]),r2(w12[1])],cog:Math.round(c24),hdg:Math.round(h24),komp:KOMP(c24),wp24:[r2(w24[0]),r2(w24[1])],wp72:[r2(w72[0]),r2(w72[1])],run24:Math.round(d24),why,warn},
 eta:{pace:paceH?r1(paceH):null,paceDate:paceH?new Date(T0+paceH*36e5).toISOString():null,vmg0:r2(vmg0),range,opt:r1(ETA),direct:r1(direct.t),south:south.t<2400?r1(south.t):null,hold,date:new Date(T0+ETA*36e5).toISOString()},
 h6, route:opt,alts:{direct:direct.tr,south:south.tr},days,rank,north:Object.assign(north,{slope:SL}),
 sea:s0?{wh:s0[0],wdir:s0[1],wp:s0[2],cv:r2(Math.hypot(cb[0],cb[1])),cd:Math.round(nrm(Math.atan2(cb[0],cb[1])/R)),cur:CP,ant:sj.ant||null}:null,
 wx:{t:ND?wx[0].daily.time:[],p:wx.map(p=>[r1(p.latitude),r1(p.longitude),p.daily.wind_speed_10m_mean,p.daily.wind_direction_10m_dominant])},
 fleet:fleet.boats,track:((st.track||[]).filter(p=>p[2]!=fleet.t).concat([[LAT,LON,fleet.t]])).slice(-400)};
fs.writeFileSync('data.json',JSON.stringify(out));fs.writeFileSync('state.json',JSON.stringify({fh,t:fleet.t,r:out.r,track:out.track,last:out.advice}));
const ch=st.last?' (før: '+st.last.cog+'°)':'';
console.log('RÅD '+fleet.t.slice(5,16).replace('T',' ')+' UTC: styr '+out.advice.cog+'° '+out.advice.komp+ch+(c2?', efter '+out.advice.turn.slice(11,16)+' UTC '+c2+'°':'')+' (stævn ca. '+out.advice.hdg+'°)'+(imp?', kursens betydning '+imp.lab+(imp.h24>=1?': 12–24° ved siden af i et døgn koster ca. '+Math.round(imp.h24)+' t':''):'')+'. '+Math.round(DTF)+' nm til mål, ankomst '+out.eta.date.slice(5,10)+(paceH?' til '+out.eta.paceDate.slice(5,10):'')+'. Nr. '+rank.four+' af '+rank.fours+' firere.'+(warn.length?' OBS: '+warn[0]:'')+(north.alert?' '+north.txt:''));
