// 全画面をダミーの DOM で動かし、例外や "undefined"/"NaN" の表示、正解が選択肢に無い問題がないかを調べる。
// 使い方: node tests/smoke.js index.html
const fs=require("fs");const html=fs.readFileSync(process.argv[2],"utf8");const js=html.split("<script>")[1].split("</script>")[0];
const els={};const el=id=>els[id]||(els[id]={value:"",checked:false,textContent:"",dataset:{},classList:{add(){}},focus(){},style:{},innerHTML:""});
const store={};
global.document={body:{insertAdjacentHTML(){}},getElementById:id=>id==="app"?APP:el(id),documentElement:{dataset:{}},addEventListener(){},querySelectorAll:()=>[{classList:{add(){}},click(){}},{classList:{add(){}}},{classList:{add(){}}},{classList:{add(){}}}],querySelector:()=>({style:{},focus(){},textContent:""}),visibilityState:"visible"};
const APP={innerHTML:""};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v};
global.navigator={userAgent:"iPhone",platform:"",maxTouchPoints:5};global.matchMedia=()=>({matches:false});global.scrollTo=()=>{};global.addEventListener=()=>{};global.location={protocol:"file:"};
const run=new Function(js+`;return{get S(){return S},set S(v){S=v},home,chartV,fort,compat,compatR,entry,saveP,kigo,cards,flip,fcNext,glyphQuiz,myQs,myChart,setLv,run,pick,ask,cur:()=>cur,FQ:()=>FQ,fq,fq2,myQuiz,review,chart,explain,rDay,rWeek,rMonth,rYear}`)();
const out=()=>APP.innerHTML;const bad=h=>/undefined|NaN|\[object/.test(h)?h.match(/.{0,60}(undefined|NaN|\[object).{0,40}/)[0]:null;
// onclick="名前(...)" の名前が、ボタンや document に元からある名前（form など）と同じだと、
// ブラウザはそちらを先に見つけてしまい、押しても関数が呼ばれない。tests/builtin-names.txt は Chrome から取った一覧。
const BUILTIN=new Set(fs.readFileSync(require("path").join(__dirname,"builtin-names.txt"),"utf8").split("\n").filter(Boolean));
const seen=new Set();
let fails=0;const chk=(name)=>{const b=bad(out());if(b){fails++;console.log("NG",name,"→",b)}
 for(const m of out().matchAll(/on(?:click|toggle|change)="(\w+)\(/g)){seen.add(m[1]);if(BUILTIN.has(m[1])){fails++;console.log("NG",name,"→ onclick の関数名",m[1],"はブラウザ組み込みの名前とぶつかります")}}};
const people=[{n:"テスト",d:"1990-05-12",t:"14:30",p:12},{n:"時間不明",d:"1985-12-01",t:"",p:26},{n:"ソウル",d:"2001-02-28",t:"03:05",p:-1,lat:37.57,lon:126.98,tz:9},{n:"NY",d:"1949-07-04",t:"23:59",p:-1,lat:40.7,lon:-74,tz:-4},{n:"DST",d:"1950-07-01",t:"10:00",p:0}];
run.home();chk("home-empty");run.chartV();chk("chart-empty");run.fort();chk("fort-empty");
for(const me of people){run.S.me=me;run.S.people=people.filter(p=>p!==me);
 for(const lv of [0,1,2]){run.setLv(lv);run.chartV();chk(me.n+" chart lv"+lv);run.S.minor=!run.S.minor;run.chartV();chk(me.n+" chart minor lv"+lv);
  for(const p of ["d","w","m","y"]){run.fort(p);chk(me.n+" fort "+p+lv);
   for(const q of run.FQ()){if(!q[3].includes(q[2])){fails++;console.log("NG answer not in pool",q)} if(new Set(q[3]).size<2){fails++;console.log("NG pool small",q)}}}
  run.compat();chk("compat");run.S.people.push({n:"けす",d:"1999-09-09",t:"",p:3});run.compat();for(let i=0;i<run.S.people.length;i++){run.compatR(i);chk(me.n+" compatR"+i+" lv"+lv);for(const q of run.FQ())if(!q[3].includes(q[2])){fails++;console.log("NG",q)}}
 }
 for(const q of run.myQs(run.myChart()))if(!q[3].includes(q[2])){fails++;console.log("NG myQ",q)}
 run.home();chk("home "+me.n);
 // play a whole quiz answering correctly
 run.myQuiz();let n=0;while(run.cur()&&run.cur().q.length&&n<50){const c=run.cur(),q=c.q[0];run.pick(q.opts.indexOf(q.a));run.ask();n++}chk("myquiz done");
 if(!/クイズ完了/.test(out())){fails++;console.log("NG quiz did not finish")}
 run.fort("d");run.fq();chk("fq");
}
for(let i=0;i<11;i++){run.kigo(i);chk("kigo"+i)}run.cards();chk("cards");for(let i=0;i<30;i++){run.flip();chk("flip");run.fcNext(i%5?1:0);chk("fcNext")}if(!/記号カード完了/.test(out())){fails++;console.log("NG cards did not finish")}run.glyphQuiz();chk("glyphQuiz");
run.entry("me");chk("entry");run.entry("pp");chk("entry-pp");
console.log("onclick で使う関数:",[...seen].sort().join(" "));
console.log("checked; fails =",fails);

