// 出生データの入力とホロスコープタブ（ホロスコープの図・アスペクトの分類・マイホロスコープの問題）
// ===== 出生データの入力 =====
function entry(kind,i){
 cur=null;editing=true;
 const pp=kind==="pp",p=(pp?S.people[i]:S.me)||{n:"",d:"",t:"",p:12,lat:"",lon:"",tz:9},cancel=pp?"compat()":"chartV()";
 show(`<div class="card"><h2>${pp?"相手の出生データ":"あなたの出生データ"}</h2><p>入力した情報はこの端末の中だけに保存され、外に送られることはありません。</p>${pp?'<p class="warn">相手の生年月日や出生時間は大切な個人情報です。本人の了承を得てから使いましょう。出生時間がわからなければ、日付だけでも見られます（その場合ハウスは出しません）。</p>':""}
 <label class="f">名前（ニックネーム）<input id="fn" value="${esc(p.n)}" placeholder="${pp?"例：ゆか":"あなた"}" maxlength="20"></label>
 <label class="f">生年月日<input id="fd" type="date" min="1900-01-01" max="2100-12-31" value="${esc(p.d||"2000-01-01")}"></label>
 <label class="f">出生時間<input id="ft" type="time" value="${esc(p.t)}" ${p.d&&!p.t?"disabled":""}></label>
 <label class="ck"><input type="checkbox" id="fu" ${p.d&&!p.t?"checked":""} onchange="document.getElementById('ft').disabled=this.checked">出生時間がわからない</label>
 <label class="f">出生地<select id="fp" onchange="document.getElementById('cx').hidden=this.value!=='-1'">${PF.map((x,j)=>`<option value="${j}" ${p.p==j?"selected":""}>${x[0]}</option>`).join("")}<option value="-1" ${p.p==-1?"selected":""}>その他（海外など）</option></select></label>
 <div id="cx" ${p.p==-1?"":"hidden"}><label class="f">緯度（北緯は＋、南緯は−）<input id="fla" value="${esc(p.lat)}" placeholder="例：37.57"></label><label class="f">経度（東経は＋、西経は−）<input id="flo" value="${esc(p.lon)}" placeholder="例：126.98"></label><label class="f">UTCとの時差（日本は9、生まれた時のサマータイムも含める）<input id="ftz" value="${esc(p.tz)}" placeholder="例：9"></label></div>
 <p class="err" id="fe" role="alert"></p></div>
 <button class="btn" onclick="saveP('${kind}',${pp&&i!=null?i:-1})">保存する</button><button class="btn ghost" onclick="${cancel}">キャンセル</button>${pp&&i!=null?`<button class="btn ghost" id="dl" onclick="delP(${i},this)">この人を削除</button>`:""}`);
}
function saveP(kind,i){
 const v=id=>document.getElementById(id).value.trim(),err=t=>{document.getElementById("fe").textContent=t};
 const d=v("fd"),u=document.getElementById("fu").checked,t=u?"":v("ft"),p=+v("fp");
 if(!/^\d{4}-\d\d-\d\d$/.test(d))return err("生年月日を入力してください");
 const y=+d.slice(0,4);if(y<1900||y>2100)return err("1900〜2100年の日付で入力してください");
 if(!u&&!/^\d\d:\d\d/.test(t))return err("出生時間を入力するか、「出生時間がわからない」にチェックを入れてください");
 const o={n:v("fn").slice(0,20),d,t:t.slice(0,5),p};
 if(p<0){
  const la=parseFloat(v("fla")),lo=parseFloat(v("flo")),tz=parseFloat(v("ftz"));
  if(!(Math.abs(la)<=90))return err("緯度は -90〜90 の数字で入力してください");
  if(!(Math.abs(lo)<=180))return err("経度は -180〜180 の数字で入力してください");
  if(!(tz>=-12&&tz<=14))return err("時差は -12〜14 の数字で入力してください");
  Object.assign(o,{lat:la,lon:lo,tz});
 }
 if(kind==="me"){S.me=o;save();chartV();return}
 if(!o.n)o.n="相手"+(i>=0?i+1:S.people.length+1);
 if(i>=0)S.people[i]=o;else{S.people.push(o);i=S.people.length-1}
 save();compatR(i);
}
function delP(i,b){b=b||document.getElementById("dl");if(!b.dataset.ok){b.dataset.ok=1;b.textContent="もう一度で削除";return}S.people.splice(i,1);save();compat()}

