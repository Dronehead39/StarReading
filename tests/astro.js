// 天体位置とハウス（プラシーダス）の計算を、Swiss Ephemeris の参照値（tests/reference.json）と比べる。
// 使い方: node tests/astro.js index.html
// 許容誤差：太陽・月・ノード・ASC・MC・カスプは 3分角、惑星は 0.3°（木星・土星がいちばん大きい）。
// 極に近い緯度（66°以上）ではプラシーダスが作れないので、アプリは等分ハウスに切り替える（参照値は 60°まで）。
const fs=require("fs"),path=require("path");
const html=fs.readFileSync(process.argv[2]||"index.html","utf8"),js=html.split("<script>")[1].split("</script>")[0];
const a=js.indexOf("/*ASTRO*/"),b=js.indexOf("/*/ASTRO*/");
const E=new Function(js.slice(a,b)+";return{plon,angles,plat}")();
const ref=JSON.parse(fs.readFileSync(path.join(__dirname,"reference.json"),"utf8")).cases;
const d=(x,y)=>Math.abs(((x-y)%360+540)%360-180);
const TOL=[.05,.05,.3,.3,.3,.3,.3,.3,.3,.3,.05],NM="太陽 月 水星 金星 火星 木星 土星 天王星 海王星 冥王星 ノード".split(" ");
let fails=0;const worst={};
const note=(k,v,tol,c)=>{worst[k]=Math.max(worst[k]||0,v);if(v>tol){fails++;console.log("NG",k,(v*60).toFixed(1)+"′",JSON.stringify({jd:c.jd,lat:c.lat,lon:c.lon}))}};
for(const c of ref){
 c.pl.forEach((v,k)=>note(NM[k],d(E.plon(k,c.jd),v),TOL[k],c));
 const h=E.angles(c.jd,c.lat,c.lon);
 note("ASC",d(h.asc,c.asc),.05,c);note("MC",d(h.mc,c.mc),.05,c);
 c.cusps.forEach((v,i)=>note("カスプ",d(h.cusps[i],v),.05,c));
}
console.log("最大誤差（分角）:",Object.entries(worst).map(([k,v])=>k+" "+(v*60).toFixed(1)).join("・"));
console.log(ref.length+"件を確認; fails =",fails);process.exitCode=fails?1:0;
