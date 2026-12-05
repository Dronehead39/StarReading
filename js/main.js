// 起動と更新チェック。いちばん最後に読み込む
// ===== 起動 =====
setCalm();skyBg();setupGear();matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",setCalm);
home();
IGP.then(()=>{if(!cur&&!editing)again()});
// アプリ版は、ファイルがアプリの中にあるので Service Worker も更新チェックも使わない（更新は App Store から）
if("serviceWorker"in navigator&&!isNative())addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
// 更新チェック：iPhone はアプリを裏で待たせておくので、画面に戻るたびにサーバーの index.html・css・js・JSON と見比べる。
// 中身が変わっていて、クイズ中・入力中でなければ読み込み直して新しい版にする。
let base=null;
const latest=()=>Promise.all(["./","lib/astronomy.browser.min.js","css/app.css","js/astro.js","js/data.js","js/common.js","js/integral.js","js/learn.js","js/chart.js","js/sky3d.js","js/fortune.js","js/lessons.js","js/main.js","integral/planet_quadrant.json","integral/aspect_quadrant.json","integral/planet_stage.json","integral/course.json","learn/reads.json"].map(u=>fetch(u,{cache:"no-store"}).then(r=>r.ok?r.text():""))).then(a=>a.join("\n")).catch(()=>null);
if(location.protocol.startsWith("http")&&!isNative()){
 latest().then(t=>{base=t});
 document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible")return;
  navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});
  latest().then(t=>{if(!t)return;if(base===null){base=t;return}if(t!==base&&!cur&&!editing)location.reload()});
 });
}
