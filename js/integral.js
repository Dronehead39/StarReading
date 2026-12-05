// インテグラル理論（integral/*.json の読み込みと、インテグラル理論コース）
// ===== インテグラル理論（文章のデータは integral/*.json。http(s) で開いたときに読み込む）=====
let IG=null;
const IGP=Promise.all(["planet_quadrant","aspect_quadrant","planet_stage","course"].map(f=>fetch(`integral/${f}.json`).then(r=>{if(!r.ok)throw new Error(f);return r.json()}))).then(([pq,aq,ps,co])=>{IG={pq,aq,ps,co}}).catch(()=>{IG=null});
const QN={UL:"内面",UR:"行動・体",LL:"関係・文化",LR:"環境・仕組み"};
const qOn=()=>IG&&S.qd&&S.qd!=="all";
const qSel=()=>IG?`<p class="lvl">見る角度（インテグラルの4象限：内面・行動と体・関係と文化・環境と仕組み）</p>`+seg([["all","ふつう"],["UL","内面"],["UR","行動"],["LL","関係"],["LR","環境"]],S.qd||"all","setQd")+qHint():"";
function setQd(k){S.qd=k;if(k!=="all")ACC["a-pl"]=true;if(k!=="all")S.qseen[k]=(S.qseen[k]||0)+1;save();redo()}
// 同じ象限ばかり見ていたら、まだ見ていない象限をすすめる
function qHint(){
 const q=S.qd||"all";if(q==="all")return"";
 const ks=["UL","UR","LL","LR"],n=ks.map(k=>S.qseen[k]||0),mn=ks[n.indexOf(Math.min(...n))];
 return`<p class="qhint">${QN[q]}（${q}）の角度で読んでいます。${(S.qseen[q]||0)>=3&&!S.qseen[mn]?`${QN[q]}ばかり見ていませんか？ ${QN[mn]}（${mn}）からも見てみましょう。 <button class="lk" onclick="setQd('${mn}')">${QN[mn]}で見る</button>`:"角度を切り替えると、見落としていた面に気づけます。"}</p>`;
}
const qPl=(k,x)=>qOn()&&k<10?`<div class="ql"><span class="qchip">${QN[S.qd]}</span>${IG.pq.planets[k][S.qd]}に、${x[1]}らしい「${x[5]}」が表れます。${IG.pq.planets[k].home===S.qd?"（この天体のホームの象限）":""}</div>`:"";
const qAs=a=>qOn()&&a.x<10&&a.y<10?`<div class="ql"><span class="qchip">${QN[S.qd]}</span>${IG.aq.templates[GRP(a.i)][S.qd].replace("{A}",IG.pq.planets[a.x][S.qd]).replace("{B}",IG.pq.planets[a.y][S.qd])}</div>`:"";
const qHs=i=>qOn()?`<small class="qh">${IG.pq.houses[i][S.qd]}</small>`:"";
const stgLine=g=>IG?`<div class="stgl"><b>段階で変わる表れ方</b>${IG.ps.stages.map((s,j)=>`<span><i class="sc" style="background:${s.c}">${s.n}</i>${IG.aq.stage[g][j]}</span>`).join("")}</div>`:"";
function stageAcc(c){
 if(!IG)return"";
 const k=S.igp||0,ps=IG.ps,x=sgn(c.lon[k]);
 return acc("a-ig","発達段階で読む（インテグラル）",`<p class="lg">ホロスコープは「どんな性質を持って生まれたか」＝タイプ（横軸）。インテグラル理論の段階は「その性質をどう使うか」（縦軸）。同じ配置でも、段階によって表れ方が変わります。</p><div class="pchips">${[...Array(10).keys()].map(j=>`<button class="${j===k?"on":""}" onclick="setIgp(${j})">${BG[j]}${BN[j]}</button>`).join("")}</div><h3>${BG[k]}${BN[k]}（${x[1]}）　ホームの象限：${QN[IG.pq.planets[k].home]}</h3>${ps.stages.map((s,j)=>`<div class="stg"><span class="sc" style="background:${s.c}">${s.n}</span><div>${ps.planets[k][j]}<small>${s.kw}</small></div></div>`).join("")}<p class="lg">${x[1]}の${BN[k]}なら、どの段階でも「${x[5]}」のスタイルが土台になります。いまの自分に近い言葉と、次に試したい言葉を探してみましょう。上の段階は下の段階を「含んで超える」もので、優劣ではありません。</p><p class="warn">${ps.disclaimer}</p><button class="btn ghost" onclick="igHome()">インテグラル理論コースへ</button>`,false);
}
function setIgp(k){S.igp=k;ACC["a-ig"]=true;save();redo()}

