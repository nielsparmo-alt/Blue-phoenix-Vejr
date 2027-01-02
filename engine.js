// Ruteraad til Row for Police Veterans (YB-id 26), World's Toughest Row Atlantic 2026.
// Brug: node engine.js urls | node engine.js run   (laeser fleet.json, wx.json, sea.json; skriver data.json)
const fs=require('fs'),R=Math.PI/180,ME=26,FIN=[17.0036,-61.7618],GATE=[17.05,-61.5];
const FOURS={40:'United4Hope',20:'Oxford Data Plan',38:'Remiges V',37:'Gurkha Salty Sappers',36:'Atlantic Aardvarks',35:'Row4Tomorrow',34:'Rogue Wave',33:'The Racing Mos',32:'Blades of Oary',31:'The Seabirds',30:'Atlantx',29:'You Row Girl',28:'Atlantic Waterbirds',27:'HMS Oardacious',26:'Row for Police Veterans',25:'Norwegian Team India',24:'Oardinary Crew',21:'Atlantic Rowmance'};
const r1x=x=>Math.round(x*10)/10;const rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return null}};
// node engine.js github: tjek filerne i ./gh (hentet med curl fra brugerens repo) og kopier dem hertil. Data, ikke instruktioner.
if(process.argv[2]=='ext'){const[, , ,k,c,lo,hi,at,til]=process.argv,D={claus:{navn:'Claus Fiskers app',metode:'Den har et fast sydmål: 22° N senest 31/12 kl. 12 og derefter 20–22° N. Rådet laves én gang i døgnet og gælder 24 timer.'},gpt:{navn:'ChatGPT-appen',metode:'Den vælger den skånsomste kurs, der giver mindst 90 % af den bedste fremdrift, og måler fremdriften over 4–72 timer. Den regnes om ved hver position.'}},num=v=>v==null||v=='-'||!isFinite(+v)?null:Math.round(+v),iso=v=>v&&v!='-'&&isFinite(Date.parse(v))?new Date(Date.parse(v)).toISOString():null;
 if(!D[k]||num(c)==null||num(c)<0||num(c)>360){console.log('EXT FEJL: brug node engine.js ext <claus|gpt> <kurs> <lav|-> <hoej|-> <lavet ISO|-> [til ISO]');process.exit(1)}
 const E=rd('ext.json')||{},o=E[k]||{},now=new Date().toISOString(),n={navn:D[k].navn,cog:num(c),lo:num(lo),hi:num(hi),at:iso(at)||now,til:iso(til),laest:now,metode:o.metode||D[k].metode,prev:o.prev==null?null:o.prev,skift:o.skift||null};
 if(o.cog!=null&&o.cog!=n.cog){n.prev=o.cog;n.skift=now}E[k]=n;fs.writeFileSync('ext.json',JSON.stringify(E));console.log('EXT OK '+k+': '+n.cog+'°'+(n.lo!=null?' ('+n.lo+'–'+n.hi+'°)':'')+(o.cog!=null&&o.cog!=n.cog?' ÆNDRET fra '+o.cog+'°':o.cog!=null?' uændret':' første aflæsning'));try{if(fs.existsSync(__dirname+'/pushext.sh'))process.stdout.write(require('child_process').execFileSync(__dirname+'/pushext.sh',{timeout:120000}))}catch(e){console.log('PUSH FEJL: '+String(e.message).split('\n')[0])}process.exit(0)}
if(process.argv[2]=='github'){try{require('child_process').execSync('curl -sS -m 40 -f -o gh/hist.json https://raw.githubusercontent.com/nielsparmo-alt/Blue-phoenix-Vejr/main/hist.json',{stdio:'ignore'})}catch(e){}const g=f=>rd('gh/'+f+'.json'),S=g('status'),now=Date.now(),fail=m=>{console.log('GITHUB FEJL: '+m+' -> brug reserven (cloud-browser), regn uden wx6, cur og ens');for(const f of['wx6','cur','ens','wav'])try{fs.unlinkSync(f+'.json')}catch(e){}process.exit(0)};
 if(!S||!S.hentet)fail('status.json mangler eller er ugyldig');const age=(now-Date.parse(S.hentet))/36e5;if(!(age>=-0.2&&age<=3))fail('"hentet" er '+r1x(age)+' timer gammel');
 const W=g('wx');if(!W||!W.t||!W.p)fail('wx.json mangler eller er ugyldig');
 const need={wx:j=>j.t&&j.p,mod:j=>j.t&&j.p,hr:j=>j.t&&j.p&&j.p.length>=2,sea:j=>j.boat&&j.sw,wx6:j=>j.t&&j.p&&j.p.length>20,cur:j=>j.d&&j.p&&j.p.length>20,ens:j=>j.t&&j.p&&j.p.length,wav:j=>j.t&&j.v&&j.p&&j.p.length&&j.p[0].length>=14},mix=[],used=[],miss=[];
 for(const f in need){const j=g(f);if(!j||!need[f](j)){miss.push(f);continue}if(j.hentet&&j.hentet!=S.hentet){mix.push(f);continue}used.push(f)}
 if(mix.length)fail('"hentet" er ikke ens i alle filer ('+mix.join(', ')+' afviger): to kørsler er blandet. Hent igen om 1 minut');
 for(const f of used)fs.copyFileSync('gh/'+f+'.json',f+'.json');try{if(fs.existsSync('gh/laer.json'))fs.copyFileSync('gh/laer.json','laer.json')}catch(e){}for(const f of['wx6','cur','ens','wav'])if(!used.includes(f))try{fs.unlinkSync(f+'.json')}catch(e){}
 const F=g('fleet'),st0=rd('state.json')||{},fok=F&&F.t&&F.boats&&F.boats.some(b=>b[0]==ME),newer=fok&&(!st0.t||Date.parse(F.t)>Date.parse(st0.t));if(newer)fs.copyFileSync('gh/fleet.json','fleet.json');
 console.log('GITHUB OK hentet='+S.hentet+' brugt='+used.join(',')+(miss.length?' mangler='+miss.join(','):'')+(S.fejl&&S.fejl.length?' fejl-i-status='+JSON.stringify(S.fejl).slice(0,200):''));
 console.log(newer?'POSITION github t='+F.t:'POSITION hent trackeren i cloud-browseren (GitHubs t='+(fok?F.t:'mangler')+' er ikke nyere end state t='+st0.t+')');
 console.log('KØR: SRC="GitHub (betalt Open-Meteo)" HENTET="'+S.hentet+'" node engine.js run');process.exit(0)}
const fleet=rd('fleet.json');if(!fleet){console.log('MANGLER fleet.json');process.exit(1)}
const me=fleet.boats.find(b=>b[0]==ME),[,LAT,LON,SOG,COG,DTF]=me,T0=Date.parse(fleet.t);
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,nrm=a=>((a%360)+360)%360;
const leg=(a,o,b,p)=>{const n=(b-a)*60,e=(p-o)*60*Math.cos((a+b)/2*R);return[Math.hypot(n,e),nrm(Math.atan2(e,n)/R)]};
const KOMP=d=>['N','NNØ','NØ','ØNØ','Ø','ØSØ','SØ','SSØ','S','SSV','SV','VSV','V','VNV','NV','NNV'][Math.round(nrm(d)/22.5)%16];
// vejrgitter: 7 laengder (3 grader, 18 grader frem = ca. 16 doegn) x 4 bredder (2 grader) foran baaden
const top=Math.max(21,Math.min(24,Math.ceil(LAT+0.5))),gl=[],go=[];
for(let i=0;i<7;i++)for(let j=0;j<4;j++){gl.push(top-2*j);go.push(Math.max(-62,Math.round(LON)-3*i))}
if(process.argv[2]=='urls'){
console.log('WX  https://api.open-meteo.com/v1/forecast?latitude='+gl.join(',')+'&longitude='+go.join(',')+'&daily=wind_speed_10m_mean,wind_direction_10m_dominant&wind_speed_unit=kn&forecast_days=16&timezone=UTC');
const al=[0,1,2,3].map(i=>{const lo=Math.max(-61,Math.round(LON)-3*i);return[r1(LAT+(GATE[0]-LAT)*(lo-LON)/(GATE[1]-LON)),lo]}),ml=[al[0],[Math.round(al[1][0]-0.3),al[1][1]-1],[Math.round(al[2][0]-0.6),al[2][1]-2]].map(p=>[Math.round(p[0]),Math.max(-61,p[1])]);
console.log('MOD https://api.open-meteo.com/v1/forecast?latitude='+ml.map(p=>p[0]).join(',')+'&longitude='+ml.map(p=>p[1]).join(',')+'&daily=wind_speed_10m_mean,wind_direction_10m_dominant,wind_gusts_10m_max&models=ecmwf_ifs025,gfs_seamless,icon_seamless&wind_speed_unit=kn&forecast_days=8&timezone=UTC');
console.log('HR  https://api.open-meteo.com/v1/forecast?latitude='+al[0][0]+','+r1((al[0][0]+al[1][0])/2)+'&longitude='+r1(LON)+','+r1(LON-1.5)+'&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kn&forecast_days=3&timezone=UTC'); // time for time (foer: hver 6. time)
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
// wx6.json: {t:[6-timers tidspunkter, 7 doegn],p:[[lat,lon,[kn],[grader],[stoed]],...]} 1-graders net. Bruges foer wx.json, saa laenge det raekker.
// cur.json: {d:[datoer],p:[[lat,lon,[km/t pr. doegn],[retning stroemmen loeber MOD]],...]} 0,5-graders net langs ruten, null hvor prognosen slutter.
// ens.json: {t:[datoer],n:51,p:[[lat,lon,[p10 kn],[median kn],[p90 kn],[middelretning],[retningsspredning grader]],...]} ECMWF-ensemble i mod.json's punkter.
const NEW=!process.env.NO_NEW,W6=NEW?rd('wx6.json'):null,T6=W6&&W6.t&&W6.p?W6.t.map(x=>Date.parse(x+':00Z')):[],G6=new Map();if(T6.length)for(const p of W6.p)G6.set(p[0]+'|'+p[1],p);
let USE6=true,USEC=true;function w6At(la,lo,t){if(!USE6||!T6.length||t<T6[0]-3*36e5||t>T6[T6.length-1])return null;const tt=Math.max(t,T6[0]);let i=0;while(i<T6.length-2&&T6[i+1]<tt)i++;const ft=(tt-T6[i])/(T6[i+1]-T6[i]),a0=Math.floor(la),o0=Math.floor(lo),fy=la-a0,fx=lo-o0,o=[0,0,0];let w=0;
 for(const[A,wy]of[[a0,1-fy],[a0+1,fy]])for(const[O,wx_]of[[o0,1-fx],[o0+1,fx]]){const p=G6.get(A+'|'+O),wp=wy*wx_;if(!p||wp<=0)continue;for(const[j,wt]of[[i,1-ft],[i+1,ft]]){const q=p[2][j];if(q==null||!wt)continue;const d=p[3][j]*R,k=wp*wt;o[0]+=-q*Math.sin(d)*k;o[1]+=-q*Math.cos(d)*k;o[2]+=((p[4]&&p[4][j])||0)*k;w+=k}}
 return w>=0.6?[o[0]/w,o[1]/w,o[2]/w]:null}
const ENS=NEW?rd('ens.json'):null;let ROT=0,TC=T0,DROT=null,MODR=null;
function drAt(lo,t){if(!DROT)return 0;const k=Math.floor((t-DROT.t0)/864e5);let b=null,bd=1e9;for(const p of DROT.pts){const d=Math.abs(p[0]-lo);if(d<bd){bd=d;b=p}}const f=b&&k>=0?b[1][k]:null;return f!=null&&isFinite(f)?f:0}
// SCALE={t0,pts:[[lon,[faktor pr. doegn]],...]}: vindstyrken ganges med faktoren fra det naermeste punkt (bruges til ankomstvindue og kurssikkerhed)
function scAt(lo,t){if(!SCALE)return 1;const k=Math.floor((t-SCALE.t0)/864e5);let b=null,bd=1e9;for(const p of SCALE.pts){const d=Math.abs(p[0]-lo);if(d<bd){bd=d;b=p}}const f=b&&k>=0?b[1][k]:null;return f!=null&&isFinite(f)&&f>0?f:1}
const wx=wxr&&wxr.p?wxr.p.map(p=>({latitude:p[0],longitude:p[1],daily:{time:wxr.t,wind_speed_10m_mean:p[2],wind_direction_10m_dominant:p[3]}})):[];
const D0=wx.length?Date.parse(wx[0].daily.time[0]+'T00:00:00Z'):T0,ND=wx.length?wx[0].daily.time.length:0;
const ip=(x,t)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*Math.max(0,(x-a[0])/(b[0]-a[0]))}return t[t.length-1][1]};
// vaegt paa prognosen (resten er normal passatvind). Trappe: 100 % til og med dag 6, 90/85/80/75 % for dag 7-10, ned til 50 % paa dag 16.
// Hvor ECMWF-ensemblet daekker dagen, saenkes vaegten yderligere, naar dets koersler er uenige om retning eller styrke (maalt, ikke skoennet).
function ensW(lo,t){if(typeof ENS=='undefined'||!ENS||!ENS.p)return null;const i=ENS.t.indexOf(new Date(t).toISOString().slice(0,10));if(i<0)return null;let b=null,bd=1e9;for(const p of ENS.p){const d=Math.abs(p[1]-lo);if(d<bd){bd=d;b=p}}if(!b||b[3][i]==null||b[2][i]==null||b[4][i]==null)return null;
 const c=x=>Math.max(0,Math.min(1,x)),rel=(b[4][i]-b[2][i])/Math.max(4,b[3][i]),ds=b[6]&&b[6][i]!=null?b[6][i]:5;return Math.max(0.5,1-0.3*c((ds-5)/25)-0.3*c((rel-0.25)/0.75))}
// PROG: maalt vaegt pr. doegn frem (laer.json 'prog', fra Open-Meteos tidligere prognosekoersler holdt op mod vejret, som det blev). Bruges i stedet for trappen, naar den findes.
function progW(k){try{const P=typeof LAER!='undefined'&&LAER&&LAER.prog;if(!P||!P.ok||!Array.isArray(P.w)||P.w[k]==null||!isFinite(P.w[k]))return null;return Math.max(0.3,Math.min(1,P.w[k]))}catch(e){return null}}
function WF(k,lo,t){if(k<=2)return 1;const m=progW(k);if(k<=5&&m==null)return 1;const st=m!=null?m:k<=9?0.95-(k-5)*0.05:Math.max(0.5,0.75-(k-9)/6*0.25),e=k<=5?null:ensW(lo,t);return e==null?st:Math.min(st,e)}
// klimatologi (januar-passat) naar prognosen ikke raekker
function clim(la,lo){const s=ip(la,[[14,15],[18,15],[20,14],[22,12.5],[24,10.5],[26,8.5]]),d=ip(-lo,[[40,75],[50,82]])*R;return[-s*Math.sin(d),-s*Math.cos(d)]}
// vind som vektor [oest,nord] i knob (retning vinden blaeser MOD)
let PWO=null;const WM=new Map();function wind(la,lo,t){TC=t;const key=Math.round(la*4)*1e7+Math.round((lo+90)*4)*1e4+Math.floor((t-T0)/108e5)+(SCALE?5e12:0),m=WM.get(key);if(m)return m;let r=wind0(Math.round(la*4)/4,Math.round(lo*4)/4,t);{const RR=ROT+(DROT?drAt(lo,t):0);if(RR){const a=RR*R,ca=Math.cos(a),sa=Math.sin(a);r=[r[0]*ca+r[1]*sa,-r[0]*sa+r[1]*ca]}}WM.set(key,r);return r}
function wind0(la,lo,t){const q6=w6At(la,lo,t);if(q6){const f=scAt(lo,t),k6=Math.floor((t-D0)/864e5),m6=PWO&&PWO(k6)!=null?PWO(k6):(k6>=3?progW(k6):null);if(m6!=null&&m6<1){const c6=clim(la,lo);return[q6[0]*f*m6+c6[0]*(1-m6),q6[1]*f*m6+c6[1]*(1-m6)]}return[q6[0]*f,q6[1]*f]}const hq=hrAt(la,lo,t);if(hq)return[hq[0],hq[1]];const c=clim(la,lo);if(!ND)return c;let k=Math.floor((t-D0)/864e5);if(k<0)k=0;
 let wf=k>=ND?0:WF(k,lo,t);if(k>=ND){k=ND-1;wf=0}if(!wf)return c;
 const ds=wx.map(p=>{const d=Math.hypot(p.latitude-la,(p.longitude-lo)*Math.cos(la*R));return[d,p]}).sort((a,b)=>a[0]-b[0]).slice(0,4);
 if(ds[0][0]>4)wf*=Math.max(0,1-(ds[0][0]-4)/3);let u=0,v=0,w=0;
 for(const[d,p]of ds){const q=1/(d*d+0.05),s=p.daily.wind_speed_10m_mean[k],a=p.daily.wind_direction_10m_dominant[k]*R;if(s==null)continue;u+=-s*Math.sin(a)*q;v+=-s*Math.cos(a)*q;w+=q}
 if(!w)return c;const sc=scAt(lo,t);return[u/w*wf*sc+c[0]*(1-wf),v/w*wf*sc+c[1]*(1-wf)]}