// ===== アスペクトの分類（メジャー＋マイナー）=====
// i: 0〜4 はメジャー（AS の順）、5〜8 はマイナー（MINA の順）
const MINA=[["⚺","セミセクスタイル","30°","小さな調整",30,2],["∠","セミスクエア","45°","小さな摩擦",45,2],["⚼","セスキコードレート","135°","もどかしさ",135,2],["⚻","クインカンクス","150°","調整・ずれ",150,3]];
const AX=i=>i<5?AS[i]:MINA[i-5];
const GRP=i=>i>4?"mn":HK[i]>0?"hm":HK[i]<0?"tn":"fu";
const GNAME={hm:"調和",tn:"緊張",fu:"融合",mn:"マイナー"},GCOL={hm:"#4A90D9",tn:"#D9534F",fu:"#D4A017",mn:"#8A93A6"};
const GVERB={hm:"協力し合います",tn:"せめぎ合い、成長の原動力になります",fu:"一体となって働きます",mn:"小さく影響し合います"};// 代表の言い回し（画面では phr() で言い換える）
const STR=o=>o<1?"強":o<3?"中":"弱";
// ハウスの3つのテーマ帯（個人・他者・社会）
const BAND=["#6CCFAE","#F29BB8","#AE9BEF"],BANDN=[["個人の領域","1〜4室：自分・お金・コミュニケーション・家庭"],["他者との領域","5〜8室：恋愛・日々の仕事・パートナー・共有"],["社会・普遍の領域","9〜12室：学び・社会・仲間・無意識"]];
// 天体どうし（＋ASC・MC）のアスペクトを全部。オーブが小さい順。
function allAsp(c){
 const ks=pts(c),r=[];
 for(let a=0;a<ks.length;a++)for(let b=a+1;b<ks.length;b++){
  const x=ks[a],y=ks[b];if(x>=11&&y>=11)continue;
  const d=Math.abs(dif(c.lon[x],c.lon[y]));let best=null;
  DEG.forEach((g,i)=>{const o=Math.abs(d-g);if(o<=ORB[i]-(y>=11?3:0)&&(!best||o<best.o))best={i,o}});
  if(!best)MINA.forEach((m,j)=>{const o=Math.abs(d-m[4]);if(o<=m[5]&&(!best||o<best.o))best={i:5+j,o}});
  if(best)r.push({x,y,d,...best,id:x+"-"+y});
 }
 return r.sort((p,q)=>p.o-q.o);
}
// 主要な形（ステリウム・グランドトライン・Tスクエア・グランドクロス・ヨッド）
function patterns(c){
 const A=allAsp(c).filter(a=>a.y<10),has=(x,y,i)=>A.some(a=>a.x===Math.min(x,y)&&a.y===Math.max(x,y)&&a.i===i),id=(x,y)=>Math.min(x,y)+"-"+Math.max(x,y),r=[],seen=new Set;
 const add=(k,p)=>{if(!seen.has(k)){seen.add(k);r.push(p)}},P=[...Array(10).keys()];
 const pairIds=ks=>{const o=[];ks.forEach((x,i)=>ks.slice(i+1).forEach(y=>{if(A.some(a=>a.id===id(x,y)))o.push(id(x,y))}));return o};
 const bySign={};P.forEach(k=>{const s=Math.floor(c.lon[k]/30);(bySign[s]=bySign[s]||[]).push(k)});
 Object.entries(bySign).forEach(([s,ks])=>{if(ks.length>=3)add("st"+s,{n:"ステリウム",t:`${SG[s][1]}に ${ks.map(k=>BN[k]).join("・")}`,b:`3つ以上の天体が1つの星座に集まる形。${SG[s][1]}のテーマ「${SG[s][5]}」が人生の大きな柱になります。`,ids:pairIds(ks)})});
 if(c.known){const byH={};P.forEach(k=>{(byH[c.P[k].h]=byH[c.P[k].h]||[]).push(k)});Object.entries(byH).forEach(([h,ks])=>{if(ks.length>=3)add("sh"+h,{n:"ハウスのステリウム",t:`第${h}ハウスに ${ks.map(k=>BN[k]).join("・")}`,b:`3つ以上の天体が同じハウスに集まる形。「${HS[h-1]}」の分野に、人生のエネルギーが集中しやすい配置です。`,ids:pairIds(ks)})})}
 for(const a of P)for(const b of P)for(const d of P){
  if(!(a<b&&b<d))continue;
  if(has(a,b,3)&&has(b,d,3)&&has(a,d,3)){const e=sgn(c.lon[a])[2];add("gt"+[a,b,d],{n:"グランドトライン",t:`${BN[a]}・${BN[b]}・${BN[d]}（${e}）`,b:"3つの天体が120°ずつ正三角形を作る形。才能が自然に流れる一方、楽に流れすぎて努力を忘れやすい面も。",ids:[id(a,b),id(b,d),id(a,d)]})}
 }
 for(const a of P)for(const b of P){if(!(a<b)||!has(a,b,4))continue;
  for(const t of P){if(t===a||t===b)continue;
   if(has(a,t,2)&&has(b,t,2)){
    const q=P.find(u=>u!==t&&has(u,t,4)&&has(a,u,2)&&has(b,u,2));
    if(q!=null){const k=[a,b,t,q].sort().join();add("gc"+k,{n:"グランドクロス",t:[a,b,t,q].map(k=>BN[k]).join("・"),b:"2組のオポジションが十字を作る形。四方から引っぱられる強い緊張が、粘り強さと行動力を鍛えます。",ids:[id(a,b),id(t,q),id(a,t),id(b,t),id(a,q),id(b,q)]})}
    else add("ts"+[a,b,t],{n:"Tスクエア",t:`${BN[a]}☍${BN[b]}、頂点は${BN[t]}`,b:`オポジションの2天体が、どちらも${BN[t]}と90°をとる形。頂点の${BN[t]}（${TH[t]}）が、エネルギーの出口であり課題になります。`,ids:[id(a,b),id(a,t),id(b,t)]});
   }}}
 for(const a of P)for(const b of P){if(!(a<b)||!has(a,b,1))continue;
  for(const t of P)if(t!==a&&t!==b&&has(a,t,8)&&has(b,t,8))add("yd"+[a,b,t],{n:"ヨッド（神の指）",t:`${BN[a]}・${BN[b]}、頂点は${BN[t]}`,b:`セクスタイルの2天体が、どちらも${BN[t]}と150°をとる細長い三角形。頂点の${BN[t]}に「調整し続けることで見つかる特別な役割」があるとされます。（150°はマイナーアスペクトなので、線を見るにはマイナー表示をオンに）`,ids:[id(a,b),id(a,t),id(b,t)]})}
 return r;
}

