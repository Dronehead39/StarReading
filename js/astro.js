// 天体計算・ホロスコープの組み立て・空のイベント検出。画面には触れない計算だけのファイル（tests/astro.js はこのファイルだけを読む）
// ===== 天体計算（オフラインで動く）=====
// 天体の位置：astronomy-engine（lib/astronomy.browser.min.js・MITライセンス）。
//   見かけの位置（光行差・章動を含む）を、その日の真黄道で求める。Swiss Ephemeris との差は約20秒角以内。
// ノースノード（平均）とハウス（プラシーダス）は自前の計算。ASC/MC/ハウスの誤差は約1分角。
const R=Math.PI/180,nrm=x=>((x%360)+360)%360,dif=(a,b)=>{const d=nrm(a-b);return d>180?d-360:d};
// p: 0太陽 1月 2水星 3金星 4火星 5木星 6土星 7天王星 8海王星 9冥王星 10ノースノード(平均)
const AB=["Sun","Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"],PC=new Map();
// 同じ時刻の同じ天体を何度も計算しないよう、結果を覚えておく（時代のホロスコープの探索で効く）
function pos(k,jd){
 const key=k+"|"+jd;let v=PC.get(key);if(v)return v;
 const t=Astronomy.MakeTime(jd-2451545);
 if(k===0){const s=Astronomy.SunPosition(t);v=[s.elon,s.elat]}
 else if(k===1){const m=Astronomy.EclipticGeoMoon(t);v=[m.lon,m.lat]}
 else{const e=Astronomy.Ecliptic(Astronomy.GeoVector(AB[k],t,true));v=[e.elon,e.elat]}
 if(PC.size>60000)PC.clear();PC.set(key,v);return v;
}
function plon(p,jd){
 if(p===10){const T=Astronomy.MakeTime(jd-2451545).tt/36525;return nrm(125.0445479-1934.1362891*T+0.0020754*T*T)}
 return pos(p,jd)[0];
}
// 黄緯（黄道からの上下のずれ）。3D表示で使う
const plat=(p,jd)=>p>9?0:pos(p,jd)[1];
const retro=(k,j)=>k>1&&k<10&&dif(plon(k,j+.5),plon(k,j-.5))<0;
function angles(jd,lat,lon){
 const T=(jd-2451545)/36525,eps=(23.439291-0.0130042*T)*R,ce=Math.cos(eps),se=Math.sin(eps),f=lat*R;
 const ramc=nrm(280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T+lon);
 const rm=ramc*R,mc=nrm(Math.atan2(Math.sin(rm),Math.cos(rm)*ce)/R);
 const asc=nrm(Math.atan2(Math.cos(rm),-(Math.sin(rm)*ce+Math.tan(f)*se))/R);
 const fromRA=a=>nrm(Math.atan2(Math.sin(a*R),Math.cos(a*R)*ce)/R);
 const cusp=(k,up)=>{let l=fromRA(ramc+(up?k*30:180-k*30));
  for(let j=0;j<30;j++){const d=Math.asin(se*Math.sin(l*R)),x=-Math.tan(f)*Math.tan(d);if(Math.abs(x)>1)return NaN;
   const dsa=Math.acos(x)/R,n=fromRA(up?ramc+dsa*k/3:ramc+180-(180-dsa)*k/3);if(Math.abs(dif(n,l))<1e-7){l=n;break}l=n}
  return l};
 let c=[asc,cusp(2,0),cusp(1,0),nrm(mc+180),0,0,0,0,0,mc,cusp(1,1),cusp(2,1)];
 if(c.some(isNaN))c=c.map((_,i)=>nrm(asc+30*i));
 for(let i=4;i<9;i++)c[i]=nrm(c[(i+6)%12]+180);
 return{asc,mc,cusps:c};
}