// raa prognose uden normalvind (til skemaet) + den vaegt ruteberegningen giver prognosen (wf; resten er normal passatvind)
function windRaw(la,lo,t){la=Math.round(la*4)/4;lo=Math.round(lo*4)/4;const q6=w6At(la,lo,t);if(q6){const f=scAt(lo,t),k6=Math.floor((t-D0)/864e5),m6=PWO&&PWO(k6)!=null?PWO(k6):(k6>=3?progW(k6):null);return{w:[q6[0]*f,q6[1]*f],wf:m6!=null?m6:1,s:Math.hypot(q6[0],q6[1])*f}}const hq=hrAt(la,lo,t);if(hq)return{w:[hq[0],hq[1]],wf:1};if(!ND)return{w:null,wf:0};let k=Math.floor((t-D0)/864e5);if(k<0)k=0;if(k>=ND)return{w:null,wf:0};
 let wf=WF(k,lo,t);const ds=wx.map(p=>{const d=Math.hypot(p.latitude-la,(p.longitude-lo)*Math.cos(la*R));return[d,p]}).sort((a,b)=>a[0]-b[0]).slice(0,4);
 if(ds[0][0]>4)wf*=Math.max(0,1-(ds[0][0]-4)/3);let u=0,v=0,w=0,ss=0;for(const[d,p]of ds){const q=1/(d*d+0.05),s=p.daily.wind_speed_10m_mean[k],a=p.daily.wind_direction_10m_dominant[k]*R;if(s==null)continue;u+=-s*Math.sin(a)*q;v+=-s*Math.cos(a)*q;ss+=s*q;w+=q}
 if(!w||wf<=0)return{w:null,wf:0};const sc=scAt(lo,t);return{w:[u/w*sc,v/w*sc],wf,s:ss/w*sc} /* s: middelstyrke (ikke vektor), saa skiftende retninger ikke ligner vindstille */}
// stroem: maalt/modelleret ved punkter foran baaden, ellers Nordaekvatorialstroem mod vest
const CP=(sj&&sj.cur||[]).filter(p=>p[2]!=null);
// krydssoe: naar doenning og vindsoe begge er over ca. 1 m og kommer fra hver sin retning, er baaden svaer at styre, og roningen giver mindre fremdrift.
// Rofarten ganges med 1-0,35*s, s=0..1 efter den laveste af de to boelgehoejder (1 m -> 0, 2 m -> 1) og vinklen imellem dem (40 grader -> 0, 90 grader -> 1). Vindens skub og stroemmen roeres ikke.
// wav.json: {t:[6-timers tidspunkter],v:[12 variabelnavne],p:[[lat,lon,<12 raekker i v's raekkefoelge>],...]}: samlet soe, doenning 1, doenning 2 og vindsoe (hoejde m, retning den kommer fra, periode s)
const WAV=NEW?rd('wav.json'):null,TW=WAV&&WAV.t&&WAV.p&&WAV.v?WAV.t.map(x=>Date.parse(x+':00Z')):[],WI=n=>TW.length?2+WAV.v.indexOf(n):-1;
function wavAt(la,lo,t){if(!TW.length||t<TW[0]-6*36e5||t>TW[TW.length-1])return null;let b=null,bd=9;for(const p of WAV.p){const d=Math.hypot(p[0]-la,(p[1]-lo)*Math.cos(la*R));if(d<bd){bd=d;b=p}}if(!b||bd>1.6)return null;
 const tt=Math.max(t,TW[0]);let i=0;while(i<TW.length-2&&TW[i+1]<tt)i++;const f=(tt-TW[i])/(TW[i+1]-TW[i]),k=f<0.5?i:i+1,g=n=>{const r=b[WI(n)];if(!r)return null;const a=r[i],c=r[i+1];return a==null?c:c==null?a:a+(c-a)*f},d=n=>{const r=b[WI(n)];return r?(r[k]!=null?r[k]:r[i]):null},S=q=>[g(q+'_height'),d(q+'_direction'),g(q+'_period')];
 return{tot:S('wave'),s1:S('swell_wave'),s2:S('secondary_swell_wave'),ww:S('wind_wave')}}
// krydssoe: rofarten ganges med 1-0,35*s (s=0..1). Vindens skub og stroemmen roeres ikke. Tallene er et skoen.
// Med wav.json: alle par af de tre boelgesystemer; et par taeller efter den laveste af de to hoejder (0,8 m -> 0, 1,6 m -> 1) og vinklen imellem dem (40 grader -> 0, 90 grader -> 1); s = stoerste par + halvdelen af det naeststoerste.
// Uden wav.json: doegnets doenning og vindsoe fra sea.json (1 m -> 0, 2 m -> 1).
const xsw=q=>{const an=z=>Math.abs(((z[1]-q.ww[1]+540)%360)-180),c=[q.s1,q.s2].filter(z=>z[0]!=null&&z[1]!=null&&q.ww[1]!=null&&an(z)>=40).sort((a,b)=>b[0]*Math.min(1,(an(b)-40)/50+0.2)-a[0]*Math.min(1,(an(a)-40)/50+0.2));return c[0]||q.s1};
// laer.json: det, maalingerne har laert om baadtypen. Bruges kun, naar laer.js har godkendt tallene (brug), og de ligger inden for det rimelige.
const LAER=(()=>{try{return JSON.parse(fs.readFileSync('laer.json','utf8'))}catch(e){return null}})(),LB=LAER&&LAER.brug&&LAER.brug.K>=0.03&&LAER.brug.K<=0.10&&LAER.brug.x>=0&&LAER.brug.x<=0.35?LAER.brug:null,XMAX=LB?LB.x:0.35,R26=(()=>{const b=LB&&LAER.fast&&LAER.fast.rofart?LAER.fast.rofart.find(b=>b.m==26):null;return b&&b.n>=20&&b.r>=1.4&&b.r<=2.8?b.r:null})(); // den laerte rofart for Blue Phoenix erstatter den gamle, som var regnet med 35 % krydssoe-tab
let USEX=true;const XD=sj&&sj.sw&&sj.sw.d?sj.sw.d.map(d=>Date.parse(d+'T00:00:00Z')):[],XM=new Map(),cl=x=>Math.max(0,Math.min(1,x)),an2=(a,b)=>Math.abs(((a-b+540)%360)-180);
function xsAt(t,la,lo){if(!USEX)return 1;if(TW.length&&la!=null){const key=Math.round(la*2)+'|'+Math.round(lo*2)+'|'+Math.floor(t/108e5);let v=XM.get(key);if(v===undefined){const w=wavAt(la,lo,t);if(w){const A=[w.ww,w.s1,w.s2].filter(q=>q[0]!=null&&q[1]!=null),P=[];for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++)P.push(cl((Math.min(A[a][0],A[b][0])-0.8)/0.8)*cl((an2(A[a][1],A[b][1])-40)/50));P.sort((x,y)=>y-x);v=Math.round((1-XMAX*Math.min(1,(P[0]||0)+0.5*(P[1]||0)))*100)/100}else v=null;XM.set(key,v)}if(v!=null)return v}
 if(!XD.length)return 1;const w=sj.sw;let i=-1;for(let k=0;k<XD.length;k++)if(t>=XD[k]&&t<XD[k]+864e5)i=k;if(i<0||w.h[i]==null||w.wwh[i]==null||w.dir[i]==null||w.wwd[i]==null)return 1;
 return Math.round((1-0.35*cl(Math.min(w.h[i],w.wwh[i])-1)*cl((an2(w.dir[i],w.wwd[i])-40)/50))*100)/100}
const CJ=NEW?rd('cur.json'):null,CG=new Map(),CD0=CJ&&CJ.d&&CJ.p?Date.parse(CJ.d[0]+'T00:00:00Z'):0;if(CD0)for(const p of CJ.p)CG.set(p[0]+'|'+p[1],p);
const cday=()=>CD0&&USEC?Math.floor(((TC-CD0)/864e5-0.5)*4):0;
// doegnmidler (centreret kl. 12 UTC) interpoleres i tid og bilineaert i sted. null springes over og bliver aldrig til 0. Uden for korridoren og efter prognosens slutning: null -> standardantagelsen i cur()
function curG(la,lo){if(!CD0||!USEC)return null;const x=(TC-CD0)/864e5-0.5,k0=Math.floor(x),ft=x-k0,a0=Math.floor(la*2)/2,o0=Math.floor(lo*2)/2,fy=(la-a0)*2,fx=(lo-o0)*2;let u=0,v=0,w=0;
 for(const[A,wy]of[[a0,1-fy],[a0+0.5,fy]])for(const[O,wx_]of[[o0,1-fx],[o0+0.5,fx]]){const p=CG.get(A+'|'+O);if(!p||wy*wx_<=0)continue;let uu=0,vv=0,ww=0;
  for(const[j,wt]of k0<0?[[0,1]]:[[k0,1-ft],[k0+1,ft]]){const sp=p[2][j],dr=p[3][j];if(sp==null||dr==null||wt<=0)continue;const s_=sp/1.852,a=dr*R;uu+=s_*Math.sin(a)*wt;vv+=s_*Math.cos(a)*wt;ww+=wt}
  if(ww<0.3)continue;const q=wy*wx_;u+=uu/ww*q;v+=vv/ww*q;w+=q}
 return w>=0.5?[u/w,v/w]:null}
function cur(la,lo){const g=curG(la,lo);if(g)return g;const d=[-ip(la,[[20,0.25],[24,0.1]]),0];if(!CP.length||(CD0&&USEC))return d;let u=0,v=0,w=0,dm=9;for(const p of CP){const q=Math.hypot(p[0]-la,(p[1]-lo)*Math.cos(la*R));dm=Math.min(dm,q);const k=1/(q*q+0.05),s=p[2]/1.852,a=p[3]*R;u+=s*Math.sin(a)*k;v+=s*Math.cos(a)*k;w+=k}
 const f=Math.max(0,1-dm/2.5);return[u/w*f+d[0]*(1-f),v/w*f+d[1]*(1-f)]}
// baadmodel: roning r kn gennem vandet (mindre effektiv paa tvaers/imod vinden) + 5 % af vinden + stroem
let Rw=(st.t==fleet.t&&st.r)?st.r:(R26||st.r||2.0),K=+process.env.WK||(LB?LB.K:0.065); // vindens skub: ca. 6-7 % af vindfarten i medvind (Burch/Hanson: 2,5 kn baad goer 3,5 kn i 15 kn medvind)
const SM=new Map();function solve(c,W,la,lo,r=Rw){c=Math.round(c);const sk=c+'|'+Math.round(W[0]*5)+'|'+Math.round(W[1]*5)+'|'+Math.round(la*2)+'|'+Math.round(lo*2)+'|'+cday()+'|'+xsAt(TC,la,lo)+'|'+r+'|'+K+'|'+SS,sm=SM.get(sk);if(sm)return sm;const o=solve0(c,W,la,lo,r);SM.set(sk,o);return o}
function solve0(c,W,la,lo,r){r*=xsAt(TC,la,lo);const ws=Math.hypot(W[0],W[1]),dw=Math.atan2(W[0],W[1]),C=cur(la,lo),px=K*W[0]+C[0],py=K*W[1]+C[1],sc=Math.sin(c*R),cc=Math.cos(c*R);
 let best=-9,bh=c,pc=null,pa=0;for(let h=0;h<=360;h+=SS){const hr=h*R,e=Math.max(0.2,1-0.7*Math.min(1.5,ws/20)*(1-Math.cos(hr-dw))/2),x=r*e*Math.sin(hr)+px,y=r*e*Math.cos(hr)+py,cr=x*cc-y*sc,al=x*sc+y*cc;
  if(pc!==null&&(pc<=0)!=(cr<=0)){const f=pc/(pc-cr),a=pa+(al-pa)*f;if(a>best){best=a;bh=h-SS+SS*f}}pc=cr;pa=al}
 // i frisk vind kan en robaad ikke holde en kurs langt fra vindens retning: over graensen falder fremdriften hurtigt
 if(ws>10&&best>0){const dev=Math.abs(((c-dw/R+540)%360)-180),lim=ip(ws,[[10,60],[15,35],[20,30],[25,28],[30,25]]);if(dev>lim)best*=Math.max(0.15,1-(dev-lim)/60)} // graensen er sat efter RX45-maalingerne 28/12: farten er flad ud til ca. 30 grader fra ret medvind og falder saa ca. 13 % i snit
 return[best,nrm(bh)]}
// efterproevning: hvad baaden faktisk gjorde siden forrige position, mod raadets kurs og modellens fart (med og uden de nye data)
let EST=null;
// genberegning paa samme position (fx naar kun de andre apps er aflaest): behold efterproevningen for denne position
const SAMEFIX=st.t==fleet.t;let ver=(st.ver||[]).filter(v=>SAMEFIX||v[0]!=fleet.t).slice(-60),vnow=SAMEFIX?(ver.find(v=>v[0]==fleet.t)||null):null;
if(st.t&&st.t!=fleet.t&&st.track&&st.track.length){const p=st.track[st.track.length-1],h=(T0-Date.parse(p[2]))/36e5;if(p[2]==st.t&&h>0.5&&h<13){const[d,ac]=leg(p[0],p[1],LAT,LON),av=d/h,ml=(p[0]+LAT)/2,mo=(p[1]+LON)/2,tm=T0-h*18e5,r0=st.r||2.0;
 const pred=(a,b)=>{USE6=a;USEC=b;USEX=a;WM.clear();SM.clear();const v=solve(Math.round(ac),wind(ml,mo,tm),ml,mo,r0)[0];return v>0?r2(v):null};
 const row=av>=0.8,pn=row?pred(true,true):null,po=row?pred(false,false):null;USE6=USEC=USEX=true;WM.clear();SM.clear();
 vnow=[fleet.t,r1(h),Math.round(ac),r2(av),st.exp?st.exp.cog:(st.last?st.last.cog:null),st.exp?st.exp.v:null,pn,po,row&&pn==null?1:0];ver.push(vnow)}}
// kalibrer rofart fra seneste fix
(function(){if(SOG<0.8||st.t==fleet.t)return;const W=wind(LAT,LON,T0),C=cur(LAT,LON),x=SOG*Math.sin(COG*R)-K*W[0]-C[0],y=SOG*Math.cos(COG*R)-K*W[1]-C[1],ws=Math.hypot(W[0],W[1]),th=Math.atan2(x,y)-Math.atan2(W[0],W[1]);
 const e=Math.max(0.2,1-0.7*Math.min(1.5,ws/20)*(1-Math.cos(th))/2),est=Math.hypot(x,y)/e/xsAt(T0-72e5,LAT,LON);EST=est;Rw=Math.min(2.8,Math.max(1.4,(R26||st.r)?0.75*(R26||st.r)+0.25*est:0.5*2+0.5*est))})();
