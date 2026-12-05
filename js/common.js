// 保存データ・効果音・動き・目標XP・共通パーツ・記号の SVG。どの画面からも使う部品
// ===== 保存データ =====
let S={v:2,done:{},xp:0,streak:0,last:"",weak:{},srs:{},theme:"",snd:true,mot:true,lv:0,fp:"d",me:null,people:[],minor:false,qd:"all",qseen:{},igp:0,igc:null,igDone:{},goal:100,dxp:{d:"",x:0}};
try{S=Object.assign(S,{v:1},JSON.parse(localStorage.getItem("hoshi2")||"{}"))}catch(e){}
// 保存形式の移行。v1：★をレッスンの並び順（0,1,2…）で保存していた → v2：レッスンの id で保存する。
// 弱点（weak）と復習（srs）は、もともと問題の中身で見分けているので、そのまま引き継ぐ
const LID1=["sign-glyph","element","modality","opposite","ruler","planet","house","aspect","term","my-chart","synastry"];// v1 の並び順
// 問題の文言を変えたとき、弱点（weak）と復習（srs）の記録を新しい文言へ引き継ぐ（記録は「問題文＋記号＋正解」で見分けているため）
// RENAME の各組 [古い言葉, 新しい言葉] を、記録のキーの中で置きかえる。S.rn に済んだ数を覚え、2回目以降は何もしない
const RENAME=[["暁光","幸運の羽"],["チャートルーラー","\u0001"],["ネイタルチャート","\u0002"],["チャート","ホロスコープ"],["\u0001","チャートルーラー"],["\u0002","ネイタルチャート"]];// 「チャート」→「ホロスコープ」（専門用語のチャートルーラー・ネイタルチャートは残す）
function renameKeys(){
 const n=S.rn||0;if(n>=RENAME.length)return;
 for(const f of ["weak","srs"]){const o=S[f]||{},r={};for(const k in o){let nk=k;for(const[a,b]of RENAME.slice(n))nk=nk.split(a).join(b);r[nk]=o[k]}S[f]=r}
 S.rn=RENAME.length;save();
}
function migrate(){
 if(S.vib===undefined)S.vib=S.snd!==false;
 if(S.fx===undefined)S.fx=S.mot===false?0:2;// 「動き：減らす」だった人は「しずか」に// 「効果音・振動」が1つだった頃の設定を、振動にも引き継ぐ
 if((S.v||1)<2){const d={};for(const k in S.done)d[/^\d+$/.test(k)?LID1[+k]||k:k]=S.done[k];S.done=d;S.v=2;save()}
}
const save=()=>{try{localStorage.setItem("hoshi2",JSON.stringify(S))}catch(e){}};
migrate();renameKeys();
const sh=a=>[...a].sort(()=>Math.random()-.5);
const A=document.getElementById("app");
const key=q=>q[0]+q[1]+q[2];
let cur=null,rs=0,editing=false,again=()=>home(),FQ=[];
if(S.theme)document.documentElement.dataset.theme=S.theme;
// 画面の描き直し。別の画面に切り替えるときだけ一番上へ。同じ画面の中の切り替え（レベル・象限・期間など）は redo()/hold() でスクロール位置を保つ。
// 学ぶタブ（home）を離れるときはスクロール位置を HY に覚えておき、戻ったときにそこへ戻す（レッスンの「×」で元のユニットへ）
let KEEPY=false,SCR="",HY=0;
const sy=()=>typeof scrollY==="number"?scrollY:0;
const show=h=>{if(SCR==="home")HY=sy();SCR="";A.innerHTML=G(h);if(KEEPY)KEEPY=false;else scrollTo(0,0);typeof ugSet==="function"&&ugSet("")};
function hold(){KEEPY=true}
const redo=()=>{const y=sy();KEEPY=true;again();KEEPY=false;scrollTo(0,y)};
const idle=f=>{cur=null;editing=false;again=f;PU={}};
// 言い換え：kind の候補から、seed（配置から決まる文字列）で選ぶ。この画面ですでに使った候補は飛ばす（全部使ったら重なってよい）
let PU={};
const hsh=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))>>>0;return h};
function phr(kind,seed,v){
 const L=PHR[kind],u=PU[kind]=PU[kind]||new Set;let i=hsh(seed)%L.length;
 if(u.size<L.length)while(u.has(i))i=(i+1)%L.length;u.add(i);
 return L[i].replace(/\{N\}/g,v&&v.N||"").replace(/\{T\}/g,v&&v.T||"");
}