// ===== ホロスコープの組み立て =====
const jdOf=ms=>ms/864e5+2440587.5,msOf=j=>(j-2440587.5)*864e5;
const sgn=l=>SG[Math.floor(nrm(l)/30)%12];
const fmt=l=>{l=nrm(l);return sgn(l)[1]+" "+Math.floor(l%30)+"°"+String(Math.floor((l%1)*60)).padStart(2,"0")+"′"};
const md=j=>{const d=new Date(msOf(j));return(d.getMonth()+1)+"月"+d.getDate()+"日"};
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// 日本のサマータイム（1948〜1951年）
const jpDST=(y,m,d)=>{const v=y*1e4+m*100+d;return[[19480502,19480911],[19490403,19490910],[19500507,19500909],[19510506,19510908]].some(([a,b])=>v>=a&&v<=b)};
function houseOf(l,c){for(let i=0;i<12;i++)if(nrm(l-c[i])<nrm(c[(i+1)%12]-c[i]))return i+1;return 1}
function chart(p){
 const[y,m,d]=p.d.split("-").map(Number),known=!!p.t,[hh,mi]=known?p.t.split(":").map(Number):[12,0],jp=p.p>=0,
  lat=jp?PF[p.p][1]:+p.lat,lon=jp?PF[p.p][2]:+p.lon,tz=jp?9:+p.tz,dst=jp&&jpDST(y,m,d);
 const jd=jdOf(Date.UTC(y,m-1,d,hh,mi)-(tz+(dst?1:0))*36e5);
 const P=[...Array(11)].map((_,k)=>({k,l:plon(k,jd),r:retro(k,jd)}));
 const h=known?angles(jd,lat,lon):null,lon2=P.map(x=>x.l);
 if(h){P.forEach(x=>x.h=houseOf(x.l,h.cusps));lon2.push(h.asc,h.mc)}
 return{jd,P,h,known,dst,lon:lon2,n:p.n||"あなた"};
}
let MCH=null,MKY="";
const myChart=()=>{const k=JSON.stringify(S.me);if(k!==MKY){MKY=k;MCH=chart(S.me)}return MCH};
const HK=[0,1,-1,1,-1],ORB=[8,5,7,7,8],DEG=[0,60,90,120,180];
function asp(a,b,mx){const d=Math.abs(dif(a,b));let r=null;DEG.forEach((g,i)=>{const o=Math.abs(d-g);if(o<=(mx??ORB[i])&&(!r||o<r.o))r={i,o,d}});return r}
function natAsp(c){const r=[];for(let x=0;x<10;x++)for(let y=x+1;y<10;y++){const a=asp(c.lon[x],c.lon[y]);if(a)r.push({...a,x,y})}return r.sort((p,q)=>p.o-q.o)}
const pts=c=>c.known?[0,1,2,3,4,5,6,7,8,9,11,12]:[0,1,2,3,4,5,6,7,8,9];
const hz=(c,l)=>c.known?houseOf(l,c.h.cusps):0;