// ===== ホロスコープの図 =====
// c：内側のホロスコープ。o を渡すと外側に相手の天体を並べた二重円になる。
// lines：結ぶ線 [{l1,l2,g:グループ,id,o:オーブ}]。省略するとホロスコープ自身のアスペクト。
function wheel(c,o,lines){
 const base=c.known?c.h.asc:0,V=o?212:186,ang=l=>(180+l-base)*R,X=(l,r)=>(r*Math.cos(ang(l))).toFixed(1),Y=(l,r)=>(-r*Math.sin(ang(l))).toFixed(1),P=(l,r)=>`x="${X(l,r)}" y="${Y(l,r)}"`,
  ln=(l1,r1,l2,r2,cl,ex="")=>`<line x1="${X(l1,r1)}" y1="${Y(l1,r1)}" x2="${X(l2,r2)}" y2="${Y(l2,r2)}" class="${cl}" ${ex}/>`,
  sec=(l1,l2,r1,r2)=>{const lg=nrm(l2-l1)>180?1:0;return`M${X(l1,r2)} ${Y(l1,r2)}A${r2} ${r2} 0 ${lg} 0 ${X(l2,r2)} ${Y(l2,r2)}L${X(l2,r1)} ${Y(l2,r1)}A${r1} ${r1} 0 ${lg} 1 ${X(l1,r1)} ${Y(l1,r1)}Z`},
  U=(k,l,r,z)=>`<use href="#g-${k}" x="${(+X(l,r)-z/2).toFixed(1)}" y="${(+Y(l,r)-z/2).toFixed(1)}" width="${z}" height="${z}" style="color:${gcol(k)}"/>`,
  spread=ps=>{ps.sort((a,b)=>a.l-b.l);for(let it=0;it<12;it++)for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length],g=nrm(b.d-a.d);if(g<10&&ps.length>1){a.d-=(10-g)/2;b.d+=(10-g)/2}}return ps};
 let s=`<svg viewBox="-${V} -${V} ${2*V} ${2*V}" role="img" aria-label="${o?"二重円ホロスコープ（内側："+esc(c.n)+"、外側："+esc(o.n)+"）":esc(c.n)+"のホロスコープの図"}"><circle r="${o?206:166}" class="w0"/>`;
 if(c.known)c.h.cusps.forEach((l,i)=>{const occ=c.P.slice(0,10).some(p=>p.h===i+1);s+=`<path d="${sec(l,c.h.cusps[(i+1)%12],64,140)}" fill="${BAND[Math.floor(i/4)]}" fill-opacity="${occ?.32:.07}"/>`});
 s+=`<circle r="140" class="w1"/><circle r="64" class="w1"/>${o?'<circle r="166" class="w1"/>':""}`;
 for(let i=0;i<12;i++)s+=ln(i*30,140,i*30,166,"w1")+U("s"+i,i*30+15,153,17);
 if(c.known){
  c.h.cusps.forEach((l,i)=>{const t=i%3;s+=ln(l,64,l,t?140:(o?206:166),["ca","cs","cc"][t])+`<text ${P(l+nrm(c.h.cusps[(i+1)%12]-l)/2,74)} class="hn">${i+1}</text>`});
  s+=`<text ${P(c.h.asc+(o?4:0),o?90:176)} class="ax">AC</text><text ${P(c.h.mc+(o?4:0),o?90:176)} class="ax">MC</text>`;
 }
 (lines||allAsp(c).filter(a=>a.i<5||S.minor).map(a=>({l1:c.lon[a.x],l2:c.lon[a.y],g:GRP(a.i),id:a.id,o:a.o}))).forEach(a=>{s+=ln(a.l1,64,a.l2,64,"al "+a.g,`id="al${a.id}" stroke-width="${Math.max(.6,Math.min(2.6,2.6-a.o*.3)).toFixed(2)}"`)});
 spread(c.P.slice(0,S.lv>=2&&!o?11:10).map(x=>({...x,d:x.l}))).forEach(p=>{s+=ln(p.l,140,p.l,131,"w3")+U(p.k<10?"p"+p.k:"nn",p.d,114,19).replace("<use ",`<use class="pt" style="--i:${p.k}" ${p.k<10?`onclick="ptap(this,${p.k})"`:""} `)+(p.r?`<text ${P(p.d,99)} class="rx">R</text>`:"")});
 if(o)spread(o.P.slice(0,10).map(x=>({...x,d:x.l}))).forEach(p=>{s+=ln(p.l,166,p.l,173,"w3")+U("p"+p.k,p.d,188,19)+(p.r?`<text ${P(p.d,202)} class="rx">R</text>`:"")});
 return s+"</svg>";
}
// 図の線のハイライト（リストやマトリクスをタップしたとき）
let HLBACK=null;
function hl(ids,label,from){
 const sv=document.querySelector(".wheel svg"),cap=document.getElementById("hlc");if(!sv||!cap)return;
 sv.querySelectorAll(".al.hi").forEach(e=>e.classList.remove("hi"));
 const list=ids?ids.split(","):[];list.forEach(i=>{const e=document.getElementById("al"+i);if(e)e.classList.add("hi")});
 sv.classList.toggle("dim",list.length>0);cap.hidden=!list.length;
 if(list.length){cap.querySelector("span").innerHTML=G("<span>図で表示中："+esc(label)+"</span>");HLBACK=from||null;document.querySelector(".wheel").scrollIntoView({behavior:calm()?"auto":"smooth",block:"start"})}
}
function hlBack(){const e=HLBACK&&document.getElementById(HLBACK);hl("");if(e)e.scrollIntoView({behavior:calm()?"auto":"smooth",block:"center"})}
function tgMinor(){S.minor=!S.minor;save();ACC["a-as"]=true;redo()}