// ===== 効果音（Web Audio でその場で音を作る。音声ファイルは不要）=====
let AC=null;
// 効果音は Web Audio で合成する（音声ファイルなし）。[周波数, 開始, 長さ, 波形, 倍音の比] の並び。
// 鉄琴（グロッケン）風の音は、基音に 2.76 倍の倍音を少し足して、すぐ減衰させる。
const PSC=[523,587,659,784,880,1047,1175,1319,1568,1760];
function beep(n){
 if(!S.snd)return;
 try{
  if(!AC){try{if(navigator.audioSession)navigator.audioSession.type="ambient"}catch(e){}AC=new(window.AudioContext||window.webkitAudioContext)()}
  if(AC.state!=="running")AC.resume();
  const G2=2.76,seq=n[0]==="p"?[[PSC[+n.slice(1)],0,.35,"sine",G2]]:{ok:[[1047,0,.35,"sine",G2]],ng:[[196,0,.25,"triangle"]],done:[[523,0,.18,"sine",G2],[659,.11,.18,"sine",G2],[784,.22,.3,"sine",G2]],bell:[[880,0,.7,"sine",2],[1320,0,.5,"sine",2.4]],fail:[[330,0,.22,"triangle"],[262,.18,.35,"triangle"]]}[n],t0=AC.currentTime+.01;
  seq.forEach(([f,s,d,w,h])=>[[f,.16],...(h?[[f*h,.04]]:[])].forEach(([fr,v],j)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=w;o.frequency.value=fr;
   g.gain.setValueAtTime(0,t0+s);g.gain.linearRampToValueAtTime(v,t0+s+.006);g.gain.exponentialRampToValueAtTime(.001,t0+s+(j?d*.5:d));
   o.connect(g).connect(AC.destination);o.start(t0+s);o.stop(t0+s+d+.05)}));
 }catch(e){}
}
// ===== 夢かわ系の動きと効果音（1つの操作に1つの効果・150〜400ミリ秒）=====
// 動きは CSS アニメーションだけ。演出の強さ S.fx：0 しずか（動きを止める）／1 ふつう／2 はなやか（初期値）。
// 端末の「視差効果を減らす」がオンなら、設定にかかわらず しずか。<html data-calm data-fx> で CSS を切り替える
const calm=()=>S.fx===0||matchMedia("(prefers-reduced-motion: reduce)").matches;
const fxLv=()=>calm()?0:S.fx===1?1:2;
function setCalm(){const d=document.documentElement.dataset;d.calm=calm()?"1":"";d.fx=String(fxLv())}
function setFx(n){S.fx=n;save();setCalm();setPanel()}
const FXN=["しずか","ふつう","はなやか"];
const PASTEL=["#B9A7F2","#8FE0C4","#F7B3CB","#9CD3F5"];
// 粒は画面に一度に出しすぎない（iPhone で重くならないように上限を決める）
const fxAdd=(cls,css,txt,ms)=>{if(document.querySelectorAll(".fxp").length>90)return null;const s=document.createElement("i");s.className="fxp "+cls;s.setAttribute("aria-hidden","true");s.style.cssText=css;if(txt)s.innerHTML=txt;document.body.appendChild(s);setTimeout(()=>s.remove(),ms);return s};
// 正解：押したボタンから星が散る。はなやかでは、連続正解の数に応じて粒が増え、きらめく
function sparkle(el,rn=0){
 const f=fxLv();if(!f||!el||!el.getBoundingClientRect)return;
 const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,n=f===1?7:Math.min(12+rn*2,22),D=f===1?34:46+Math.min(rn,5)*5;
 for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.5,d=D+Math.random()*24,tw=f===2&&i%3===0;
  fxAdd("spk"+(tw?" tw2":""),`left:${x}px;top:${y}px;color:${PASTEL[i%4]};font-size:${f===2?10+Math.random()*8:13}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`,"✦",tw?700:450)}
}
// レッスン完了：はなやかでは流れ星を数本と、パステルの星くずが降る
function celebrate(){
 const f=fxLv();if(f<2)return;
 for(let i=0;i<3;i++)fxAdd("shoot",`top:${8+i*9}%;animation-delay:${i*.28}s`,"",1600);
 for(let i=0;i<36;i++)fxAdd("cft",`left:${Math.random()*100}vw;background:${PASTEL[i%4]};animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.2).toFixed(2)}s;--sw:${(Math.random()*60-30).toFixed(0)}px;--rt:${(Math.random()*540).toFixed(0)}deg`,"",3400);
}
// ユニット・セクション完了：オーロラのようなグラデーションが画面を横切る（タップで飛ばせる）
function aurora(t,s){
 const f=fxLv();if(!f)return;
 const e=fxAdd("aur"+(f===2?" big":""),"",`<span><small>${t}</small><b>${s}</b></span>`,f===2?3600:2400);if(e){e.onclick=()=>e.remove();e.setAttribute("aria-hidden","false");e.setAttribute("role","status")}
}
// 不正解：カードを小さく揺らす（赤くはしない）
function shake(el){if(!fxLv()||!el)return;el.classList.remove("shk");void el.offsetWidth;el.classList.add("shk")}
// 天体をタップ：その天体の色でやさしく光り、天体ごとの音程（10音の音階）が鳴る
function ptap(el,k){beep("p"+k);haptic("tap");if(!fxLv())return;el.classList.remove("glow");requestAnimationFrame(()=>el.classList.add("glow"));setTimeout(()=>el.classList.remove("glow"),420)}
// ===== 振動 haptic(種類) =====
// 種類：tap（タップ）／success（正解）／error（不正解）／complete（レッスン完了）。振動はすべてこの関数を通す。
// アプリ版（Capacitor の Haptics プラグインがあるとき）はネイティブの振動、なければ Web の方法：
//  ・Android など navigator.vibrate がある端末は、その長さ・パターンで
//  ・iPhone の Safari は navigator.vibrate が無いので、スイッチ型チェックボックス（iOS 18 以降）を押したときの軽い振動を使う
let HAP=null;
// アプリ版（Capacitor で包んだ iOS アプリ）かどうか。アプリ版では「ホーム画面に追加」の案内と、更新のための再読み込みをしない
const isNative=()=>{try{return!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
const capH=()=>{try{return window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.Haptics||null}catch(e){return null}};
// この端末で使える振動の方法："native"（アプリ版）／"vibrate"（Android など）／"ios"（iPhone の Safari）／""（使えない）
const vibKind=()=>capH()?"native":typeof navigator.vibrate==="function"?"vibrate":/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>0?"ios":"";
// Android：長さとパターンで区別。iPhone：1回の振動は弱いので、短い間隔で回数を重ねて区別する（タップ1・正解2・不正解2・完了3）
const VIBP={tap:30,success:60,error:[30,60,30],complete:[80,60,80,60,120]},IOSN={tap:[1,0],success:[2,50],error:[2,110],complete:[3,55]};
function haptic(kind,force){
 if(!S.vib&&!force)return;
 try{
  const v=vibKind();
  if(v==="native"){const H=capH();({tap:()=>H.impact({style:"LIGHT"}),success:()=>H.notification({type:"SUCCESS"}),error:()=>H.notification({type:"WARNING"}),complete:()=>{H.impact({style:"HEAVY"});setTimeout(()=>H.notification({type:"SUCCESS"}),120)}}[kind]||(()=>H.impact({style:"LIGHT"})))();return}
  if(v==="vibrate"){navigator.vibrate(VIBP[kind]||30);return}
  if(v!=="ios")return;
  if(!HAP){HAP=document.createElement("label");HAP.setAttribute("aria-hidden","true");HAP.style.cssText="position:fixed;left:-99px;top:0;opacity:0;pointer-events:none";HAP.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(HAP)}
  const[n,gap]=IOSN[kind]||[1,0];HAP.click();for(let i=1;i<n;i++)setTimeout(()=>{try{HAP.click()}catch(e){}},i*gap);
 }catch(e){}
}
function tgVib(){S.vib=!S.vib;save();if(S.vib)haptic("success");setPanel()}
// 「振動をテスト」：完了のパターンで鳴らし、鳴らないときに考えられる理由を出す
function vibTest(){
 const v=vibKind();haptic("complete",true);
 toast(v==="native"||v==="vibrate"?"振動しましたか？ 感じない場合は、端末の設定で振動がオンになっているか確かめてください":v==="ios"?"振動しない場合：iOS 18 より前の iPhone か、設定 →「サウンドと触覚」→「システムの触覚」がオフの可能性があります":"この端末では振動を使えません",5000);
}
// 月の満ち欠け（連続学習日数で1段階ずつ進む。8段階）
// いまの月の形（t：新月0 → 満月0.5 → 新月1。太陽と月の角度 ÷ 360）
const moonPath=t=>{const c=Math.cos(t*6.283),rx=Math.abs(c)*20,s=t<=.5?1:-1;return`M30 10 A20 20 0 0 ${s>0?1:0} 30 50 A${rx.toFixed(2)} 20 0 0 ${(c<0?1:0)^(s>0?0:1)} 30 10Z`};
const moonImg=t=>`<svg class="moon" viewBox="0 0 60 60" role="img" aria-label="いまの月の形"><circle cx="30" cy="30" r="20" fill="#2A2550"/><path fill="#FFF3C4" d="${moonPath(t)}"/></svg>`;
function moonSvg(n,anim){
 const ph=k=>{const t=(k%8)/8,c=Math.cos(t*6.283);return{rx:Math.abs(c)*20,lit:t<=.5?1:-1,big:c<0}};
 const a=ph(n-1),b=ph(n),d=(p)=>{const s=p.lit;return`M30 10 A20 20 0 0 ${s>0?1:0} 30 50 A${p.rx.toFixed(2)} 20 0 0 ${(p.big?1:0)^(s>0?0:1)} 30 10Z`};
 return`<svg class="moon" viewBox="0 0 60 60" aria-label="月の満ち欠け"><circle cx="30" cy="30" r="20" fill="#2A2550"/><path fill="#FFF3C4" d="${d(b)}">${anim&&!calm()?`<animate attributeName="d" from="${d(a)}" to="${d(b)}" dur=".4s" begin="indefinite"/>`:""}</path></svg>`;
}
// 背景：星のゆっくりしたまたたき。はなやかでは、ときどき遠くを流れ星が横切る（画面が見えていないときは出さない）
// 星は奥・中・手前の3層。ばらばらのタイミング・速さ・明るさでまたたき、スクロールすると手前の層ほど速く上へ流れて、奥行きが出る。
// 各層は画面2枚分の高さで、上半分と下半分に同じ星を並べておき、ずらす量を画面1枚分で折り返す（つなぎ目が見えない）
const SKYL=[[18,7,.04,.12,.4],[12,9,.1,.18,.6],[7,12,.2,.25,.8]];// [星の数, 大きさpx, スクロールの速さ, 最小の明るさ, 最大の明るさ]
function skyBg(){
 if(document.getElementById("sky"))return;
 let sd=3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const h=SKYL.map(([n,sz,,o0,o1],j)=>`<div class="skl" data-k="${j}">`+[...Array(n)].map((_,i)=>{const x=(rnd()*100).toFixed(1),y=rnd()*50,st=`left:${x}%;font-size:${(sz*(.7+rnd()*.6)).toFixed(1)}px;color:${PASTEL[(i+j)%4]};--o0:${o0};--o1:${(o0+(o1-o0)*(.5+rnd()*.5)).toFixed(2)};animation-delay:-${(rnd()*8).toFixed(1)}s;animation-duration:${(3+rnd()*5).toFixed(1)}s`;
  return`<i style="top:${y.toFixed(1)}%;${st}">✦</i><i style="top:${(y+50).toFixed(1)}%;${st}">✦</i>`}).join("")+`</div>`).join("");
 document.body.insertAdjacentHTML("afterbegin",`<div id="ubg" aria-hidden="true"><i></i><i></i></div><div id="sky" aria-hidden="true">${h}</div>`);
 let tk=false;const par=()=>{tk=false;const L=document.querySelectorAll("#sky .skl"),H=innerHeight||800,y=calm()?0:sy();L.forEach((e,j)=>{e.style.transform=`translate3d(0,${-((y*SKYL[j][2])%H)}px,0)`})};
 addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(()=>{par();typeof ugScroll==="function"&&ugScroll()})}},{passive:true});
 setInterval(()=>{if(fxLv()<2||document.visibilityState!=="visible"||Math.random()<.4)return;const k=document.getElementById("sky"),m=document.createElement("b");m.className="met";m.style.cssText=`top:${(Math.random()*45).toFixed(0)}%;left:${(30+Math.random()*60).toFixed(0)}%`;k.appendChild(m);setTimeout(()=>m.remove(),1700)},6000);
}
// ----- 1日の目標XPと連続日数 -----
// 1問正解で10XP、1レッスンでおよそ80XP。目標は「半レッスン・1レッスン・2〜3レッスン」の3段階
// XP の数字は画面に出さない（内部の記録 S.xp・S.dxp は残す）。目標は「どのくらいのレッスン量か」で見せる
const GOALS=[[50,"気軽に","約半レッスン"],[100,"ふつう","約1レッスン"],[200,"しっかり","約2〜3レッスン"]];
const todayXP=()=>S.dxp&&S.dxp.d===new Date().toDateString()?S.dxp.x:0;
// 連続日数：最後に学んだ日が今日か昨日なら続いている。それより前なら途切れている（0日）
const streakNow=()=>{const t=new Date(),y=new Date(t-864e5).toDateString();return S.last===t.toDateString()||S.last===y?S.streak:0};
function setGoal(g){S.goal=g;save();redo()}
function goalCard(){
 const x=todayXP(),g=S.goal||100,ok=x>=g,sk=streakNow(),td=S.last===new Date().toDateString();
 return`<div class="card goal"><div class="gl1"><div class="gm">${moonSvg(Math.max(sk,1))}</div><div><b>連続 ${sk}日</b><small>${td?"今日も学びました":sk?"今日学ぶと、連続が続きます":"今日から始めましょう"}</small></div></div>
 <div class="gl2"><span>今日の目標</span><b>${Math.round(Math.min(x/g,1)*100)}%</b></div><div class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(x/g,1)*100)}" aria-label="今日の目標"><i style="width:${Math.min(x/g,1)*100}%"></i></div>
 <small class="gmsg">${ok?"今日の目標を達成しました":`あと およそ${Math.max(.5,Math.ceil((g-x)/80*2)/2)}レッスン`}</small>
 <div class="gsel" role="group" aria-label="1日の目標">${GOALS.map(([v,n,d])=>`<button class="${v===g?"on":""}" aria-pressed="${v===g}" onclick="setGoal(${v})">${n}<small>${d}</small></button>`).join("")}</div></div>`;
}
function tgSnd(){S.snd=!S.snd;save();if(S.snd)beep("ok");setPanel()}
// ===== 設定パネル：画面の右上の歯車から、どの画面でも開ける。中身を切り替えても、いまの画面（クイズ中でも）とスクロール位置はそのまま =====
// テーマ S.theme：""＝自動（端末に合わせる）／"light"／"dark"
function setTheme(t){S.theme=t;save();if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;setPanel()}
const pseg=(lab,opts,on,fn)=>`<div class="prow"><span>${lab}</span><div class="seg pseg" role="group" aria-label="${lab}">${opts.map(([k,t])=>`<button class="${k===on?"on":""}" aria-pressed="${k===on}" onclick="${fn}(${JSON.stringify(k).replace(/"/g,"'")})">${t}</button>`).join("")}</div></div>`;
const panelHTML=()=>{const vk=vibKind(),os=matchMedia("(prefers-reduced-motion: reduce)").matches;
 return`<div class="pbox" role="dialog" aria-modal="true" aria-label="設定"><div class="phead"><b>設定</b><button class="pclose" onclick="closeSet()" aria-label="閉じる">×</button></div>
 ${pseg("効果音",[[true,"オン"],[false,"オフ"]],!!S.snd,"setSnd")}
 ${vk?pseg("振動",[[true,"オン"],[false,"オフ"]],!!S.vib,"setVib")+`<button class="btn ghost ptest" onclick="vibTest()">振動をテスト</button>`:`<div class="prow"><span>振動</span><small>この端末では振動を使えません</small></div>`}
 ${pseg("演出",FXN.map((t,n)=>[n,t]),S.fx??2,"setFx")}${os?`<small class="fxn">端末の「視差効果を減らす」がオンなので、しずかになっています</small>`:""}
 ${pseg("テーマ",[["","自動"],["light","ライト"],["dark","ダーク"]],S.theme||"","setTheme")}<small class="fxn">自動は端末の設定（ライト・ダーク）に合わせます</small>
 <div class="plinks"><button class="lk" onclick="about()">このアプリについて</button><button class="lk" onclick="privacy()">プライバシーポリシー</button></div></div>`};
