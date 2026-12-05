// 占うタブ（個人の運勢・時代のホロスコープ・相性占い）
// ===== 占いの部品 =====
function scan(c,ts,j0,days,step,mx){
 const best={};
 for(let d=0;d<=days;d+=step){const j=j0+d;for(const t of ts){const tl=plon(t,j);for(const n of pts(c)){const a=asp(tl,c.lon[n],mx(t));if(a){const k=t+"-"+n+"-"+a.i;if(!best[k]||a.o<best[k].o)best[k]={t,n,i:a.i,o:a.o,j}}}}}
 return Object.values(best).sort((a,b)=>a.o-b.o);
}
const nat=(t,n,i)=>phr(HK[i]>0?"thm":HK[i]<0?"ttn":"tfu",t+"-"+n+"-"+i,{N:TH[n],T:TH[t].split("・")[0]});
const tItem=(h,showDay)=>({h:`${nb(h.t)} ${AS[h.i][0]} あなたの${BN[h.n]} <span class="st">ステート</span>`,b:`${AS[h.i][1]}（${AS[h.i][2]}・${AS[h.i][3]}）。${nat(h.t,h.n,h.i)}`,x:`オーブ ${h.o.toFixed(1)}°${showDay?`／いちばん近づく日：${md(h.j)}`:""}`});
const tQ=h=>[`空の${BN[h.t]}とあなたの${BN[h.n]}の角度は約${DEG[h.i]}°。このアスペクトは？`,"",AS[h.i][1],ASN,`${AS[h.i][0]} ${AS[h.i][1]}（${AS[h.i][2]}）：${AS[h.i][3]}`,1];
const MEMO_T=["<b>トランジット</b>：いま空を動いている天体のこと。生まれたときの天体（ネイタル）と比べて読むのが、占いの基本です。",-1];
const MEMO_A=["<b>アスペクト</b>：天体どうしの角度。120°・60°は調和、90°・180°は緊張、0°は強調を表します。",7];
const MEMO_S=["<b>天体の速さ</b>：1つの星座を進むのに、月は約2.5日、太陽・水星・金星は約1か月、火星は約2か月、木星は約1年、土星は約2.5年かかります。",5];