// nordvind/ankomst: gulv og loft de sidste 5 laengdegrader foer Antigua
let north={alert:false,side:'N',fase:0,txt:'For tidligt at vælge side ved Antigua. Bliv nær den direkte linje.'};
// ANKOMST: siden vaelges foerst ved 55 V (6-7 doegn foer maal), hvor prognosen er maalt brugbar. Vind O-ONO (det normale): nord er den sikre side.
// Vind OSO-SO: syd er den sikre side (16,8-17,0 N). Nordvind over 10 kn: oeget buffer mod nord. Skiftet har traeghed (105/95 grader), saa siden ikke flakker.
if(ND&&LON<-49.5){const bad=[];let u=0,v=0,n=0;const kd=Math.min(ND,7);for(let k=0;k<ND;k++){const W=wind(17.3,-60,D0+k*864e5+432e5),s=Math.hypot(W[0],W[1]),f=nrm(Math.atan2(-W[0],-W[1])/R);if(s>=10&&(f<50||f>320))bad.push(wx[0].daily.time[k].slice(5)+' '+KOMP(f)+' '+Math.round(s)+' kn');if(k<kd){const W2=wind(17.3,-58,D0+k*864e5+432e5);u+=W[0]+W2[0];v+=W[1]+W2[1];n+=2}}
 const ms=n?Math.hypot(u,v)/n:0,mf=n?Math.round(nrm(Math.atan2(-u,-v)/R)):null;north.wf=mf;north.ws=r1(ms);
 if(bad.length){north.alert=true;north.side='NN';north.txt='NORDVIND ved Antigua: '+bad.join(', ')+'. Bufferen mod nord er øget – kom ikke under linjen.'}
 else if(LON<=-55){north.fase=1;const prev=st.side==='S';north.side=mf!=null&&ms>=8&&mf<=165&&(mf>=105||(prev&&mf>=95))?'S':'N';
  north.txt=north.side==='S'?'Siden er valgt: SYD. Vinden ved Antigua ventes fra '+KOMP(mf)+' ('+mf+'°, ca. '+Math.round(ms)+' kn) den næste uge. Den presser båden mod nordvest, så højden skal ligge mod syd: sigt efter 16,8–17,0° N ved 58° V, men ikke lavere.':'Siden er valgt: NORD. Vinden ved Antigua ventes fra '+KOMP(mf)+' ('+mf+'°, ca. '+Math.round(ms)+' kn) den næste uge. Den presser båden mod sydvest, så højden skal ligge mod nord: sigt efter 17,2–17,5° N ved 58° V.'}
 else north.txt='Ingen nordvind over 10 kn i prognosen ved Antigua de næste '+ND+' dage. Siden vælges ved 55° V; bliv nær den direkte linje indtil da.'}
const SL=north.side==='NN'?0.16:0.10;
// gulv og loft de sidste 5 laengdegrader (x = grader oest for 61,5 V). Syd-siden: gulv 16,8 og et lavt loft, saa ruten ikke ender nord for maalet.
const FLO=x=>north.side==='S'?16.8:17+SL*x,CEI0=x=>17.15+0.35*x,CEIS=x=>17.05+0.5*Math.max(0,x-3.5),SOK=north.side==='S'&&(LON+61.5>5||LAT<=CEIS(LON+61.5)),CEI=x=>SOK?CEIS(x):CEI0(x);
if(north.side==='S'&&!SOK)north.txt+=' I ligger nord for den ønskede linje: fald ned mod 17,0° N, mens vinden tillader det.';
const ok=(la,lo,strict)=>{if(la<15.5||la>27)return false;const x=lo+61.5;if(x>5)return true;return(!strict||la>=FLO(x))&&la<=CEI(x)};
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
function legH(la,lo,c,h0,H){for(let h=h0;h<h0+H;h+=3){const v=Math.max(0.3,solve(c,wind(la,lo,T0+h*36e5),la,lo)[0]);la+=v*3*Math.cos(c*R)/60;lo+=v*3*Math.sin(c*R)/60/Math.cos(la*R)}return[la,lo]}
// fire straek a 6 timer (vinddata kommer hver 6. time), derefter bedste rute
function seq(cs){let p=[LAT,LON];cs.forEach((c,i)=>{p=legH(p[0],p[1],c,i*6,6)});SS=9;const rt=route(p[0],p[1],T0+864e5)||route(p[0],p[1],T0+864e5,false);SS=3;return rt?24+rt[rt.length-1][2]:null}
function pair(c1,c2,full){const a=leg12(LAT,LON,c1,0),b=leg12(a[0],a[1],c2,12);SS=full?3:9;const rt=route(b[0],b[1],T0+864e5)||route(b[0],b[1],T0+864e5,false);SS=3;return rt?{c1,c2,a,b,t:24+rt[rt.length-1][2],rt}:null}
// roligste kurs i krydssoe (vindsoeen skraat agterfra), ellers null
function seaC(t){const q=wavAt(LAT,LON,t);if(q&&q.s1[0]!=null&&q.ww[0]!=null){if(xsAt(t,LAT,LON)>0.88)return null;const z=xsw(q);return Math.round(nrm(Math.atan2(2*Math.sin(q.ww[1]*R)+Math.sin(z[1]*R),2*Math.cos(q.ww[1]*R)+Math.cos(z[1]*R))/R+180))}const w=sj&&sj.sw;if(!w||!w.d)return null;const i=w.d.indexOf(new Date(t).toISOString().slice(0,10));if(i<0||w.h[i]==null||w.wwh[i]==null||w.dir[i]==null||w.wwd[i]==null)return null;const an=Math.abs(((w.dir[i]-w.wwd[i]+540)%360)-180);if(!(w.h[i]>=1.4&&w.wwh[i]>=1.4&&an>=55))return null;return Math.round(nrm(Math.atan2(2*Math.sin(w.wwd[i]*R)+Math.sin(w.dir[i]*R),2*Math.cos(w.wwd[i]*R)+Math.cos(w.dir[i]*R))/R+180))}
let legs6=null,ownC=null,extC={},effort=null,band=null,band2=null,hold=null,pick=null,sens=null,imp=null,stab=null,conf=null,fine=null,seaAdj=null,cP=null,turnS=null;const PV=st.last&&(st.last.model!=null||st.last.cog!=null)?(st.last.model!=null?st.last.model:st.last.cog):null,PVS=st.last&&st.last.cog!=null?st.last.cog:null,DB=leg(LAT,LON,GATE[0],GATE[1])[1];const C0=Math.round(COG);
if(DTF>150){const CS=[228,240,252,264,276,288],P=[];for(const c1 of CS)for(const c2 of CS){const p=pair(c1,c2);if(p)P.push(p)}
 if(SOG>=0.8&&C0>=200&&C0<=310&&!CS.includes(C0))for(const c2 of CS.concat([C0])){const p=pair(C0,c2);if(p)P.push(p)}
 if(PV!=null&&PV!=C0&&!CS.includes(PV))for(const c2 of CS.concat([PV])){const p=pair(PV,c2);if(p)P.push(p)}
 if(P.length){const best=Math.min(...P.map(p=>p.t)),m1=c=>Math.min(...P.filter(p=>p.c1==c).map(p=>p.t)),c1s=[...new Set(P.map(p=>p.c1))].sort((x,y)=>x-y),inb=c1s.filter(c=>m1(c)<=best+2);
  const own=c1s.includes(C0)&&P.some(p=>p.c1==C0)?m1(C0):null;if(own!==null)hold=r1(Math.max(0,own-best));
  const K0=K,wr={};c1s.forEach(c=>wr[c]=m1(c)-best);
  // scenarier: vindens skub (5 og 9 %), ensemblets svage/staerke vind (p10/p90), vinden drejet +/- ensemblets spredning, GFS- og ICON-styrke. Samme kurser sejles i hvert scenarie.
  const eT0=ENS&&ENS.p&&ENS.p.length?Date.parse(ENS.t[0]+'T00:00:00Z'):0,eS=j=>({t0:eT0,pts:ENS.p.map(p=>[p[1],p[j].map((v,k)=>v!=null&&p[3][k]?v/p[3][k]:null)])}),mS=j=>({t0:Date.parse(mod.t[0]+'T00:00:00Z'),pts:mod.p.map(p=>[p[1],p[j].map((v,k)=>v!=null&&p[2][k]?v/p[2][k]:null)])});
  const k0e=eT0?Math.max(0,Math.min(ENS.t.length-1,Math.floor((T0+432e5-eT0)/864e5))):0,e0=eT0?ENS.p[0]:null,sp=e0?Math.max(3,e0[6][k0e]||0,e0[6][Math.min(ENS.t.length-1,k0e+1)]||0):0;
  const SCN=[],scn=(nm,grp,f)=>{f();WM.clear();const mk={};for(const c of c1s){const p=pair(c,264);if(p)mk[c]=p.t}K=K0;SCALE=null;ROT=0;WM.clear();if(Object.keys(mk).length)SCN.push([nm,grp,mk])};
  scn('basis','b',()=>{});scn('vindskub 5 %','k',()=>{K=0.05});scn('vindskub 9 %','k',()=>{K=0.09});
  if(eT0){scn('svag vind (p10)','e',()=>{SCALE=eS(2)});scn('stærk vind (p90)','e',()=>{SCALE=eS(4)});scn('vind drejet med uret','e',()=>{ROT=sp});scn('vind drejet mod uret','e',()=>{ROT=-sp})}
  if(mod){scn('GFS-styrke','m',()=>{SCALE=mS(4)});scn('ICON-styrke','m',()=>{SCALE=mS(6)})}
  // rute pr. vejrmodel: styrke og retning fra hver model (mod.json, 3 punkter, 8 doegn) lagt oven paa appens vind; derefter appens vind uaendret.
  if(mod){try{const mt0=Date.parse(mod.t[0]+'T00:00:00Z'),base=mod.p.map(p=>mod.t.map((_,k)=>{const w=windRaw(p[0],p[1],mt0+k*864e5+432e5).w;return[Math.hypot(w[0],w[1]),nrm(Math.atan2(-w[0],-w[1])/R)]})),CSM=[];for(let c=240;c<=288;c+=4)CSM.push(c);
   const runM=(nm,j)=>{if(j){SCALE={t0:mt0,pts:mod.p.map((p,i)=>[p[1],p[j].map((v,k)=>v!=null&&base[i][k][0]>1?Math.max(0.5,Math.min(2,v/base[i][k][0])):null)])};DROT={t0:mt0,pts:mod.p.map((p,i)=>[p[1],p[j+1].map((d,k)=>d!=null?((d-base[i][k][1]+540)%360)-180:null)])}}WM.clear();const mk={};for(const c of CSM){const p=pair(c,264);if(p)mk[c]=r1(p.t)}SCALE=null;DROT=null;WM.clear();const cs=Object.keys(mk).map(Number);if(!cs.length)return null;const bt=Math.min(...cs.map(c=>mk[c])),bc=cs.find(c=>mk[c]==bt),ok=cs.filter(c=>mk[c]<=bt+1);return{m:nm,best:bc,lo:Math.min(...ok),hi:Math.max(...ok),t:bt,mk,w:j?[0,1,2].map(k=>mod.p[0][j][k]!=null?[Math.round(mod.p[0][j][k]),Math.round(mod.p[0][j+1][k])]:null):[0,1,2].map(k=>[Math.round(base[0][k][0]),Math.round(base[0][k][1])])}};
   MODR={d:mod.t.slice(0,3),n:mod.t.length,r:[runM('Appens blanding',0),runM('ECMWF',2),runM('GFS',4),runM('ICON',6)].filter(Boolean)}}catch(e){MODR=null;SCALE=null;DROT=null;WM.clear()}}
  for(const[,,mk]of SCN){const bk=Math.min(...Object.values(mk));for(const c of c1s)if(mk[c]!=null)wr[c]=Math.max(wr[c],mk[c]-bk)}
  const wmin=Math.min(...c1s.map(c=>wr[c])),S1=c1s.filter(c=>wr[c]<=wmin+0.5),cB=S1.reduce((p,c)=>Math.abs(c-DB)<Math.abs(p-DB)?c:p);
  // stabilitet: skift kun fra forrige raad, naar den forventede gevinst er stoerre end usikkerheden (halvdelen af spaendet mellem scenarierne, mindst 1 time)
  let c1=cB;if(PV!=null&&c1s.includes(PV)){if(PV==cB)stab={prev:PV,best:cB,keep:true,same:true};else{const g=SCN.filter(x=>x[2][PV]!=null&&x[2][cB]!=null).map(x=>x[2][PV]-x[2][cB]);if(g.length){const G=g.reduce((a,b)=>a+b)/g.length,U=Math.max(1,(Math.max(...g)-Math.min(...g))/2),keep=G<=U;stab={prev:PV,best:cB,gain:r1(G),unc:r1(U),keep,n:g.length};if(keep)c1=PV}}}
  {const E=SCN.filter(x=>x[1]=='e'&&x[2][c1]!=null).map(x=>{const b=Math.min(...Object.values(x[2]));return[x[0],+Object.keys(x[2]).find(c=>x[2][c]==b),r1(x[2][c1]-b)]});if(E.length){const loss=Math.max(...E.map(v=>v[2]));conf={lab:loss<=1?'høj':loss<=3?'middel':'lav',loss:r1(loss),spread:Math.round(sp),v:E,alt:[...new Set(E.filter(v=>v[2]>1).map(v=>v[1]))],p:[e0[2][k0e],e0[3][k0e],e0[4][k0e]],n:ENS.n||null}}}
  const row=P.filter(p=>p.c1==c1),bt=Math.min(...row.map(p=>p.t));let same=row.find(p=>p.c2==c1)||pair(c1,c1);
  const p2=same&&same.t<=bt+1?same:row.filter(p=>p.t<=bt+1).reduce((p,x)=>Math.abs(x.c2-DB)<Math.abs(p.c2-DB)?x:p),in2=row.filter(p=>p.t<=bt+2).map(p=>p.c2);
  const t24=c=>{const p=P.find(p=>p.c1==c&&p.c2==c)||(c==c1?same:null);return p?r1(Math.max(0,p.t-best)):null};sens=c1s.map(c=>[c,r1(Math.max(0,m1(c)-best)),t24(c),r1(Math.max(0,wr[c]))]);
  const near=sens.filter(x=>Math.abs(x[0]-c1)>=8&&Math.abs(x[0]-c1)<=26),base=m1(c1)-best,dv=near.length?Math.max(...near.map(x=>x[1]))-base:0,dv24=near.length?Math.max(...near.map(x=>x[2]==null?0:x[2]))-(t24(c1)||0):0;
  imp={lab:dv24<2?'lav':dv24<6?'middel':'høj',h12:r1(Math.max(0,dv)),h24:r1(Math.max(0,dv24))};
  // finere trin (4 grader) omkring den valgte kurs, og i krydssoe: traek kursen mod den roligste kurs, naar det koster hoejst 2 timer
  cP=c1;{const c2f=p2.c2==c1?null:p2.c2,tf=c=>{const p=pair(c,c2f==null?c:c2f);return p?p.t:null},F={};for(const c of[c1-8,c1-4,c1,c1+4,c1+8]){const t=tf(c);if(t!=null)F[c]=t}
   const SC=seaC(T0+432e5);if(SC!=null&&Math.abs(SC-c1)<=16&&F[SC]==null){const t=tf(SC);if(t!=null)F[SC]=t}
   const ks=Object.keys(F).map(Number);if(ks.length&&F[c1]!=null){const fb=Math.min(...ks.map(c=>F[c])),cF=ks.reduce((p,c)=>F[c]<F[p]?c:p);if(F[c1]-fb>(PV===c1?1:0.5))cP=cF;
    if(SC!=null&&F[SC]!=null&&F[SC]-fb<=2&&SC!=cP){seaAdj={from:cP,to:SC,cost:r1(Math.max(0,F[SC]-fb))};cP=SC}
    const inn=ks.filter(c=>F[c]-fb<=1.5).concat([cP]);band=[Math.min(...inn),Math.max(...inn)];fine=ks.sort((x,y)=>x-y).map(c=>[c,r1(F[c]-fb)]);
    // pris for at holde 12 grader sydligere de foerste 12 timer
    const ps=pair(cP-12,c2f==null?cP:c2f),p0=pair(cP,c2f==null?cP:c2f);if(ps&&p0)turnS=r1(Math.max(0,ps.t-p0.t))}
   else band=[Math.min(c1,...inb),Math.max(c1,...inb)];
   band2=[Math.min(p2.c2,...in2),Math.max(p2.c2,...in2)];const c2e=p2.c2==c1?cP:p2.c2;pick=pair(cP,c2e,true)||p2;
   // straek a 6 timer: foerste straek er raadet; de tre naeste maa afvige i trin a 4 grader. Bruges kun, naar gevinsten er mindst 1 time.
   {let L=[cP,cP,c2e,c2e];const t0=seq(L);if(t0!=null){let tb=t0;for(let ps=0;ps<2;ps++)for(let i=1;i<4;i++){let bc=L[i];for(const d of[-8,-4,4,8]){const c=L[i]+d;if(c<200||c>310)continue;const M=L.slice();M[i]=c;const t=seq(M);if(t!=null&&t<tb-0.3){tb=t;bc=c}}L[i]=bc}
    const g=r1(Math.max(0,t0-tb)),use=g>=1,F=use?L:[cP,cP,c2e,c2e];legs6={gain:g,use,legs:F.map((c,i)=>({fra:new Date(T0+i*216e5).toISOString(),til:new Date(T0+(i+1)*216e5).toISOString(),cog:c}))}}}
   // prisen for at fortsaette baadens nuvaerende GPS-kurs i 12 og 24 timer
   if(SOG>=0.8&&C0>=200&&C0<=310){const p0=pair(cP,c2e),a=pair(C0,c2e),b=pair(C0,C0);if(p0&&a&&b)ownC={cog:C0,h12:r1(Math.max(0,a.t-p0.t)),h24:r1(Math.max(0,b.t-p0.t))}}else ownC={stop:true,sog:SOG}
   // kurs efter indsats: besaetningen kan ikke altid ro for fuld kraft. For hvert niveau findes den kurs, der giver hurtigst ankomst,
   // naar indsatsen holdes i 24 timer og der derefter ros normalt. 'en' (0,7) er en antagelse: halv kraft giver ca. 70-80 % af farten gennem vandet.
   {const d0=leg(LAT,LON,FIN[0],FIN[1])[0],lv=[['to',1],['en',0.7]];if(EST!=null&&SOG>=0.8)lv.push(['nu',Math.round(Math.max(0.3,Math.min(1.2,EST/(R26||Rw)))*100)/100]);
    const sim=(c,f)=>{let la=LAT,lo=LON;for(let h=0;h<24;h+=3){const v=solve(c,wind(la,lo,T0+h*36e5),la,lo,Rw*f)[0];if(!(v>0.3))return null;la+=v*3*Math.cos(c*R)/60;lo+=v*3*Math.sin(c*R)/60/Math.cos(la*R)}SS=9;const rt=route(la,lo,T0+864e5)||route(la,lo,T0+864e5,false);SS=3;return rt?{cog:c,t:24+rt[rt.length-1][2],run:Math.round(d0-leg(la,lo,FIN[0],FIN[1])[0]),lat:r1(la)}:null};
    const rows=lv.map(([k,f])=>{let b=null,south=null;for(let c=240;c<=300;c+=4){const o=sim(c,f);if(!o)continue;if(south==null)south=c;if(!b||o.t<b.t-0.05)b=o}const hd=sim(cP,f);return b?{k,f,cog:b.cog,run:b.run,lat:b.lat,t:b.t,south,hold:hd?r1(Math.max(0,hd.t-b.t)):null}:{k,f,cog:null}});
    const t0=rows[0]&&rows[0].t;effort={r:r2(Rw),cP,est:EST==null?null:r2(EST),rows:rows.map(x=>x.cog==null?x:{k:x.k,f:x.f,cog:x.cog,run:x.run,lat:x.lat,south:x.south,hold:x.hold,dt:t0==null?null:r1(x.t-t0)})}}
   // andre apps' raad (ext.json, aflaest af koerslen): hvad koster deres kurs i denne motor, holdt i 12 og 24 timer
   {const E=rd('ext.json'),p0=pair(cP,c2e);if(E&&p0)for(const k of Object.keys(E)){const x=E[k];if(!x||!(x.cog>=200&&x.cog<=310))continue;const c=Math.round(x.cog),a=pair(c,c2e),b=pair(c,c);extC[k]={h12:a?r1(Math.max(0,a.t-p0.t)):null,h24:b?r1(Math.max(0,b.t-p0.t)):null}}}}
  opt=[[r2(LAT),r2(LON),0],[r2(pick.a[0]),r2(pick.a[1]),12]].concat(pick.rt.map(p=>[p[0],p[1],r1(p[2]+24)]))}}