function setSnd(v){if(!!S.snd!==v)tgSnd()}
function setVib(v){if(!!S.vib!==v)tgVib()}
// 小さなポップアップ（設定パネルと同じ #setp を使う。閉じるボタンつき）
function modal(t,body){const p=document.getElementById("setp");if(!p)return;PANEL=false;p.hidden=false;p.innerHTML=`<div class="pbox" role="dialog" aria-modal="true" aria-label="${t}"><div class="phead"><b>${t}</b><button class="pclose" onclick="closeSet()" aria-label="閉じる">×</button></div>${body}<button class="btn" onclick="closeSet()">閉じる</button></div>`;try{p.querySelector(".pclose").focus()}catch(e){}}
// ----- プライバシーポリシー（文は js/data.js の PRIV。docs/privacy.html と同じ内容）-----
function privacy(){
 idle(privacy);closeSet();
 show(head("プライバシーポリシー","星読みレッスン")+`<div class="card"><p class="mp"><b>出生データなど、入力した情報はすべてこの端末の中だけに保存し、外部に送信・収集することはありません。</b></p>${PRIV.map(([h,b],i)=>`<h3 class="mh">${i+1}. ${h}</h3><p class="mp">${b}</p>`).join("")}<p class="lg">制定日：${PRIV_DATE}</p></div><button class="btn ghost" id="wipe" onclick="wipe()">この端末のデータをすべて消す</button><button class="btn ghost" onclick="home()">学ぶへ</button>`);
}
// ----- このアプリについて：バージョン・免責・ライブラリとフォントのライセンス・連絡先 -----
function about(){
 idle(about);closeSet();
 show(head("このアプリについて",`星読みレッスン ${APP_VER}`)+`<div class="card"><h2>星読みレッスン</h2><p class="mp">西洋占星術を、記号・星座・ハウス・アスペクトから少しずつ学ぶアプリです。バージョン ${APP_VER}</p></div>
 <div class="card"><h2>ご利用にあたって</h2><p class="mp">このアプリの内容は、自己をふり返るきっかけ・学習・娯楽のためのものです。医療・健康、法律、金融・投資などの判断には使わないでください。占星術やインテグラル理論の読み方は、未来や人の性質を決めつけるものではありません。</p><p class="mp">天体の位置は天文計算で求めていますが、出生時刻や出生地の誤差によって結果が変わることがあります。</p></div>
 <div class="card"><h2>使っているライブラリとフォント</h2>${CREDITS.map(([n,c,l,u])=>`<div class="it"><b>${n}</b><div>${c}<br>${l}<br><small>${u}</small></div></div>`).join("")}
 <details class="lic"><summary>MIT License（全文）</summary><pre>${esc(MIT_TEXT)}</pre></details><details class="lic" ontoggle="oflLoad(this)"><summary>SIL Open Font License 1.1（全文）</summary><pre id="ofl">読み込み中…</pre></details></div>
 <div class="card"><h2>お問い合わせ</h2><p class="mp">${APP_CONTACT}</p></div>
 <button class="btn ghost" onclick="privacy()">プライバシーポリシー</button><button class="btn ghost" onclick="home()">学ぶへ</button>`);
}
// フォントのライセンス全文は、アプリに同梱した fonts/OFL.txt を読む
function oflLoad(d){if(!d.open)return;const e=document.getElementById("ofl");if(!e||e.dataset.ok)return;fetch("fonts/OFL.txt").then(r=>r.ok?r.text():Promise.reject()).then(t=>{e.textContent=t;e.dataset.ok=1}).catch(()=>{e.textContent="SIL Open Font License, Version 1.1 — https://openfontlicense.org （全文はアプリに同梱の fonts/OFL.txt）"})}
// この端末のデータをすべて消す（2回押すと実行）
function wipe(){const b=document.getElementById("wipe");if(!b.dataset.ok){b.dataset.ok=1;b.textContent="もう一度押すと、出生データ・学習の記録・設定がすべて消えます";return}try{localStorage.removeItem("hoshi2")}catch(e){}location.reload()}
// インテグラル理論ボタンの「？」
const IGABOUT=[["インテグラル理論とは","ケン・ウィルバーがまとめた「全体を見るための地図」。ものごとを、内面・行動・人間関係・社会の仕組みの4つの方向（象限）と、成長の段階（色で表す）から見ます。"],["占星術と組み合わせると","ホロスコープは「あなたが持っている性質（タイプ）」を、インテグラルは「それがどの方向に・どの成熟度で表れているか」を示します。同じ配置でも、見る方向や段階によって読み方が広がり、決めつけではなく成長のヒントとして使えます。"]];
function igAbout(){haptic("tap");modal("インテグラル理論とは？",IGABOUT.map(([h,b])=>`<h3 class="mh">${h}</h3><p class="mp">${b}</p>`).join(""))}
let PANEL=false;
function setPanel(){const p=document.getElementById("setp");if(p&&PANEL)p.innerHTML=panelHTML()}
function openSet(){const p=document.getElementById("setp");if(!p)return;PANEL=true;p.hidden=false;p.innerHTML=panelHTML();haptic("tap");try{p.querySelector(".pclose").focus()}catch(e){}}
function closeSet(){const p=document.getElementById("setp");PANEL=false;if(p){p.hidden=true;p.innerHTML=""}try{document.getElementById("gear").focus()}catch(e){}}
const GEAR='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
function setupGear(){
 if(document.getElementById("gear"))return;
 document.body.insertAdjacentHTML("beforeend",`<button id="gear" onclick="openSet()" aria-label="設定を開く">${GEAR}</button><div id="setp" hidden onclick="if(event.target===this)closeSet()"></div>`);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&PANEL)closeSet()});
}