// ===== 時代のホロスコープ：イベント検出（plon の値を時間で追いかけ、ゼロになる点を二分法で探す）=====
const ERA_END=2488069.5;// 2100-12-31。これより先は扱わない
// 時刻の絞りこみは astronomy-engine の Search（a〜b の間で f が 0 になる時刻を、1分の精度で探す）
const AT=j=>Astronomy.MakeTime(j-2451545),JD=t=>t.ut+2451545;
function bis(f,a,b){const r=Astronomy.Search(t=>f(JD(t)),AT(a),AT(b),{dt_tolerance_seconds:60});return r?JD(r):(a+b)/2}
// f が符号を変える時刻をすべて返す（角度の 180°→-180° の飛びは除く）
function zeros(f,j0,j1,st){const r=[];let a=j0,fa=f(a);for(let j=j0+st;j<j1+st;j+=st){const b=Math.min(j,j1),fb=f(b);if(fa*fb<=0&&fa!==fb&&Math.abs(fa-fb)<90)r.push(bis(f,a,b));a=b;fa=fb;if(b>=j1)break}return r}
const STP=[1,.25,.5,.5,1,2,3,4,5,5,2];
const spd=(k,j)=>dif(plon(k,j+.25),plon(k,j-.25))*2;
// イングレス（星座を移る）
function ingr(k,j0,j1){const r=[];let a=j0,sa=Math.floor(plon(k,a)/30);for(let j=j0+STP[k];j<j1+STP[k];j+=STP[k]){const b=Math.min(j,j1),sb=Math.floor(plon(k,b)/30);if(sb!==sa){const bd=(spd(k,b)>=0?sb:sa)*30;r.push({e:"in",k,j:bis(t=>dif(plon(k,t),bd),a,b),s:sb});sa=sb}a=b;if(b>=j1)break}return r}
// 留（逆行の開始と終了）
const stat=(k,j0,j1)=>zeros(j=>spd(k,j),j0,j1,k<5?1:3).map(j=>({e:spd(k,j+1)<0?"sr":"sd",k,j}));
// 2つの天体のアスペクトが正確になる時刻
const ASG=[[0,0],[1,60],[1,-60],[2,90],[2,-90],[3,120],[3,-120],[4,180]];
const mutual=(a,b,j0,j1,st)=>ASG.flatMap(([i,g])=>zeros(j=>dif(dif(plon(a,j),plon(b,j)),g),j0,j1,st).map(j=>({e:"ax",a,b,i,j})));
// 月の満ち欠け（8フェーズ：45°ごと）
const elong=j=>nrm(plon(1,j)-plon(0,j));
// 月相（45°ごとの8フェーズ）：astronomy-engine の SearchMoonPhase
function lun(j0,j1,ph){
 const r=[];for(const p of ph||[0,1,2,3,4,5,6,7]){let j=j0;for(let g=0;g<200;g++){const t=Astronomy.SearchMoonPhase(p*45,AT(j),j1-j);if(!t||JD(t)>j1)break;r.push({e:"ph",p,j:JD(t)});j=JD(t)+1}}
 return r.sort((a,b)=>a.j-b.j);
}
// 日食・月食：astronomy-engine の SearchGlobalSolarEclipse／SearchLunarEclipse（種類もわかる）
// 結果は期間ごとに保存（だれのホロスコープでも同じなので、出生データが変わっても使い回す）
const SKYM={},skm=(k,f)=>SKYM[k]||(SKYM[k]=f());
const EKN={total:"皆既",annular:"金環",partial:"部分",hybrid:"金環皆既",penumbral:"半影"};
const ecl=(j0,j1)=>skm("e"+j0+"-"+j1,()=>{
 const r=[];for(let e=Astronomy.SearchGlobalSolarEclipse(AT(j0));JD(e.peak)<=j1;e=Astronomy.NextGlobalSolarEclipse(e.peak))r.push({e:"se",k:e.kind,j:JD(e.peak)});
 for(let e=Astronomy.SearchLunarEclipse(AT(j0));JD(e.peak)<=j1;e=Astronomy.NextLunarEclipse(e.peak))r.push({e:"le",k:e.kind,j:JD(e.peak)});
 return r.map(x=>({...x,l:plon(1,x.j)})).sort((a,b)=>a.j-b.j)});
// 季節の始まり（春分・夏至・秋分・冬至）
// 季節の始まり：astronomy-engine の Seasons（春分・夏至・秋分・冬至）
function seasons(j0,j1){const r=[];for(let y=yr(j0)-1;y<=yr(j1)+1;y++){const s=Astronomy.Seasons(y);[[0,s.mar_equinox],[90,s.jun_solstice],[180,s.sep_equinox],[270,s.dec_solstice]].forEach(([g,t])=>{const j=JD(t);if(j>=j0&&j<=j1)r.push({e:"sn",g,j})})}return r.sort((a,b)=>a.j-b.j)}
// 月のボイド：月がいまの星座で最後のアスペクトをとってから、次の星座に入るまで
function voidOf(j){
 const s=Math.floor(plon(1,j)/30),a=zeros(t=>dif(plon(1,t),s*30),j-3,j,.25).pop()??j-2.5,
  b=zeros(t=>dif(plon(1,t),(s+1)*30),j,j+3,.25)[0];
 const asp=[0,2,3,4,5,6,7,8,9].flatMap(k=>mutual(1,k,a,b,.1)).sort((x,y)=>x.j-y.j),last=asp.pop();
 return{a:last?last.j:a,b,s,last};
}
