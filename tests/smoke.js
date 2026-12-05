// 全画面をダミーの DOM で動かし、例外や "undefined"/"NaN" の表示、正解が選択肢に無い問題がないかを調べる。
// 使い方: node tests/smoke.js index.html
const fs=require("fs"),path=require("path");
const file=process.argv[2]||"index.html",root=path.dirname(path.resolve(file));
const{html,js,src}=require("./load.js")(file);
const els={};const el=id=>els[id]||(els[id]={value:"",checked:false,textContent:"",dataset:{},classList:{add(){}},focus(){},style:{},innerHTML:""});
const store={};
const FX=[];// 画面に足された演出の要素（class 名）
const INS=[];// body に足した HTML
global.document={body:{insertAdjacentHTML:(w,h)=>INS.push(h),appendChild:e=>FX.push(e.className)},createElement:()=>({style:{},setAttribute(){},remove(){},classList:{add(){},remove(){}}}),getElementById:id=>id==="app"?APP:el(id),documentElement:{dataset:{}},addEventListener(){},querySelectorAll:()=>[0,1,2,3].map(()=>({classList:{add(){},remove(){}},click(){}})),querySelector:()=>({style:{},focus(){},textContent:""}),visibilityState:"visible"};
const APP={innerHTML:""};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v};
global.navigator={userAgent:"iPhone",platform:"",maxTouchPoints:5};global.matchMedia=()=>({matches:false});global.scrollTo=(x,y)=>{global.LASTSCROLL=y};global.addEventListener=()=>{};global.location={protocol:"file:"};
global.Astronomy=require(path.join(root,"lib/astronomy.browser.min.js"));
// fetch はディスク上のファイルを返す（integral/*.json の読み込み用）
global.fetch=u=>{try{const t=fs.readFileSync(path.join(root,u),"utf8");return Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(t)),text:()=>Promise.resolve(t)})}catch(e){return Promise.resolve({ok:false})}};
const make=()=>new Function(js+`;return{get S(){return S},set S(v){S=v},get IG(){return IG},IGP,home,chartV,fort,compat,compatR,entry,saveP,kigo,cards,flip,fcNext,glyphQuiz,myQs,myChart,myQuizGo,about,privacy,PRIV:()=>PRIV,PRIV_DATE:()=>PRIV_DATE,PHR:()=>PHR,renameKeys,tgChk,chkList,chkRev,reset,courseMap,igAbout,openSet,closeSet,setSnd,setTheme,setFx,starSky,moonGo,haptic,sparkle,celebrate,aurora,setLv,setQd,setIgp,sky3d,set3d,info3,V3,setEp,eraData,intro,start,dueQs,L:()=>L,migrate,COURSE:()=>COURSE,lockMsg,steps,nodeIntro,nodeQuiz,setGoal,todayXP,streakNow,practice,weakRev,randRev,weakQs,RDP,get RD(){return RD},igHome,igPlace,igUnit,igQuiz,igSet,run,pick,ask,cur:()=>cur,FQ:()=>FQ,fq,fq2,myQuiz,review,allQs,chart,explain,rDay,rWeek,rMonth,rYear,fail}`)();