// ----- 学習コース -----
function igHome(){
 idle(igHome);
 if(!IG){show(head("インテグラル理論","")+`<div class="card"><h2>データを読み込めませんでした</h2><p>ネットにつながった状態で一度開くと、そのあとはオフラインでも使えます。</p></div><button class="btn" onclick="home()">戻る</button>`+tabs(0));return}
 if(!S.igc)return igPlace(0,0);
 const co=IG.co,us=co.units.filter(u=>u.course===S.igc),ot=S.igc==="A"?"B":"A";
 show(head("インテグラル理論",co.courses[S.igc].t)+`<div class="card"><h2>${co.courses[S.igc].t}</h2><p>${co.courses[S.igc].d}。単元ごとにカードを読んでからクイズに挑戦します。間違えた問題は「今日の復習」に入ります。</p><p class="warn">${IG.ps.disclaimer}</p></div><div class="path">${us.map((u,j)=>`<button class="node" style="--c:${IG.ps.stages[j%6].c};transform:translateX(${[0,50,70,50,0,-50][j%6]}px)" onclick="igUnit('${u.id}')"><span class="g">${u.g}</span><span class="n">${j+1}. ${u.t}</span>${S.igDone[u.id]?`<i>${"★".repeat(S.igDone[u.id])}${"☆".repeat(3-S.igDone[u.id])}</i>`:""}</button>`).join("")}</div><button class="btn ghost" onclick="igSet('${ot}')">${co.courses[ot].t}に切り替える</button><button class="btn ghost" onclick="igSet(null)">レベル判定をやり直す</button>`+tabs(0));
}
function igSet(k){S.igc=k;save();igHome()}
// レベル判定（3問）→ はじめてコース／少し知っているコース
function igPlace(i,score){
 idle(()=>igPlace(i,score));editing=true;
 const P=IG.co.placement;
 if(i>=P.length){editing=false;S.igc=score>=2?"B":"A";save();const c=IG.co.courses[S.igc],ot=S.igc==="A"?"B":"A";
  show(`<div class="res"><div class="big">✚</div><h2>${c.t}がおすすめ</h2><p>レベル判定：${P.length}問中${score}問正解<br>${c.d}</p><button class="btn" onclick="igHome()">コースを始める</button><button class="btn ghost" onclick="igSet('${ot}')">${IG.co.courses[ot].t}を選ぶ</button></div>`);return}
 const q=P[i];
 show(`<div class="top"><button class="btn ghost" style="width:auto;margin:0;padding:4px 8px" onclick="home()" aria-label="やめる">×</button><div class="bar"><div style="width:${i/P.length*100}%"></div></div><span class="hp">${i+1}/${P.length}</span></div><p class="lvl">レベル判定：わからなければ「わからない」を選んでください</p><p class="q">${q.q}</p><div class="opts">${q.o.map(o=>`<button class="opt" onclick="igPlace(${i+1},${score+(o===q.a?1:0)})">${esc(o)}</button>`).join("")}</div>`);
}
// 「自分のホロスコープを読む」単元（course.json で "my":1）：一般的な例ではなく、あなたのホロスコープ（myChart）から
// 天体・星座・ハウス・アスペクトを取り出して、象限と段階の読み方を組み立てる。出生時間が不明なら、ハウスを使わない読み方に
const tmplQ=(a,q)=>IG.aq.templates[GRP(a.i)][q].replace("{A}",IG.pq.planets[a.x][q]).replace("{B}",IG.pq.planets[a.y][q]);
function igMine(c){
 const P=IG.pq.planets,s=k=>sgn(c.lon[k]),A=allAsp(c).filter(a=>a.i<5&&a.y<10),a=A[0],t=A.find(x=>GRP(x.i)==="tn"),r=[];
 const lab=a=>`${BN[a.x]}${AS[a.i][0]}${BN[a.y]}（${AS[a.i][1]}・${GNAME[GRP(a.i)]}）`;
 r.push(["1. 内面（UL）から読む",`太陽（${s(0)[1]}）：${P[0].UL}に、「${s(0)[5]}」が表れます。<br>月（${s(1)[1]}）：${P[1].UL}に、「${s(1)[5]}」が表れます。`+(t?`<br>${lab(t)}：${tmplQ(t,"UL")}`:"")]);
 if(a)r.push([`2. 角度を変える：${lab(a)}`,`あなたのホロスコープでいちばん強いアスペクト（オーブ${a.o.toFixed(1)}°）を、4つの角度で読みます。<br>`+["UL","UR","LL","LR"].map(q=>`【${QN[q]}（${q}）】${tmplQ(a,q)}`).join("<br>")+"<br>いちばん見落としていた角度はどれでしたか？"]);
 const k=c.known?pn.indexOf(s(11)[4]):0;
 r.push([`3. 段階で読む：${BN[k]}（${s(k)[1]}）${c.known?"＝チャートルーラー":""}`,IG.ps.stages.map((st,j)=>`<i class="sc" style="background:${st.c}">${st.n}</i>${IG.ps.planets[k][j]}`).join("<br>")+`<br>どの段階でも、${s(k)[1]}らしい「${s(k)[5]}」が土台です。いまの自分に近い言葉と、次に試したい言葉を探してみましょう。`]);
 if(c.known)r.push(["4. ハウスで場面を見る",[0,1,k].filter((x,i,ar)=>ar.indexOf(x)===i).map(x=>{const h=c.P[x].h,hq=P[x].home;return`${BN[x]}は第${h}ハウス（${HS[h-1]}）：ホームの象限「${QN[hq]}」で見ると、${IG.pq.houses[h-1][hq]}に関わる場面で表れやすい配置です。`}).join("<br>")]);
 else{const n=counts(c);r.push(["4. ハウスを使わずに読む",`出生時間がわからないので、ハウス（場面）は使わず、星座とエレメントで読みます。<br>${n.te}のエレメントに${n.ec[n.te]}天体 → ${EDESC[n.te]}を、${QN.UR}（UR）の象限で発揮しやすいタイプ。${EL4.filter(e=>!n.ec[e]).length?`${EL4.filter(e=>!n.ec[e]).join("・")}のエレメントは天体がないので、${QN.LL}（LL）の場面で人から学ぶと補えます。`:""}`])}
 return r;
}
// その人のホロスコープから作る問題（弱点には記録しない）
function igMineQs(c){
 const A=allAsp(c).filter(a=>a.i<5&&a.y<10),q=[];
 if(A[0])q.push([`あなたのいちばん強いアスペクト（${BN[A[0].x]}と${BN[A[0].y]}）は、調和・緊張・融合のどれ？`,"",GNAME[GRP(A[0].i)],["調和","緊張","融合"],`${BN[A[0].x]}と${BN[A[0].y]}は${AS[A[0].i][1]}（${GNAME[GRP(A[0].i)]}）`,1]);
 if(c.known){const h=c.P[0].h;q.push(["あなたの太陽が入っているハウスの場面は？","☉",HS[h-1],HS,`あなたの太陽は第${h}ハウス（${HS[h-1]}）`,1])}
 return q;
}
function igUnit(id){
 idle(()=>igUnit(id));
 const u=IG.co.units.find(x=>x.id===id),j=IG.co.units.filter(x=>x.course===u.course).indexOf(u),mine=u.my&&S.me;
 const cs=mine?(r=>[...r,...u.cards.slice(-1).map(([h,b])=>[h.replace(/^\d+/,r.length+1),b])])(igMine(myChart())):u.cards;
 show(`<div class="card"><h2>${u.t}</h2><p>${mine?`<b>${esc(myChart().n)}のホロスコープ</b>から読み方を組み立てました。カードを読んでから、クイズに挑戦しましょう。`:"カードを読んでから、クイズに挑戦しましょう。"}</p>${cs.map(([h,b])=>`<div class="it"><b>${h}</b><div>${b}</div></div>`).join("")}${u.my&&!S.me?`<p class="lg">出生データを入力すると、この単元があなた自身のホロスコープで読めるようになります。</p><button class="btn ghost" onclick="entry('me')">出生データを入力する</button>`:""}</div><button class="btn" style="background:${IG.ps.stages[j%6].c}" onclick="igQuiz('${id}')">クイズを始める</button><button class="btn ghost" onclick="igHome()">戻る</button>`);
}
function igQuiz(id){const u=IG.co.units.find(x=>x.id===id),qs=u.my&&S.me?[...u.qs,...igMineQs(myChart())]:u.qs;run(sh(qs),-4,"#2A8F88",qs.length,"igHome()");if(cur)cur.unit=id}