// ===== iPhone 向け「ホーム画面に追加」の案内（一度だけ）=====
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const standalone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
let hint=false;
try{if(iOS&&!standalone&&!isNative()&&!localStorage.getItem("hoshi-a2hs")){hint=true;localStorage.setItem("hoshi-a2hs","1")}}catch(e){}
function hideHint(){hint=false;home()}
const SHARE=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="共有ボタン"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M7 10H5v11h14V10h-2"/></svg>`;

// ===== 共通パーツ =====
const head=(t,s)=>`<header><div><b>${t}</b><small>${s}</small></div><div class="stats"><span>連続 ${streakNow()}日</span><button class="skyb" onclick="starSky()" aria-label="あなたの星空：灯った星 ${litN()}">✦ ${litN()}</button></div></header>`;
const tabs=n=>`<nav class="tabs">${[["✦","学ぶ","home()"],["◎","ホロスコープ","chartV()"],["☾","占い","fort()"]].map((x,i)=>`<button class="${i===n?"on":""}" onclick="${x[2]}" ${i===n?'aria-current="page"':""}><span>${x[0]}</span>${x[1]}</button>`).join("")}</nav>`;
const seg=(opts,on,fn)=>`<div class="seg">${opts.map(([k,t])=>`<button class="${k===on?"on":""}" onclick="hold();${fn}(${JSON.stringify(k).replace(/"/g,"'")})">${t}</button>`).join("")}</div>`;
const lvSel=()=>`<p class="lvl">説明のレベル</p>`+seg([[0,"初心者"],[1,"中級"],[2,"上級"]],S.lv,"setLv");
function setLv(n){S.lv=n;save();redo()}
const memo=m=>m.length?`<div class="card memo"><h3>学びメモ</h3>${m.map(([t,l])=>`<p>${t}${l>=0?` <button class="lk" onclick="intro(${l})">レッスン「${L[l].t}」へ</button>`:""}</p>`).join("")}</div>`:"";
const items=(t,s,its)=>`<div class="card"><h2>${t}</h2>${s?`<p>${s}</p>`:""}${its.map(it=>`<div class="it"><b>${it.h}</b><div>${it.b}</div>${it.x?`<small><b class="why">根拠</b>${it.x}</small>`:""}</div>`).join("")}</div>`;