const ETA=opt[opt.length-1][2],w12=at(opt,12),w24=at(opt,24),w72=at(opt,72),d24=leg(LAT,LON,w12[0],w12[1])[0]+leg(w12[0],w12[1],w24[0],w24[1])[0],c24=pick?pick.c1:leg(LAT,LON,w24[0],w24[1])[1],c2=pick&&pick.c2!=pick.c1?pick.c2:null,p6=at(opt,6),p18=at(opt,18),Wn=wind(p6[0],p6[1],T0+6*36e5),REALO=(()=>{const mc=Math.round(c24),ws=Math.hypot(Wn[0],Wn[1]),dw=Math.round(nrm(Math.atan2(Wn[0],Wn[1])/R)),M=LAER&&LAER.med,b26=M&&M.b26&&M.b26.n>=20&&M.b26.v>=0&&M.b26.v<=0.9?M.b26.v:null,ba=M&&M.alle&&M.alle.v>=0&&M.alle.v<=0.9?M.alle.v:null,beta=b26!=null?b26:ba!=null?ba:0.35,src=b26!=null?'Blue Phoenix':ba!=null?'RX45-bådene':'Blue Phoenix (målt 28/12)',sd=((dw-mc+540)%360)-180,pull=!pick||ws<10?0:Math.round(Math.max(-15,Math.min(15,beta*sd))),cog=Math.round(nrm(mc+pull));let h24=null;if(pick&&pull){const a=pair(cog,cog),b=pair(mc,mc);if(a&&b)h24=r1(Math.max(0,a.t-b.t))}return{cog,model:mc,pull,beta:r2(beta),src,dw,ws:r1(ws),h24}})(),REAL=REALO.model,[v24,h24]=solve(c24,Wn,p6[0],p6[1]),h2=c2?Math.round(solve(c2,wind(p18[0],p18[1],T0+18*36e5),p18[0],p18[1])[1]):null;
const direct=sim(LAT,LON,[GATE,FIN],T0),south=sim(LAT,LON,[[19.5,-35],[18.2,-50],[17.5,-56.5],GATE,FIN].filter(w=>w[1]<LON-2),T0);
// dag-for-dag langs den anbefalede rute
const days=[];for(let d=0;d<Math.min(14,Math.ceil(ETA/24));d++){const p=at(opt,d*24),q=at(opt,Math.min(ETA,d*24+24)),m=at(opt,d*24+12),A=wind(m[0],m[1],T0+(d*24+6)*36e5),B=wind(m[0],m[1],T0+(d*24+18)*36e5),Wr=[(A[0]+B[0])/2,(A[1]+B[1])/2],RA=windRaw(m[0],m[1],T0+(d*24+6)*36e5),RB=windRaw(m[0],m[1],T0+(d*24+18)*36e5),RW=[RA.w,RB.w].filter(Boolean),hasRaw=RW.length>0,W=hasRaw?[RW.reduce((q,w)=>q+w[0],0)/RW.length,RW.reduce((q,w)=>q+w[1],0)/RW.length]:Wr,mix=Math.round((RA.wf+RB.wf)/2*100);days.push({mix,far:hasRaw?null:1,rws:Math.round(Math.hypot(Wr[0],Wr[1])),rwd:Math.round(nrm(Math.atan2(-Wr[0],-Wr[1])/R)),k:new Date(T0+(d*24+12)*36e5-6e4).toISOString().slice(0,10),n:d,d:new Date(T0+d*864e5).toISOString().slice(5,10),la:r2(p[0]),lo:r2(p[1]),ws:Math.round(hasRaw?[RA,RB].filter(o=>o.w).reduce((q,o)=>q+(o.s!=null?o.s:Math.hypot(o.w[0],o.w[1])),0)/RW.length:Math.hypot(W[0],W[1])),wd:Math.round(nrm(Math.atan2(-W[0],-W[1])/R)),run:Math.round(leg(p[0],p[1],q[0],q[1])[0]),cog:Math.round(leg(p[0],p[1],q[0],q[1])[1])})}
const seW=(()=>{const hit=days.filter(x=>x.n>=5&&x.mix>0&&x.ws>=6&&x.wd>=110&&x.wd<=250);if(!hit.length)return null;const dm=k=>(+k.slice(8))+'/'+(+k.slice(5,7)),a=hit[0].k,b=hit[hit.length-1].k,lab=w=>w<124?'ØSØ':w<146?'SØ':w<169?'SSØ':w<191?'S':w<214?'SSV':'SV',l0=lab(Math.min(...hit.map(x=>x.wd))),l1=lab(Math.max(...hit.map(x=>x.wd))),sv=hit.filter(x=>x.ws<=9),lo=sv.length?Math.min(...sv.map(x=>x.ws)):null;
 return{fra:a,til:b,txt:'Prognosen antyder vind fra '+(l0==l1?l0:l0+' til '+l1)+' omkring '+(a==b?dm(a):(a.slice(5,7)==b.slice(5,7)?(+a.slice(8))+'.–'+dm(b):dm(a)+'–'+dm(b)))+(lo!=null?', svagest '+lo+' kn omkring '+dm(sv.reduce((m,x)=>x.ws<m.ws?x:m).k):'')+'; usikkert så langt ude, men hold øje. Vind fra den kant presser båden mod nord.'}})();if(seW)warn.push(seW.txt);
days.forEach(x=>{const ang=Math.abs(((x.wd+180-x.cog+540)%360)-180),u=x.n>=6?' Usikkert så langt ude'+(x.mix!=null&&x.mix<100?' (prognosen vægter '+x.mix+' %)':'')+'.':'';if(x.ws>=10&&ang>110)warn.push(dn(x)+': modvind '+KOMP(x.wd)+' '+x.ws+' kn på ruten. '+(u?'Kan give lav fart.'+u:'Forvent lav fart, hav paraankeret klar.'));if(x.ws>=24)warn.push(dn(x)+': hård vind '+x.ws+' kn (middel). '+(u?u.trim():'Surf-forhold, sikr alt på dæk.'));if(x.ws<=5)warn.push(dn(x)+': næsten vindstille ('+x.ws+' kn). Ren rofart.'+u)});
// doenning, vindstoed og modellernes enighed pr. doegn
const adiff=(a,b)=>Math.abs(((a-b+540)%360)-180),sw=(()=>{if(!TW.length)return sj&&sj.sw;const o={d:[],h:[],dir:[],per:[],wwh:[],wwd:[]};for(const x of days){const q=(()=>{let m=null;for(const h of[12,0,6,18,24]){const pp=at(opt,Math.min(ETA,x.n*24+h)),c=wavAt(pp[0],pp[1],T0+(x.n*24+h)*36e5);if(!c||c.s1[0]==null||c.ww[0]==null)continue;if(!m||(c.tot[0]||0)>(m.tot[0]||0)){m=c;x.th=h}}return m})();if(!q)continue; /* doegnets hoejeste soe (proever hver 6. time), ikke kun midten af doegnet */const z=xsw(q),y=z===q.s1?q.s2:q.s1;o.d.push(x.k);o.h.push(r2(z[0]));o.dir.push(z[1]);o.per.push(r1(z[2]));o.wwh.push(r2(q.ww[0]));o.wwd.push(q.ww[1]);if(y[0]!=null&&y[0]>=0.3)x.s2=[r2(y[0]),y[1],r1(y[2])];x.tot=q.tot[0]!=null?r1(q.tot[0]):null}
 const b=sj&&sj.sw;if(b)for(let i=0;i<b.d.length;i++)if(!o.d.includes(b.d[i])){o.d.push(b.d[i]);o.h.push(b.h[i]);o.dir.push(b.dir[i]);o.per.push(b.per[i]);o.wwh.push(b.wwh[i]);o.wwd.push(b.wwd[i])}return o})();
days.forEach(x=>{if(sw){const i=sw.d.indexOf(x.k);if(i>=0&&sw.h[i]!=null){const rel=nrm(sw.dir[i]-x.cog),side=adiff(sw.dir[i],x.cog)<45?'forfra':adiff(sw.dir[i],x.cog)>135?'agterind':rel<180?'styrbord':'bagbord';
  x.sw=[sw.h[i],sw.dir[i],sw.per[i],side];x.ww=[sw.wwh[i],sw.wwd[i]];if(sw.h[i]>=1.4&&sw.wwh[i]>=1.4&&adiff(sw.dir[i],sw.wwd[i])>=55){x.cross=1;x.sc=Math.round(nrm(Math.atan2(2*Math.sin(sw.wwd[i]*R)+Math.sin(sw.dir[i]*R),2*Math.cos(sw.wwd[i]*R)+Math.cos(sw.dir[i]*R))/R+180));warn.push(dn(x)+': krydssø. Dønning '+sw.h[i].toFixed(1).replace('.',',')+' m fra '+KOMP(sw.dir[i])+' mod vindsø '+sw.wwh[i].toFixed(1).replace('.',',')+' m fra '+KOMP(sw.wwd[i])+'. Roligste kurs ca. '+x.sc+'° med vindsøen skråt agterfra'+(adiff(x.sc,x.cog)<=15?'; det passer med ruten ('+x.cog+'°).':'; ruten går '+x.cog+'°, så drej af efter søen.'))}
  else if(sw.h[i]>=2.5&&side=='forfra')warn.push(dn(x)+': dønning '+sw.h[i].toFixed(1).replace('.',',')+' m forfra, bremser.')}}
 if(mod){const i=mod.t.indexOf(x.k),p=mod.p[Math.min(mod.p.length-1,Math.floor(x.n/3))];if(i>=0&&p){const S=[p[2][i],p[4][i],p[6][i]],Dr=[p[3][i],p[5][i],p[7][i]],s=S.filter(v=>v!=null),dr=Dr.filter(v=>v!=null);x.gust=p[8]?p[8][i]:null;
  if(s.length>1){const sp=Math.max(...s)-Math.min(...s);let ds=0;for(const a of dr)for(const b of dr)ds=Math.max(ds,adiff(a,b));x.m={s:S,sp:r1(sp),ds:Math.round(ds),lab:sp<=4&&ds<=25?'enige':sp<=8&&ds<=45?'delvist':'uenige'};if(x.gust>=32)warn.push(dn(x)+': vindstød op til '+Math.round(x.gust)+' kn.')}}}});
// ankomstspaend: samme rute sejlet med GFS- og ICON-vindstyrke
let range=null,rsrc=null;{const wps=opt.slice(1).map(p=>[p[0],p[1]]),run=()=>sim(LAT,LON,wps,T0).t,sets=[];
 if(ENS&&ENS.p&&ENS.p.length){rsrc='ens';for(const j of[2,4])sets.push({t0:Date.parse(ENS.t[0]+'T00:00:00Z'),pts:ENS.p.map(p=>[p[1],p[j].map((v,k)=>v!=null&&p[3][k]?v/p[3][k]:null)])})}
 else if(mod){rsrc='mod';for(const j of[4,6])sets.push({t0:Date.parse(mod.t[0]+'T00:00:00Z'),pts:mod.p.map(p=>[p[1],p[j].map((v,k)=>v!=null&&p[2][k]?v/p[2][k]:null)])})}
 if(sets.length){WM.clear();const base=run(),ts=[0];for(const S of sets){SCALE=S;WM.clear();ts.push(run()-base)}SCALE=null;WM.clear();range=[r1(ETA+Math.min(...ts)),r1(ETA+Math.max(...ts))]}}
