// 学ぶタブ（道・クイズ・練習）
// ===== 学ぶタブ =====
const allQs=()=>L.flatMap(l=>l.qs).concat(IG?IG.co.units.filter(u=>!L.some(l=>l.ig===u.id)).flatMap(u=>u.qs):[]);
function home(){
 idle(home);
 const wk=dueQs().length,dn=L.filter(l=>S.done[l.id]).length;
 show(`<header><div><b>星読みレッスン</b><small>${dn}/${L.length} レッスン完了</small></div><div class="stats"><span>連続 ${streakNow()}日</span><button class="skyb" onclick="starSky()" aria-label="あなたの星空：灯った星 ${litN()}">✦ ${litN()}</button></div></header>
 ${hint?`<div class="card hint" role="note"><h2>ホーム画面に追加しよう</h2><p>アプリのように全画面で使えます。</p><ol><li>画面下（または上）の ${SHARE} 共有ボタンを押す</li><li>「ホーム画面に追加」を選ぶ</li><li>右上の「追加」を押す</li></ol><button class="btn" onclick="hideHint()">わかった</button></div>`:""}
 ${moonCard()}${goalCard()}${skyCard()}
 <div class="tools"><div class="igw"><button class="tool wide ig" onclick="igHome()">インテグラル理論コース<small>4象限と発達段階で、自分の星を深く読む</small></button><button class="qbtn" onclick="igAbout()" aria-label="インテグラル理論とは？">？</button></div><button class="tool" onclick="kigo(0)">記号のなりたち<small>○☾＋で読み解く</small></button><button class="tool" onclick="cards()">記号カード<small>めくって覚える</small></button>${S.me?`<button class="tool wide" onclick="myQuiz('home')">マイホロスコープで学ぶ<small>自分の星の配置をクイズで覚えよう</small></button>`:`<button class="tool wide" onclick="chartV()">自分のホロスコープを作る<small>生まれた日の星の配置から学べます</small></button>`}<button class="tool wide prc" onclick="practice()">練習<small>${wk?`今日の復習 ${wk}問・`:""}弱点・チェックしたカード・ランダム復習</small></button></div>
 <div class="mapbar"><button class="btn ghost" onclick="courseMap()">コース全体を見る</button></div>
 ${pathMap()}<button class="nowb" onclick="goNow()" aria-label="いまのレッスンの場所へ移動">いまの場所へ</button>
 <div class="set"><button onclick="openSet()">設定（効果音・振動・演出・テーマ）</button><button onclick="about()">このアプリについて</button><button onclick="privacy()">プライバシーポリシー</button><button id="rs" onclick="reset()">進捗をリセット</button></div>`+tabs(0));
 SCR="home";if(HY)scrollTo(0,HY);ugScroll();
 const nw=document.getElementById("now");try{if(nw&&nw.getBoundingClientRect&&nw.getBoundingClientRect().top>innerHeight*.8)nw.scrollIntoView({block:"center"})}catch(e){}
}
// ----- 学ぶタブの道（Duolingo 風）：セクション → ユニット → レッスンを1本の道に並べる -----
const SCOL={s1:"#7A4FC4",s2:"#C98A12",s3:"#C4457A",s4:"#2E86AB",s5:"#16806B",s6:"#3B4CCA",s7:"#E07E99",s8:"#2A8F88",s9:"#8A3B54"};
// 道に並ぶもの：レッスン（k:"l"）、ユニットの最後の復習（k:"rv"、id は "rv:ユニットid"）、セクションの最後のチェックポイント（k:"cp"、id は "cp:セクションid"）
// 5ユニットごとに、自分のホロスコープで答える特別レッスン（k:"my"、id は "my:ユニットid"）をユニットの復習のあとに置く
const steps=()=>{let n=0;return COURSE.flatMap(sc=>[...sc.units.flatMap(u=>[...u.ls.map(id=>({sc,u,id,k:"l"})),{sc,u,id:"rv:"+u.id,k:"rv"},...(++n%5===0?[{sc,u,id:"my:"+u.id,k:"my"}]:[])]),{sc,id:"cp:"+sc.id,k:"cp"}])};
const FLAG='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4"/><path d="M6 4h11l-2.5 4L17 12H6"/></svg>';
const RVG='<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>';
// 復習・チェックポイントの問題：範囲のレッスンの問題を混ぜる（自分のホロスコープのレッスンは、出生データがあるときだけ）
const nodeLs=x=>(x.k==="rv"?x.u.ls:x.sc.units.flatMap(u=>u.ls)).map(id=>L[LX(id)]).filter(l=>(!l.my||S.me)&&l.qs.length);
// 特別レッスンの問題：自分のホロスコープの問題のうち、ここまでの道で習ったレッスンの分だけ
const learnedTo=id=>{const st=steps(),k=st.findIndex(y=>y.id===id);return new Set(st.slice(0,k).filter(y=>y.k==="l").map(y=>y.id))};
const nodeQs=x=>x.k==="my"?(S.me?myQs(myChart()).filter(q=>learnedTo(x.id).has(q.tp)):[]):nodeLs(x).flatMap(l=>l.qs);
const NODE={rv:{n:10,hp:5,t:"ユニットの復習"},cp:{n:15,hp:3,t:"チェックポイント"},my:{n:10,hp:5,t:"自分のホロスコープで答える"}};
const MYG='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M3 12h4.5M16.5 12H21M12 3v4.5M12 16.5V21"/></svg>';
const findStep=id=>steps().find(x=>x.id===id);
function nodeIntro(id){
 idle(()=>nodeIntro(id));if(id.startsWith("my:"))return myIntro(id);const st=steps(),k=st.findIndex(y=>y.id===id),x=st[k],op=isOpen(st,k),c=SCOL[x.sc.id],N=NODE[x.k],ls=nodeLs(x);
 const what=x.k==="rv"?`ユニット「${x.u.t}」`:`セクション${x.sc.id.slice(1)}「${x.sc.t}」`;
 show(`<div class="card"><h2>${x.k==="cp"&&!op?"飛び級試験":N.t}</h2><p>${what}のレッスンから、${N.n}問が混ざって出ます。${x.k==="cp"?`<br>ミスが${N.hp-1}回までなら合格。${op?"合格すると次のセクションへ進めます。":"<b>合格すると、ここまでのレッスンがすべて開きます。</b>"}`:`<br>このユニットで学んだことを、まとめて確かめましょう。`}</p>
 ${ls.map(l=>`<div class="row"><span>${l.t}</span><span>${S.done[l.id]?"★".repeat(S.done[l.id]):"まだ"}</span></div>`).join("")}</div>
 ${ls.length?`<button class="btn" style="background:${c}" onclick="nodeQuiz('${id}')">${x.k==="cp"&&!op?"飛び級試験を受ける":"始める"}</button>`:x.sc.id==="s8"&&!IG?`<p>インテグラル理論の文章を読み込めませんでした。インターネットにつないで開き直してください。</p>`:`<p>このユニットは、あなたのホロスコープから問題を作ります。まず出生データを入力しましょう。</p><button class="btn" onclick="entry('me')">出生データを入力する</button>`}<button class="btn ghost" onclick="home()">戻る</button>`);
}
function myIntro(id){
 const x=findStep(id),n=COURSE.flatMap(sc=>sc.units).indexOf(x.u)+1,qs=nodeQs(x);
 show(`<div class="card"><h2>自分のホロスコープで答える</h2><p>ユニット${n}まで、おつかれさまでした。ここまで学んだことを、<b>あなた自身のホロスコープ</b>で確かめます。答えが、そのままあなたの星の話です。</p>
 ${S.me?`<p class="mute">いまの範囲で作れる問題：${qs.length}問${S.me.t?"":"（出生時間がわからないので、ハウスとASCの問題は出ません）"}</p>`:"<p>このレッスンには、出生データが必要です。入力しなくても、先のレッスンには進めます。</p>"}</div>
 ${S.me?`<button class="btn" style="background:#7A4FC4" onclick="nodeQuiz('${id}')" ${qs.length?"":"disabled"}>始める</button>`:`<button class="btn" onclick="entry('me')">出生データを入力する</button>`}<button class="btn ghost" onclick="home()">戻る</button>`);
}
function nodeQuiz(id){const x=findStep(id),N=NODE[x.k];run(sh(nodeQs(x)),{rv:-5,cp:-6,my:-7}[x.k],x.k==="my"?"#7A4FC4":SCOL[x.sc.id],N.n);if(cur){cur.node=id;cur.hp=N.hp}}
// 開いているレッスン：いちばん先まで終えたレッスンの、すぐ次まで（あとから途中にレッスンが増えても、鍵はかからない）
// 特別レッスン（k:"my"）は道をふさがない：出生データがなくても先へ進めるように、その次のレッスンも開く
const isOpen=(st,k)=>{let f=-1;st.forEach((x,j)=>{if(S.done[x.id])f=j});let g=f+1;while(st[g]&&st[g].k==="my")g++;return k<=g};
const LOCK='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function pathMap(){
 const st=steps(),now=st.findIndex((x,k)=>!S.done[x.id]&&isOpen(st,k)&&(x.k!=="my"||S.me)),off=[0,52,76,52,0,-52,-76,-52];
 return`<div class="map">`+COURSE.map(sc=>{
  const ids=sc.units.flatMap(u=>u.ls),dn=ids.filter(id=>S.done[id]).length;
  return`<section class="sec" id="sc-${sc.id}" style="--sc:${SCOL[sc.id]}"><div class="sech"><small>セクション${sc.id.slice(1)}</small><b>${sc.t}</b><p>${sc.d}</p><div class="secbar"><i style="width:${dn/ids.length*100}%"></i></div><small>${dn}/${ids.length} レッスン</small></div>`
  +sc.units.map((u,ui)=>`<div class="uh" id="u-${u.id}" data-ug="${ugCol(sc.id,ui)}"><small>ユニット${ui+1}</small><b>${u.t}</b></div><div class="path">`+st.filter(y=>y.u===u).map(y=>node(y.id)).join("")+`</div>`).join("")
  +`<div class="path">${node("cp:"+sc.id)}</div></section>`}).join("")+`</div>`;
 function node(id){
  const k=st.findIndex(y=>y.id===id),x=st[k],op=isOpen(st,k),cur=k===now,d=S.done[id],l=x.k==="l"?L[LX(id)]:null;
  const t=l?l.t:NODE[x.k].t,c=l?l.c:x.k==="my"?"#7A4FC4":SCOL[x.sc.id];
  // 鍵のかかったチェックポイントだけは押せる（飛び級試験）
  const go=l?`intro(${LX(id)})`:`nodeIntro('${id}')`,tap=op||x.k==="cp";
  const g=!op&&x.k!=="cp"?LOCK:l?l.g:{rv:RVG,cp:FLAG,my:MYG}[x.k];
  return`<button class="node ${x.k}${op?"":" lock"}${cur?" now":""}"${cur?' id="now"':""} style="--c:${op?c:"#AEB7C6"};transform:translateX(${x.k==="cp"?0:off[k%8]}px)" onclick="${tap?go:"lockMsg()"}" aria-label="${t}${op?"":x.k==="cp"?"（飛び級試験を受けられます）":"（まだ開いていません）"}">${cur?'<span class="bub">スタート</span>':""}<span class="g">${g}</span><span class="n">${t}${!op&&x.k==="cp"?"<small>飛び級できます</small>":""}</span>${d?`<i aria-label="星${d}">${"★".repeat(d)}${"☆".repeat(3-d)}</i>`:""}</button>`}
}
// ユニットごとの背景のグラデーション：セクションの色を土台に、ユニットごとに色相を少しずつずらす。
// 画面の真ん中より上にある最後のユニットの色へ、2枚の層を重ねてなめらかに切り替える（学ぶタブのときだけ）
function ugCol(sid,ui){
 const h=SCOL[sid].slice(1),[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,s=d?d/(1-Math.abs(2*l-1)):0;
 let hu=d?mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4:0;hu=(hu*60+360+(ui%2?14:-10)*Math.ceil(ui/2))%360;
 return`hsl(${hu.toFixed(0)} ${(s*100).toFixed(0)}% ${(l*100).toFixed(0)}%)`;
}
let UGC="",UGK=0;
function ugSet(c){
 const b=document.getElementById("ubg");if(!b||c===UGC)return;UGC=c;UGK^=1;
 const[x,y]=b.children;(UGK?x:y).style.background=c?`linear-gradient(180deg,${c} 0%,transparent 75%)`:"none";(UGK?x:y).classList.add("on");(UGK?y:x).classList.remove("on");
}
function ugScroll(){
 if(SCR!=="home")return ugSet("");
 let c="";const H=(typeof innerHeight==="number"?innerHeight:800)*.5;document.querySelectorAll("[data-ug]").forEach(e=>{try{if(e.getBoundingClientRect().top<H)c=e.dataset.ug}catch(x){}});
 const f=document.querySelector("[data-ug]");ugSet(c||f&&f.dataset&&f.dataset.ug||"");
}
// ----- トップの「今日の月」：月の形・月齢・月の星座・次の新月と満月（astronomy-engine。10分ごとに計算し直す）-----
let MN=null;
function moonNow(){
 const now=Date.now();if(MN&&now-MN.t<6e5)return MN;
 const j=jdOf(now),e=elong(j),last=lun(j-31,j,[0]).pop(),nw=lun(j,j+31,[0])[0],fl=lun(j,j+31,[4])[0];
 return MN={t:now,e,age:last?j-last.j:e/360*29.53,sg:sgn(plon(1,j)),nw:nw&&nw.j,fl:fl&&fl.j};
}
function moonCard(){
 let m;try{m=moonNow()}catch(e){return""}
 const ph=PHN[Math.floor((m.e+22.5)/45)%8],dt=j=>j?hm(j):"—";
 return`<button class="card moonc" onclick="moonGo()" aria-label="今日の月：月齢${m.age.toFixed(1)}、${ph}、月は${m.sg[1]}。くわしく見る">${moonImg(m.e/360)}<span><b>月齢 ${m.age.toFixed(1)}・${ph}</b><small>月は${m.sg[0]}︎${m.sg[1]}にいます</small><small>次の新月 ${dt(m.nw)}　満月 ${dt(m.fl)}</small></span><i aria-hidden="true">›</i></button>`;
}
// タップ：出生データがあれば占いタブの「月齢周期」、なければ「月の満ち欠け」のレッスンへ
function moonGo(){if(S.me){S.ep="l";save();fort("e")}else intro(LX("moon-phase"))}
// ----- あなたの星空：レッスンを1つ終えるごとに星が1つ灯る。ユニットを終えると星がつながって星座に。セクションごとに夜空の区画が埋まっていく -----
const skyAll=()=>COURSE.flatMap(sc=>sc.units.flatMap(u=>u.ls));
const litN=()=>skyAll().filter(id=>S.done[id]).length;
function skySvg(big){
 let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;let s="",t="";
 COURSE.forEach((sc,si)=>{const cx=(si%3)*100+50,cy=Math.floor(si/3)*100+48,col=SCOL[sc.id],ids=sc.units.flatMap(u=>u.ls),sdn=ids.every(id=>S.done[id]);
  sc.units.forEach((u,ui)=>{const a=ui/sc.units.length*6.283+si*.7,ux=cx+Math.cos(a)*24,uy=cy+Math.sin(a)*22,ps=u.ls.map(()=>[ux+(rnd()-.5)*20,uy+(rnd()-.5)*18]);
   if(u.ls.every(id=>S.done[id])&&ps.length>1)s+=`<polyline points="${ps.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width=".9" stroke-opacity=".8" stroke-linecap="round" stroke-linejoin="round"/>`;
   ps.forEach((p,k)=>{const on=S.done[u.ls[k]];s+=on?`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="${col}" opacity=".25"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.7" fill="#FFF8DC"/>`:`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r=".8" fill="#AEB7C6" opacity=".35"/>`})});
  if(big)t+=`<text x="${cx}" y="${cy+46}" text-anchor="middle" class="skyt${sdn?" on":""}">${sc.t}</text>`});
 return`<svg class="skysvg" viewBox="0 0 300 300" role="img" aria-label="あなたの星空：${skyAll().length}個のうち${litN()}個の星が灯っています"><rect width="300" height="300" rx="14" fill="#0E0C22"/>${s}${t}</svg>`;
}
const skyCard=()=>`<button class="card skyc" onclick="starSky()">${skySvg(false)}<span><b>あなたの星空</b><small>灯った星 ${litN()} / ${skyAll().length}</small><small>レッスンを終えるたびに星が灯り、ユニットを終えると星座になります</small></span></button>`;
function starSky(){
 idle(starSky);
 show(head("あなたの星空","学んだぶんだけ、星が灯る")+`<div class="card">${skySvg(true)}<p class="lg">レッスンを1つ終えるごとに、星が1つ灯ります。ユニットのレッスンをすべて終えると、星どうしがつながって星座になります。9つの区画は、9つのセクションです。</p></div><div class="card">${COURSE.map(sc=>{const ids=sc.units.flatMap(u=>u.ls),n=ids.filter(id=>S.done[id]).length,uc=sc.units.filter(u=>u.ls.every(id=>S.done[id])).length;return`<div class="row"><span><i class="dot" style="background:${SCOL[sc.id]}"></i>セクション${sc.id.slice(1)} ${sc.t}</span><span>星 ${n}/${ids.length}・星座 ${uc}/${sc.units.length}</span></div>`}).join("")}</div><div class="card"><div class="gl1"><div class="gm">${moonSvg(Math.max(streakNow(),1))}</div><div><b>連続 ${streakNow()}日</b><small>続けて学んだ日数は、月の満ち欠けで表します。1日ごとに月が1段階満ちていきます。</small></div></div></div><button class="btn ghost" onclick="home()">学ぶへ</button>`+tabs(0));
}
// ----- コース全体の地図：全セクション・全ユニットの縮小版。タップでそのユニットの位置へ -----
function courseMap(){
 const st=steps(),now=st.find((x,k)=>!S.done[x.id]&&isOpen(st,k)&&(x.k!=="my"||S.me));
 modal("コース全体の地図",`<p class="mp">セクションの数字は、終えたユニットの数です。ユニットを押すと、その場所へ移動します。</p>`+COURSE.map(sc=>{const ud=sc.units.filter(u=>u.ls.every(id=>S.done[id])).length;
  return`<div class="cms" style="--sc:${SCOL[sc.id]}"><div class="cmh"><b>セクション${sc.id.slice(1)} ${sc.t}</b><small>${ud}/${sc.units.length} ユニット</small></div><div class="secbar"><i style="width:${ud/sc.units.length*100}%"></i></div><div class="cmu">${sc.units.map((u,ui)=>{const d=u.ls.every(id=>S.done[id]),c=now&&now.u===u;return`<button class="${d?"done":""}${c?" cur":""}" onclick="goUnit('${u.id}')">${d?"✓ ":c?"▶ ":""}${ui+1}. ${u.t}</button>`}).join("")}</div></div>`}).join(""));
}
function goUnit(id){closeSet();if(SCR!=="home")home();const e=document.getElementById("u-"+id);if(e&&e.scrollIntoView)e.scrollIntoView({behavior:calm()?"auto":"smooth",block:"start"})}
function goNow(){const e=document.getElementById("now");if(e&&e.scrollIntoView)e.scrollIntoView({behavior:calm()?"auto":"smooth",block:"center"});else toast("すべてのレッスンを終えています")}
function lockMsg(){haptic("tap");toast("前のレッスンを終えると開きます")}
function toast(t,ms){let e=document.getElementById("toast");if(!e){document.body.insertAdjacentHTML("beforeend",'<div id="toast" role="status" aria-live="polite"></div>');e=document.getElementById("toast")}e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),ms||1800)}
function reset(){if(!rs){rs=1;document.getElementById("rs").textContent="もう一度押すと全て消えます（ホロスコープは残ります）";return}S=Object.assign(S,{v:2,done:{},xp:0,streak:0,last:"",dxp:{d:"",x:0},weak:{},srs:{},igDone:{}});rs=0;save();home()}
// ユニットの最初の読み物（learn/reads.json）。http(s) で開いたときだけ読み込み、読めなければ出さない
let RD=null;const RDP=fetch("learn/reads.json").then(r=>r.ok?r.json():null).then(j=>{RD=j&&j.units}).catch(()=>{RD=null});
// そのレッスンがユニットの最初なら、ユニットの読み物を返す
const readFor=id=>{const u=COURSE.flatMap(sc=>sc.units).find(u=>u.ls[0]===id);return u&&RD&&RD[u.id]};
const readCard=r=>r?`<div class="card read"><small>${r.k}</small><h3>${r.t}</h3><p>${r.b}</p></div>`:"";
function intro(i){
 idle(()=>intro(i));const l=L[i],rd=readCard(readFor(l.id));
 if(l.ig&&!IG){show(rd+`<div class="card"><h2>${l.t}</h2><p>インテグラル理論の文章を読み込めませんでした。インターネットにつないで開き直してください。</p></div><button class="btn ghost" onclick="home()">戻る</button>`);return}
 if(l.my&&!S.me){show(rd+`<div class="card"><h2>${l.t}</h2><p>この単元は、あなたのホロスコープから問題を作ります。まず出生データを入力しましょう。</p></div><button class="btn" onclick="entry('me')">出生データを入力する</button><button class="btn ghost" onclick="home()">戻る</button>`);return}
 show(rd+`<div class="card"><h2>${l.t}</h2><p>まず目を通してから、クイズに挑戦しましょう。</p>${l.cards.map(c=>`<div class="row"><span>${c[0]}</span><span>${c[1]}</span></div>`).join("")}</div><button class="btn" style="background:${l.c}" onclick="start(${i})">クイズを始める</button><button class="btn ghost" onclick="home()">戻る</button>`);
}