const out=()=>APP.innerHTML;const bad=h=>/undefined|NaN|\[object|\{[AB]\}/.test(h)?h.match(/.{0,60}(undefined|NaN|\[object|\{[AB]\}).{0,40}/)[0]:null;
// onclick="名前(...)" の名前が、ボタンや document に元からある名前（form など）と同じだと、
// ブラウザはそちらを先に見つけてしまい、押しても関数が呼ばれない。tests/builtin-names.txt は Chrome から取った一覧。
const BUILTIN=new Set(fs.readFileSync(path.join(__dirname,"builtin-names.txt"),"utf8").split("\n").filter(Boolean));
const seen=new Set();
let fails=0;const ng=(...a)=>{fails++;console.log("NG",...a)};
// 言い換え：1つの画面で同じ言い回しが2回出ているのに、まだ使っていない候補がある → NG
const phrDup=h=>{let P;try{P=run.PHR()}catch(e){return null}if(!P)return null;const t=h.replace(/<[^>]*>/g,"");
 for(const k in P){const lit=P[k].map(x=>x.split(/\{[NT]\}/).sort((a,b)=>b.length-a.length)[0].replace(/。$/,"")),c=lit.map(x=>t.split(x).length-1);if(c.some(n=>n>1)&&c.some(n=>n===0))return k+"："+lit[c.findIndex(n=>n>1)]}return null};
const chk=(name)=>{const b=bad(out());if(b)ng(name,"→",b);{const d=phrDup(out());if(d)ng(name,"→ 同じ言い回しが2回",d)}{const t=out().replace(/<[^>]*>/g,"").replace(/チャートルーラー|ネイタルチャート/g,"");if(/チャート/.test(t))ng(name,"→ 画面に「チャート」が残っている（ホロスコープに統一）",t.match(/.{0,20}チャート.{0,10}/)[0])}
 for(const m of out().matchAll(/on(?:click|toggle|change)="(?:hold\(\);)?(\w+)\(/g)){seen.add(m[1]);if(BUILTIN.has(m[1]))ng(name,"→ onclick の関数名",m[1],"はブラウザ組み込みの名前とぶつかります")}};
const pool=(qs,name)=>{for(const q of qs){if(!q[3].includes(q[2]))ng(name,"正解が選択肢に無い",q[0]);if(new Set(q[3]).size<2)ng(name,"選択肢が少ない",q[0])}};
const playAll=(name,re)=>{let n=0;while(run.cur()&&run.cur().q.length&&n<80){const q=run.cur().q[0];run.pick(q.opts.indexOf(q.a));run.ask();n++}chk(name);if(!re.test(out()))ng(name,"クイズが最後まで進まない")};
// ファイルを分けて読み込む順番のテスト：ブラウザと同じく1ファイルずつ別の <script> として動かす。
// 前のファイルが、あとのファイルの関数や定数を読み込みの時点で使っていると、ここで失敗する
{const vm=require("vm"),G=["document","localStorage","navigator","matchMedia","scrollTo","addEventListener","location","Astronomy","fetch","console","setTimeout","clearTimeout","setInterval","clearInterval","queueMicrotask"];
 const ctx=vm.createContext(Object.fromEntries(G.map(k=>[k,global[k]])));
 for(const{f,code}of src)try{new vm.Script(code,{filename:f}).runInContext(ctx)}catch(e){ng("読み込み順：",f,"で",e.message)}
 try{vm.runInContext("home()",ctx)}catch(e){ng("読み込み順：分けて読み込んだあと home() が動かない",e.message)}
 delete store.hoshi2;if(fails){console.log("index.html の <script> の順番を直してください");process.exit(1)}}
// オフライン用の一覧：index.html が読み込むこのサイトのファイルは、sw.js の CORE と更新チェック latest() の両方に入れる
{const own=[...html.matchAll(/(?:src|href)="((?:js|css|lib)\/[^"]+)"/g)].map(m=>m[1]);
 const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8"),main=src.find(x=>x.f==="js/main.js").code;
 for(const f of own){if(!sw.includes(`"./${f}"`))ng("sw.js の CORE に",f,"がない");if(!main.includes(`"${f}"`))ng("latest() の一覧に",f,"がない")}}
// import() の相対パスは、そのファイル（js/…）から数えられてしまう。ページから数えるように document.baseURI を使う（3D の three.js が読み込めなくなった原因）
for(const{f,code}of src)if(/import\(\s*["'`]\.{0,2}\/?(?!http)[\w.]/.test(code))ng(f,"の import() が相対パスです。new URL(…, document.baseURI) を使ってください");
// 外部に一切通信しない：index.html・css・js・sw.js・manifest に外部の URL（http://・https://・//）を読み込むところがない。フォントは同梱
{for(const f of ["index.html","css/app.css","sw.js","manifest.webmanifest",...src.map(x=>x.f)]){const t=fs.readFileSync(path.join(root,f),"utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,m=>/^\/\/(?:[\w.-]+\.[a-z]{2,})/.test(m)?m:"");
  if(/(?:src|href|url\()\s*=?\s*["']?(?:https?:)?\/\/|fetch\(\s*["'`]https?:|import\(\s*["'`]https?:/.test(t))ng(f,"に外部の URL がある（アプリは外部に通信しない）")}
 const css=fs.readFileSync(path.join(root,"css/app.css"),"utf8");for(const m of css.matchAll(/url\("\.\.\/(fonts\/[^"]+)"\)/g)){if(!fs.existsSync(path.join(root,m[1])))ng("フォントのファイルがない",m[1]);if(!fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("./"+m[1]))ng("sw.js の CORE にフォントがない",m[1])}
 if(!/Zen Maru Gothic/.test(css)||!/@font-face/.test(css))ng("フォントの @font-face がない");if(!fs.existsSync(path.join(root,"fonts/OFL.txt")))ng("フォントのライセンス文 fonts/OFL.txt がない")}
// アプリ版（Capacitor）：「ホーム画面に追加」の案内も、更新のための再読み込みも出さない
{const C={isNativePlatform:()=>true};global.Capacitor=C;global.window={Capacitor:C};const keepL=global.location;global.location={protocol:"https:"};
 const cl=[];const kd=global.document.addEventListener;global.document.addEventListener=(t)=>cl.push(t);delete store["hoshi-a2hs"];
 const m=make();m.home();if(/ホーム画面に追加/.test(out()))ng("アプリ版なのに「ホーム画面に追加」の案内が出る");if(cl.includes("visibilitychange"))ng("アプリ版なのに更新チェック（再読み込み）をしている");
 global.document.addEventListener=kd;global.location=keepL;delete global.Capacitor;delete global.window;
 delete store["hoshi-a2hs"];const w=make();w.home();if(!/ホーム画面に追加/.test(out()))ng("Web 版の iPhone で「ホーム画面に追加」の案内が出ない");delete store.hoshi2;delete store["hoshi-a2hs"]}
// iPhone のノッチ・ホームバー：viewport-fit=cover と、上下左右の safe-area-inset を使っている
{const css=fs.readFileSync(path.join(root,"css/app.css"),"utf8");if(!/viewport-fit=cover/.test(html))ng("viewport-fit=cover がない");
 for(const k of ["top","bottom","left","right"])if(!css.includes("safe-area-inset-"+k))ng("safe-area-inset-"+k,"を使っていない");
 if(!/\.tabs\{[^}]*safe-area-inset-bottom/.test(css))ng("下のタブがホームバーに重なる")}
// 保存形式の移行テスト：v1（★をレッスンの並び順で保存）のデータを入れて起動し、id で同じレッスンに★が付くか確かめる
{const V1={done:{0:3,5:2,7:1,9:1},weak:{"この記号の星座は？♈牡羊座":2},srs:{"x":{b:2,d:1}},xp:50,streak:3,last:"",me:{n:"移行",d:"1990-05-12",t:"",p:12}};
 const T1=["星座の記号","4エレメント","3モダリティ","対向星座","支配星","10天体","12ハウス","アスペクト","ホロスコープ用語","自分のホロスコープを読む","相性（シナストリー）"];// v1 の並び
 store.hoshi2=JSON.stringify(V1);const m=make(),Lm=m.L();
 for(const[k,v]of Object.entries(V1.done)){const l=Lm.find(x=>x.t===T1[k]);if(!l||m.S.done[l.id]!==v)ng("移行：",T1[k],"の★が引き継がれない",JSON.stringify(m.S.done))}
 if(Object.keys(m.S.done).some(k=>/^\d+$/.test(k)))ng("移行：番号のキーが残っている");
 if(m.S.v!==2)ng("移行：保存形式の番号が2にならない");
 if(JSON.stringify(m.S.weak)!==JSON.stringify(V1.weak)||JSON.stringify(m.S.srs)!==JSON.stringify(V1.srs)||m.S.xp!==50)ng("移行：弱点・復習・XPが変わった");
 if(JSON.parse(store.hoshi2).v!==2)ng("移行：移行後の形式が保存されていない");
 m.home();const filled=(out().match(/★/g)||[]).length;if(filled!==7)ng("移行：ホームの★の数が移行前と違う",filled);
 const again=make();if(JSON.stringify(again.S.done)!==JSON.stringify(m.S.done))ng("移行：2回目の起動で★が変わる");
 delete store.hoshi2}
// 文言の変更：古い文言の弱点・復習の記録が、新しい文言の問題へ引き継がれる（「暁光」→「幸運の羽」、「チャート」→「ホロスコープ」）
{store.hoshi2=JSON.stringify({v:2,weak:{"「木星が、合・セクスタイル・トライン」のトランジットは、このアプリでは何に分類？暁光":2},srs:{"暁光のトランジットは、どんな時期？チャンスが広がりやすい時期":{b:3,d:5},"生まれたときのチャートのことを何という？ネイタル":{b:1,d:2}}});
 const m=make(),ks=m.allQs().map(q=>q[0]+q[1]+q[2]);for(const f of ["weak","srs"])for(const k in m.S[f]){if(/暁光|チャート(?!ルーラー)/.test(k))ng("古い文言の記録が残っている",k);if(!ks.includes(k))ng("引き継いだ記録が、どの問題にも合わない",k)}
 if(make().S.rn!==m.S.rn)ng("文言の引き継ぎが2回目の起動で変わる");delete store.hoshi2}
const run=make();
// 道の鍵：最初は1つ目だけ開いていて、終えると次が開く
{const h=()=>{run.home();return out()};run.S.done={};let o=h();
 const NS=run.steps().length;if((o.match(/ lock[" ]/g)||[]).length!==NS-1)ng("最初に開いているのが1つだけになっていない",(o.match(/ lock[" ]/g)||[]).length,NS);
 if(!/id="now"/.test(o))ng("いまのレッスン（スタート）が出ない");
 const first=run.COURSE()[0].units[0].ls[0];run.S.done={[first]:2};o=h();
 if((o.match(/ lock[" ]/g)||[]).length!==NS-2)ng("1つ終えても次が開かない");run.S.done={}}
// コースの構造：セクション → ユニット → レッスン。id の重なり・存在しないレッスン・どこにも入っていないレッスンがないか
{const C=run.COURSE(),Lr=run.L(),ids=new Set(),used=[];
 for(const sc of C){if(ids.has(sc.id))ng("id の重なり",sc.id);ids.add(sc.id);if(!sc.units.length)ng("ユニットのないセクション",sc.id);
  for(const u of sc.units){if(ids.has(u.id))ng("id の重なり",u.id);ids.add(u.id);if(!u.ls.length)ng("レッスンのないユニット",u.id);
   for(const id of u.ls){if(!Lr.some(l=>l.id===id))ng("存在しないレッスン",id);used.push(id)}}}
 if(new Set(Lr.map(l=>l.id)).size!==Lr.length)ng("レッスン id の重なり");
 for(const l of Lr)if(!used.includes(l.id))ng("コースに入っていないレッスン",l.id);
 if(new Set(used).size!==used.length)ng("同じレッスンが2回入っている")}
const people=[{n:"テスト",d:"1990-05-12",t:"14:30",p:12},{n:"時間不明",d:"1985-12-01",t:"",p:26},{n:"ソウル",d:"2001-02-28",t:"03:05",p:-1,lat:37.57,lon:126.98,tz:9},{n:"NY",d:"1949-07-04",t:"23:59",p:-1,lat:40.7,lon:-74,tz:-4},{n:"DST",d:"1950-07-01",t:"10:00",p:0}];
const tm={};
(async()=>{
 await run.IGP;if(!run.IG)ng("integral/*.json を読み込めない");
// ユニットの読み物：どのユニットにも1枚あり、余分なキーがなく、ユニットの最初のレッスンの一覧に出る
await run.RDP;{const R=run.RD;if(!R)ng("読み物（learn/reads.json）が読み込めない");else{const us=run.COURSE().flatMap(sc=>sc.units);
 for(const u of us){const r=R[u.id];if(!r||!r.k||!r.t||!r.b)ng("読み物がない",u.id);else{run.intro(run.L().findIndex(l=>l.id===u.ls[0]));chk("read "+u.id);if(!out().includes(r.b.slice(0,8)))ng("読み物が出ない",u.id)}}
 for(const k in R)if(!us.some(u=>u.id===k))ng("使われていない読み物",k);
 const second=us.find(u=>u.ls.length>1);run.intro(run.L().findIndex(l=>l.id===second.ls[1]));if(/class="card read"/.test(out()))ng("ユニットの2つ目のレッスンにも読み物が出る")}}
 // スクロール位置：レッスンの「×」で学ぶタブの元の位置へ戻る。同じ画面の中の切り替え（レベル・象限・段階の天体）では上に戻らない
 {run.home();global.scrollY=1234;run.intro(3);if(global.LASTSCROLL!==0)ng("別の画面に切り替えても一番上へ行かない");global.scrollY=0;run.home();if(global.LASTSCROLL!==1234)ng("レッスンから戻ったとき、学ぶタブの元の位置に戻らない",global.LASTSCROLL);
  const keep=run.S.me;run.S.me=people[0];run.chartV();global.scrollY=800;run.setIgp(3);if(global.LASTSCROLL!==800)ng("段階で読むの天体をタップすると上に戻る");run.setLv(1);if(global.LASTSCROLL!==800)ng("レベルを切り替えると上に戻る");run.setQd("UL");if(global.LASTSCROLL!==800)ng("象限を切り替えると上に戻る");run.setQd("all");run.setLv(0);run.S.me=keep;global.scrollY=0}
 // マイホロスコープ：説明のレベルと見る角度（象限）を切り替えると、表示される文が実際に変わる
 {const keep=run.S.me,txt=()=>out().replace(/<[^>]+>/g," ").replace(/\s+/g," "),sum=()=>(out().match(/<div class="card sum">[\s\S]*?<\/div>/)||[""])[0].replace(/<[^>]+>/g,"");
  run.S.me=people[0];run.setQd("all");const T=[],U=[];for(const lv of [0,1,2]){run.setLv(lv);T.push(txt());U.push(sum())}
  if(new Set(T).size!==3)ng("説明のレベルを切り替えても文が変わらない");if(new Set(U).size!==3)ng("レベルを切り替えても「ひとことで言うと」が変わらない");
  if(/品位/.test(U[0])||!/品位/.test(U[2]))ng("上級だけに品位が出るようになっていない");if(/オーブ/.test(U[0]))ng("初心者の要約にオーブが出る");
  run.setLv(1);const Q={};for(const q of ["all","UL","UR","LL","LR"]){run.setQd(q);Q[q]=txt();if(q!=="all"&&!Q[q].includes(run.IG.pq.planets[1][q]))ng("象限",q,"の文が天体の説明に出ない")}
  if(new Set(Object.values(Q)).size!==5)ng("象限を切り替えても文が変わらない");if(/qchip/.test((run.setQd("all"),out())))ng("ふつうの角度なのに象限の文が出る");
  run.setLv(0);run.S.me=keep}
 // 振動：アプリ版（Capacitor の Haptics）があればそちらを使う
 {const log=[];global.Capacitor={isNativePlatform:()=>true,Plugins:{Haptics:{impact:o=>log.push("i:"+o.style),notification:o=>log.push("n:"+o.type)}}};global.window={Capacitor:global.Capacitor};
  for(const k of ["tap","success","error","complete"])run.haptic(k);if(log.join()!=="i:LIGHT,n:SUCCESS,n:WARNING,i:HEAVY")ng("アプリ版の振動につながらない",log.join());
  log.length=0;run.S.vib=false;run.haptic("success");if(log.length)ng("振動をオフにしても振動する");run.S.vib=true;
  delete global.Capacitor;delete global.window}
 // 効果音と振動は別々の設定。古い「効果音・振動：オフ」は振動もオフで引き継ぐ。Android はパターンで区別
 {store.hoshi2=JSON.stringify({snd:false,mot:false});const m=make();if(m.S.vib!==false)ng("古い設定の振動オフが引き継がれない");if(m.S.fx!==0)ng("古い「動き：減らす」が しずか に引き継がれない");delete store.hoshi2;
  const vlog=[];global.navigator.vibrate=p=>vlog.push(JSON.stringify(p));run.haptic("tap");run.haptic("complete");if(vlog.join()!=='30,[80,60,80,60,120]')ng("Android の振動パターン",vlog.join());
  const P=()=>(run.openSet(),el("setp").innerHTML),on=(lab,t)=>new RegExp(lab+'[\\s\\S]*?class="on" aria-pressed="true"[^>]*>'+t).test(P());if(!on("振動","オン")||!/振動をテスト/.test(P()))ng("振動の設定・テストボタンがない");delete global.navigator.vibrate;
  run.setSnd(false);if(!on("効果音","オフ")||!on("振動","オン"))ng("効果音と振動が別々に切り替わらない");run.S.snd=true}
 // 演出の強さ：はなやかでレッスンを終えると流れ星と星くず。ユニットを終えるとオーロラ。しずかでは何も出さない
 {const keep=run.S.done;run.S.done={};run.S.fx=2;FX.length=0;const u=run.COURSE()[0].units[0];u.ls.slice(0,-1).forEach(id=>run.S.done[id]=1);
  run.start(run.L().findIndex(l=>l.id===u.ls[u.ls.length-1]));playAll("fx lesson",/レッスン完了/);
  if(!FX.some(c=>/cft/.test(c))||!FX.some(c=>/shoot/.test(c)))ng("はなやかでレッスンを終えても、流れ星・星くずが出ない");if(!FX.some(c=>/aur/.test(c)))ng("ユニットを終えてもオーロラが出ない");
  FX.length=0;run.S.fx=0;run.start(0);playAll("fx calm",/レッスン完了/);if(FX.length)ng("しずかなのに演出が出る",FX.join());
  run.S.fx=2;run.openSet();if(!/演出/.test(el("setp").innerHTML)||!/はなやか/.test(el("setp").innerHTML))ng("演出の強さの設定がない");run.S.done=keep}
 // 背景の星：奥・中・手前の3層（スクロールで速さが違う）
 {const gi=document.getElementById;document.getElementById=id=>id==="sky"?null:gi(id);INS.length=0;const si=global.setInterval;global.setInterval=()=>0;make();global.setInterval=si;document.getElementById=gi;const sk=INS.find(h=>/id="sky"/.test(h));if(!sk)ng("背景の星がない");else if((sk.match(/class="skl"/g)||[]).length!==3)ng("背景の星が3層になっていない")}
 // 端末の「視差効果を減らす」がオンなら、設定が はなやか でも しずか（演出を出さない）
 {const mm=global.matchMedia;global.matchMedia=q=>({matches:/reduce/.test(q)});run.S.fx=2;FX.length=0;run.sparkle({getBoundingClientRect:()=>({left:0,top:0,width:10,height:10})},3);run.celebrate();run.aurora("a","b");
  if(FX.length)ng("視差効果を減らす設定なのに演出が出る",FX.join());run.openSet();if(!/しずかになっています/.test(el("setp").innerHTML))ng("端末の設定で しずか になっていることが表示されない");global.matchMedia=mm;
  run.sparkle({getBoundingClientRect:()=>({left:0,top:0,width:10,height:10})},3);if(!FX.length)ng("はなやかなのに正解の星が出ない");FX.length=0}
 {const css=fs.readFileSync(path.join(root,"css/app.css"),"utf8");if(!/\[data-calm="1"\] \*[^{]*\{animation:none!important;transition:none!important/.test(css))ng("しずかのとき、すべてのアニメーションを止める CSS がない")}
 // トップの今日の月：月齢・月の星座・次の新月と満月。タップで月齢周期（出生データがなければ月の満ち欠けのレッスン）
 {run.home();const o=out();if(!/月齢 \d+\.\d/.test(o)||!/次の新月 \d+月\d+日 \d\d:\d\d/.test(o)||!/満月 \d+月\d+日/.test(o)||!/月は.+にいます/.test(o))ng("トップに今日の月が出ない");
  const keep=run.S.me;run.S.me=null;run.moonGo();if(!/月の満ち欠け/.test(out()))ng("出生データがないとき、月の満ち欠けのレッスンへ行かない");run.S.me=people[0];run.moonGo();if(!/月齢周期/.test(out()))ng("今日の月から月齢周期へ行かない");run.S.me=keep;run.S.fp="d"}
 // 設定パネル：クイズ中に開いて切り替えても、クイズの画面はそのまま。テーマは 自動／ライト／ダーク
 {run.start(0);const q=out();run.openSet();chk("panel");run.setFx(1);run.setTheme("light");if(document.documentElement.dataset.theme!=="light")ng("テーマをライトにできない");
  run.setTheme("");if("theme" in document.documentElement.dataset)ng("テーマを自動に戻せない");if(run.S.theme!=="")ng("テーマの自動が保存されない");
  if(out()!==q||!run.cur())ng("設定を切り替えると、クイズの画面が変わってしまう");if(!/自動/.test(el("setp").innerHTML))ng("テーマの3択がない");run.closeSet();run.setFx(2);
  for(const f of ["home","chartV","fort","practice","starSky"]){run[f]&&run[f]()}}
 // インテグラル理論ボタンの「？」：ポップアップで短い説明（閉じるボタンつき・2段落）
 {run.home();if(!/onclick="igAbout\(\)"/.test(out()))ng("インテグラル理論ボタンに「？」がない");run.igAbout();const h=el("setp").innerHTML;if(!/ケン・ウィルバー/.test(h)||!/タイプ/.test(h)||!/closeSet\(\)/.test(h))ng("「？」の説明が出ない");run.closeSet()}
 // コース全体の地図：全セクション・全ユニットが並び、タップでユニットの位置へ。「いまの場所へ」ボタン
 {run.home();const o=out();if(!/courseMap\(\)/.test(o)||!/goNow\(\)/.test(o))ng("全体を見る・いまの場所へのボタンがない");run.courseMap();const h=el("setp").innerHTML,us=run.COURSE().flatMap(sc=>sc.units);
  for(const u of us){if(!h.includes(`goUnit('${u.id}')`))ng("地図にユニットがない",u.id);if(!o.includes(`id="u-${u.id}"`))ng("道にユニットの印がない",u.id)}if(!/▶/.test(h))ng("地図にいまのユニットが出ない");run.closeSet()}
 // 言い換え：同じ人・同じ配置なら開くたびに同じ文。1つの画面で複数の言い回しが使われている
 {const keep=run.S.me;run.S.me=people[0];run.S.lv=1;run.chartV();const a=out().replace(" appear","");run.chartV();if(a!==out()){const b=out();let i=0;while(a[i]===b[i])i++;ng("開き直すと文が変わる",a.slice(i-60,i+40),"｜",b.slice(i-60,i+40))}const P=run.PHR(),t=out();if(P.hm.filter(x=>t.includes(x)).length<2)ng("調和の言い回しが言い換えられていない");run.setLv(0);run.S.me=keep}
 run.home();chk("home-empty");run.chartV();chk("chart-empty");run.fort();chk("fort-empty");
 for(const me of people){run.S.me=me;run.S.people=people.filter(p=>p!==me);
  for(const lv of [0,1,2]){run.setLv(lv);run.chartV();chk(me.n+" chart lv"+lv);run.S.minor=!run.S.minor;run.chartV();chk(me.n+" chart minor lv"+lv);
   for(const q of ["UL","UR","LL","LR","all"]){run.setQd(q);chk(me.n+" chart "+q+" lv"+lv)}
   for(const p of ["d","w","m","y"]){run.fort(p);chk(me.n+" fort "+p+lv);pool(run.FQ(),"fort "+p)}
   for(const p of ["d","w","m","l","q","y","x"]){const t0=Date.now();run.setEp(p);chk(me.n+" era "+p+lv);pool(run.FQ(),"era "+p);if(run.FQ().length<3)ng("era quiz too few",p,run.FQ().length);if(lv===0)tm[p]=(tm[p]||0)+Date.now()-t0}
   run.compat();chk("compat");run.S.people.push({n:"けす",d:"1999-09-09",t:"",p:3});run.compat();
   for(let i=0;i<run.S.people.length;i++){run.compatR(i);chk(me.n+" compatR"+i+" lv"+lv);pool(run.FQ(),"compat")}
  }
  for(let k=0;k<10;k++){run.setIgp(k);chk(me.n+" stage "+k)}
  for(const v of [0,1,3]){run.set3d(v);chk(me.n+" 3d "+v);if(!/ベータ/.test(out()))ng("3D にベータの表示がない")}for(let k=-1;k<10;k++){run.V3.sel=k;const h=run.info3(run.myChart());if(bad(h))ng("3d info",k,bad(h))}run.V3.sel=-1;
  pool(run.myQs(run.myChart()),"myQs");
  run.home();chk("home "+me.n);
  {const keep=run.S.done;run.S.done={};run.myQuiz();chk("myquiz none");if(run.cur()||!/まだ出せる問題がありません/.test(out()))ng("何も学んでいないのに、マイホロスコープのクイズが始まる");
   run.S.done={"sign-glyph":1,element:1};run.myQuiz();if(run.cur()&&run.cur().q.length){const bad=run.cur().q.filter(q=>!/何座|エレメント/.test(q.p));if(bad.length)ng("まだ学んでいない単元の問題が出る",bad[0].p)}else if(!/まだ問題が少ない/.test(out()))ng("学んだ単元の問題が出ない");
   run.S.done={"sign-glyph":1};run.myQuiz();if(!/まだ問題が少ない|この\d+問で解く/.test(out())&&!run.cur())ng("問題が少ないときの案内が出ない");
   run.S.done=Object.fromEntries(run.L().map(l=>[l.id,1]));run.myQuiz();playAll("myquiz",/クイズ完了/);run.S.done=keep}
  run.fort("d");run.fq();chk("fq");
 }
 // 単元：全レッスンを開いて解く。1問わざと間違えて、復習（間隔をあけた反復）に入るか確かめる
 for(let i=0;i<run.L().length;i++){run.intro(i);chk("intro"+i);pool(run.L()[i].qs,"lesson"+i);run.start(i);
  if(run.cur()){const q=run.cur().q[0];run.pick(q.opts.findIndex(o=>o!==q.a));chk("wrong"+i);run.ask()}playAll("lesson"+i,/レッスン完了/)}
 if(!Object.keys(run.S.srs).length)ng("復習の予定が記録されない");
 const due=run.dueQs().length;if(!due)ng("間違えた問題が今日の復習に入らない");
 run.practice();chk("practice");if(!/弱点の復習/.test(out())||!/ランダム復習/.test(out())||!/チェックしたカード/.test(out()))ng("練習の画面に項目が出ない");
 {const k=run.S.chk;run.S.chk={s1:1};run.practice();if(!/onclick="chkRev\(\)" >/.test(out()))ng("チェックしたカードがあるのに練習から復習できない");run.S.chk=k}
if(!run.weakQs().length)ng("間違えた問題が弱点に入っていない");
run.weakRev();playAll("weak review",/レッスン完了|クイズ完了/);if(!/practice\(\)/.test(out()))ng("弱点の復習のあと練習に戻れない");
run.randRev();playAll("random review",/レッスン完了|クイズ完了/);
run.review();playAll("review",/レッスン完了|クイズ完了/);if(!/practice\(\)/.test(out()))ng("今日の復習のあと練習に戻れない");
// XP の数字は出さず、あなたの星空で見せる：レッスンを終えると星が1つ灯り、ユニットを終えると星座の線がつながる
{const keep=run.S.done;run.S.done={};run.home();if(/\d+ XP|XP：/.test(out()))ng("学ぶタブに XP の数字が出る");const lit=()=>(out().match(/fill="#FFF8DC"/g)||[]).length;
 run.starSky();chk("starSky");if(lit()!==0)ng("何も学んでいないのに星が灯っている");
 const u=run.COURSE()[0].units[0];run.start(run.L().findIndex(l=>l.id===u.ls[0]));playAll("sky lesson",/レッスン完了/);if(/\d+ XP/.test(out()))ng("レッスン完了に XP の数字が出る");if(!/星がひとつ灯りました/.test(out()))ng("レッスン完了で星が灯ったことが出ない");
 run.starSky();if(lit()!==1)ng("レッスンを1つ終えても星が1つ灯らない",lit());if(/<polyline/.test(out()))ng("ユニットの途中なのに星座の線が出る");
 u.ls.forEach(id=>run.S.done[id]=1);run.starSky();if(!/<polyline/.test(out()))ng("ユニットを終えても星座の線がつながらない");run.S.done=keep}
// 1日の目標XP：レッスンを終えると今日のXPが増え、目標の切り替えでホームの表示が変わる。古い連続日数は0日と表示
{const k=run.S;k.dxp={d:"",x:0};run.setGoal(50);run.start(0);playAll("goal lesson",/レッスン完了/);
 const x=run.todayXP();if(!(x>0))ng("今日のXPが増えない",x);if(x>=50&&!/今日の目標を達成しました/.test(out()))ng("目標達成が表示されない");
 run.home();if(!/今日の目標/.test(out())||!/気軽に/.test(out()))ng("目標のカードが出ない");run.setGoal(200);if(!/class="on" aria-pressed="true" onclick="setGoal\(200\)">しっかり/.test(out()))ng("目標を切り替えても表示が変わらない");
 const sl=k.last,ss=k.streak;k.last="Mon Jan 01 2001";k.streak=9;if(run.streakNow()!==0)ng("途切れた連続日数が0にならない");k.last=sl;k.streak=ss;run.setGoal(100)}
// ユニットの復習とチェックポイント：すべて最後まで進み、★が付く。チェックポイントはミス3回で不合格（★なし）
for(const x of run.steps().filter(x=>x.k!=="l")){run.nodeIntro(x.id);chk("node "+x.id);run.nodeQuiz(x.id);playAll("node "+x.id,{cp:/チェックポイント合格/,rv:/ユニットの復習 完了/,my:/特別レッスン完了/}[x.k]);if(!run.S.done[x.id])ng("★が記録されない",x.id)}
{const cp="cp:"+run.COURSE()[2].id;delete run.S.done[cp];run.nodeQuiz(cp);for(let m=0;m<3;m++){const q=run.cur().q[0];run.pick(q.opts.findIndex(o=>o!==q.a));if(m<2)run.ask()}
 if(run.cur().hp!==0)ng("チェックポイントの残りが3でない");run.fail&&run.fail();chk("cp fail");if(!/今回は不合格/.test(out()))ng("不合格の画面が出ない");if(run.S.done[cp])ng("不合格なのに★が付いた")}
{const keep=run.S.done;run.S.done={};run.nodeIntro("cp:"+run.COURSE()[2].id);if(!/飛び級試験を受ける/.test(out()))ng("鍵のかかったチェックポイントが飛び級試験にならない");
 run.nodeIntro("rv:"+run.COURSE()[0].units[0].id);if(/飛び級/.test(out()))ng("ユニットの復習に飛び級が出る");run.S.done=keep}
// 5ユニットごとの特別レッスン：5・10・15ユニット目のあと。まだ習っていない内容の問題は出さない。出生データがなくても道はふさがない
{const st=run.steps(),my=st.filter(x=>x.k==="my"),us=run.COURSE().flatMap(sc=>sc.units);
 if(my.length!==Math.floor(us.length/5))ng("特別レッスンの数が5ユニットごとになっていない",my.length);
 my.forEach((x,i)=>{if(us.indexOf(x.u)!==i*5+4)ng("特別レッスンの位置",x.id)});
 const keepMe=run.S.me,keep=run.S.done;
 const q1=run.myQs(run.myChart()).filter(q=>["house","aspect","angles"].includes(q.tp));if(!q1.length)ng("ハウス・アスペクトの問題に印がない");
 run.nodeIntro(my[0].id);chk("my intro");run.nodeQuiz(my[0].id);const ps=run.cur().q.map(q=>q.p).join();if(/ハウス|アスペクト|ASC/.test(ps))ng("まだ習っていない問題が出る",my[0].id);
 run.S.me=null;run.S.done={};const k=st.indexOf(my[0]);for(let j=0;j<k;j++)run.S.done[st[j].id]=1;
 run.home();const o=out();if(!/id="now"/.test(o))ng("出生データなしで、特別レッスンの次にスタートが出ない");
 const lk=(o.match(/ lock[" ]/g)||[]).length;if(lk!==st.length-k-2)ng("特別レッスンが道をふさいでいる",lk,st.length-k-2);
 run.nodeIntro(my[0].id);chk("my intro no data");if(!/出生データを入力する/.test(out()))ng("出生データがないときの案内が出ない");
 run.S.me=keepMe;run.S.done=keep}
// 飛び級：何も終えていない状態でセクション2のチェックポイントに合格すると、セクション3の最初のレッスンまで開く
{const keep=run.S.done;run.S.done={};const cp="cp:"+run.COURSE()[1].id;run.nodeQuiz(cp);playAll("skip",/チェックポイント合格/);
 const st=run.steps(),k=st.findIndex(x=>x.id===cp);run.home();const o=out(),lk=(o.match(/ lock[" ]/g)||[]).length;
 if(lk!==st.length-k-2)ng("飛び級しても、ここまでのレッスンが開かない",lk,st.length-k-2);run.S.done=keep}
 run.home();chk("home units");{const ug=[...out().matchAll(/data-ug="([^"]+)"/g)].map(m=>m[1]);if(ug.length!==run.COURSE().flatMap(sc=>sc.units).length)ng("ユニットに背景の色がない");if(new Set(ug).size<ug.length*.8)ng("ユニットごとの背景の色が変わらない")}if(!/セクション1/.test(out())||!/ユニット1/.test(out()))ng("セクション・ユニットの見出しが出ない");
 // インテグラル理論コース：レベル判定 → 単元 → クイズ
 run.igSet(null);run.igHome();chk("ig placement");for(let i=1;i<=3;i++){run.igPlace(i,i===3?2:1);chk("ig place"+i)}
 if(run.S.igc!=="B")ng("レベル判定で2問正解なのに中級にならない");
 // セクション8：インテグラルの単元をレッスンとして使う。★は道とインテグラルコースで共有し、復習の問題は重ならない
 {const Lr=run.L(),il=Lr.filter(l=>l.ig);if(il.length!==5)ng("インテグラルのレッスンが5つでない",il.length);
  for(const l of il)if(!l.qs.length||!l.cards.length)ng("インテグラルのレッスンが空",l.id);
  const ks=run.allQs().map(q=>q[0]+q[1]+q[2]);if(new Set(ks).size!==ks.length)ng("復習の問題が重なっている",ks.length-new Set(ks).size);
  const keep={d:run.S.done,i:run.S.igDone};run.S.done={};run.S.igDone={};
  run.start(Lr.indexOf(il[0]));playAll("ig lesson",/レッスン完了/);if(!run.S.igDone[il[0].ig])ng("道で終えても、インテグラルコースに★が付かない");
  run.igQuiz(il[1].ig);playAll("ig unit",/単元クリア/);if(!run.S.done[il[1].id])ng("インテグラルコースで終えても、道に★が付かない");
  run.S.done=keep.d;run.S.igDone=keep.i}
 for(const u of run.IG.co.units){pool(u.qs,"unit "+u.id);run.igUnit(u.id);chk("unit "+u.id);run.igQuiz(u.id);playAll("unit quiz "+u.id,/単元クリア/);if(!run.S.igDone[u.id])ng("単元の★が記録されない",u.id)}
 // インテグラル「自分のホロスコープを読む」：実際のホロスコープから作る。時間不明ならハウスを使わない。出生データがなければ入力の案内
 {const keep=run.S.me,my=run.IG.co.units.find(u=>u.my);if(!my)ng("自分のホロスコープを読む単元（\"my\":1）がない");else{
  for(const me of [people[0],people[1]]){run.S.me=me;run.igUnit(my.id);chk("ig my "+me.n);const o=out();if(!o.includes("のホロスコープ</b>から"))ng("自分のホロスコープから作った案内が出ない",me.n);
   if(me.t&&!/ハウスで場面を見る/.test(o))ng("出生時間があるのにハウスの読み方が出ない");if(!me.t&&(!/ハウスを使わずに読む/.test(o)||/ハウスで場面を見る/.test(o)))ng("出生時間が不明なのにハウスを使っている");
   run.igQuiz(my.id);const ps=run.cur().q.map(q=>q.p).join();if(!/あなたのいちばん強いアスペクト/.test(ps))ng("自分のホロスコープの問題が出ない");playAll("ig my quiz",/単元クリア/)}
  const a=(run.S.me=people[0],run.igUnit(my.id),out());run.S.me=people[2];run.igUnit(my.id);if(a===out())ng("人が変わっても「自分のホロスコープを読む」の中身が同じ");
  run.S.me=null;run.igUnit(my.id);chk("ig my none");if(!/出生データを入力する/.test(out()))ng("出生データがないときの案内が出ない");}
  run.S.me=keep}
 for(const c of ["A","B"]){run.igSet(c);chk("ig home "+c)}
 pool(run.allQs(),"allQs");
 // 問題の形式：逆向き（意味→記号）・場面問題・仲間はずれ。仲間はずれは選択肢がちょうど4つで、正解以外の3つが同じグループ
 {const Q=run.allQs(),odd=Q.filter(q=>/^仲間はずれ/.test(q[0])),rev=Q.filter(q=>/の記号は？$/.test(q[0])&&/^(「|キーワード)/.test(q[0])),scn=Q.filter(q=>/^(ある人の|Aさんの)/.test(q[0]));
  if(odd.length<16)ng("仲間はずれの問題が少ない",odd.length);if(rev.length<20)ng("逆向き（意味→記号）の問題が少ない",rev.length);if(scn.length<10)ng("場面問題が少ない",scn.length);
  for(const q of odd)if(new Set(q[3]).size!==4)ng("仲間はずれの選択肢が4つでない",q[0],q[3].join());
  const ks=Q.map(q=>q[0]+q[1]+q[2]);if(new Set(ks).size!==ks.length)ng("同じ記録のキーになる問題がある")}
 for(let i=0;i<11;i++){run.kigo(i);chk("kigo"+i);const o=out();if(!/<svg class="build"/.test(o)||!/<g class="part"[^>]*><(path|circle)/.test(o))ng("記号のなりたちに絵（SVG）が出ない",i);if(!/class="pl"/.test(o))ng("記号のなりたちに部品の説明が出ない",i)}
 {const css=fs.readFileSync(path.join(root,"css/app.css"),"utf8");if(!/\[data-calm="1"\] \.build \.part[^{]*\{opacity:1/.test(css)||!/\[data-calm="1"\] \.build \.part>\*\{stroke-dashoffset:0/.test(css))ng("動きを減らすとき、記号のなりたちの絵が透明のままになる（css/app.css）")}run.cards();chk("cards");for(let i=0;i<30;i++){run.flip();chk("flip");run.fcNext(i%5?1:0);chk("fcNext")}if(!/記号カード完了/.test(out()))ng("cards did not finish");run.glyphQuiz();chk("glyphQuiz");
 // 記号カード：あとでもう一回／OK、チェック（もう一度押すと外れる）、チェック一覧、チェック復習。リセットでも消えない
 {run.cards();run.flip();if(!/>OK</.test(out())||!/あとでもう一回/.test(out()))ng("記号カードのボタンが「あとでもう一回」「OK」になっていない");
  run.S.chk={};run.tgChk("p3");run.tgChk("s5");run.tgChk("s7");run.tgChk("s7");if(Object.keys(run.S.chk).sort().join()!=="p3,s5")ng("チェックが付け外しできない",JSON.stringify(run.S.chk));
  run.chkList();chk("chkList");if(!/チェック復習（2枚）/.test(out()))ng("チェック一覧が出ない");run.chkRev();let n=0;while(!/完了/.test(out())&&n<10){run.flip();run.fcNext(1);n++}if(n!==2||!/チェック復習 完了/.test(out()))ng("チェック復習が、チェックしたカードだけで回らない",n);
  const keep={...run.S};run.home();run.reset();run.reset();if(!run.S.chk||!run.S.chk.p3)ng("進捗のリセットでチェックが消える");Object.assign(run.S,keep)}
 // プライバシーポリシー：アプリ内の画面と docs/privacy.html が同じ内容。設定パネルから開ける。データを消すボタン
 {run.privacy();chk("privacy");const o=out(),d=fs.readFileSync(path.join(root,"docs/privacy.html"),"utf8");if(!/端末の中だけに保存/.test(o)||!/外部に送信・収集することはありません/.test(o))ng("プライバシーポリシーの中身が足りない");
  for(const[h,b]of run.PRIV())if(!d.includes(h)||!d.includes(b))ng("docs/privacy.html がアプリ内の文と違う",h);if(!d.includes(run.PRIV_DATE()))ng("docs/privacy.html の制定日が違う");
  if(!/wipe\(\)/.test(o))ng("データをすべて消すボタンがない");run.openSet();if(!/privacy\(\)/.test(el("setp").innerHTML))ng("設定パネルからプライバシーポリシーを開けない");run.closeSet()}
 // このアプリについて：バージョン・免責・ライセンス表記・連絡先の欄
 {run.about();chk("about");const o=out();for(const w of ["1.0.0","医療","法律","金融","astronomy-engine","three.js","Zen Maru Gothic","MIT License","Open Font License","お問い合わせ"])if(!o.includes(w))ng("このアプリについて に",w,"がない");
  run.openSet();if(!/about\(\)/.test(el("setp").innerHTML))ng("設定パネルから このアプリについて を開けない");run.closeSet()}
 run.entry("me");chk("entry");run.entry("pp");chk("entry-pp");
 console.log("onclick で使う関数:",[...seen].sort().join(" "));
 console.log("時代のホロスコープの計算時間（ms・初回ぶんの合計）:",JSON.stringify(tm));
 console.log("checked; fails =",fails);
 process.exitCode=fails?1:0;
})();