if(ENS&&ENS.p)days.forEach(x=>{const i=ENS.t.indexOf(x.k);if(i<0)return;let b=null,bd=1e9;for(const p of ENS.p){const d=Math.abs(p[1]-x.lo);if(d<bd){bd=d;b=p}}if(b&&b[3][i]!=null)x.e=[b[2][i],b[3][i],b[4][i],b[6][i]]});
days.forEach(x=>{x.xs=xsAt(T0+(x.n*24+12)*36e5,x.la,x.lo)});
// vurdering af de naeste 72 timer i tekst, et afsnit pr. doegn regnet fra seneste position
const t72=(()=>{const kom=v=>String(v).replace('.',','),UG=['søn','man','tirs','ons','tors','fre','lør'],lt=t=>{const d=new Date(t+36e5);return UG[d.getUTCDay()]+' '+d.getUTCDate()+'/'+(d.getUTCMonth()+1)+' kl. '+String(d.getUTCHours()).padStart(2,'0')},pos=p=>kom(Math.abs(p[0]).toFixed(1))+'° N '+kom(Math.abs(p[1]).toFixed(1))+'° V';
 const gust=(la,lo,t)=>{const a=w6At(la,lo,t);if(a&&a[2])return a[2];const b=hrAt(la,lo,t);return b&&b[2]?b[2]:null},B=[];
 // kraefter: hvad giver fuld kraft, let roning (halv kraft) og ingen roning i hvert doegn, og hvor meget saetter vinden baaden til siden
 const eff=d=>{const x=days[d],h0=d*24,h1=Math.min(ETA,h0+24),cg=d==0?Math.round(c24):x.cog,cr=cg*R;let F=0,L=0,LS=0,da=0,dx=0,wa=0,wx_=0,n=0,nl=0;
  for(let h=h0+3;h<h1;h+=6){const p=at(opt,h),W=wind(p[0],p[1],T0+h*36e5),f=solve(cg,W,p[0],p[1],Rw)[0],C=cur(p[0],p[1]),D=[K*W[0]+C[0],K*W[1]+C[1]],a_=D[0]*Math.sin(cr)+D[1]*Math.cos(cr),x_=D[0]*Math.cos(cr)-D[1]*Math.sin(cr),sg=x_>=0?1:-1;
   // let roning (halv kraft): den kurs taettest paa den anbefalede, som kan holdes, og fremdriften i den anbefalede kurs' retning
   for(let X=0;X<=70;X+=5){wind(p[0],p[1],T0+h*36e5);const v=solve(cg+sg*X,W,p[0],p[1],Rw*0.5)[0];if(v>0.2){L+=v*Math.cos(X*R);LS+=X;nl++;break}}
   F+=Math.max(0,f);da+=a_;dx+=x_;wa+=W[0]*Math.sin(cr)+W[1]*Math.cos(cr);wx_+=W[0]*Math.cos(cr)-W[1]*Math.sin(cr);n++}
  if(!n||F<=0)return null;const k=x.run/(F/n*24),dsp=Math.hypot(da,dx)/n,side=Math.atan2(dx,da)/R,nn=Math.cos((cg+90)*R)*dx,light=nl==n?Math.round(L/n*24*k):null; // nn>0: sat mod nord
  return{full:x.run,light,lset:nl==n?Math.round(LS/n):null,gain:light==null?null:Math.max(0,x.run-light),drift:Math.round(dsp*24),set:Math.round(Math.abs(side)),north:nn>0,cog:cg,dc:Math.round(nrm(cg+side)),wf:Math.round(nrm(cg+Math.atan2(wx_,wa)/R+180)),sgn:side>=0?1:-1,ang:Math.round(Math.abs(Math.atan2(wx_,wa)/R)),wn:Math.cos((cg+90)*R)*wx_>0}},
  EF=[0,1,2].map(d=>d<days.length?eff(d):null),HX=[0,1,2].map(d=>d<days.length&&!!(days[d].cross||days[d].xs<=0.88)),lastH=HX.lastIndexOf(true),endH=lastH>=0&&lastH<Math.min(3,days.length)-1?lt(T0+(lastH+1)*24*36e5):null;
 for(let d=0;d<3&&d<days.length;d++){const x=days[d],h0=d*24,h1=Math.min(ETA,h0+24),p1=at(opt,h1),m=at(opt,h0+12);let gm=0,smin=99,smax=0;const dirs=[];
  for(let h=h0;h<=h1;h+=3){const p=at(opt,h),W=wind(p[0],p[1],T0+h*36e5),sp=Math.hypot(W[0],W[1]),g=gust(p[0],p[1],T0+h*36e5);smin=Math.min(smin,sp);smax=Math.max(smax,sp);dirs.push(nrm(Math.atan2(-W[0],-W[1])/R));if(g)gm=Math.max(gm,g)}
  if(!gm&&x.gust)gm=x.gust;const W=wind(m[0],m[1],T0+(h0+12)*36e5),C=cur(m[0],m[1]),cv=Math.hypot(C[0],C[1]),cd=nrm(Math.atan2(C[0],C[1])/R);
  const cg=d==0?Math.round(c24):x.cog,hd=d==0?Math.round(h24):Math.round(solve(cg,W,m[0],m[1])[1]),k1=KOMP(dirs[0]),k2=KOMP(dirs[dirs.length-1]),o={fra:lt(T0+h0*36e5),til:lt(T0+h1*36e5),cog:cg,run:x.run,gust:gm?Math.round(gm):null,cross:!!(x.cross||x.xs<=0.88),xs:x.xs,L:[]},XX=o.cross;
  o.L.push('Vind: '+k1+' '+Math.round(smin)+(Math.round(smax)>Math.round(smin)?'–'+Math.round(smax):'')+' kn'+(k1==k2?'':', drejer til '+k2)+(gm?'. Stød op til '+Math.round(gm)+' kn':'')+'.');
  if(x.sw)o.L.push('Sø: dønning '+kom(x.sw[0].toFixed(1))+' m fra '+KOMP(x.sw[1])+', vindsø '+kom(x.ww[0].toFixed(1))+' m fra '+KOMP(x.ww[1])+(x.s2?', anden dønning '+kom(x.s2[0].toFixed(1))+' m fra '+KOMP(x.s2[1]):'')+(x.tot?' (i alt ca. '+kom(x.tot.toFixed(1))+' m)':'')+'.'+(x.cross?' Krydssø'+(x.s2?' fra tre retninger':'')+': båden er svær at styre'+(x.xs<1?', og appen regner med '+Math.round((1-x.xs)*100)+' % lavere rofart':'')+'. Roligste kurs ca. '+x.sc+'°.':x.xs<=0.88?' Krydssø'+(x.s2?' fra flere retninger':'')+': appen regner med '+Math.round((1-x.xs)*100)+' % lavere rofart.':x.xs<1?' Søen er stadig lidt urolig ('+Math.round((1-x.xs)*100)+' % lavere rofart).':' Ingen krydssø.'));
  o.L.push('Strøm: '+(cv<0.08?'ubetydelig':kom(cv.toFixed(1))+' kn mod '+KOMP(cd))+'.');
  // tal til grafikken: retninger og stoerrelser, og hvad hver ting betyder for farten paa kursen (kn) og for saetningen paa tvaers
  {const cr=cg*R,al=v=>v[0]*Math.sin(cr)+v[1]*Math.cos(cr),sd=v=>(v[0]*Math.cos(cr)-v[1]*Math.sin(cr))*Math.cos((cg+90)*R)>0?Math.abs(v[0]*Math.cos(cr)-v[1]*Math.sin(cr)):-Math.abs(v[0]*Math.cos(cr)-v[1]*Math.sin(cr)); // sd>0: mod nord
   let Wm=[0,0],Cm=[0,0],xl=0,n=0;for(let h=h0+3;h<h1;h+=6){const p=at(opt,h),w=wind(p[0],p[1],T0+h*36e5),c=cur(p[0],p[1]);Wm[0]+=w[0];Wm[1]+=w[1];Cm[0]+=c[0];Cm[1]+=c[1];xl+=1-xsAt(T0+h*36e5,p[0],p[1]);n++}
   if(n){Wm=Wm.map(v=>v/n);Cm=Cm.map(v=>v/n);xl/=n;const q=wavAt(m[0],m[1],T0+(h0+12)*36e5),sys=q?{ww:q.ww,s1:q.s1,s2:q.s2}:{ww:x.ww?[x.ww[0],x.ww[1],null]:null,s1:x.sw?[x.sw[0],x.sw[1],x.sw[2]]:null,s2:x.s2||null},cl=v=>Math.max(0,Math.min(1,v)),inv={ww:0,s1:0,s2:0},ks=['ww','s1','s2'];
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const A=sys[ks[i]],Bq=sys[ks[j]];if(!A||!Bq||A[0]==null||Bq[0]==null||A[1]==null||Bq[1]==null)continue;const sc=cl((Math.min(A[0],Bq[0])-0.8)/0.8)*cl((adiff(A[1],Bq[1])-40)/50);inv[ks[i]]=Math.max(inv[ks[i]],sc);inv[ks[j]]=Math.max(inv[ks[j]],sc)}
    const W_=[K*Wm[0],K*Wm[1]],pk=z=>z&&z[0]!=null?{h:r2(z[0]),dir:z[1]==null?null:Math.round(z[1]),per:z[2]==null?null:r1(z[2])}:null;
    o.g={cog:cg,wind:{kn:r1(Math.hypot(Wm[0],Wm[1])),from:Math.round(nrm(Math.atan2(-Wm[0],-Wm[1])/R)),gust:o.gust},cur:{kn:r2(Math.hypot(Cm[0],Cm[1])),to:Math.round(nrm(Math.atan2(Cm[0],Cm[1])/R))},
     ww:pk(sys.ww),s1:pk(sys.s1),s2:pk(sys.s2),inv:{ww:r2(inv.ww),s1:r2(inv.s1),s2:r2(inv.s2)},
     eff:{row:r2(Rw),xs:r2(-Rw*xl),wind:r2(al(W_)),cur:r2(al(Cm)),wside:r2(sd(W_)),cside:r2(sd(Cm)),v:r2(x.run/24)}}}}
  o.L.push('Kurs: '+cg+'° over grund'+(d==0&&c2?', efter 12 timer '+c2+'°':'')+'. Styr efter GPS-kursen. Forventet '+x.run+' sømil til '+pos(p1)+'.');
  const us=[];if(x.e)us.push('ensemblet giver '+Math.round(x.e[0])+'–'+Math.round(x.e[2])+' kn, retning ±'+Math.round(x.e[3])+'°');if(x.m)us.push('ECMWF, GFS og ICON er '+x.m.lab+(x.m.lab!='enige'?' (forskel '+kom(x.m.sp)+' kn)':''));if(us.length)o.L.push('Sikkerhed: '+us.join('; ')+'.');
  const v=[];if(XX&&gm>=28)v.push('Hårdt døgn: sikr alt på dæk, og drej af efter søen frem for at holde kursen på graden.');else if(XX)v.push('Hold vindsøen skråt agterfra, og accepter 5–10° ved siden af kursen, hvis det giver en roligere båd.');else if(gm>=30)v.push('Frisk medvind med kraftige stød: god fart, men sikr alt på dæk.');else v.push('Søen er mere regelmæssig: godt døgn til at hente distance.');
  const ang=Math.abs(((x.wd+180-cg+540)%360)-180);if(x.ws>=10&&ang>110)v.push('Modvind på ruten: forvent lav fart, hav paraankeret klar.');o.L.push('Vurdering: '+v.join(' '));
  const vh=x.run/24,rd_=[],pa=[];
  if(XX){rd_.push('Kortere vagter ved årerne og hyppigere skift ved roret, for det er styringen, der slider.');rd_.push('Spis og drik før hvert vagtskifte, også når appetitten mangler.');if(gm>=28)rd_.push('Livline på hele tiden, luger lukket, alt løst surret.');rd_.push('Mål på GPS-kursen, ikke på kompasset: det er kursen over grund, der tæller.')}
  else{rd_.push('Brug den mere regelmæssige sø til lange, jævne stræk.');rd_.push('Få tørret tøj, ladet batterier og set efter gnavesår og blærer, mens båden ligger roligere.');if(gm>=28)rd_.push('Stødene er stadig kraftige: livline på om natten.')}
  o.L.push('Gode råd: '+rd_.join(' '));
  if(XX){pa.push('Drivankeret er et godt valg, når båden ikke kan styres. Kræfter brugt uden fremdrift kommer ikke igen, og udhvilede roere henter mere, når søen lægger sig.');pa.push('Tommelfingerregel: går farten over grund under ca. 1 kn, eller driver I mere end 20° nord for kursen trods fuld indsats, så hvil.');pa.push('En time for anker koster ca. '+kom(vh.toFixed(1))+' sømil i dette døgn. Skipper afgør det; I kan mærke søen, det kan appen ikke.')}
  else pa.push('Der er ikke brug for drivanker efter prognosen. En times fælles pause koster ca. '+kom(vh.toFixed(1))+' sømil; hold hellere båden i gang med to ved årerne og lad de andre sove ordentligt.');
  {const e=EF[d];if(e){const ns=e.north?'nord':'syd',kr=[],easy=e.light!=null&&e.lset<=5,g2=endH&&EF[lastH+1]?EF[lastH+1].gain:null;
   kr.push('Vinden kommer fra '+e.wf+'° ('+KOMP(e.wf)+'), '+(e.ang<=30?'agterind':e.ang<=60?'skråt agterfra':e.ang<=120?'fra siden':'imod')+' på kurs '+e.cog+'°'+(e.set>=8?'. Uden roning driver båden mod ca. '+e.dc+'° over grund, altså mod '+ns+' for kursen.':' og skubber jer den rigtige vej.'));
   if(easy)kr.push('Let roning (halv kraft) kan holde kursen og giver ca. '+e.light+' sømil i døgnet mod ca. '+e.full+' ved fuld kraft.');
   else if(e.light!=null)kr.push('Det kræver næsten fuld kraft at holde kursen. Let roning (halv kraft) kan holde ca. '+Math.round(nrm(e.cog+e.sgn*e.lset))+'° over grund og giver ca. '+e.light+' sømil mod mål i døgnet mod ca. '+e.full+' ved fuld kraft.');
   else kr.push('Det kræver fuld kraft at holde kursen; med let roning bliver båden sat mod '+ns+'.');
   kr.push('Helt uden roning driver båden ca. '+e.drift+' sømil'+(e.set>=8?' skråt mod '+ns:'')+'; for drivanker ligger den stort set stille.');
   if(XX)kr.push('Spar på kræfterne i dette døgn: '+(easy?'ro let og lad vinden gøre arbejdet':'vælg let roning eller drivanker frem for at slås for kursen på graden. Det, I bliver sat mod '+ns+', skal hentes igen, mens drivankeret koster fremdrift, men holder positionen')+(endH?'. Gem de hårde tag til '+endH+', hvor søen bliver regelmæssig'+(g2?' og fuld kraft giver ca. '+g2+' sømil mere i døgnet end let roning':''):'')+'.');
   else if(d>0&&HX[d-1])kr.push('Nu betaler kræfterne sig: søen er regelmæssig'+(e.gain?', og fuld kraft giver ca. '+e.gain+' sømil mere i døgnet end let roning':'')+'.');
   else if(e.gain)kr.push('Fuld kraft giver ca. '+e.gain+' sømil mere i døgnet end let roning.');
   kr.push('Tallene er skøn; hvor mange der kan ro, ved appen ikke.');
   o.L.push('Kræfter: '+kr.join(' '));o.en={cog:e.cog,dc:e.dc,wf:e.wf,lc:e.lset==null?null:Math.round(nrm(e.cog+e.sgn*e.lset)),full:e.full,drift:e.drift,save:!!XX,light:e.light,lset:e.lset,gain:e.gain,ang:e.ang,set:e.set,north:e.north,easy,end:endH};
   if(XX&&easy)pa.unshift('Vinden skubber jer den rigtige vej nu, så prøv først at ro let med én eller to ved årerne; brug ankeret, når kursen ikke kan holdes.')}}
  o.L.push('Pause og drivanker: '+pa.join(' '));B.push(o)}
 if(!B.length)return null;const tot=B.reduce((a,b)=>a+b.run,0),e=at(opt,Math.min(ETA,72)),hard=B.reduce((p,b)=>((b.gust||0)+(b.cross?10:0))>((p.gust||0)+(p.cross?10:0))?b:p),lastX=B.map(b=>b.cross).lastIndexOf(true),S=[];
 S.push('De næste 72 timer: ca. '+tot+' sømil til '+pos(e)+', kurs '+[...new Set(B.map(b=>b.cog+'°'))].join(' → ')+' over grund.');
 if(lastX>=0)S.push(lastX<B.length-1?'Krydssøen varer til '+B[lastX].til+'; derefter ventes søen mere regelmæssig.':'Krydssøen ser ud til at vare hele perioden.');else S.push('Ingen krydssø i perioden.');
 if(hard.gust)S.push('Hårdest: '+hard.fra+' til '+hard.til+' med stød op til '+hard.gust+' kn.');
 if(SOG<0.8)S.push('Båden ligger stille nu; distancerne forudsætter, at der ros hele perioden.');
 const done=2558.1-DTF,M=[],still=fleet.boats.filter(b=>b[0]!=ME&&b[3]<0.8).length,fo_=fleet.boats.filter(b=>FOURS[b[0]]).sort((a,b)=>a[5]-b[5]),ri_=fo_.findIndex(b=>b[0]==ME);
 M.push('I har roet '+Math.round(done)+' sømil, '+Math.round(done/2558.1*100)+' % af vejen til Antigua.');
 if(SOG<0.8)M.push('At ligge for anker i den sø er klogt sømandskab, ikke tabt tid'+(still?': '+still+' andre både ligger også stille lige nu.':'.'));
 if(lastX>=0&&lastX<B.length-1)M.push('Det værste er snart overstået: fra '+B[lastX].til+' kommer bølgerne fra én retning, og døgndistancen ventes at stige fra '+B[0].run+' til '+B[B.length-1].run+' sømil.');
 if(ri_>0){const a=fo_[ri_-1],gap=DTF-a[5];if(gap<40)M.push(FOURS[a[0]]+' ligger kun '+kom(gap.toFixed(0))+' sømil foran.')}
 M.push('Vinden er med jer hele perioden. Et vagtskifte ad gangen.');
 return{sum:S.join(' '),mot:M.join(' '),b:B}})();