// ===== ホロスコープタブ（要約 → 折りたたみの詳細。中身はレベルで変わる）=====
const ACC={};
function accT(e){ACC[e.id]=e.open}
const acc=(id,title,body,open)=>`<details class="acc" id="${id}" ${(ACC[id]??open)?"open":""} ontoggle="accT(this)"><summary>${title}</summary><div class="accb">${body}</div></details>`;
// ===== マイホロスコープから問題を作る =====
// tp：その問題に必要なレッスンの id（5ユニットごとの特別レッスンで、まだ習っていない問題を外すのに使う）
function myQs(c){
 const q0=[],s=k=>sgn(c.lon[k]);let tp="sign-glyph";const q={push:x=>q0.push(Object.assign(x,{tp}))};
 [0,1,2,3,4,5,6].forEach(k=>q.push([`あなたの${BN[k]}は何座？`,BG[k],s(k)[1],nm,`あなたの${BN[k]}は${s(k)[1]}。${ROLE[k]}が「${s(k)[5]}」のスタイルで表れます。`]));
 tp="element";[0,1,3].forEach(k=>q.push([`あなたの${BN[k]}がいる星座のエレメントは？`,"",s(k)[2],EL4,`${s(k)[1]}は${s(k)[2]}のエレメント（${EDESC[s(k)[2]]}）`]));
 tp="ruler";q.push(["あなたの太陽がいる星座の支配星は？","",s(0)[4],pn,`${s(0)[1]}の支配星は${s(0)[4]}`]);
 if(c.known){
  tp="angles";q.push(["あなたのASC（上昇点）は何座？","",s(11)[1],nm,`ASCは${s(11)[1]}。第一印象に${s(11)[5]}の雰囲気が出ます。`]);
  q.push(["あなたのチャートルーラー（ASCの星座の支配星）は？","",s(11)[4],pn,`ASCが${s(11)[1]}なので、チャートルーラーは${s(11)[4]}`]);
  tp="house";[0,1,3,4].forEach(k=>{const h=c.P[k].h;q.push([`あなたの${BN[k]}は第何ハウス？`,BG[k],HN[h-1],HN,`第${h}ハウス：${HS[h-1]}`])});
 }
 tp="aspect";natAsp(c).slice(0,4).forEach(a=>q.push([`あなたの${BN[a.x]}と${BN[a.y]}は約${DEG[a.i]}°。このアスペクトは？`,"",AS[a.i][1],ASN,`${AS[a.i][0]} ${AS[a.i][1]}（${AS[a.i][2]}）：${AS[a.i][3]}`]));
 return q0;
}