function rDay(c){
 const now=new Date(),j=jdOf(now.getTime()),ml=plon(1,j),s=sgn(ml),h=hz(c,ml);
 const top=scan(c,[1,0,2,3,4],j,0,1,t=>t===1?5:2).slice(0,[3,4,6][S.lv]);
 const g=Math.max(-2,Math.min(2,top.reduce((a,x)=>a+HK[x.i],0))),gd=top.filter(x=>HK[x.i]>0).length,bd=top.filter(x=>HK[x.i]<0).length;
 const its=[{h:`今日の運勢 ${stars(3+g)}`,b:ADV[s[2]]+(top.length?`今日は調和のアスペクトが${gd}つ、緊張のアスペクトが${bd}つ。`:"")},
  {h:`今日の月：${s[0]}\uFE0E ${s[1]}`,b:`月はおよそ2.5日で次の星座へ移ります。今日は${s[1]}（${s[2]}のエレメント）にいて、「${s[5]}」の気分が高まりやすい日。`+(h?`あなたの第${h}ハウス（${HS[h-1]}）を通っているので、${HS[h-1]}に気持ちが向きやすいでしょう。`:""),x:`月の位置：${fmt(ml)}`},...top.map(x=>tItem(x))];
 const qs=[["今日の月がいる星座は？","☽",s[1],nm,`今日の月は${s[1]}`,1],["今日の月がいる星座のエレメントは？","",s[2],EL4,`${s[1]}は${s[2]}のエレメント`,1]];
 if(h)qs.push(["今日の月は、あなたの第何ハウスを通っている？","",HN[h-1],HN,`第${h}ハウス：${HS[h-1]}`,1]);
 top.forEach(x=>qs.push(tQ(x)));
 return{t:"今日の占い",s:`${now.getMonth()+1}月${now.getDate()}日`,its,qs,memo:[MEMO_T,MEMO_A,...(h?[["<b>ハウス</b>：月がどのハウスにいるかで、その日「どの場面に気持ちが向くか」を読みます。",6]]:[])]};
}
function rWeek(c){
 const t0=new Date();t0.setHours(12,0,0,0);const j0=jdOf(t0.getTime()),sl=plon(0,j0+3),ss=sgn(sl),h=hz(c,sl);
 const path=[];let pv=-1;for(let d=0;d<7;d++){const k=Math.floor(plon(1,j0+d)/30);if(k!==pv){path.push(`${md(j0+d)} ${SG[k][0]}\uFE0E${SG[k][1]}`);pv=k}}
 const top=scan(c,[0,2,3,4],j0,6,1,()=>1.5).slice(0,[3,5,8][S.lv]),rx=[2,3,4,5,6,7,8,9].filter(k=>retro(k,j0+3));
 const its=[{h:`今週の太陽：${ss[0]}\uFE0E ${ss[1]}`,b:`太陽は約1か月で1つの星座を進みます。いまは${ss[1]}の季節で、テーマは「${ss[5]}」。`+(h?`あなたの第${h}ハウス（${HS[h-1]}）に光が当たる時期です。`:""),x:`太陽の位置：${fmt(sl)}`},
  {h:"今週の月の動き",b:path.join(" → ")+"<br>月は1週間で約3つの星座を進みます。気分の移り変わりの目安に。"},...top.map(x=>tItem(x,1))];
 if(rx.length)its.push({h:"逆行中の天体",b:rx.map(k=>nb(k)).join("・")+"が逆行中。"+(rx.includes(2)?"水星逆行中は、連絡ミスや予定変更に注意。見直し・やり直しには良い時期です。":"逆行中の天体のテーマは、外へ広げるより見直しに向いています。")});
 const qs=[["今週、太陽がいる星座は？","☉",ss[1],nm,`太陽は${ss[1]}にいます`,1],["月はおよそ何日で次の星座へ移る？","☽","約2.5日",SPD,"月は約27日で12星座を一周。1星座あたり約2.5日です",1],...top.map(tQ)];
 if(rx.length){const no=[2,3,4,5,6,7,8,9].filter(k=>!rx.includes(k)).map(k=>BN[k]);if(no.length>=1)qs.push(["今週、逆行しているのはどの天体？","",BN[rx[0]],[BN[rx[0]],...no],`${BN[rx[0]]}が逆行中です`,1])}
 return{t:"今週の占い",s:`${md(j0)}〜${md(j0+6)}`,its,qs,memo:[MEMO_T,MEMO_S,["<b>逆行</b>：地球から見て、天体が後ろ向きに進んで見える時期。",8]]};
}
function phases(j0,j1){
 const el=j=>nrm(plon(1,j)-plon(0,j)),root=(a,b,g)=>{const f=j=>dif(el(j),g);for(let i=0;i<30;i++){const m=(a+b)/2;if(f(a)*f(m)<=0)b=m;else a=m}return(a+b)/2};
 const r=[];let pe=el(j0);for(let j=j0+.25;j<j1;j+=.25){const e=el(j);if(pe>270&&e<90)r.push({t:"n",j:root(j-.25,j,0)});if(pe<180&&e>=180)r.push({t:"f",j:root(j-.25,j,180)});pe=e}
 return r;
}
function rMonth(c){
 const n=new Date(),y=n.getFullYear(),m=n.getMonth(),j0=jdOf(new Date(y,m,1).getTime()),j1=jdOf(new Date(y,m+1,1).getTime());
 const its=[],qs=[],ev=[];
 phases(j0,j1).forEach(p=>{const l=plon(1,p.j),s=sgn(l),h=hz(c,l),nw=p.t==="n";
  its.push({h:`${md(p.j)} ${nw?"新月":"満月"}（${s[0]}\uFE0E${s[1]}）`,b:nw?`新月は「始まり・種まき」のとき。${s[1]}らしい「${s[5]}」に関わることを始めるのに向いています。`+(h?`あなたの第${h}ハウス（${HS[h-1]}）で起こるので、${HS[h-1]}の分野で新しい一歩を。`:""):`満月は「成果・気づき」のとき。${s[1]}の「${s[5]}」のテーマが満ちていきます。`+(h?`あなたの第${h}ハウス（${HS[h-1]}）で起こるので、${HS[h-1]}の分野で結果や本音が見えてきそう。`:""),x:`月の位置：${fmt(l)}`});
  qs.push([`今月${md(p.j)}の${nw?"新月":"満月"}は何座で起こる？`,nw?"🌑":"🌕",s[1],nm,`${s[1]}で${nw?"新月":"満月"}`,1],[`${nw?"新月":"満月"}が表すのは？`,"",nw?MOONQ[0]:MOONQ[1],MOONQ,`新月＝${MOONQ[0]}、満月＝${MOONQ[1]}`,1]);
  if(h)qs.push([`${md(p.j)}の${nw?"新月":"満月"}は、あなたの第何ハウスで起こる？`,"",HN[h-1],HN,`第${h}ハウス：${HS[h-1]}`,1]);
 });
 for(let j=j0+1;j<j1;j++){
  [0,2,3,4].forEach(k=>{const a=Math.floor(plon(k,j-1)/30),b=Math.floor(plon(k,j)/30);if(a!==b){ev.push(`${md(j)}ごろ ${nb(k)}が${SG[b][0]}\uFE0E${SG[b][1]}へ`);qs.push([`${md(j)}ごろ、${BN[k]}が移る先の星座は？`,BG[k],SG[b][1],nm,`${BN[k]}は${SG[a][1]}から${SG[b][1]}へ`,1])}});
  [2,3,4,5,6].forEach(k=>{const a=retro(k,j-1),b=retro(k,j);if(a!==b)ev.push(`${md(j)}ごろ ${nb(k)}が${b?"逆行を開始":"順行に戻る"}`)});
 }
 its.push({h:"今月の星の動き",b:ev.length?ev.join("<br>"):"大きな移動はありません。"});
 scan(c,[0,3,4],j0,j1-j0,1,()=>1).slice(0,[2,4,6][S.lv]).forEach(x=>{its.push(tItem(x,1));qs.push(tQ(x))});
 return{t:"今月の占い",s:`${y}年${m+1}月`,its,qs,memo:[["<b>新月と満月</b>：新月は太陽と月が重なる（0°）とき、満月は向かい合う（180°）とき。新月で始め、満月で振り返るのが星読みのリズムです。",7],["<b>イングレス</b>：天体が次の星座に入ること。その天体のテーマの「色」が変わります。",-1],MEMO_S]};
}
function rYear(c){
 const y=new Date().getFullYear(),j0=jdOf(new Date(y,0,1).getTime()),j1=jdOf(new Date(y+1,0,1).getTime()),its=[],qs=[];
 const runs=k=>{const r=[];for(let j=j0;j<j1;j+=3){const l=plon(k,j),si=Math.floor(l/30),h=hz(c,l),ky=si+"-"+h;if(!r.length||r[r.length-1].ky!==ky)r.push({ky,si,h,j,n:0});r[r.length-1].n++}return r};
 [[5,"拡大・幸運","広がりやすい","約1年"],[6,"試練と成長","時間をかけた努力が実を結ぶ","約2.5年"]].forEach(([k,kw,v,sp])=>{
  const r=runs(k),mn=r.reduce((a,b)=>b.n>a.n?b:a);
  its.push({h:`${nb(k)}の1年`,b:`${BN[k]}は「${kw}」の星。${sp}で1つの星座を進みます。<br>`+r.map(x=>`${md(x.j)}〜 ${SG[x.si][0]}\uFE0E${SG[x.si][1]}${x.h?`（第${x.h}ハウス）`:""}`).join("<br>")+(mn.h?`<br>今年は${HS[mn.h-1]}の分野で${v}年。`:`<br>今年は${SG[mn.si][1]}の「${SG[mn.si][5]}」がテーマ。`)});
  qs.push([`${BN[k]}はおよそ何年で1つの星座を進む？`,BG[k],sp,SPD,`${BN[k]}は${sp}で1星座`,1]);
  if(mn.h)qs.push([`今年の${BN[k]}がおもに通る、あなたのハウスは？`,BG[k],HN[mn.h-1],HN,`第${mn.h}ハウス：${HS[mn.h-1]}`,1]);
 });
 let sr=0;for(let j=j0;j<j1;j++)if(dif(plon(0,j),c.lon[0])<0&&dif(plon(0,j+1),c.lon[0])>=0){sr=j+1;break}
 if(sr){its.unshift({h:`${md(sr)}ごろ ソーラーリターン`,b:"太陽が、あなたが生まれたときと同じ位置に戻る日（誕生日の前後）。占星術では、ここから1年の「個人的な新年」が始まると考えます。"});qs.push(["ソーラーリターンとは？","☉",SRQ[0],SRQ,"太陽が生まれたときの位置に戻る日。個人的な新年です",1])}
 const tg=c.known?[0,1,3,4,11,12]:[0,1,3,4],best={};
 for(let j=j0;j<j1;j+=3)for(const t of [5,6,7,8,9]){const tl=plon(t,j);for(const n of tg){const a=asp(tl,c.lon[n],1.5);if(a){const k=t+"-"+n+"-"+a.i;(best[k]=best[k]||{t,n,i:a.i,o:9,ms:new Set}).ms.add(new Date(msOf(j)).getMonth()+1);best[k].o=Math.min(best[k].o,a.o)}}}
 Object.values(best).sort((a,b)=>a.o-b.o).slice(0,[3,5,9][S.lv]).forEach(x=>{its.push({h:`${nb(x.t)} ${AS[x.i][0]} あなたの${BN[x.n]}`,b:`${AS[x.i][1]}（${AS[x.i][3]}）。${nat(x.t,x.n,x.i)}${x.t>=7?"動きの遅い天体なので、数か月かけてじっくり影響します。":""}`,x:`${[...x.ms].join("・")}月ごろ`});qs.push(tQ(x))});
 return{t:"今年の占い",s:`${y}年`,its,qs,memo:[["<b>木星と土星</b>：木星は広げる星、土星は形にする星。どのハウスを通るかで、その年に伸びる分野と鍛えられる分野がわかります。",5],["<b>世代の天体</b>：天王星・海王星・冥王星は動きが遅く、同じ世代の人は同じ星座にあります。そのため、個人の天体と角度をとる時期が大切です。",-1],MEMO_A]};
}