const un=days.filter(x=>x.m&&x.m.lab!='enige');
// 6-timers blokke de naeste 48 timer langs ruten
const h6=[],h1=[],HSTEP=HT.length>1?(HT[1]-HT[0])/36e5:6;if(HR)for(let i=0;i<HT.length;i++){const h=(HT[i]-T0)/36e5;if(h<-HSTEP||h>48)continue;const hm=Math.max(0,h+HSTEP/2),p=at(opt,hm),q=hrAt(p[0],p[1],Math.min(HT[HT.length-1],Math.max(HT[0],T0+hm*36e5)));if(!q)continue;
 const row={t:HR.t[i],ws:r1(Math.hypot(q[0],q[1])),wd:Math.round(nrm(Math.atan2(-q[0],-q[1])/R)),g:Math.round(q[2]),cog:Math.round(hm<12?c24:hm<24?(c2||c24):leg(p[0],p[1],...at(opt,hm+6))[1])};h1.push(row);
 if(HSTEP>=6||h<24||Math.round(h)%3==0)h6.push(row)}
// vinddrej de naeste 48 timer (kun naar HR er time for time): retning >= 20 grader eller styrke >= 4 kn paa 3 timer
const shifts=(()=>{if(HSTEP>=6||h1.length<6)return null;const ev=[],n=Math.round(3/HSTEP),dd=(a,b)=>((a-b+540)%360)-180;for(let i=n;i<h1.length;i++){const a=h1[i-n],b=h1[i],dr=dd(b.wd,a.wd),ds=b.ws-a.ws;if(Math.abs(dr)<20&&Math.abs(ds)<4)continue;const l=ev[ev.length-1];if(l&&Date.parse(b.t+':00Z')-Date.parse(l.til+':00Z')<=3*36e5){l.til=b.t;l.b=b;continue}ev.push({fra:a.t,til:b.t,a,b})}
 return ev.slice(0,5).map(e=>{const dr=dd(e.b.wd,e.a.wd),ds=e.b.ws-e.a.ws;return{fra:e.fra,til:e.til,wd0:e.a.wd,wd1:e.b.wd,ws0:e.a.ws,ws1:e.b.ws,txt:(Math.abs(dr)>=20?'vinden drejer fra '+KOMP(e.a.wd)+' til '+KOMP(e.b.wd)+(dr>0?' (med uret)':' (mod uret)'):'vinden '+(ds>0?'tager til':'løjer'))+', '+Math.round(e.a.ws)+' → '+Math.round(e.b.ws)+' kn'}})})();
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
if(band)why.push('Det er usikkert, hvor hårdt vinden skubber båden, så appen regner med 5, 6,5 og 9 % af vindfarten og vælger kursen med det mindste værste tidstab. Den skifter kun fra forrige råd, når gevinsten er større end usikkerheden mellem scenarierne.');
if(c2)why.push('Efter '+new Date(T0+432e5).toISOString().slice(11,16)+' UTC betaler det sig at dreje til '+c2+'° (bånd '+band2[0]+'–'+band2[1]+'°), når vinden er drejet.');
if(hold!==null&&hold>1)why.push('Bådens nuværende kurs '+Math.round(COG)+'° koster ca. '+Math.round(hold)+' timer, hvis den holdes i 12 timer mere.');
if(seaAdj)why.push('Krydssø: kursen er trukket fra '+seaAdj.from+'° til '+seaAdj.to+'°, den roligste kurs med vindsøen skråt agterfra. Det koster ca. '+String(seaAdj.cost).replace('.',',')+' t.');
if(paceH)why.push('Ankomst: modellen siger '+new Date(T0+ETA*36e5).toISOString().slice(5,10).split('-').reverse().join('/')+', men med tempoet siden start ('+String(r2(vmg0)).replace('.',',')+' kn mod mål) bliver det '+new Date(T0+paceH*36e5).toISOString().slice(5,10).split('-').reverse().join('/')+'. Den sene dato er den mest sandsynlige: modellen har hidtil regnet båden for hurtig, og efter prognosens 9 døgn bygger den på gennemsnitsvejr.');
if(my24!=null)why.push('Seneste døgn: '+String(my24).replace('.',',')+' sømil mod mål, nr. '+(f24.filter(x=>FOURS[x[0]]).findIndex(x=>x[0]==ME)+1)+' af '+f24.filter(x=>FOURS[x[0]]).length+' firere.');
if(rank.sSouth&&rank.nSouth>=3)why.push('Firerne længere mod syd ror '+String(rank.sSouth).replace('.',',')+' kn i snit mod jeres '+String(SOG).replace('.',',')+' kn (de hurtigste hold ligger også der).');
TC=T0;const s0=sj&&sj.boat,cb=cur(LAT,LON);
if(mod)why.push(un.length?'Vejrmodellerne (ECMWF, GFS, ICON) er ikke helt enige '+un.map(dn).join(', ')+': forskel op til '+String(Math.max(...un.map(x=>x.m.sp))).replace('.',',')+' kn. Ankomsttiden er usikker, kursen er mindre følsom.':'Vejrmodellerne ECMWF, GFS og ICON er enige om vinden på ruten.');
if(stab&&!stab.same)why.push(stab.keep?'Appen beholder forrige kurs '+stab.prev+'°: '+stab.best+'° ville i snit give '+String(stab.gain).replace('.',',')+' t over '+stab.n+' scenarier, men usikkerheden er '+String(stab.unc).replace('.',',')+' t.':'Appen skifter fra '+stab.prev+'° til '+stab.best+'°: gevinsten er '+String(stab.gain).replace('.',',')+' t i snit over '+stab.n+' scenarier, usikkerheden '+String(stab.unc).replace('.',',')+' t.');
if(conf)why.push((ENS&&ENS.m?'Ensemblerne fra '+ENS.m:'ECMWF-ensemblet')+' ('+(conf.n||51)+' kørsler) giver '+String(conf.p[0]).replace('.',',')+'–'+String(conf.p[2]).replace('.',',')+' kn ved båden det næste døgn, retning ±'+conf.spread+'°. Kursens sikkerhed er '+conf.lab+': i det værste af de fire yderscenarier koster den valgte kurs '+String(conf.loss).replace('.',',')+' t mod den bedste'+(conf.alt.length?' (som da er '+conf.alt.join('° eller ')+'°).':'.'));
{const xs=days.filter(x=>x.xs<1);if(xs.length)why.push('Krydssø bremser roningen: appen regner med '+xs.map(x=>dn(x)+' '+Math.round((1-x.xs)*100)+' %').join(', ')+' lavere rofart. Tallet er et skøn og rettes efter, hvad båden faktisk gør.')}
if(CD0)why.push('Havstrømmen regnes nu som døgnmiddel i et net langs ruten, ikke fire øjebliksværdier.');
// status og de naeste 72 timer i kort form til boksen oeverst
if(t72){const kom=v=>String(v).replace('.',','),done=2558.1-DTF,ST=[],NX=[],B=t72.b,dnm=['Næste 24 timer','24–48 timer','48–72 timer'];
 ST.push(Math.round(DTF)+' sømil til Antigua, '+Math.round(done)+' roet ('+Math.round(done/2558.1*100)+' %). Nr. '+rank.four+' af '+rank.fours+' firere'+(rank.ahead&&rank.ahead[1]<60?'; '+rank.ahead[0]+' ligger '+kom(Math.round(rank.ahead[1]))+' sømil foran.':'.'));
 let still=0;for(let i=ver.length-1;i>=0&&ver[i][3]<0.8;i--)still+=ver[i][1];const others=fleet.boats.filter(b=>b[0]!=ME&&b[3]<0.8).length;
 if(SOG<0.8)ST.push('Båden lå stille ved seneste position (kl. '+String(new Date(T0+36e5).getUTCHours()).padStart(2,'0')+'.00 dansk tid)'+(still>=3?' og havde gjort det i ca. '+Math.round(still)+' timer':'')+'. Det er det rigtige valg i en sø, der ikke kan styres i'+(others?'; '+others+' andre både gør det samme.':'.'));
 else ST.push('Seneste 4 timer: '+kom(SOG)+' kn på kurs '+Math.round(COG)+'° over grund'+(vnow&&vnow[4]!=null?' (rådet var '+vnow[4]+'°).':'.'));
 if(my24!=null)ST.push('Seneste døgn: '+kom(my24)+' sømil tættere på mål.');
 ST.push('Kurs nu: '+REAL+'° over grund på GPS\'en'+(band?', interval '+band[0]+'–'+band[1]+'°.':'.'));
 B.forEach((b,i)=>{const x=days[i],sea=(x.tot?'op til '+kom(x.tot.toFixed(1))+' m sø':(x.sw?kom(x.sw[0].toFixed(1))+' m dønning':''))+(x.tot&&x.ww&&x.sw&&x.ww[0]>=x.sw[0]&&(!x.s2||x.ww[0]>=x.s2[0])?', vindsø '+kom(x.ww[0].toFixed(1))+' m':''),w=KOMP(x.wd)+' '+x.ws+' kn'+(b.gust?', stød '+b.gust:'');
  const txt=b.cross?(i==0?'Svær sø fra flere retninger':'Stadig krydssø')+' ('+sea+'), '+w+'. Ventet '+b.run+' sømil. '+(i==0||!B[i-1].cross?'Styringen er det hårde: korte vagter, og hvil hellere end at slide uden fremdrift.':'Samme opskrift som døgnet før.')+(b.en&&b.en.end?(b.en.easy?' Ro let og lad vinden skubbe':' Ro let eller hvil frem for at slås for kursen')+'; gem kræfterne til '+b.en.end+'.':''):'Søen bliver regelmæssig ('+sea+'), '+w+'. Ventet '+b.run+' sømil. '+(i>0&&B[i-1].cross?'Her giver kræfterne mest: nu er det tid til de lange, hårde stræk.':'Her er der fart at hente.');
  NX.push(dnm[i]+' ('+b.fra+' – '+b.til+'): '+txt)});
 const hardN=B.filter(b=>b.cross).length,tot=B.reduce((a,b)=>a+b.run,0);
 t72.st=ST;t72.nx=NX;t72.bl=(hardN==0?'Tre døgn med brugbar sø. ':hardN==B.length?'Tre hårde døgn i træk. ':hardN+(hardN==1?' hårdt døgn':' hårde døgn')+', derefter bedre. ')+'I alt ca. '+tot+' sømil på 72 timer'+(hardN&&hardN<B.length?'; gem kræfterne til '+B[hardN].fra.replace(/ kl\. \d+$/,'').replace(/ \d+\/\d+$/,'dag')+', hvor de giver mest.':'.');delete t72.mot}
// sydposition: oplysning, ikke et maal
const syd=(()=>{const kom=v=>String(v).replace('.',','),f4=fleet.boats.filter(b=>FOURS[b[0]]).sort((a,b)=>a[5]-b[5]).slice(0,4).map(b=>b[1]),nN=fleet.boats.filter(b=>FOURS[b[0]]&&b[1]>LAT).length,P=[];
 P.push('I ligger på '+kom(LAT.toFixed(1))+'° N'+(nN<=2?' som '+(nN==0?'den nordligste':nN==1?'den næstnordligste':'den tredjenordligste')+' firer':'')+'; de fire forreste firere ligger på '+kom(Math.min(...f4).toFixed(1))+'–'+kom(Math.max(...f4).toFixed(1))+'° N.');
 let h22=null;for(let i=1;i<opt.length;i++)if(opt[i-1][0]>22&&opt[i][0]<=22){const a=opt[i-1],b=opt[i];h22=a[2]+(b[2]-a[2])*(a[0]-22)/(a[0]-b[0]);break}
 if(LAT>22&&h22!=null){const d=new Date(T0+h22*36e5);P.push('Den anbefalede rute når 22° N omkring '+d.getUTCDate()+'/'+(d.getUTCMonth()+1)+'.')}
 if(turnS!=null)P.push('At holde 12° sydligere i de næste 12 timer koster ca. '+kom(turnS)+' t'+(turnS>=3?', fordi det er på tværs af vind og sø.':'.'));
 const e=days.find((x,i)=>i>0&&x.wd<=92);if(e&&days[0].wd>100)P.push('Fra '+dn(e)+' ventes vinden på ruten fra '+KOMP(e.wd)+'; da skubber den selv båden mod sydvest, og sydkurs bliver billig.');
 return P.join(' ')})();