// ===== 天体・星座の記号（SVG で自作。線の太さと色をそろえる）=====
// 部品の種類：o＝円（霊・意識） c＝三日月（魂・感情） x＝十字（物質・現実） a＝矢印（方向・行動） d＝点（中心） z＝星座の形
const GLY={
 p0:[["o",'<circle cx="12" cy="12" r="8"/>'],["d",'<circle cx="12" cy="12" r="1.7" fill="currentColor"/>']],
 p1:[["c",'<path d="M15 4a8 8 0 1 0 0 16a10 10 0 0 1 0-16z"/>']],
 p2:[["c",'<path d="M8 2.5a4 4 0 0 0 8 0"/>'],["o",'<circle cx="12" cy="10" r="4"/>'],["x",'<path d="M12 14v8M8.5 18.5h7"/>']],
 p3:[["o",'<circle cx="12" cy="8.5" r="5.5"/>'],["x",'<path d="M12 14v8M8.5 18.5h7"/>']],
 p4:[["o",'<circle cx="10" cy="14" r="5.5"/>'],["a",'<path d="M14 10l6-6M14.5 4H20v5.5"/>']],
 p5:[["c",'<path d="M5.5 7a3.5 3.5 0 1 1 3.5 4L5 16"/>'],["x",'<path d="M5 16h14M15 9v13"/>']],
 p6:[["x",'<path d="M5.5 5h7M9 2v12"/>'],["c",'<path d="M9 13c0-3.5 7-4 6.5 1.5c-.3 3-2.8 4.5-1.8 7.5"/>']],
 p7:[["x",'<path d="M6 3v10M18 3v10M6 8h12M12 3v12"/>'],["o",'<circle cx="12" cy="18.5" r="3"/>']],
 p8:[["c",'<path d="M5 4c0 6 3 8.5 7 8.5s7-2.5 7-8.5"/>'],["x",'<path d="M12 3v19M8.5 18h7"/>']],
 p9:[["o",'<circle cx="12" cy="5.5" r="3"/>'],["c",'<path d="M6 6a6 6 0 0 0 12 0"/>'],["x",'<path d="M12 12v10M8.5 18h7"/>']],
 nn:[["c",'<path d="M7 17v-6a5 5 0 0 1 10 0v6"/>'],["o",'<circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>']],
 s0:[["z",'<path d="M12 21V9M12 9c0-5-8-6-8-1.5c0 1.5 1 2.5 2 3M12 9c0-5 8-6 8-1.5c0 1.5-1 2.5-2 3"/>']],
 s1:[["z",'<circle cx="12" cy="15" r="5.5"/><path d="M4 3c1 4 4 6.5 8 6.5s7-2.5 8-6.5"/>']],
 s2:[["z",'<path d="M5 4c4 1.5 10 1.5 14 0M5 20c4-1.5 10-1.5 14 0M9 5v14M15 5v14"/>']],
 s3:[["z",'<path d="M4 10c2-4 9-5 15-2M20 14c-2 4-9 5-15 2"/><circle cx="6.5" cy="10.5" r="2.5"/><circle cx="17.5" cy="13.5" r="2.5"/>']],
 s4:[["z",'<circle cx="7.5" cy="14" r="3"/><path d="M10.5 13C9 8.5 10 4 14 4s4.5 4 2.5 7.5s-2 7 1 7.5c1.5.2 2.5-1 2.5-1"/>']],
 s5:[["z",'<path d="M3 7c1.5-1 3 0 3 2v10M6 9c0-3 4.5-3 4.5 0v10M10.5 9c0-3 4.5-3 4.5 0v6c0 3 1 5 3 6M15 13c2-2 5-1 5 1.5s-3 4-6 6.5"/>']],
 s6:[["z",'<path d="M4 15.5h5a4 4 0 1 1 6 0h5M4 20h16"/>']],
 s7:[["z",'<path d="M3 7c1.5-1 3 0 3 2v10M6 9c0-3 4.5-3 4.5 0v10M10.5 9c0-3 4.5-3 4.5 0v8c0 2 1.5 3 3.5 3h2.5M18 17.5l2.5 2.5-2.5 2.5"/>']],
 s8:[["z",'<path d="M5 19L19 5M12 5h7v7M7 12l5 5"/>']],
 s9:[["z",'<path d="M3 6c2-1 3 1 3 3v8l4-10c1.5-3 5-3 5 1v7c0 3 2 4 4 3s2-5-.5-5s-3.5 3-4.5 5s-2 4-4 4"/>']],
 s10:[["z",'<path d="M3 10l3-3 3 3 3-3 3 3 3-3 3 3M3 17l3-3 3 3 3-3 3 3 3-3 3 3"/>']],
 s11:[["z",'<path d="M6 3c4 4 4 14 0 18M18 3c-4 4-4 14 0 18M4 12h16"/>']]
};
const GPART={o:"○ 円＝霊・意識（スピリット）",c:"☾ 三日月＝魂・感情（ソウル）",x:"＋ 十字＝物質・現実（マター）",a:"↗ 矢印＝方向・行動（十字が変化したもの）",d:"・ 点＝中心・核"};
const GSTORY={p0:"円（意識）のまん中に点。「これが自分だ」という意識の核＝太陽。",p1:"三日月（魂・感情）だけでできた記号。満ち欠けする心＝月。",p2:"三日月・円・十字をすべて持つ唯一の天体。心と意識と現実をつなぐ伝達役＝水星。",p3:"円（意識）が十字（物質）の上にある。心が、形や美として現実に表れる＝金星。",p4:"円（意識）から矢印が外へ飛び出す。意識が行動になって突き進む＝火星。",p5:"三日月（魂）が十字（物質）より上にある。心が現実を大きく広げる＝木星。",p6:"十字（物質）が三日月（魂）より上にある。現実のルールが心を形づくる＝土星。木星と上下が逆なのがポイント。",p7:"十字と2本の柱（発見者ハーシェルの H）の下に円。意識に新しい電流が走る＝天王星。",p8:"三日月（魂）が十字に刺さった三叉の矛。海の神ネプチューンの武器＝海王星。",p9:"円（意識）を三日月（魂）の器が受け止め、その下に十字（物質）。魂を通して生まれ変わる＝冥王星。",nn:"竜の頭とされる形。ノースノード＝これから伸ばしていく方向。",
 s0:"牡羊の2本の角。",s1:"牡牛の丸い顔と角。",s2:"並んで立つ双子（2本の柱）。",s3:"蟹のはさみ、または胸に抱きかかえる形。",s4:"獅子のたてがみと尾。",s5:"乙女の頭文字 M と、手に持つ麦の穂。",s6:"天秤のはかり。地平線に沈む夕日とも。",s7:"蠍の M と、毒をもつ尾の針。",s8:"射手が放つ矢。",s9:"山羊の角と、魚の尾。",s10:"水がめから流れる水の波。",s11:"2匹の魚と、それをつなぐひも。"};