// ===== 時代のホロスコープ（個人ではなく「いまの空」と、自分のホロスコープとの重なり）=====
const EP=[["d","今日"],["w","今週"],["m","今月"],["l","月齢"],["q","季節"],["y","今年"],["x","10年"]];
// 幸運の羽の項目に、羽がふわっと舞い落ちる絵
const FEATHER=`<i class="fea" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C9A227" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4C11 4 5 10 5 19"/><path d="M20 4c0 7-4 12-11 13"/><path d="M9 11h5M7.5 14.5h4"/></svg></i>`;
const CAT={tr:["試練","#A23B72"],dw:["幸運の羽","#C9A227"],pf:["落とし穴","#5B7083"]},CATN=["試練","幸運の羽","落とし穴"];
const PHN=["新月","三日月","上弦の月","十三夜月","満月","寝待月","下弦の月","有明月"],
 PHK=["始まり・種まき","芽生え・挑戦","行動・決断","調整・磨き上げ","成果・気づき","分かち合い","見直し・手放し","休息・次への準備"];
const SNN={0:["春分","牡羊座"],90:["夏至","蟹座"],180:["秋分","天秤座"],270:["冬至","山羊座"]};
const hm=j=>{const d=new Date(msOf(j));return md(j)+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
let EY=false;// 10年表示のときは日付に年をつける
const mdy=j=>(EY?yr(j)+"年":"")+md(j),rng=(a,b)=>b-a<1.5?`${hm(a)}〜${hm(b)}`:`${mdy(a)}〜${mdy(b)}`;
const yr=j=>new Date(msOf(j)).getFullYear();
const PERS=n=>n<5||n>10;
// 試練・幸運の羽・落とし穴の分類
function cat(t,n,i){
 if((t===6||t===9)&&PERS(n)&&(i===2||i===4||(t===6&&i===0)))return"tr";
 if(t===6&&n===6&&i===0)return"tr";
 if(t===5&&(i===0||i===1||i===3))return"dw";
 if(t===8&&PERS(n)&&(i===0||i===2||i===4))return"pf";
 return"";
}
// 期間（開始・終了のユリウス日）
function eraWin(p){
 const n=new Date(),y=n.getFullYear(),m=n.getMonth(),jt=jdOf(new Date(y,m,n.getDate()).getTime()),j=jdOf(n.getTime());
 if(p==="d")return[jt,jt+1];
 if(p==="w")return[jt,jt+7];
 if(p==="m")return[jdOf(new Date(y,m,1).getTime()),jdOf(new Date(y,m+1,1).getTime())];
 if(p==="l")return[lun(j-31,j,[0]).pop().j,lun(j,j+31,[0])[0].j];
 if(p==="q")return[seasons(j-95,j).pop().j,seasons(j,j+95)[0].j];
 const a=jdOf(new Date(y,0,1).getTime());
 return p==="y"?[a,jdOf(new Date(y+1,0,1).getTime())]:[a,Math.min(jdOf(new Date(y+10,0,1).getTime()),ERA_END)];
}
// 時代の空の天体が、自分の天体・ASC・MC に角度をとる時期（トランジット）
function hits(c,ts,j0,j1,st){
 const r=new Map(),N=Math.ceil((j1-j0)/st),J=[];for(let s=0;s<=N;s++)J.push(Math.min(j0+s*st,j1));
 for(const t of ts){
  const L=J.map(j=>plon(t,j)),orb=t===1?4:t===5?2:1.5;
  for(const n of pts(c)){
   const ln=c.lon[n],D=L.map(l=>dif(l,ln));// 空の天体と自分の天体の角度（一度だけ計算して使い回す）
   for(const[i,g]of ASG){
    const k=t*1000+n*10+i;let x=r.get(k),pv=0;
    for(let s=0;s<=N;s++){
     let v=D[s]-g;if(v>180)v-=360;else if(v<-180)v+=360;const av=v<0?-v:v;
     if(av<orb){if(!x){x={t,n,i,o:99,a:J[s],b:J[s],ex:[]};r.set(k,x)}if(J[s]<x.a)x.a=J[s];if(J[s]>x.b)x.b=J[s];if(av<x.o)x.o=av}
     if(s&&x&&pv*v<=0&&pv!==v&&Math.abs(pv-v)<90){x.ex.push(bis(q=>dif(dif(plon(t,q),ln),g),J[s-1],J[s]));x.o=0}
     pv=v}
   }
  }
 }
 return[...r.values()].map(x=>({...x,ex:x.ex.sort((p,q)=>p-q),o:x.ex.length?Math.min(x.o,.05):x.o})).sort((a,b)=>a.o-b.o);
}
// 項目の文章。試練には必ず「どう活かすか」をつける
function hitItem(c,x){
 const k=cat(x.t,x.n,x.i),sr=x.t===6&&x.n===6&&x.i===0,ig=IG&&x.t<10;
 let b=k==="tr"?(sr?"土星が生まれたときの位置に戻る「土星回帰」（約29年ごと）。これまでの生き方を棚卸しして、次の土台を選び直すテーマになりやすい時期です。":`${TH[x.n]}に、${BN[x.t]}（${TH[x.t].split("・")[0]}）からの課題がやってきやすい時期。プレッシャーは、形を整え直すサインかもしれません。`)
  :k==="dw"?`${TH[x.n]}に、木星の追い風が吹きやすい時期。学びや出会い、チャンスが広がる可能性があります。`
  :k==="pf"?`${TH[x.n]}が、霧に包まれたように見えにくくなりやすい時期。期待しすぎや思い込みに気をつけて。`
  :nat(x.t,x.n,x.i).replace("成長のチャンスに。","成長のチャンスになる可能性があります。");
 if(k==="tr")b+=`<div class="tip"><b>どう活かすか</b>${x.t===6?"小さな約束を1つ決めて、毎日守ってみましょう。続けたことが、そのまま新しい土台になります。":"手放したいものを1つ書き出してみましょう。終わらせることで、次の力が入ってきます。"}</div>`;
 if(k==="pf")b+=`<p class="lg">落とし穴は「シャドー」（自分では見落としやすい側面）が表に出やすいところ。人の言動に強く反応したら、それは自分の一部かもしれません。</p>`;
 if(ig)b+=`<div class="ql"><span class="qchip">LL・LR 時代</span>${IG.pq.planets[x.t].LR}／${IG.pq.planets[x.t].LL}<br><span class="qchip">UL・UR あなた</span>${x.n<10?IG.pq.planets[x.n].UL+"／"+IG.pq.planets[x.n].UR:TH[x.n]}</div>`;
 if(k==="tr"&&IG)b+=`<details class="stgd"><summary>同じ試練が、段階によってどう表れるか</summary>${IG.ps.stages.map((s,j)=>`<div class="stg"><span class="sc" style="background:${s.c}">${s.n}</span><div>${IG.ps.planets[x.t][j]}</div></div>`).join("")}</details>`;
 return{c:k,j:x.ex[0]??x.a,a:x.a,b:x.b,h:`${nb(x.t)} ${AS[x.i][0]} あなたの${BN[x.n]}${sr?"（土星回帰）":""}`,body:b,
  m:`時期：${rng(x.a,x.b)}${x.ex.length?`（正確になる日：${[...new Set(x.ex.map(mdy))].join("・")}）`:""}／強さ：${STR(x.o)}（オーブ ${x.o.toFixed(1)}°）／もと：空の${BN[x.t]}とあなたの${BN[x.n]}の${AS[x.i][1]}`,x};
}
// 期間ごとの材料を集める（重いので期間・出生データごとに1回だけ計算して保存）
const EMC={};
function eraData(c,p){
 const[j0,j1]=eraWin(p),key=p+"|"+j0.toFixed(2)+"|"+MKY;
 if(EMC[key])return EMC[key];
 EY=p==="x";
 const now=jdOf(Date.now()),sky=[],ev=[],qs=[],H=l=>hz(c,l),hs=l=>{const h=H(l);return h?`（あなたの第${h}ハウス：${HS[h-1]}）`:""};
 const add=(o)=>sky.push(o);
 // 月のフェーズ
 const ph=p==="d"||p==="w"?lun(j0,j1,[0,2,4,6]):p==="m"?lun(j0,j1,[0,4]):p==="l"?lun(j0,j1+.01):[];
 ph.forEach(x=>{const l=plon(1,x.j),s=sgn(l);add({j:x.j,h:`${p==="d"||p==="w"?hm(x.j):md(x.j)} ${PHN[x.p]}（${s[0]}︎${s[1]}）`,body:`${PHN[x.p]}は「${PHK[x.p]}」のとき。${s[1]}の「${s[5]}」がテーマになりやすいでしょう。${hs(l)}`,tl:PHN[x.p]});
  qs.push([`${md(x.j)}の${PHN[x.p]}は何座で起こる？`,"",s[1],nm,`${s[1]}で${PHN[x.p]}`,1]);
  if(x.p===0)for(const n of pts(c)){const o=Math.abs(dif(l,c.lon[n]));if(o<3)add({c:"dw",j:x.j,h:`新月が あなたの${BN[n]}に重なる`,body:`${TH[n]}に、新しい始まりの種がまかれやすい時期。${BN[n]}のテーマで、小さな一歩を始めてみましょう。`,m:`時期：${md(x.j)}ごろ／強さ：${STR(o)}（オーブ ${o.toFixed(1)}°）／もと：${s[1]}の新月とあなたの${BN[n]}の合`})}});
 // 季節の始まり
 if(p==="q"||p==="y")seasons(j0,j1+.01).forEach(x=>{const[n,sg]=SNN[x.g];add({j:x.j,h:`${md(x.j)} ${n}（太陽が${sg}へ）`,body:`${n}は季節の始まり。占星術では、この瞬間の空の図（イングレス図）で、その季節の「時代の空気」を読みます。`,tl:n});qs.push([`${n}は、太陽が何座に入るとき？`,"☉",sg,nm,`${n}＝太陽が${sg}に入るとき`,1])});
 // イングレス（星座を移る）
 const ik={d:[0,2,3,4],w:[0,2,3,4,5,6],m:[0,2,3,4,5,6],l:[0,2,3,4],q:[2,3,4,5,6,7,8,9],y:[4,5,6,7,8,9],x:[5,6,7,8,9]}[p];
 ik.forEach(k=>ingr(k,j0,j1).forEach(x=>{if(p==="x"&&k===5)return;add({j:x.j,h:`${md(x.j)} ${nb(k)}が${SG[x.s][0]}︎${SG[x.s][1]}へ`,body:`${BN[k]}のテーマ（${TH[k].split("・")[0]}）が、${SG[x.s][1]}らしい「${SG[x.s][5]}」の色に変わります。${hs(x.s*30+1)}`,tl:BN[k]+"→"+SG[x.s][1]});
  qs.push([`${md(x.j)}ごろ、${BN[k]}が移る先の星座は？`,BG[k],SG[x.s][1],nm,`${BN[k]}は${SG[x.s][1]}へ`,1])}));
 // 逆行（水星逆行は落とし穴）
 if(p!=="d"&&p!=="x"){const rk=p==="y"||p==="q"?[2,3,4,5,6,7,8,9]:[2,3,4];
  rk.forEach(k=>{const s=stat(k,j0-(k===2?25:0),j1);let st=retro(k,j0)?j0:null;
   s.forEach(x=>{if(x.e==="sr")st=x.j;else if(st!==null){if(x.j>j0)add({c:k===2?"pf":"",j:Math.max(st,j0),a:Math.max(st,j0),b:x.j,h:`${nb(k)}の逆行`,body:k===2?"水星逆行は、連絡ミスや予定変更、思い違いが起こりやすいとされる時期。新しく始めるより、見直し・やり直しに向いています。":`${BN[k]}のテーマ（${TH[k].split("・")[0]}）を、外へ広げるより内側で見直すのに向いた時期です。`,m:`時期：${mdy(st)}〜${mdy(x.j)}／強さ：止まって見える日（留）の前後がいちばん強い／もと：${BN[k]}の見かけの逆行`,tl:BN[k]+"逆行"});st=null}});
   if(st!==null&&st<j1)add({c:k===2?"pf":"",j:Math.max(st,j0),a:Math.max(st,j0),b:j1,h:`${nb(k)}の逆行（${md(st)}〜）`,body:"期間の終わりまで逆行が続きます。見直しに向いた時期です。",m:`時期：${md(st)}〜／強さ：止まって見える日（留）の前後がいちばん強い／もと：${BN[k]}の見かけの逆行`,tl:BN[k]+"逆行"})});
  if(sky.some(x=>x.c==="pf"))qs.push(["水星逆行は、3つの分類のどれ？","☿","落とし穴",CATN,"見落としや思い違いが起こりやすい＝落とし穴",1]);
 }
 // 日食・月食
 if(p==="m"||p==="y"||p==="q"||p==="x"){const E=ecl(j0,j1);(p==="x"?E.slice(0,8):E).forEach(x=>{const s=sgn(x.l),n=(EKN[x.k]||"")+(x.e==="se"?"日食":"月食");add({j:x.j,h:`${md(x.j)}${p==="x"?`（${yr(x.j)}年）`:""} ${n}（${s[0]}︎${s[1]}）`,body:`${n}は、新月・満月の中でも特に強い節目。${s[1]}の「${s[5]}」に関わる、大きな始まり・区切りのテーマになりやすいとされます。${hs(x.l)}${x.k==="penumbral"?"（半影月食は、月がうっすら暗くなるだけの食です）":""}`,tl:n});
  qs.push([`${md(x.j)}の${n}は何座で起こる？`,"",s[1],nm,`${s[1]}で${n}`,1])})}
 // 空の天体どうしのアスペクト（今日は正確になる時刻、10年は外惑星の大きな会合）
 if(p==="d")[0,2,3,4,5,6,7,8,9].forEach(k=>mutual(1,k,j0,j1,.05).forEach(x=>add({j:x.j,h:`${hm(x.j)} ☽月 ${AS[x.i][0]} ${nb(k)}`,body:`${AS[x.i][1]}（${AS[x.i][3]}）。空の月と${BN[k]}が角度をとる時刻。気分（月）に、${TH[k].split("・")[0]}のテーマが重なりやすいとき。`,tl:"月"+AS[x.i][0]+BN[k]})));
 if(p==="x"){skm("m"+j0+"-"+j1,()=>{const r=[];for(let a=5;a<10;a++)for(let b=a+1;b<10;b++)r.push(...mutual(a,b,j0,j1,8));return r}).forEach(x=>{const{a,b}=x;if(x.i===1||x.i===3&&a>5)return;add({j:x.j,h:`${md(x.j)}（${yr(x.j)}年） ${nb(a)} ${AS[x.i][0]} ${nb(b)}`,body:`${AS[x.i][1]}。動きの遅い天体どうしの角度は、社会全体の大きな流れ（世代のテーマ）を表します。${BN[a]}（${TH[a].split("・")[0]}）と${BN[b]}（${TH[b].split("・")[0]}）のテーマが${HK[x.i]<0?"ぶつかり合い、時代の課題として表れやすい":HK[x.i]>0?"かみ合い、時代の追い風になりやすい":"重なり、新しい時代のサイクルが始まる"}とされます。`,tl:BN[a]+AS[x.i][0]+BN[b]})});
  qs.push(["木星と土星の会合（グレート・コンジャンクション）は、約何年ごと？","","約20年",["約20年","約2.5年","約12年","約84年"],"木星と土星は約20年ごとに重なり、社会の流れの節目とされます",1]);}
 // 月のボイド
 if(p==="d"){const vs=[];let v=voidOf(j0+1e-4);for(let g=0;g<4&&v.b&&v.a<j1;g++){if(v.b>j0)vs.push(v);v=voidOf(v.b+.01)}if(!vs.length){v=voidOf(now);if(v.b)vs.push({...v,nx:1})}
 vs.forEach((v,vi)=>{add({c:"pf",j:v.a,a:v.nx?v.a:Math.max(v.a,j0),b:v.nx?v.b:Math.min(v.b,j1),h:`${v.nx?"次の":""}月のボイド（${SG[v.s][1]}→${SG[(v.s+1)%12][1]}）`,body:"月が今の星座で最後のアスペクトをとってから、次の星座に入るまでの「空白の時間」。大事な決定や新しい契約は、この時間を避けるとよいとされます。",m:`時期：${rng(v.a,v.b)}／強さ：弱（数時間の短い時間）／もと：月が${v.last?BN[v.last.b]+"と"+AS[v.last.i][1]+"をとったあと":"アスペクトをとらないまま"}、${SG[(v.s+1)%12][1]}に入るまで`,tl:"ボイド"});
  if(!vi)qs.push(["月のボイドとは？","☽","月が最後のアスペクトから次の星座に入るまで",["月が最後のアスペクトから次の星座に入るまで","新月から満月までの期間","月が逆行している時間","月が見えない夜"],"ボイド＝月が「空白」になる時間。決めごとは避けるのが目安です",1])})}
 // 自分のホロスコープとの重なり
 const ts={d:[1,0,2,3,4],w:[0,2,3,4],m:[0,2,3,4,5],l:[0,2,3,4],q:[4,5,6,7,8,9],y:[5,6,7,8,9],x:[6,7,8,9]}[p],
  st={d:1/24,w:.25,m:.5,l:.5,q:1,y:2,x:5}[p];
 const per=hits(c,ts,j0,j1,st).map(x=>hitItem(c,x));
 per.forEach(x=>{if(x.c)qs.push([`「${x.h.replace(/<[^>]+>/g,"")}」は、3つの分類のどれ？`,"",CAT[x.c][0],CATN,`${CAT[x.c][0]}：${x.m.split("／もと：")[1]}`,1]);else qs.push(tQ(x.x))});
 if(per.some(x=>x.c==="tr")&&IG){const t=per.find(x=>x.c==="tr").x.t;qs.push([`${BN[t]}の試練を「グリーン」の段階で受け止めると？`,BG[t],IG.ps.planets[t][3],IG.ps.planets[t],`グリーン（共感・多様性）：${IG.ps.planets[t][3]}`,1])}
 // 時代のテーマが、自分のどのハウスに入ってくるか（1行）
 const tk={d:1,w:0,m:0,l:-1,q:-2,y:5,x:9}[p],tl=tk===-1?plon(1,j0):tk===-2?plon(0,j0+.5):plon(tk,(j0+j1)/2),tn=tk===-1?"新月":tk===-2?"季節の太陽":BN[tk],ts2=sgn(tl);
 const th=c.known?H(tl):(Math.floor(tl/30)-Math.floor(c.lon[0]/30)+12)%12+1;
 const sum=`時代のテーマ：${tn}が${ts2[0]}︎${ts2[1]}（${ts2[5]}）→ あなたの第${th}ハウス（${HS[th-1]}）に入ってきます${c.known?"":"（出生時間が不明なので、太陽の星座を第1ハウスとして数えています）"}。この期間は、${HS[th-1]}の分野で時代の空気を感じやすいでしょう。`;
 qs.push([`この期間の時代のテーマ（${tn}）は、あなたの第何ハウスに入ってくる？`,"",HN[th-1],HN,`第${th}ハウス：${HS[th-1]}`,1]);
 // 二重円の外側：季節は季節の始まりの瞬間、そのほかは「いま」（期間の外なら真ん中）
 const jw=p==="q"?j0:now>=j0&&now<=j1?now:(j0+j1)/2;
 const o={n:p==="q"?`${SNN[[0,90,180,270].reduce((a,g)=>Math.abs(dif(plon(0,j0),g))<Math.abs(dif(plon(0,j0),a))?g:a)][0]}の空`:"時代の空",P:[...Array(10)].map((_,k)=>({k,l:plon(k,jw),r:retro(k,jw)}))};
 const lines=[];o.P.forEach(a=>pts(c).forEach(n=>{const x=asp(a.l,c.lon[n],2);if(x&&x.i>0)lines.push({l1:c.lon[n],l2:a.l,g:GRP(x.i),id:"e"+a.k+"-"+n,o:x.o})}));
 sky.sort((a,b)=>a.j-b.j);
 return EMC[key]={p,j0,j1,jw,sky,per,qs,sum,o,lines};
}
// 横スクロールのタイムライン
function tline(d,list){
 const{j0,j1}=d,sp=j1-j0,W={d:640,w:720,m:900,l:760,q:960,y:1200,x:1500}[d.p],X=j=>16+(Math.max(j0,Math.min(j1,j))-j0)/sp*(W-32),rows=list.slice(0,16),Hh=34+rows.length*22;
 let s=`<svg class="tl" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="タイムライン"><line x1="16" y1="22" x2="${W-16}" y2="22" class="tla"/>`;
 // 目盛り
 const tk=[];if(sp<=1.01)for(let h=0;h<=24;h+=3)tk.push([j0+h/24,h+"時"]);
 else if(sp<=40){const n=sp<=8?1:sp<=32?5:5;for(let j=Math.ceil(j0);j<=j1;j+=n)tk.push([j,md(j).replace("月","/").replace("日","")])}
 else if(sp<=400){const a=new Date(msOf(j0));for(let m=0;m<14;m++){const t=new Date(a.getFullYear(),a.getMonth()+m,1).getTime(),j=jdOf(t);if(j>=j0&&j<=j1)tk.push([j,(new Date(t).getMonth()+1)+"月"])}}
 else{const y0=yr(j0);for(let y=y0;y<=y0+11;y++){const j=jdOf(new Date(y,0,1).getTime());if(j>=j0&&j<=j1)tk.push([j,y+"年"])}}
 tk.forEach(([j,t])=>s+=`<line x1="${X(j)}" y1="18" x2="${X(j)}" y2="${Hh}" class="tlg"/><text x="${X(j)+2}" y="13" class="tlt">${t}</text>`);
 const now=jdOf(Date.now());if(now>=j0&&now<=j1)s+=`<line x1="${X(now)}" y1="16" x2="${X(now)}" y2="${Hh}" class="tln"/><text x="${X(now)+3}" y="${Hh-4}" class="tlt tlnt">いま</text>`;
 rows.forEach((e,i)=>{const y=40+i*22,col=e.c?CAT[e.c][1]:"var(--ac)",x=X(e.a??e.j),xb=e.b!=null?X(e.b):x,lab=esc((e.tl||e.h).replace(/<[^>]+>/g,"").replace(GRX,"").replace(/[☌⚹□△☍]/g,m=>" "+DEG[AS.findIndex(a=>a[0]===m)]+"° ").replace(/\s+/g," ").trim()),bar=e.b!=null&&xb-x>3,right=!bar&&x>W*.7;
  s+=bar?`<rect x="${x}" y="${y-5}" width="${xb-x}" height="10" rx="5" fill="${col}" fill-opacity=".75"/>`:`<circle cx="${x}" cy="${y}" r="5" fill="${col}"/>`;
  s+=`<text x="${bar?Math.max(x,16)+6:right?x-8:x+8}" y="${y+4}" class="tll" text-anchor="${right?"end":"start"}">${lab}</text>`});
 return s+"</svg>";
}
function era(){
 const p=S.ep||"d",c=myChart(),d=eraData(c,p),lv=S.lv,lim=[4,7,12][lv];
 const per=d.per.filter(x=>x.c).concat(d.per.filter(x=>!x.c).slice(0,lim)),cats=[...d.sky.filter(x=>x.c),...per.filter(x=>x.c)].sort((a,b)=>a.j-b.j),plain0=per.filter(x=>!x.c);
 // 計算結果は期間ごとに保存しているので、言い換え（phr）は画面に出す項目だけで、出す順に選び直す（同じ画面で同じ言い回しを重ねない）
 PU={};const re=x=>x.x&&x.x.n!==undefined?{...x,body:hitItem(c,x.x).body}:x,catsR=cats.map(re),plain=plain0.map(re);
 const sky=d.sky.filter(x=>!x.c).slice(0,[10,16,30][lv]);
 const it=x=>`<div class="it${x.c==="dw"?" dwi":""}">${x.c==="dw"?FEATHER:""}${x.c?`<span class="cat" style="background:${CAT[x.c][1]}">${CAT[x.c][0]}</span>`:""}<b>${x.h}</b><div>${x.body}</div>${x.m?`<small class="meta">${x.m}</small>`:""}</div>`;
 FQ=d.qs;
 const ttl={d:"今日の空",w:"今週の空",m:"今月の空",l:"月齢周期",q:"この季節の空",y:"今年の空",x:"これからの10年"}[p],sub=p==="d"?md(d.j0):p==="x"?`${yr(d.j0)}年〜${yr(d.j1-1)}年`:`${md(d.j0)}〜${md(d.j1-(p==="y"||p==="m"?1:0))}`;
 const tlist=[...cats,...sky,...plain].sort((a,b)=>(a.a??a.j)-(b.a??b.j));
 return seg(EP,p,"setEp")+`<div class="card"><h2>${ttl}</h2><p>${sub}${p==="x"&&d.j1>=ERA_END?"（計算できるのは2100年まで）":""}</p><p class="sum">${d.sum}</p><div class="chips">${Object.values(CAT).map(([n,c])=>`<span style="background:${c}">${n}</span>`).join("")}</div><p class="lg">言い方は「起こる」ではなく「テーマになりやすい」。星は出来事を決めるものではなく、ふり返りのきっかけとして使います。</p></div>`
 +(p==="l"?`<div class="card">${lunar(d)}</div>`:"")
 +`<div class="card wheel"><p class="lg">内側＝あなたのホロスコープ（個の象限 UL・UR）、外側＝${d.o.n}（集合の象限 LL・LR）。線は、2つの重なり（2°以内）です。</p>${wheel(c,d.o,d.lines)}</div>`
 +`<div class="card"><h2>タイムライン</h2><p class="lg">横にスクロールできます。帯は続く期間、丸はその日の出来事です。</p><div class="tlw">${tline(d,tlist)}</div></div>`
 +`<div class="card"><h2>試練・幸運の羽・落とし穴</h2>${catsR.length?catsR.map(it).join(""):`<p>この期間に目立つものはありません。おだやかに過ごせそうです。</p>`}</div>`
 +`<div class="card"><h2>空の出来事</h2>${sky.length?sky.map(it).join(""):"<p>大きな動きはありません。</p>"}</div>`
 +(plain.length?`<div class="card"><h2>あなたの星との角度</h2>${plain.map(it).join("")}</div>`:"")
 +memo([["<b>時代のホロスコープ</b>：個人ではなく「いまの空」そのものを読む見方（マンデン占星術）。自分のホロスコープとの角度（トランジット）を見ると、時代のテーマが自分のどこに入ってくるかがわかります。",-1],
  ["<b>3つの分類</b>：試練（土星・冥王星からの緊張）、幸運の羽（木星からの調和、新月の重なり）、落とし穴（水星逆行・海王星の霧・月のボイド）。",-1],
  ...(IG?[["<b>インテグラル</b>：時代の空は集合の象限（LL 文化・LR 社会の仕組み）、自分のホロスコープは個の象限（UL 内面・UR 行動）。トランジットは一時的な「ステート」です。",-1]]:[]),
  ...(p==="l"?[["<b>月齢周期</b>：新月から次の新月まで約29.5日。太陽と月の角度が45°進むごとに、8つのフェーズに分けて読みます。",7]]:[]),MEMO_A]);
}
// 月齢周期：8フェーズを円のタイムラインで
function lunar(d){
 const now=jdOf(Date.now()),e=elong(Math.max(d.j0,Math.min(d.j1,now))),ph=d.sky.filter(x=>x.tl&&PHN.includes(x.tl));
 let s=`<svg viewBox="-150 -138 300 280" class="lunc" role="img" aria-label="月齢周期の図"><circle r="92" class="w1"/>`;
 PHN.forEach((n,p)=>{const a=(90-p*45)*R,x=Math.cos(a),y=-Math.sin(a),done=e>=p*45,f=ph.find(q=>q.tl===n);
  s+=`<circle cx="${(x*92).toFixed(1)}" cy="${(y*92).toFixed(1)}" r="9" fill="${done?"#FFF3C4":"#2A2550"}" stroke="#B9A7F2"/><text x="${(x*116).toFixed(1)}" y="${(y*116+4).toFixed(1)}" text-anchor="middle" class="lunt">${n}</text>${f?`<text x="${(x*116).toFixed(1)}" y="${(y*116+16).toFixed(1)}" text-anchor="middle" class="lund">${md(f.j)}</text>`:""}`});
 const a=(90-e)*R;
 return s+`<line x1="0" y1="0" x2="${(Math.cos(a)*80).toFixed(1)}" y2="${(-Math.sin(a)*80).toFixed(1)}" stroke="var(--ac)" stroke-width="2.5" stroke-linecap="round"/><text y="26" text-anchor="middle" class="lunt">いま</text><text y="40" text-anchor="middle" class="lund">${PHN[Math.floor(e/45)%8]}</text></svg><p class="lg">いまは「${PHN[Math.floor(e/45)%8]}」（${PHK[Math.floor(e/45)%8]}）のフェーズ。</p>`;
}
function setEp(k){S.ep=k;save();fort("e")}

// ===== 占うタブ =====
function fort(per){
 idle(()=>fort());if(per){S.fp=per;save()}per=S.fp||"d";
 if(!S.me){show(head("占い","あなたの星で読む")+`<div class="card"><h2>まずはホロスコープを作りましょう</h2><p>占いは、あなたが生まれたときの星の配置をもとに読みます。</p></div><button class="btn" onclick="entry('me')">出生データを入力する</button>`+tabs(2));return}
 const c=myChart(),top=head("占い",`${esc(c.n)}のホロスコープで読む`)+`<div class="tools"><button class="tool wide" onclick="compat()">相性占い<small>あなたと誰かの星の相性を見る</small></button></div>`+seg([["d","今日"],["w","今週"],["m","今月"],["y","今年"],["e","時代"]],per,"fort");
 if(per==="e"){const h=era();show(top+lvSel()+h+`<button class="btn" onclick="fq()">この空でクイズ（${Math.min(6,FQ.length)}問）</button>`+tabs(2));return}
 const r={d:rDay,w:rWeek,m:rMonth,y:rYear}[per](c);FQ=r.qs;
 show(top+lvSel()+items(r.t,r.s,r.its)+memo([...r.memo,["<b>ステート</b>：インテグラル理論では、トランジット（いまの空）は一時的な「ステート（状態）」。生まれ持った性質（タイプ）や成長の段階とは別のものとして受け止めます。",-1]])+`<button class="btn" onclick="fq()">この占いでクイズ（${Math.min(6,FQ.length)}問）</button>`+tabs(2));
}

// ===== 相性占い（シナストリー）=====
function compat(){
 idle(compat);
 if(!S.me)return fort();
 show(head("相性占い","あなたと誰かの星の関係")+`<div class="card"><h2>相手を選ぶ</h2>${S.people.length?S.people.map((p,i)=>`<div class="pp"><span>${esc(p.n)}<small>${esc(p.d)}${p.t?" "+esc(p.t):"（時間なし）"}</small></span><button onclick="compatR(${i})">見る</button><button onclick="entry('pp',${i})">編集</button><button onclick="delP(${i},this)">削除</button></div>`).join(""):"<p>まだ登録がありません。相手の生年月日を入れてみましょう。</p>"}<p class="lg">相手のデータはこの端末の中だけに保存され、送信・共有されることはありません。</p></div><button class="btn" onclick="entry('pp')">相手を追加する</button><button class="btn ghost" onclick="fort()">占いに戻る</button>`+tabs(2));
}
const erel=(a,b)=>a===b?`どちらも${a}のエレメント。価値観が近く、わかり合いやすい組み合わせです。`:COMP[a]===b?`${a}と${b}は補い合う組み合わせ（火と風、地と水は相性が良いとされます）。`:`${a}と${b}はタイプが違う組み合わせ。違いが刺激になり、お互いの学びになります。`;
// テーマ別カード。1つのアスペクトは、上から順に最初に当てはまったカードに入る。
const SYN=[
 {k:"long",t:"長期の安定（土星）",ic:"♄",f:h=>h.x===6||h.y===6,tip:"役割や約束を決めて、重さを2人で分け合いましょう。"},
 {k:"love",t:"愛情と惹かれ（金星・火星）",ic:"♀",f:h=>[3,4].includes(h.x)||[3,4].includes(h.y),tip:"愛し方やアプローチの違いを「新鮮さ」として楽しみましょう。"},
 {k:"moon",t:"感情（月）",ic:"☽",f:h=>h.x===1||h.y===1,tip:"気持ちのペースの違いを、言葉にして伝え合いましょう。"},
 {k:"talk",t:"会話（水星）",ic:"☿",f:h=>h.x===2||h.y===2,tip:"結論を急がず、相手の話を最後まで聞くと誤解が減ります。"},
 {k:"sun",t:"生き方（太陽・ASCほか）",ic:"☉",f:()=>true,tip:"相手の目標を応援する側にも回ってみましょう。"}];
const SYNORD=["sun","moon","love","talk","long"];
function compatR(i){
 idle(()=>compatR(i));
 const a=myChart(),b=chart(S.people[i]),an=a.n==="あなた"?"あなた":esc(a.n),bn=esc(b.n),SA=a.known?[0,1,2,3,4,5,6,11]:[0,1,2,3,4,5,6],SB=b.known?[0,1,2,3,4,5,6,11]:[0,1,2,3,4,5,6];
 const hs=[];SA.forEach(x=>SB.forEach(y=>{const o=asp(a.lon[x],b.lon[y],x<2||y<2?6:4);if(o)hs.push({x,y,...o,id:"s"+x+"_"+y,card:SYN.find(s=>s.f({x,y})).k})}));hs.sort((p,q)=>p.o-q.o);
 const e0=[sgn(a.lon[0])[2],sgn(b.lon[0])[2]],e1=[sgn(a.lon[1])[2],sgn(b.lon[1])[2]],n=[2,4,99][S.lv];
 const pk=(x,y)=>{const k=Math.min(x,y)+"-"+Math.max(x,y);return PNOTE[k]||(x===6||y===6?PNOTE.s:x===11||y===11?PNOTE.a:"")};
 const it=h=>`<div class="it tap" id="sy${h.id}" onclick="hl('${h.id}','${esc(a.n)}の${nb(h.x)}${AS[h.i][0]}${bn}の${nb(h.y)}','sy${h.id}')"><b><i class="dot" style="background:${GCOL[GRP(h.i)]}"></i>${an}の${nb(h.x)} ${AS[h.i][0]} ${bn}の${nb(h.y)} <span class="st">${STR(h.o)}</span></b><div>${AS[h.i][1]}（${AS[h.i][2]}）：${phr(HK[h.i]>0?"shm":HK[h.i]<0?"stn":"sfu",h.id)}${pk(h.x,h.y)}</div>${S.lv>=1?`<small>オーブ ${h.o.toFixed(1)}°</small>`:""}</div>`;
 const cards=SYNORD.map(k=>SYN.find(s=>s.k===k)).map(s=>{
  const l=hs.filter(h=>h.card===s.k),hm=l.filter(h=>HK[h.i]>=0),tn=l.filter(h=>HK[h.i]<0);
  const ex=s.k==="sun"?`太陽どうし（${sgn(a.lon[0])[1]}×${sgn(b.lon[0])[1]}）：${erel(...e0)}`:s.k==="moon"?`月どうし（${sgn(a.lon[1])[1]}×${sgn(b.lon[1])[1]}）：${erel(...e1)}`:"";
  return`<div class="card syn"><h2>${s.ic} ${s.t}</h2>${ex?`<p class="lg">${ex}</p>`:""}<h3><i class="dot" style="background:${GCOL.hm}"></i>支え合うところ（調和・融合）</h3>${hm.length?hm.slice(0,n).map(it).join(""):`<p class="lg">目立つ角度はありません。</p>`}<h3><i class="dot" style="background:${GCOL.tn}"></i>成長の課題（緊張）</h3>${tn.length?tn.slice(0,n).map(it).join("")+`<div class="tip"><b>どう活かすか</b>${s.tip}${S.lv>=1?stgLine("tn"):""}</div>`:`<p class="lg">ぶつかりやすい角度はありません。</p>`}</div>`}).join("");
 const cnt=g=>hs.filter(h=>GRP(h.i)===g).length;
 let ov=`<div class="card"><h2>2人の星の重なり</h2><div class="chips"><span style="background:${GCOL.hm}">調和 ${cnt("hm")}</span><span style="background:${GCOL.fu}">融合 ${cnt("fu")}</span><span style="background:${GCOL.tn}">緊張 ${cnt("tn")}</span></div><p>相性に点数や優劣はつけません。調和は自然に支え合えるところ、緊張は2人で一緒に成長できる課題です。どちらもある関係が、長く続く関係です。</p>${a.known&&b.known?"":`<p class="lg">出生時間がわからない人がいるので、その人のASCとハウスは使っていません。</p>`}</div>`;
 if(S.lv>=2&&(a.known||b.known))ov+=items("ハウスの重なり","相手の天体が、自分のどのハウス（人生の場面）に入るか。",[...(a.known?[{h:`${bn}の天体 → ${an}のハウス`,b:[0,1,3,4].map(k=>{const h=houseOf(b.lon[k],a.h.cusps);return`${nb(k)} → 第${h}ハウス（${HS[h-1]}）`}).join("<br>")+`<br>${bn}は、${an}の「${HS[houseOf(b.lon[0],a.h.cusps)-1]}」に光を当てる人。`}]:[]),...(b.known?[{h:`${an}の天体 → ${bn}のハウス`,b:[0,1,3,4].map(k=>{const h=houseOf(a.lon[k],b.h.cusps);return`${nb(k)} → 第${h}ハウス（${HS[h-1]}）`}).join("<br>")}]:[])]);
 FQ=[[`${bn}の太陽は何座？`,"☉",sgn(b.lon[0])[1],nm,`${bn}の太陽は${sgn(b.lon[0])[1]}`,1],[`${e0[0]}と補い合うとされるエレメントは？`,"",COMP[e0[0]],EL4.filter(x=>x!==e0[0]),"火と風、地と水は補い合う組み合わせとされます",1],...hs.slice(0,4).map(h=>[`${esc(a.n)}の${BN[h.x]}と${bn}の${BN[h.y]}は約${DEG[h.i]}°。このアスペクトは？`,"",AS[h.i][1],ASN,`${AS[h.i][0]} ${AS[h.i][1]}：${AS[h.i][3]}`,1])];
 show(head("相性占い",`${an} × ${bn}`)+lvSel()+`<div class="card wheel"><div class="hlc" id="hlc" hidden><span></span><button onclick="hlBack()">解除して戻る</button></div>${wheel(a,b,hs.map(h=>({l1:a.lon[h.x],l2:b.lon[h.y],g:GRP(h.i),id:h.id,o:h.o})))}<p class="lg" style="text-align:center">内側：${an}　外側：${bn}　線：2人の天体どうしの角度（タップした項目が光ります）</p></div>`+ov+cards
  +memo([["<b>シナストリー</b>：2人のホロスコープを重ねて、天体どうしのアスペクトを見る相性の読み方です。",7],["<b>エレメントの相性</b>：同じエレメントは共感、火と風・地と水は補い合う組み合わせ。",1]])
  +`<button class="btn" onclick="fq2(${i})">この相性でクイズ</button><button class="btn ghost" onclick="compat()">相手を選び直す</button>`+tabs(2));
}
function fq2(i){run(sh(FQ),-3,"#C4457A",6,`compatR(${i})`)}
