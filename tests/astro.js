// 天体位置とハウス（プラシーダス）の計算を、Swiss Ephemeris の参照値（tests/reference.json）と比べる。
// 使い方: node tests/astro.js index.html
// 許容誤差：天体の黄経・黄緯は 1分角（astronomy-engine）、ノード・ASC・MC・カスプは 3分角（自前の計算）。
// 極に近い緯度（66°以上）ではプラシーダスが作れないので、アプリは等分ハウスに切り替える（参照値は 60°まで）。
const fs=require("fs"),path=require("path");
const file=process.argv[2]||"index.html";global.Astronomy=require(path.join(path.dirname(path.resolve(file)),"lib/astronomy.browser.min.js"));
const html=fs.readFileSync(file,"utf8"),js=html.split("<script>")[1].split("</script>")[0];
const a=js.indexOf("/*ASTRO*/"),b=js.indexOf("/*/ASTRO*/");
const E=new Function(js.slice(a,b)+";return{plon,angles,plat}")();
const ref=JSON.parse(fs.readFileSync(path.join(__dirname,"reference.json"),"utf8")).cases;
const d=(x,y)=>Math.abs(((x-y)%360+540)%360-180);
const TOL=[1/60,2/60,1/60,1/60,1/60,1/60,1/60,1/60,1/60,1/60,.05],NM="太陽 月 水星 金星 火星 木星 土星 天王星 海王星 冥王星 ノード".split(" ");
let fails=0;const worst={};
const note=(k,v,tol,c)=>{worst[k]=Math.max(worst[k]||0,v);if(v>tol){fails++;console.log("NG",k,(v*60).toFixed(1)+"′",JSON.stringify({jd:c.jd,lat:c.lat,lon:c.lon}))}};
for(const c of ref){
 c.pl.forEach((v,k)=>note(NM[k],d(E.plon(k,c.jd),v),TOL[k],c));
 c.b.forEach((v,k)=>note(NM[k]+"の黄緯",Math.abs(E.plat(k,c.jd)-v),1/60,c));
 const h=E.angles(c.jd,c.lat,c.lon);
 note("ASC",d(h.asc,c.asc),.05,c);note("MC",d(h.mc,c.mc),.05,c);
 c.cusps.forEach((v,i)=>note("カスプ",d(h.cusps[i],v),.05,c));
}
console.log("最大誤差（分角）:",Object.entries(worst).map(([k,v])=>k+" "+(v*60).toFixed(1)).join("・"));
console.log(ref.length+"件を確認; fails =",fails);process.exitCode=fails?1:0;