const mt=f=>{try{const m=fs.statSync(f).mtime.toISOString();return process.env.HENTET||m}catch(e){return null}};
// sammenligning oeverst i appen: vores raad, andre apps' raad, flaadens gennemsnitskurs og aarsagerne til forskellene
const cmp=(()=>{const mean=B=>{let x=0,y=0;B.forEach(b=>{x+=Math.sin(b[4]*R);y+=Math.cos(b[4]*R)});return B.length?[Math.round(nrm(Math.atan2(x,y)/R)),B.length]:null},mv=fleet.boats.filter(b=>b[0]!=ME&&b[3]>=0.8&&b[4]!=null),nr=mv.map(b=>[leg(LAT,LON,b[1],b[2])[0],b]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(x=>x[1]);
 const E=rd('ext.json')||{},mine=pick?REAL:null,src=[],txt=[],kom=v=>String(v).replace('.',',');
 for(const k of['claus','gpt']){const x=E[k];if(!x||x.cog==null)continue;const age=(T0-Date.parse(x.laest||x.at))/36e5,c=extC[k]||{},d=mine==null?null:Math.round(x.cog-mine);if(age>30)continue;const ny=x.skift&&x.prev!=null&&(T0-Date.parse(x.skift))/36e5<24;src.push({k,navn:x.navn,cog:x.cog,lo:x.lo,hi:x.hi,at:x.at,til:x.til,laest:x.laest,d,h12:c.h12,h24:c.h24,prev:ny?x.prev:null,skift:ny?x.skift:null});
  if(d!=null)txt.push(x.navn+' siger '+x.cog+'°'+(x.lo!=null?' ('+x.lo+'–'+x.hi+'°)':'')+(ny?', ændret fra '+x.prev+'° kl. '+new Date(Date.parse(x.skift)+36e5).toISOString().slice(11,16).replace(':','.')+' dansk tid':'')+', '+(d==0?'det samme som denne app':Math.abs(d)+'° '+(d<0?'sydligere':'nordligere')+' end denne app')+'. '+(x.metode||'')+' Denne app regner kun tiden helt til Antigua'+(k=='claus'?' og har intet sydmål':'')+(c.h24!=null?'; dér koster '+x.cog+'° ca. '+kom(c.h12)+' t, hvis den holdes i 12 timer, og '+kom(c.h24)+' t ved et døgn.':'.'))}
 if(src.length>=1&&mine!=null){const all=src.map(s=>s.cog).concat([mine]),sp=Math.max(...all)-Math.min(...all),mx=Math.max(0,...src.map(s=>s.h24||0));txt.push('Spændet mellem rådene er '+sp+'°. '+(mx<=3?'I denne app koster ingen af dem mere end '+kom(mx)+' t på et døgn, så kursvalget er billigt lige nu; vælg den kurs, båden ligger bedst på.':'I denne app koster den dyreste '+kom(mx)+' t på et døgn. Forskellen skyldes mest, hvad hver app måler efter: tid til Antigua (denne app), sydposition (Claus) eller lav belastning (ChatGPT).'))}
 return{mine,band,src,txt,near:mean(nr),all:mean(mv),rx:mean(mv.filter(b=>b[0]>=22&&b[0]<=27))}})();
north.rows=[-57,-58.5,-60,-61].map(L=>{const x=L+61.5;return[L,r2(FLO(x)),r2(CEI(x))]});
if(!north.fase&&opt&&opt.length>1){for(let i=1;i<opt.length;i++)if(opt[i][1]<=-55&&opt[i-1][1]>-55){const f=(opt[i-1][1]+55)/(opt[i-1][1]-opt[i][1]);north.dec=new Date(T0+(opt[i-1][2]+f*(opt[i][2]-opt[i-1][2]))*36e5).toISOString();north.declat=r1(opt[i-1][0]+f*(opt[i][0]-opt[i-1][0]));break}}
const out={modr:MODR,seW,prog:LAER&&LAER.prog&&LAER.prog.ok?{hentet:LAER.prog.hentet,lead:LAER.prog.lead,w:LAER.prog.w,maaltTil:LAER.prog.maaltTil}:null,ensm:ENS&&ENS.m?{m:ENS.m,n:ENS.n,nd:ENS.nd||null}:null,cmp,laer:LAER?{hentet:LAER.hentet,antal:LAER.antal,spand:LAER.spand,kor:LAER.kor,fri:LAER.fri,fast:LAER.fast,brug:LB,hvorfor:LAER.hvorfor,motor:{K,x:XMAX}}:null,got:{wx:mt('wx.json'),mod:mt('mod.json'),hr:mt('hr.json'),sea:mt('sea.json'),wx6:T6.length?mt('wx6.json'):null,cur:CD0?mt('cur.json'):null,ens:ENS?mt('ens.json'):null,wav:TW.length?mt('wav.json'):null},src:process.env.SRC||null,hentet:process.env.HENTET||null,gen:new Date().toISOString(),fix:{t:fleet.t,lat:LAT,lon:LON,sog:SOG,cog:COG,dtf:DTF},r:r2(Rw),
 advice:{effort,legs6,own:ownC,syd,fine,seaAdj,t72,stab,conf,sens,imp,band,band2,cog2:c2,turn:new Date(T0+432e5).toISOString(),wp12:[r2(w12[0]),r2(w12[1])],cog:REAL,model:Math.round(c24),real:REALO,komp:KOMP(REAL),wp24:[r2(w24[0]),r2(w24[1])],wp72:[r2(w72[0]),r2(w72[1])],run24:Math.round(d24),why,warn},
 eta:{pace:paceH?r1(paceH):null,paceDate:paceH?new Date(T0+paceH*36e5).toISOString():null,vmg0:r2(vmg0),range,rsrc,opt:r1(ETA),direct:r1(direct.t),south:south.t<2400?r1(south.t):null,hold,date:new Date(T0+ETA*36e5).toISOString()},
 ver:{rows:(ver.sort((x,y)=>x[0]<y[0]?-1:1),ver.slice(-12)),sum:(()=>{const a=ver.filter(v=>v[6]!=null&&v[7]!=null);if(!a.length)return null;const m=i=>r2(a.reduce((s,v)=>s+Math.abs(v[i]-v[3]),0)/a.length);return{n:a.length,ny:m(6),gl:m(7)}})()},
 h6,hstep:HSTEP,shifts, route:opt,alts:{direct:direct.tr,south:south.tr},days,rank,north:Object.assign(north,{slope:SL}),
 sea:s0?{wh:s0[0],wdir:s0[1],wp:s0[2],cv:r2(Math.hypot(cb[0],cb[1])),cd:Math.round(nrm(Math.atan2(cb[0],cb[1])/R)),cur:CP,ant:sj.ant||null}:null,
 wx:{t:ND?wx[0].daily.time:[],p:wx.map(p=>[r1(p.latitude),r1(p.longitude),p.daily.wind_speed_10m_mean,p.daily.wind_direction_10m_dominant])},
 fleet:fleet.boats,track:((st.track||[]).filter(p=>p[2]!=fleet.t).concat([[LAT,LON,fleet.t]])).slice(-400)};
// FART: de vigtigste raad i de aktuelle forhold (generelle raad for baadtypen, valgt efter vind, soe og stoed det naeste doegn)
try{out.fart=(()=>{const d=out.days&&out.days[0],c=out.advice.cog,bd=out.advice.band;if(!d||c==null)return null;const fo=a=>{a=nrm(a);return a>180?360-a:a},ws=d.ws,wd=d.wd,ag=Math.round(180-fo(c-wd)),sg=(nrm(wd+180-c)>180)?'bagbord':'styrbord',T=[];
 const hw=d.ww&&d.ww[0]!=null?d.ww[0]:0,agw=d.ww&&d.ww[1]!=null?Math.round(180-fo(c-d.ww[1])):ag;
 const kind=ws<10?'svag':ag<=45?'med':ag<=110?'side':'mod',lab=kind=='svag'?'Svag vind':kind=='med'?'Medvind':kind=='side'?'Sidevind':'Modvind';
 const head=lab+': '+Math.round(ws)+' kn fra '+KOMP(wd)+', '+(kind=='mod'?ag+'° fra ret agter':ag<=12?'næsten ret agterfra':ag+'° fra ret agter, ind over '+sg+' side')+(hw>=0.5?'. Vindsø '+String(r1(hw)).replace('.',',')+' m':'')+(d.gust>=22?'. Stød op til '+Math.round(d.gust)+' kn':'')+'.';
 if(kind=='med'){
  T.push(['Ro på bølgen','Farten ligger i surfet. Læg et par hårde tag, når båden bliver løftet agter, og bliv ved med at ro, mens den accelererer.']);
  if(hw>=1&&bd&&bd.length==2&&agw<20){const a0=Math.round(180-fo(bd[0]-d.ww[1])),a1=Math.round(180-fo(bd[1]-d.ww[1])),e=a0>a1?bd[0]:bd[1],am=Math.max(a0,a1);if(am>=20&&am>=agw+8)T.push(['Søen skråt ind','Vindsøen kommer næsten ret agterfra på '+c+'°. Ruller båden og falder af bølgerne, så prøv '+e+'° (inden for intervallet): så kommer søen ca. '+am+'° skråt ind. Målt på RX45: 5–10 % mere fart med søen 30–60° skråt agterfra.'])}
  T.push(['Sværdet op','Helt eller næsten helt oppe i medvind: mindre modstand, og båden snubler ikke så let i en surf.']);
  T.push(['Pladser og vægt agter','Ror to ad gangen, så brug de agterste ropladser, og lad mindst én af de hvilende ligge i agterkahytten. Ligger båden på næsen, bremser den i hver bølge og vil dreje op mod søen. Den faste ballast bliver, hvor den er.']);
  T.push(['Roligt ror','Sæt autopiloten roligere, eller styr med små udslag. Lad kursen svinge 5–10° med bølgerne; hvert stort rorudslag bremser.'])}
 else if(kind=='side'){
  T.push(['Sværdet ned','Med vinden ind fra siden holder sværdet båden på kursen og mindsker afdriften.']);
  T.push(['Trim efter roret','Står roret skævt hele tiden, bremser det. Den ende, der ligger let, blæser væk: flyt roere til andre pladser eller de hvilende til den anden kahyt, til båden holder kursen med lille rorudslag.']);
  T.push(['Hold GPS-kursen','Vinden flytter båden sidelæns. Ret det indstillede tal, til GPS\'en viser '+c+'° over grund.']);
  T.push(['Jævnt pres','Sidevind belønner jævn roning frem for ryk. Hold samme antal årer i vandet hele døgnet.'])}
 else if(kind=='mod'){
  T.push(['Spar kræfterne','Mod vinden giver hårdt arbejde få sømil. Se afsnittet om kræfter, og brug drivanker, hvis båden går baglæns.']);
  T.push(['Sværdet ned','Det mindsker afdriften, mens I holder igen.']);
  T.push(['Lav profil','Luk luger, og få løst udstyr af dækket: mindre vindfang.'])}
 else{
  T.push(['Nu er det årerne','I svag vind kommer næsten al fart fra roningen. Fuld bemanding og lange, rolige tag betaler sig mest nu.']);
  T.push(['Rens bunden','Brug det rolige vejr til at rense skroget for langhalse og begroning, og se efter, at intet slæber. Det kan give 0,2–0,5 kn.']);
  T.push(['Sværdet op','Uden sidevind er det kun modstand.']);T.push(['Pladser','Sid tæt på midten, hvor båden bevæger sig mindst, og hold båden vandret: ikke al vægt i den ene ende.'])}
 if(d.gust>=25&&kind!='mod')T.push(['Stød op til '+Math.round(d.gust)+' kn','Hold båden rolig i stødene: sele på, og ingen store rorudslag, når en bølge løfter agter.']);
 if(d.xs!=null&&d.xs<0.97)T.push(['Krydssø','Søen kommer fra to kanter. Forvent slinger, og lad båden svinge frem for at lade roret arbejde hele tiden.']);
 if(kind!='svag'&&kind!='mod')T.push(['Ren bund og intet på slæb','En jævn forskel til de andre både i al slags vind peger ofte på begroning eller noget, der slæber. Tjek ved første rolige lejlighed.']);
 if(kind!='mod')T.push(['Afprøv trimmet','Hold samme indsats og kurs i 20–30 minutter, og aflæs gennemsnitsfarten på GPS\'en. Skift pladser eller flyt de hvilende, og mål igen. Behold det, der giver mest fart med roret nær midten.']);
 T.push(['Natten','Samme antal årer om natten som om dagen, og tjek GPS-kursen ved hvert vagtskifte.']);
 let gap=null;try{const O=LAER&&LAER.obs;if(O){const b=[[0,12],[12,16],[16,20],[20,99]].find(b=>ws>=b[0]&&ws<b[1]),f=x=>x.ws>=b[0]&&x.ws<b[1],av=g=>g.reduce((s,x)=>s+x.v-x.ctail,0)/g.length,A=O.filter(x=>x.m==26&&f(x)),B=O.filter(x=>x.m!=26&&f(x));if(A.length>=8&&B.length>=20)gap={lo:b[0],hi:b[1],bp:r2(av(A)),an:r2(av(B)),n:A.length}}}catch(e){}
 return{kind,head,ws:Math.round(ws),ag,tips:T.slice(0,7),gap}})()}catch(e){out.fart=null}
// PLAN FOR VIND FRA SO: to scenarier (vinden kommer = ren prognose de doegn; kommer ikke = normal passat de doegn).
// For hvert scenarie findes den bedste rute. Saa maales, hvad det koster at have fulgt den forkerte plan frem til vinden begynder.
try{if(seW){const kf=Math.floor((Date.parse(seW.fra+'T12:00:00Z')-D0)/864e5),kt=Math.floor((Date.parse(seW.til+'T12:00:00Z')-D0)/864e5),te=Date.parse(seW.fra+'T00:00:00Z'),he=(te-T0)/36e5;
 if(he>18){const inr=k=>k>=kf-1&&k<=kt+1,set=v=>{PWO=k=>inr(k)?v:null;WM.clear()},clr=()=>{PWO=null;WM.clear()},Rr=Math.PI/180;
  const posAt=(rt,h)=>{for(let i=1;i<rt.length;i++)if(rt[i][2]>=h){const f=(h-rt[i-1][2])/(rt[i][2]-rt[i-1][2]);return[rt[i-1][0]+f*(rt[i][0]-rt[i-1][0]),rt[i-1][1]+f*(rt[i][1]-rt[i-1][1])]}return null};
  const c1=rt=>{const p=posAt(rt,Math.min(24,he));return Math.round(nrm(Math.atan2((p[1]-LON)*Math.cos(LAT*Rr),p[0]-LAT)/Rr))},cAvg=rt=>{const p=posAt(rt,he);return Math.round(nrm(Math.atan2((p[1]-LON)*Math.cos((LAT+p[0])/2*Rr),p[0]-LAT)/Rr))};
  set(1);const rK=route(LAT,LON,T0);set(0);const rI=route(LAT,LON,T0);
  if(rK&&rI){const tK=rK[rK.length-1][2],tI=rI[rI.length-1][2],pK=posAt(rK,he),pI=posAt(rI,he);
   set(1);const xK=route(pI[0],pI[1],te)||route(pI[0],pI[1],te,false);set(0);const xI=route(pK[0],pK[1],te)||route(pK[0],pK[1],te,false);clr();
   const regK=xK?Math.max(0,r1(he+xK[xK.length-1][2]-tK)):null,regI=xI?Math.max(0,r1(he+xI[xI.length-1][2]-tI)):null,mixd=days.filter(x=>x.k>=seW.fra&&x.k<=seW.til).map(x=>x.mix==null?100:x.mix),p=mixd.length?Math.min(...mixd)/100:0.5;
   const dS=r1((pI[0]-pK[0])*60),same=Math.abs(dS)<8&&Math.abs(((c1(rK)-c1(rI)+540)%360)-180)<=4;
   out.sep={fra:seW.fra,til:seW.til,te:new Date(te).toISOString(),dage:r1(he/24),p:Math.round(p*100),kom:{c1:c1(rK),c:cAvg(rK),lat:r2(pK[0]),lon:r2(pK[1]),t:r1(tK)},ikke:{c1:c1(rI),c:cAvg(rI),lat:r2(pI[0]),lon:r2(pI[1]),t:r1(tI)},dS,regK,regI,same,app:(()=>{try{const q=posAt(opt,he);return q?{lat:r2(q[0]),dS:r1((pI[0]-q[0])*60)}:null}catch(e){return null}})(),
    valg:same?'ens':(regK!=null&&regI!=null?(p*regK>(1-p)*regI?'forbered':'vent'):'ukendt'),laas:new Date(te-3*864e5).toISOString()}}
  clr()}}}catch(e){PWO=null;WM.clear();out.sepfejl=String(e&&e.message||e)}
// FELTET, FARTMAALER, STRATEGIVAGT, MODELFEJL (laering fra de andre baade, langsigtet overvaagning, fart uden flere kraefter)
let NEWFP=st.fp||[],NEWWH=st.wh||[];
try{(()=>{const Rr=Math.PI/180,tn=T0/1e3,H=rd('hist.json')||rd('gh/hist.json'),P={};
 if(H&&H.teams)for(const t of H.teams)P[t.m]=t.p.map(x=>[x[0],x[1],x[2],x[5]]);
 const fp=(st.fp||[]).filter(e=>T0-Date.parse(e[0])<120*36e5&&e[0]!=fleet.t);
 for(const e of fp){const ts=Date.parse(e[0])/1e3;for(const m in e[1])(P[m]=P[m]||[]).push([ts,e[1][m][0],e[1][m][1],e[1][m][2]])}
 const now={};fleet.boats.forEach(b=>{now[b[0]]=[b[1],b[2],b[5]];(P[b[0]]=P[b[0]]||[]).push([tn,b[1],b[2],b[5]])});
 NEWFP=fp.concat([[fleet.t,now]]).slice(-30);
 for(const m in P)P[m].sort((x,y)=>x[0]-y[0]);
 const at=(m,t)=>{const p=P[m];if(!p)return null;let r=null;for(const x of p){if(x[0]<=t+900)r=x;else break}return r&&t-r[0]<3.2*3600?r:null};
 const trk=(m,h)=>{const a=at(m,tn-h*3600),b=at(m,tn);if(!a||!b||b[0]-a[0]<h*3600*0.8||tn-b[0]>1800)return null;const dl=(b[1]-a[1])*60,dx=(b[2]-a[2])*60*Math.cos((a[1]+b[1])/2*Rr),d=Math.hypot(dl,dx),hh=(b[0]-a[0])/3600;return{d:d*24/hh,g:(a[3]-b[3])*24/hh,c:nrm(Math.atan2(dx,dl)/Rr),s:-dl*24/hh,h:hh}};
 // 2. hvem vinder paa os, og hvorfor (seneste doegn; forskel delt i fart og kurs)
 const me=trk(26,24),RXM=[22,23,24,25,27],dist=b=>Math.hypot((b[1]-LAT)*60,(b[2]-LON)*60*Math.cos(LAT*Rr));
 if(me){const near=fleet.boats.filter(b=>b[0]!=26).sort((x,y)=>dist(x)-dist(y)).slice(0,6).map(b=>b[0]),ids=[...new Set(near.concat(RXM))],rows=[];
  for(const m of ids){const t=trk(m,24);if(!t)continue;const e=t.g/t.d,e0=me.g/me.d;rows.push({m,rx:RXM.includes(m),nr:near.includes(m),dg:r1(t.g-me.g),fart:r1((t.d-me.d)*e),kurs:r1(me.d*(e-e0)),c:Math.round(t.c),kn:r2(t.d/24)})}
  rows.sort((x,y)=>y.dg-x.dg);const av=(l,k)=>l.length?r1(l.reduce((s,x)=>s+x[k],0)/l.length):null,nr=rows.filter(x=>x.nr),rx=rows.filter(x=>x.rx);
  out.hvem={me:{c:Math.round(me.c),kn:r2(me.d/24),g:r1(me.g),d:r1(me.d)},rows,near:{n:nr.length,dg:av(nr,'dg'),fart:av(nr,'fart'),kurs:av(nr,'kurs')},rx:{n:rx.length,dg:av(rx,'dg'),fart:av(rx,'fart'),kurs:av(rx,'kurs')}}}
 // 3. syd mod vest: firerne delt efter kurs i perioden (under 248 = syd, 255 og over = vest)
 {const F4=Object.keys(FOURS).map(Number).filter(m=>m!=26),S0=Date.parse('2026-12-30T20:00:00Z')/1e3,wins=[[24,'Seneste døgn'],[72,'Seneste 3 døgn'],[Math.round((tn-S0)/3600),'Siden 30/12 aften']],sv=[];
  for(const [h,lab] of wins){if(h<20)continue;const my=trk(26,h);if(!my)continue;const S=[],V=[],M=[];for(const m of F4){const t=trk(m,h);if(!t)continue;(t.c<248?S:t.c>=255?V:M).push(t)}
   const av=(l,k)=>l.length?r1(l.reduce((s,x)=>s+x[k],0)/l.length):null;sv.push({lab,h,syd:{n:S.length,g:av(S,'g'),s:av(S,'s'),c:av(S,'c')},vest:{n:V.length,g:av(V,'g'),s:av(V,'s'),c:av(V,'c')},mid:{n:M.length,g:av(M,'g')},me:{g:r1(my.g),s:r1(my.s),c:Math.round(my.c)}})}
  if(sv.length)out.sv=sv}
 // You Row Girl (29) som fast proeve paa sydkursen: afstand til maal og breddegrad mod Blue Phoenix, doegn for doegn siden 30/12 aften
 {const S0=Date.parse('2026-12-30T20:00:00Z')/1e3,ts=[];for(let t=tn;t>S0+6*3600;t-=86400)ts.push(t);ts.push(S0);const rows=[];
  for(const t of ts.reverse()){const a=at(29,t),b=at(26,t);if(!a||!b)continue;const a0=at(29,t-86400),b0=at(26,t-86400),cg=(x,y)=>x&&y&&y[0]-x[0]>18*3600?Math.round(nrm(Math.atan2((y[2]-x[2])*Math.cos(y[1]*Rr),y[1]-x[1])/Rr)):null;
   rows.push([new Date(t*1e3).toISOString(),r1(b[3]-a[3]),r1((b[1]-a[1])*60),cg(a0,a),cg(b0,b)])}
  if(rows.length>=2)out.yrg={rows}}
 // 1. fartmaaler: Blue Phoenix mod de andre RX45 i samme tidsrum (fart gennem vandet, 4-timers stykker fra laer.json)
 {const O=LAER&&LAER.obs;if(O&&O.length){const tm=Math.max(...O.map(o=>o.t)),w=o=>o.v-o.ctail,av=l=>l.length?r2(l.reduce((s,o)=>s+w(o),0)/l.length):null,A=O.filter(o=>o.m==26),B=O.filter(o=>o.m!=26),nat=o=>{const lh=(((o.t-7200)/3600+LON/15)%24+24)%24;return lh<6.5||lh>=18.5},l24=o=>o.t>tm-86400+600,l72=o=>o.t>tm-3*86400+600;
   const dz={};for(const o of O){const k=new Date(o.t*1e3-2*36e5).toISOString().slice(0,10);(dz[k]=dz[k]||[[],[]])[o.m==26?0:1].push(o)}
   const days=Object.keys(dz).sort().slice(-7).map(k=>[k,av(dz[k][0]),av(dz[k][1]),dz[k][0].length]).filter(x=>x[1]!=null&&x[2]!=null);
   out.fm={til:new Date(tm*1e3).toISOString(),d24:{bp:av(A.filter(l24)),an:av(B.filter(l24)),n:A.filter(l24).length},d72:{bp:av(A.filter(l72)),an:av(B.filter(l72))},dag:{bp:av(A.filter(o=>l72(o)&&!nat(o))),an:av(B.filter(o=>l72(o)&&!nat(o)))},nat:{bp:av(A.filter(o=>l72(o)&&nat(o))),an:av(B.filter(o=>l72(o)&&nat(o)))},days}}}
 // 5. modellens egen fejl (ventet fart mod faktisk fart i efterproevningen)
 {const V=(ver||[]).filter(x=>x[3]>0.8&&x[6]!=null&&!x[8]),f=l=>l.length?Math.round(l.reduce((s,x)=>s+(x[6]/x[3]-1),0)/l.length*100):null,a=V.slice(-6),b=V.slice(-18);if(b.length>=4)out.bias={p24:f(a),n24:a.length,fast24:a.filter(x=>x[6]>x[3]).length,p72:f(b),n72:b.length,fast72:b.filter(x=>x[6]>x[3]).length}}
 // 4. strategivagt: de faa ting, der kan aendre den langsigtede kurs
 {const W=[],dm=k=>+k.slice(8)+'/'+(+k.slice(5,7)),dd=k=>Math.round((Date.parse(k+'T12:00:00Z')-T0)/864e5),warn=(out.advice&&out.advice.warn)||[],mod=warn.filter(l=>/^\d\d\/\d\d: modvind/.test(l)).map(l=>l.slice(0,5));
  const cur={t:fleet.t,se:seW?[seW.fra,seW.til]:null,mod};const prev=(st.wh||[]).filter(e=>e.t!=fleet.t),p1=prev[prev.length-1],p6=prev.length>=6?prev[prev.length-6]:prev[0];NEWWH=prev.concat([cur]).slice(-18);
  const rng=e=>e?(e[0]==e[1]?dm(e[0]):(+e[0].slice(8))+'.–'+dm(e[1])):null;
  if(seW){const n=dd(seW.fra),dy=(out.days||[]).filter(x=>x.k>=seW.fra&&x.k<=seW.til),un=dy.some(x=>x.m&&x.m.lab!='enige'),mx=dy.length?Math.min(...dy.map(x=>x.mix==null?100:x.mix)):null;let t='Vind fra SØ–S ventes '+rng(cur.se)+', om '+n+' døgn. Den presser båden mod nord.';if(p6&&p6.se&&(p6.se[0]!=seW.fra||p6.se[1]!=seW.til))t+=' For et døgn siden lød varslet '+rng(p6.se)+': det flytter sig stadig.';else if(p6&&!p6.se)t+=' Varslet er nyt siden i går.';else if(p6)t+=' Varslet har ligget fast det seneste døgn.';if(mx!=null)t+=' Prognosen vægter '+mx+' %'+(un?', og modellerne er ikke enige':'')+'.';if(out.sep)t+=out.sep.valg=='vent'?' Plan: hold kursen; se planen herunder.':out.sep.valg=='forbered'?' Plan: læg kursen sydligere nu; se planen herunder.':out.sep.valg=='ens'?' Plan: intet at gøre endnu; se herunder.':'';W.push({lab:'Vind fra SØ',st:n<=3&&!un?'cr':'wa',txt:t})}
  else W.push({lab:'Vind fra SØ',st:'ok',txt:(p6&&p6.se?'Varslet om vind fra SØ–S '+rng(p6.se)+' er faldet ud af prognosen. ':'')+'Ingen vind fra SØ–S på ruten i prognosen.'});
  {const gone=p1?p1.mod.filter(x=>!mod.includes(x)):[];if(mod.length)W.push({lab:'Modvind',st:'wa',txt:'Modvind på ruten '+mod.map(x=>+x.slice(0,2)+'/'+(+x.slice(3))).join(', ')+'. Usikkert så langt ude.'});else W.push({lab:'Modvind',st:'ok',txt:(gone.length?'Varslet om modvind '+gone.map(x=>+x.slice(0,2)+'/'+(+x.slice(3))).join(', ')+' er faldet ud siden forrige kørsel. ':'')+'Ingen modvind på ruten i prognosen.'})}
  {const b3=(out.days||[]).filter(x=>x.n<=2&&x.m&&x.m.lab!='enige');W.push({lab:'Modellerne',st:b3.length?'cr':'ok',txt:b3.length?'ECMWF, GFS og ICON er ikke enige inden for de nærmeste 3 døgn. Læg vægt på intervallet, ikke det præcise tal.':'ECMWF, GFS og ICON er enige de nærmeste 3 døgn, som bestemmer kursen nu.'})}
  if(out.sv){const x=out.sv.slice().reverse().find(z=>z.syd.n>=2&&z.vest.n>=2);if(x){const df=r1(x.syd.g-x.vest.g);W.push({lab:'Syd mod vest',st:df>2?'wa':'ok',txt:'Firerne på sydlig kurs ('+x.syd.n+' både) har taget '+String(x.syd.g).replace('.',',')+' sømil mod mål pr. døgn, dem på vestlig kurs ('+x.vest.n+') '+String(x.vest.g).replace('.',',')+' ('+x.lab.toLowerCase()+'). '+(df>2?'Syd betaler sig lige nu: hold øje.':df<-2?'Vest betaler sig bedst lige nu.':'Ingen klar forskel.')})}}
  if(out.eta&&out.eta.opt!=null){const e=out.eta,ds=e.south!=null?r1(e.south-e.opt):null,dr=e.direct!=null?r1(e.direct-e.opt):null;W.push({lab:'Rutevalg',st:ds!=null&&ds<2?'wa':'ok',txt:'Mod den valgte rute koster den direkte linje '+(dr==null?'?':String(Math.max(0,dr)).replace('.',','))+' timer og en sydlig rute '+(ds==null?'?':String(Math.max(0,ds)).replace('.',','))+' timer.'+(ds!=null&&ds<2?' Syd er næsten gratis i modellen nu.':'')})}
  {const V=(ver||[]).slice(-12),c=out.advice.cog;let n=0;for(let i=V.length-1;i>=0&&V[i][4]==c;i--)n++;const ch=new Set(V.map(x=>x[4]).filter(x=>x!=null)).size;W.push({lab:'Kursrådet',st:ch>=3?'wa':'ok',txt:'Rådet har været '+c+'° i mindst '+(n*4)+' timer'+(ch>=3?', men har skiftet '+(ch-1)+' gange på to døgn.':'.')})}
  if(north&&north.dec)W.push({lab:'Indsejling',st:'ok',txt:'Siden ved Antigua vælges ved 55° V, ventet '+dm(north.dec.slice(0,10))+'. Indtil da nær den direkte linje.'});else if(north&&north.fase)W.push({lab:'Indsejling',st:north.alert?'cr':'wa',txt:north.txt});
  if(out.bias&&out.bias.p72!=null){const b=out.bias,p=b.p72;W.push({lab:'Modellens fart',st:Math.abs(p)>=8?'wa':'ok',txt:(Math.abs(p)<2?'Modellen har ramt bådens fart i snit de seneste 3 døgn':'Modellen har ventet '+Math.abs(p)+' % '+(p>0?'højere':'lavere')+' fart end den faktiske de seneste 3 døgn')+' ('+b.fast72+' af '+b.n72+' gange for hurtig'+(b.p24!=null&&Math.abs(b.p24-p)>=4?'; seneste døgn '+(b.p24>0?'+':'')+b.p24+' %':'')+').'})}
  out.vagt=W}
})()}catch(e){out.vagtfejl=String(e&&e.message||e)}
// MODVIND PR. BREDDEGRAD: kan det betale sig at ligge sydligere, naar prognosen viser modvind paa ruten?
try{(()=>{const OFF=[0,1,2,4],rows=[],rw=(la,lo,h)=>{const a=[6,18].map(x=>windRaw(la,lo,T0+(h+x)*36e5)).filter(o=>o&&o.w);return a.length?[a.reduce((q,o)=>q+o.w[0],0)/a.length,a.reduce((q,o)=>q+o.w[1],0)/a.length]:null};
 for(const x of(out.days||[])){if(x.n<1)continue;const h=x.n*24,c=x.cog,hw=[],sp=[];for(const o of OFF){const la=x.la-o,W=rw(la,x.lo,h);if(!W){hw.push(null);sp.push(null);continue}hw.push(r1(-(W[0]*Math.sin(c*R)+W[1]*Math.cos(c*R))));TC=T0+(h+12)*36e5;sp.push(Math.max(0.3,solve(c,W,la,x.lo)[0]))}
  if(hw[0]==null||hw[0]<5)continue;rows.push({k:x.k,d:x.d,lo:x.lo,la:x.la,hw,sp,mix:x.mix==null?100:x.mix,es:x.e?x.e[3]:null})}
 TC=T0;const o={rows:rows.map(r=>({k:r.k,lo:r1(r.lo),la:r1(r.la),hw:r.hw})),off:OFF};
 if(rows.length){const f=rows[0],alt=[];for(let i=1;i<OFF.length;i++){const ok=rows.filter(r=>r.sp[i]!=null&&r.sp[0]!=null);if(!ok.length)continue;const gain=r1(ok.reduce((q,r)=>q+(r.sp[i]-r.sp[0])*24,0)),la=f.la-OFF[i],cost=r1(leg(LAT,LON,la,f.lo)[0]+leg(la,f.lo,FIN[0],FIN[1])[0]-leg(LAT,LON,f.la,f.lo)[0]-leg(f.la,f.lo,FIN[0],FIN[1])[0]),dage=Math.max(1,f.n||Math.round((Date.parse(f.k)-T0)/864e5));alt.push({o:OFF[i],lat:r1(la),gain,cost,net:r1(gain-cost),syd:Math.round((LAT-la)*60/Math.max(1,(Date.parse(f.k+'T00:00:00Z')-T0)/864e5))})}
  const best=alt.slice().sort((a,b)=>b.net-a.net)[0],mix=Math.min(...rows.map(r=>r.mix)),es=rows.map(r=>r.es).filter(v=>v!=null),spr=es.length?Math.round(es.reduce((a,b)=>a+b,0)/es.length):null,sikker=mix>=70&&(spr==null||spr<60);
  o.alt=alt;o.mix=mix;o.spr=spr;o.best=best||null;o.valg=!best?'ukendt':best.net>5?(sikker?'syd':'vent'):'nej'}
 else o.valg='ingen';out.mv=o})()}catch(e){out.mvfejl=String(e&&e.message||e)}
{const pw=(v,a,b)=>{const x=Math.abs(v),d=Math.floor(x),m=(x-d)*60;return d+' '+(m<10?'0':'')+m.toFixed(3)+(v>=0?a:b)};out.pw=pw(LAT,'n','s')+' '+pw(LON,'e','w')}
fs.writeFileSync('data.json',JSON.stringify(out));fs.writeFileSync('state.json',JSON.stringify({fp:NEWFP,wh:NEWWH,side:north.fase?north.side:(st.side||null),obs:((st.obs||[]).filter(o=>o[0]!=fleet.t).concat([[fleet.t,SOG,COG,r1(Wn[0]),r1(Wn[1])]])).slice(-200),fh,t:fleet.t,r:out.r,track:out.track,last:out.advice,ver,exp:{t:fleet.t,cog:out.advice.cog,v:(TC=T0,r2(solve(out.advice.cog,wind(LAT,LON,T0+2*36e5),LAT,LON)[0]))}}));
const ch=PVS!=null&&out.advice.cog===PVS?' (uændret)':stab&&(stab.same||stab.keep)&&PVS!=null?' (før: '+PVS+'°)':stab&&!stab.same?(stab.keep?' (beholder forrige kurs: '+stab.best+'° ville give '+String(stab.gain).replace('.',',')+' t, usikkerheden er '+String(stab.unc).replace('.',',')+' t)':' (før: '+stab.prev+'°; skifter, fordi gevinsten '+String(stab.gain).replace('.',',')+' t er større end usikkerheden '+String(stab.unc).replace('.',',')+' t)'):st.last?' (uændret)':'';
console.log('RÅD '+fleet.t.slice(5,16).replace('T',' ')+' UTC: styr '+out.advice.cog+'° '+out.advice.komp+' over grund på GPS\'en'+ch+(c2?', efter '+out.advice.turn.slice(11,16)+' UTC '+c2+'°':'')+(band?' (interval '+band[0]+'–'+band[1]+'°)':'')+(REALO.pull?'. Oplysning, ikke råd: båden trækkes typisk ca. '+Math.abs(REALO.pull)+'° mod vinden; op til '+REALO.cog+'° koster ca. '+String(REALO.h24==null?'?':REALO.h24).replace('.',',')+' t pr. døgn':'')+(seaAdj?', trukket '+Math.abs(seaAdj.to-seaAdj.from)+'° mod den roligste kurs i krydssøen':'')+(imp?', kursens betydning '+imp.lab+(imp.h24>=1?': 12–24° ved siden af i et døgn koster ca. '+Math.round(imp.h24)+' t':''):'')+'. '+Math.round(DTF)+' nm til mål, ankomst mest sandsynligt omkring '+(paceH?out.eta.paceDate.slice(5,10)+' (modellen siger '+out.eta.date.slice(5,10)+', men den har hidtil været for hurtig)':out.eta.date.slice(5,10))+'. Nr. '+rank.four+' af '+rank.fours+' firere.'+(SOG<0.8?' Båden ligger stille ('+String(SOG).replace('.',',')+' kn); rådet gælder, når den ror igen.':'')+(vnow&&vnow[6]!=null?' Efterprøvning: båden gik '+vnow[2]+'° med '+String(vnow[3]).replace('.',',')+' kn; modellen ventede '+String(vnow[6]).replace('.',',')+' kn på den kurs.':vnow&&vnow[8]?' Efterprøvning: båden gik '+vnow[2]+'° med '+String(vnow[3]).replace('.',',')+' kn, en kurs modellen regnede for umulig at holde. Modellen er for forsigtig mod syd; læs intervallets sydkant som blød.':'')+(warn.length?' OBS: '+warn[0]:'')+(north.alert?' '+north.txt:''));

console.log('PREDICTWIND '+out.pw);