// ===== クイズ =====
// 問題は [問題文, 大きな記号, 正解, 選択肢の候補, 解説, 弱点に記録しない(1)]
function mk(q){const [p,g,a,pool,n,nw]=q;return{p,g,a,n,nw,k:key(q),opts:sh([a,...sh([...new Set(pool)].filter(x=>x!==a)).slice(0,3)])}}
function run(qs,i,c,n,back){if(!qs.length)return again();cur={i,c,back,q:qs.slice(0,n).map(mk),n:Math.min(n,qs.length),ok:0,hp:5,xp:0,miss:0,lock:false};ask()}
function start(i){run(sh(L[i].qs),i,L[i].c,8)}
// 間隔をあけた反復：正解するたびに次の復習日を 1→3→7→14→30→60日後 にのばし、間違えたら翌日からやり直す
const SRI=[1,1,3,7,14,30,60],today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const dueQs=()=>{const t=today();return allQs().filter(q=>{const k=key(q),r=S.srs[k];return S.weak[k]||r&&r.d<=t}).sort((a,b)=>(S.weak[key(b)]||0)-(S.weak[key(a)]||0)||(S.srs[key(a)]?.d??0)-(S.srs[key(b)]?.d??0))};
function srs(q,ok){if(q.nw)return;const r=S.srs[q.k]||{b:0,d:0};if(ok){if(!q.m)r.b=Math.min(r.b+1,6)}else r.b=0;r.d=today()+(ok&&!q.m?SRI[r.b]:1);S.srs[q.k]=r}
function review(){run(dueQs(),-2,"#7563C2",10,"practice()")}
// ----- 練習：弱点の復習・今日の復習・ランダム復習をまとめた入口 -----
const weakQs=()=>allQs().filter(q=>S.weak[key(q)]).sort((a,b)=>S.weak[key(b)]-S.weak[key(a)]);
// ランダム復習：★を取ったレッスンの問題から（まだ1つもなければ全レッスンから）
const learnedQs=()=>{const ls=L.filter(l=>S.done[l.id]&&(!l.my||S.me));return(ls.length?ls:L.filter(l=>!l.my)).flatMap(l=>l.qs)};
function weakRev(){run(weakQs(),-2,"#7563C2",10,"practice()")}
function randRev(){run(sh(learnedQs()),-1,"#3B4CCA",12,"practice()")}
function practice(){
 idle(practice);const wq=weakQs().length,dq=dueQs().length,nl=L.filter(l=>S.done[l.id]).length;
 const it=(fn,t,d,n,c)=>`<button class="pitem" style="--c:${c}" onclick="${fn}" ${n===0?"disabled":""}><b>${t}</b><small>${d}</small>${n?`<span class="pn">${n}</span>`:""}</button>`;
 show(head("練習","学んだことを、くり返して身につける")+`<div class="plist">
 ${it("review()","今日の復習","間違えた問題と、復習の日が来た問題（間隔をあけた反復）",dq,"#7563C2")}
 ${it("weakRev()","弱点の復習",wq?"よく間違える問題から順に":"間違えた問題が、ここにたまります",wq,"#C4457A")}
 ${it("chkRev()","チェックしたカード",chkKeys().length?"記号カードで印をつけたカードだけを、めくって復習":"記号カードの「☆ チェック」で印をつけると、ここにたまります",chkKeys().length,"#E3A21A")}
 ${it("randRev()","ランダム復習",nl?`★を取った${nl}レッスンから12問`:"全レッスンから12問",null,"#3B4CCA")}
 </div><button class="btn ghost" onclick="home()">戻る</button>`);
}
// マイホロスコープのクイズ：すでに★を取った単元（問題の tp＝レッスン id）の内容だけを出す
const myLearned=()=>{const all=myQs(myChart());return{qs:all.filter(q=>S.done[q.tp]),todo:[...new Set(all.filter(q=>!S.done[q.tp]).map(q=>q.tp))].map(id=>L[LX(id)].t)}};
function myQuiz(b){
 const{qs,todo}=myLearned(),back=b==="home"?"home()":"chartV()";
 if(qs.length>=4)return run(sh(qs),-3,"#7A4FC4",8,back);
 idle(()=>myQuiz(b));
 show(`<div class="card"><h2>マイホロスコープで学ぶ</h2><p>${qs.length?`まだ問題が少ないです（いま出せるのは${qs.length}問）。`:"まだ出せる問題がありません。"}学んだ単元の内容だけを、あなたのホロスコープで出題します。</p>${todo.length?`<p>「${todo.slice(0,3).join("」「")}」の単元を進めると増えます。</p>`:""}</div>${qs.length?`<button class="btn" style="background:#7A4FC4" onclick="myQuizGo('${b||""}')">この${qs.length}問で解く</button>`:""}<button class="btn${qs.length?" ghost":""}" onclick="home()">学ぶタブで単元を進める</button><button class="btn ghost" onclick="${back}">戻る</button>`);
}
function myQuizGo(b){run(sh(myLearned().qs),-3,"#7A4FC4",8,b==="home"?"home()":"chartV()")}
function fq(){run(sh(FQ),-3,"#16806B",6,"fort()")}
function topbar(){return `<div class="top"><button class="btn ghost" style="width:auto;margin:0;padding:4px 8px" onclick="${cur.back||"home()"}" aria-label="やめる">×</button><div class="bar"><div style="--c:${cur.c};width:${cur.ok/cur.n*100}%"></div></div><span class="hp">残 ${cur.hp}</span></div>`}
function ask(){
 if(!cur.q.length)return done();
 const q=cur.q[0];cur.lock=false;
 show(topbar()+`<p class="q">${q.p}</p>${q.g?`<div class="big">${q.g}</div>`:""}<div class="opts ${q.a.length===1?"gl":""}">${q.opts.map((o,k)=>`<button class="opt" onclick="pick(${k})">${o}</button>`).join("")}</div><div id="fb" role="status" aria-live="polite"></div>`);
}
function pick(k){
 if(cur.lock)return;cur.lock=true;
 const q=cur.q[0],ok=q.opts[k]===q.a,bs=document.querySelectorAll(".opt");
 bs[k].classList.add(ok?"ok":"ng");
 if(!ok)bs.forEach((b,j)=>{if(q.opts[j]===q.a)b.classList.add("ok")});
 srs(q,ok);
 cur.rn=ok?(cur.rn||0)+1:0;
 if(ok){beep("ok");haptic("success");sparkle(bs[k],cur.rn-1);cur.ok++;if(!q.m){cur.xp+=10;if(!q.nw&&S.weak[q.k]){S.weak[q.k]--;if(S.weak[q.k]<=0)delete S.weak[q.k]}}cur.q.shift()}
 else{beep("ng");shake(bs[k]);cur.hp--;cur.miss++;q.m=1;if(!q.nw)S.weak[q.k]=Math.min((S.weak[q.k]||0)+1,3);cur.q.push(cur.q.shift());haptic("error")}
 save();
 const dead=cur.hp<=0;
 document.getElementById("fb").innerHTML=G(`<div class="fb ${ok?"ok":"ng"}"><p>${ok?"正解です":"正解は「"+q.a+"」"}</p><small><b class="why">なぜ？</b>${q.n||`正解は「${q.a}」`}</small><button class="btn" onclick="${dead?"fail()":"ask()"}"><span>${dead?"結果を見る":"続ける"}</span></button></div>`);
 document.querySelector(".bar div").style.width=cur.ok/cur.n*100+"%";
 document.querySelector(".hp").textContent="残 "+Math.max(cur.hp,0);
 document.querySelector("#fb .btn").focus();
}
document.addEventListener("keydown",e=>{const n=+e.key;if(n>=1&&n<=4){const b=document.querySelectorAll(".opt")[n-1];if(b&&cur&&!cur.lock)b.click()}});
function fail(){
 beep("fail");
 show(`<div class="res"><div class="big">☽</div><h2>${cur.i===-6?"今回は不合格":"残りがなくなりました"}</h2><p>間違えた問題は「今日の復習」に入っています。<br>${cur.node?"レッスンを見直してから、もう一度どうぞ。":"一覧を見直してから、もう一度どうぞ。"}</p><button class="btn" onclick="${cur.back||(cur.i>=0?"intro("+cur.i+")":cur.node?`nodeIntro('${cur.node}')`:"home()")}">${cur.back?"戻る":cur.i>=0||cur.node?"一覧を見る":"ホームへ"}</button><button class="btn ghost" onclick="home()">ホームへ</button></div>`);
}
function done(){
 const t=new Date(),d=t.toDateString(),y=new Date(t-864e5).toDateString();
 const up=S.last!==d;if(up){S.streak=S.last===y?S.streak+1:1;S.last=d}
 const st=cur.miss===0?3:cur.miss<=2?2:1;
 S.xp+=cur.xp;
 const g=S.goal||100,b4=todayXP();S.dxp={d,x:b4+cur.xp};const hit=b4<g&&S.dxp.x>=g;
 // ユニット（そのユニットのレッスンすべて）・セクションを、このレッスンで終えたかどうか（オーロラの演出用）
 const lid=cur.i>=0?L[cur.i].id:cur.unit?(L.find(l=>l.ig===cur.unit)||{}).id:null,us=lid&&COURSE.flatMap(sc=>sc.units.map(u=>({sc,u}))).find(x=>x.u.ls.includes(lid));
 const newStar=lid&&!S.done[lid];
 const allD=ids=>ids.every(id=>S.done[id]),wasU=us&&allD(us.u.ls),wasS=us&&allD(us.sc.units.flatMap(u=>u.ls));
 if(cur.i>=0){const l=L[cur.i];S.done[l.id]=Math.max(S.done[l.id]||0,st);if(l.ig)S.igDone[l.ig]=Math.max(S.igDone[l.ig]||0,st)}
 if(cur.unit){S.igDone[cur.unit]=Math.max(S.igDone[cur.unit]||0,st);const l=L.find(l=>l.ig===cur.unit);if(l)S.done[l.id]=Math.max(S.done[l.id]||0,st)}
 if(cur.node)S.done[cur.node]=Math.max(S.done[cur.node]||0,st);
 save();beep(up?"bell":"done");haptic("complete");
 show((up?`<div class="mw">${moonSvg(S.streak,1)}<small>連続 ${S.streak}日目：月がひとつ満ちました</small></div>`:`<i class="shoot" aria-hidden="true"></i>`)+`<div class="res"><div class="stars">${"★".repeat(st)}${"☆".repeat(3-st)}</div><h2>${cur.i===-3?"クイズ完了":cur.i===-4?"単元クリア":cur.i===-5?"ユニットの復習 完了":cur.i===-6?"チェックポイント合格":cur.i===-7?"特別レッスン完了":"レッスン完了"}</h2><p>${newStar?`星がひとつ灯りました ✦（あなたの星空 ${litN()}/${skyAll().length}）<br>`:""}ミス ${cur.miss}回<br>連続 ${S.streak}日 ／ 今日の目標 ${Math.round(Math.min(S.dxp.x/g,1)*100)}%</p>${hit?`<p class="ghit">今日の目標を達成しました</p>`:""}${cur.back?`<button class="btn" onclick="${cur.back}">戻る</button><button class="btn ghost" onclick="home()">学ぶへ</button>`:`<button class="btn" onclick="home()">ホームへ</button>${cur.node?`<button class="btn ghost" onclick="nodeQuiz('${cur.node}')">もう一度</button>`:""}${cur.i>=0?`<button class="btn ghost" onclick="start(${cur.i})">もう一度</button>${dueQs().length?`<button class="btn ghost" onclick="review()">今日の復習（${dueQs().length}問）</button>`:""}`:""}`}</div>`);
 try{document.querySelector(".moon animate")?.beginElement?.()}catch(e){}
 celebrate();
 if(us&&!wasS&&allD(us.sc.units.flatMap(u=>u.ls)))aurora(`セクション${us.sc.id.slice(1)} 完了`,us.sc.t);else if(us&&!wasU&&allD(us.u.ls))aurora("ユニット完了",us.u.t);
}