const GCH="☉☽☿♀♂♃♄♅♆♇",GKEY=ch=>{const i=GCH.indexOf(ch);if(i>=0)return"p"+i;if(ch==="☊")return"nn";const s=ch.codePointAt(0)-0x2648;return s>=0&&s<12?"s"+s:null};
const gcol=k=>k[0]==="s"?ECOL[SG[+k.slice(1)][2]]:k==="nn"?"var(--mute)":`var(--pc${k.slice(1)})`;
const ico=(k,cl="")=>`<svg class="ico ${cl}" viewBox="0 0 24 24" role="img" aria-label="記号" style="color:${gcol(k)}"><use href="#g-${k}"/></svg>`;
// 文字の記号（☉♈ など）を SVG に置きかえる。タグの中（属性）はさわらない。
const GRX=/[☉☽☿♀♂♃♄♅♆♇☊♈-♓]︎?/g;
const G=h=>h.replace(/>([^<]*)</g,(m,t)=>">"+t.replace(GRX,c=>ico(GKEY(c[0])))+"<");
const GSPRITE=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(GLY).map(([k,ps])=>`<symbol id="g-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ps.map(p=>p[1]).join("")}</symbol>`).join("")}</defs></svg>`;
document.body.insertAdjacentHTML("afterbegin",GSPRITE);

// 記号のなりたちレッスン（部品がひとつずつ描かれる）
const KIGO=["p0","p1","p2","p3","p4","p5","p6","p7","p8","p9","nn"];
function kigo(i){
 idle(()=>kigo(i));const k=KIGO[i],ps=GLY[k],name=i<10?PL[i][1]:"ノースノード";
 show(`<div class="top"><button class="btn ghost" style="width:auto;margin:0;padding:4px 8px" onclick="home()" aria-label="やめる">×</button><div class="bar"><div style="width:${(i+1)/KIGO.length*100}%"></div></div><span class="hp">${i+1}/${KIGO.length}</span></div>
 <div class="card kg"><h2>${name}の記号のなりたち</h2><svg class="build" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="color:${gcol(k)}" role="img" aria-label="${name}の記号">${ps.map((p,j)=>`<g class="part" style="animation-delay:${j*.7}s">${p[1].replace(/<(path|circle)/g,'<$1 pathLength="1"')}</g>`).join("")}</svg>
 <div class="parts">${ps.map((p,j)=>`<span class="pl" style="animation-delay:${j*.7}s">${GPART[p[0]]}</span>`).join("")}</div><p class="story">${GSTORY[k]}</p></div>
 <button class="btn" onclick="${i<KIGO.length-1?`kigo(${i+1})`:"cards()"}">${i<KIGO.length-1?"次の記号":"記号カードで確認する"}</button><button class="btn ghost" onclick="kigo(${i})">もう一度見る</button>${i?`<button class="btn ghost" onclick="kigo(${i-1})">前の記号</button>`:""}`);
}
// 記号カード（タップで裏返すフラッシュカード）→ 最後に記号クイズ
let FC=null;
// チェック：あとで集中して覚えたいカードの印。S.chk に保存し、進捗のリセットでは消さない
const ALLC=()=>[...KIGO.slice(0,10),...SG.map((_,i)=>"s"+i)];
const chkKeys=()=>ALLC().filter(k=>S.chk&&S.chk[k]);
const cname=k=>k[0]==="p"?PL[+k.slice(1)][1]:SG[+k.slice(1)][1];
function cards(){FC={d:sh(ALLC()),f:false,n:0,again:0};card()}
// チェック復習：チェックしたカードだけで回す
function chkRev(){const d=chkKeys();if(!d.length)return chkList();FC={d:sh(d),f:false,n:0,again:0,chk:1};card()}
function tgChk(k){S.chk=S.chk||{};if(S.chk[k])delete S.chk[k];else S.chk[k]=1;save();haptic("tap");hold();again()}
function chkList(){
 idle(chkList);const ks=chkKeys();
 show(head("チェックしたカード",`${ks.length}枚`)+`<div class="card">${ks.length?ks.map(k=>`<div class="row"><span>${ico(k,"sm")} ${cname(k)}</span><button class="lk" onclick="tgChk('${k}')">チェックを外す</button></div>`).join(""):`<p>まだチェックしたカードはありません。記号カードで「☆ チェック」を押すと、ここに集まります。</p>`}</div>${ks.length?`<button class="btn" onclick="chkRev()">チェック復習（${ks.length}枚）</button>`:""}<button class="btn ghost" onclick="cards()">記号カード（全部）</button><button class="btn ghost" onclick="home()">学ぶへ</button>`);
}
function card(){
 idle(card);
 if(!FC||!FC.d.length){show(`<div class="res"><div class="big">${ico("p1")}</div><h2>${FC&&FC.chk?"チェック復習 完了":"記号カード完了"}</h2><p>${FC?FC.n:0}枚 OK（あとでもう一回：${FC?FC.again:0}回）。<br>仕上げに記号クイズで確かめましょう。</p><button class="btn" onclick="glyphQuiz()">記号クイズ（10問）</button>${chkKeys().length?`<button class="btn ghost" onclick="chkList()">チェックしたカード（${chkKeys().length}枚）</button>`:""}<button class="btn ghost" onclick="home()">学ぶへ</button></div>`);return}
 const k=FC.d[0],pl=k[0]==="p",i=+k.slice(1),back=pl?`<b>${PL[i][1]}</b><small>${PL[i][2]}</small>`:`<b>${SG[i][1]}</b><small>${SG[i][2]}・${SG[i][3]}・支配星 ${SG[i][4]}／${SG[i][5]}</small>`;
 show(`<div class="top"><button class="btn ghost" style="width:auto;margin:0;padding:4px 8px" onclick="home()" aria-label="やめる">×</button><div class="bar"><div style="width:${FC.n/(FC.n+FC.d.length)*100}%"></div></div><span class="hp">残り ${FC.d.length}</span></div>
 <button class="fc ${FC.f?"on":""}" style="--gc:${gcol(k)}" onclick="flip()" aria-label="カードを裏返す"><span class="fr">${ico(k)}<small>タップで答え</small></span><span class="bk">${ico(k,"sm")}${back}<em>${GSTORY[k]}</em></span></button>
 ${FC.f?`<div class="two"><button class="btn ghost" onclick="fcNext(0)">あとでもう一回</button><button class="btn" onclick="fcNext(1)">OK</button></div>`:""}
 <div class="fcsub"><button class="chkb${S.chk&&S.chk[k]?" on":""}" onclick="tgChk('${k}')" aria-pressed="${!!(S.chk&&S.chk[k])}">${S.chk&&S.chk[k]?"★ チェック済み":"☆ チェック"}</button><button class="lk" onclick="chkList()">チェック一覧（${chkKeys().length}）</button></div>`);
}
function flip(){FC.f=!FC.f;haptic("tap");card()}
function fcNext(ok){const k=FC.d.shift();if(ok)FC.n++;else{FC.again++;FC.d.push(k)}FC.f=false;beep(ok?"ok":"ng");haptic(ok?"success":"tap");card()}
function glyphQuiz(){run(sh([...L[0].qs.slice(0,12),...L[5].qs.slice(0,10)]),-3,"#7A4FC4",10,"home()")}
