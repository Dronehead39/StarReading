// 3D ホロスコープ（canvas で先に描き、three.js が読み込めたら切り替える）
// ===== 3D ホロスコープ（ライブラリなし。canvas に遠近法で描く）=====
// 黄道面を地面に見立て、中心に地球、まわりに12星座の輪・ハウスの扇・天体の球を置く。
// 1本指ドラッグで回転、2本指ピンチ（パソコンではホイール）で拡大縮小。
const V3={yaw:0,pitch:58,zoom:1,sel:-1,lat:0};
function sky3d(){
 if(!S.me)return chartV();
 idle(sky3d);
 const c=myChart(),lt=V3.lat;
 show(head("3Dホロスコープ <span class=\"beta\">ベータ</span>",`${esc(c.n)}の生まれた瞬間の空`)+`<p class="lg">3D表示はベータ版です。表示が乱れたり重かったりするときは「ホロスコープに戻る」で平面の図をご覧ください。</p>`+`<p class="lvl">天体の高さ（黄緯：黄道からの上下のずれ）</p>`+seg([[0,"平面"],[1,"実際の黄緯"],[3,"黄緯×3（強調）"]],lt,"set3d")+`<div class="card c3w"><div id="c3b"><canvas id="c3" aria-label="3Dホロスコープ。ドラッグで回転、ピンチで拡大"></canvas></div><div class="c3i" id="c3i">${info3(c)}</div></div><p class="lg">1本指でドラッグすると回転、2本指でつまむと拡大・縮小します。天体をタップすると説明が出ます。中心が地球で、光る輪が黄道（太陽の通り道）です。${c.known?"内側の色の扇がハウスです。":"出生時間が不明なので、ハウスは表示していません。"}</p><button class="btn ghost" onclick="V3.yaw=0;V3.pitch=58;V3.zoom=1;draw3d()">向きをもとに戻す</button><button class="btn ghost" onclick="chartV()">ホロスコープに戻る</button>`+tabs(1));
 init3d();
}
function set3d(v){V3.lat=v;sky3d()}
function info3(c){
 const k=V3.sel;if(k<0)return"天体をタップしてみましょう";
 const x=sgn(c.lon[k]),b=plat(k,c.jd);
 return`<b style="color:var(--pc${Math.min(k,9)})">${BG[k]}︎ ${BN[k]}</b>：${x[1]} ${Math.floor(nrm(c.lon[k])%30)}°${c.known?`・第${c.P[k].h}ハウス`:""}・黄緯 ${b>=0?"北":"南"}${Math.abs(b).toFixed(1)}°`+(k===1?"（月は黄道から最大5°ほどずれます）":k===9?"（冥王星は最大17°ほどずれます）":"");
}
// 黄道上の点（黄経 l、半径 r、高さ z）を画面の座標にする。ASC が左に来るように回す
function p3(l,r,z,W,H){
 const c=myChart(),a=(l-(c.known?c.h.asc:0)+180+V3.yaw)*R,x=r*Math.cos(a),y=r*Math.sin(a),p=V3.pitch*R;
 const up=y*Math.cos(p)+z*Math.sin(p),dp=z*Math.cos(p)-y*Math.sin(p),s=4/(4-dp),k=Math.min(W,H)*0.4*V3.zoom;
 return[W/2+x*s*k,H/2-up*s*k,dp,s];
}
let C3=null;
function init3d(){
 const cv=document.getElementById("c3");if(!cv||!cv.getContext)return;
 const W=cv.clientWidth||340,H=Math.round(W*1.05),d=window.devicePixelRatio||1;
 cv.width=W*d;cv.height=H*d;cv.style.height=H+"px";
 const ctx=cv.getContext("2d");ctx.scale(d,d);
 // 背景の星は一度だけ作る
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 C3={cv,ctx,W,H,bg:[...Array(90)].map(()=>[rnd()*W,rnd()*H,rnd()*1.2+0.3,rnd()])};
 // 操作は canvas を包む #c3b で受ける（Three.js の canvas に差し替えても、そのまま使える）
 const pts=new Map(),bx=document.getElementById("c3b");let d0=0,z0=1,moved=false;
 bx.onpointerdown=e=>{bx.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=V3.zoom}};
 bx.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;
  if(pts.size===1){const dx=e.clientX-o[0],dy=e.clientY-o[1];if(Math.abs(dx)+Math.abs(dy)>2)moved=true;V3.yaw+=dx*0.5;V3.pitch=Math.max(0,Math.min(90,V3.pitch-dy*0.4))}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){moved=true;const[a,b]=[...pts.values()];V3.zoom=Math.max(0.6,Math.min(2.5,z0*Math.hypot(a[0]-b[0],a[1]-b[1])/d0))}
  draw3d()};
 bx.onpointerup=bx.onpointercancel=e=>{if(pts.size===1&&!moved&&e.type==="pointerup")tap3d(e);pts.delete(e.pointerId)};
 bx.onwheel=e=>{e.preventDefault();V3.zoom=Math.max(0.6,Math.min(2.5,V3.zoom*(e.deltaY<0?1.1:0.9)));draw3d()};
 draw3d();
 three().then(T=>{if(T&&!G3off&&C3&&C3.cv.isConnected)try{build3(T)}catch(e){lost3()}});
}
// WebGL が使えない・途中で失われた（iPhone はメモリが足りないと WebGL を止めることがある）ときは、
// 真っ黒のままにせず canvas の絵に戻す。この起動中はもう WebGL を使わない
let G3off=false;
function lost3(){
 G3off=true;try{G3&&G3.r.dispose()}catch(e){}G3=null;if(C3)C3.three=false;
 const o=document.getElementById("c3");if(!o||!o.isConnected)return;
 const cv=document.createElement("canvas");cv.id="c3";cv.setAttribute("aria-label",o.getAttribute("aria-label")||"");o.replaceWith(cv);init3d();
}
// ----- Three.js（3Dモードを開いたときだけ読み込む。読み込めないときは上の canvas の絵のまま）-----
let T3P=null,G3=null;
// import() の相対パスは、このファイル（js/sky3d.js）ではなくページから数えたいので、document.baseURI から作る
const three=()=>T3P||(T3P=import(new URL("lib/three.module.js",document.baseURI).href).catch(()=>null));
function build3(T){
 if(!G3){const r=new T.WebGLRenderer({antialias:true});r.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();lost3()});G3={r,cam:new T.PerspectiveCamera(38,1,.01,100)}}
 const{W,H}=C3,g=G3,c=myChart(),old=C3.cv,cv=g.r.domElement;
 g.r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));g.r.setSize(W,H,false);g.cam.aspect=W/H;g.cam.updateProjectionMatrix();
 if(old!==cv){cv.id="c3";cv.setAttribute("aria-label",old.getAttribute("aria-label"));cv.style.height=H+"px";old.replaceWith(cv);C3.cv=cv}
 if(g.scene)g.scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});
 const S3=g.scene=new T.Scene(),grp=g.grp=new T.Group();S3.background=new T.Color("#0E0C22");S3.add(grp);
 const A=l=>(l-(c.known?c.h.asc:0)+180)*R,at=(l,r,y=0)=>new T.Vector3(r*Math.cos(A(l)),y,-r*Math.sin(A(l)));
 // 文字はスプライト（canvas に書いた絵）で置く
 const label=(t,col,sz)=>{const k=document.createElement("canvas");k.width=k.height=128;const x=k.getContext("2d");x.fillStyle=col;x.font="bold 84px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(t,64,68);
  const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),transparent:true,depthWrite:false}));sp.scale.set(sz,sz,1);return sp};
 // 背景の星
 const sg=new T.BufferGeometry(),sv=[];let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<400;i++){const u=rnd()*2-1,a=rnd()*6.283,q=Math.sqrt(1-u*u);sv.push(20*q*Math.cos(a),20*u,20*q*Math.sin(a))}
 sg.setAttribute("position",new T.Float32BufferAttribute(sv,3));S3.add(new T.Points(sg,new T.PointsMaterial({color:"#ffffff",size:.06,transparent:true,opacity:.7})));
 // 光：太陽の方向から照らす
 S3.add(new T.AmbientLight("#ffffff",.55));const sun=new T.DirectionalLight("#fff6e0",1.6);sun.position.copy(at(c.lon[0],5,0));grp.add(sun);
 // 地球
 grp.add(new T.Mesh(new T.SphereGeometry(.1,32,16),new T.MeshStandardMaterial({color:"#2E86AB",emissive:"#0d2a45",roughness:.6})));
 // 光る黄道の輪
 const ring=(r,t,col,op)=>{const m=new T.Mesh(new T.TorusGeometry(r,t,8,180),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=Math.PI/2;return m};
 grp.add(ring(1,.006,"#E6F0FF",1),ring(1,.02,"#BFD7FF",.25),ring(1,.04,"#BFD7FF",.08));
 // 扇（星座の帯とハウス）。RingGeometry は XY 平面なので、黄道面（XZ）へ倒す
 const fan=(l0,l1,r0,r1,col,op)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,Math.max(2,Math.ceil(nrm(l1-l0)/4)),1,A(l0),nrm(l1-l0)*R||6.283),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;return m};
 for(let i=0;i<12;i++){grp.add(fan(i*30+.3,i*30+29.7,1.01,1.14,ECOL[SG[i][2]],i%2?.35:.5));const p=label(SG[i][0]+"\uFE0E",ECOL[SG[i][2]],.13);p.position.copy(at(i*30+15,1.24,0));grp.add(p)}
 if(c.known){const cu=c.h.cusps;for(let i=0;i<12;i++){const a=cu[i],b=cu[(i+1)%12];grp.add(fan(a,b,.3,.97,BAND[Math.floor(i/4)],c.P.some(x=>x.k<10&&x.h===i+1)?.22:.08));
   const n=label(String(i+1),"rgba(255,255,255,.7)",.07);n.position.copy(at(a+nrm(b-a)/2,.38,0));grp.add(n)}
  for(const[a,t]of[[c.h.asc,"AC"],[c.h.mc,"MC"]]){grp.add(new T.Line(new T.BufferGeometry().setFromPoints([at(a,1.2),at(a+180,1.2)]),new T.LineBasicMaterial({color:"#ffffff",transparent:true,opacity:.6})));const p=label(t,"#ffffff",.1);p.position.copy(at(a,1.3,0));grp.add(p)}}
 // 天体の球（黄緯モードでは上下にずらし、黄道までの点線をつける）
 const ex=V3.lat,used=[];g.pl=[];
 for(let k=0;k<10;k++){const l=c.lon[k];let r=.8;while(used.some(u=>Math.abs(dif(u[0],l))<7&&Math.abs(u[1]-r)<.05))r-=.09;used.push([l,r]);
  const y=ex?r*Math.tan(plat(k,c.jd)*ex*R):0,col=getComputedStyle(document.documentElement).getPropertyValue("--pc"+k).trim()||"#fff",sz=k<2?.055:k<5?.035:.045;
  const m=new T.Mesh(new T.SphereGeometry(sz,24,12),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:V3.sel===k?.9:.25,roughness:.5}));m.position.copy(at(l,r,y));grp.add(m);
  if(V3.sel===k){const h=new T.Mesh(new T.SphereGeometry(sz*1.9,24,12),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending}));h.position.copy(m.position);grp.add(h)}
  if(ex&&Math.abs(y)>.003){const ln=new T.Line(new T.BufferGeometry().setFromPoints([at(l,r,0),at(l,r,y)]),new T.LineDashedMaterial({color:"#ffffff",dashSize:.015,gapSize:.015,transparent:true,opacity:.6}));ln.computeLineDistances();grp.add(ln)}
  const p=label(BG[k]+"\uFE0E","#ffffff",.09);p.position.copy(at(l,r,y).add(new T.Vector3(0,sz+.06,0)));grp.add(p);g.pl.push({k,m})}
 C3.three=true;draw3d();
}
function render3(){
 const g=G3,p=V3.pitch*R,D=4.3/V3.zoom;
 g.grp.rotation.y=V3.yaw*R;
 g.cam.position.set(0,D*Math.cos(Math.max(p,.01)),D*Math.sin(Math.max(p,.01)));g.cam.lookAt(0,0,0);g.cam.updateMatrixWorld();
 g.r.render(g.scene,g.cam);
 // タップ判定用に、天体の画面上の位置を覚える
 C3.pl=g.pl.map(({k,m})=>{const v=m.getWorldPosition(m.position.clone()).project(g.cam);return{k,x:(v.x+1)/2*C3.W,y:(1-v.y)/2*C3.H}});
}
function tap3d(e){
 const r=C3.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 let best=-1,bd=26;for(const b of C3.pl||[]){const d=Math.hypot(b.x-x,b.y-y);if(d<bd){bd=d;best=b.k}}
 V3.sel=best;if(best>=0){beep("p"+best);haptic("tap")}
 document.getElementById("c3i").innerHTML=G(info3(myChart()));if(C3.three&&T3P)T3P.then(T=>{try{T&&build3(T)}catch(e){lost3()}});else draw3d();
}
function draw3d(){
 if(!C3)return;
 if(C3.three&&G3){try{return render3()}catch(e){return lost3()}}
 const{ctx,W,H,bg}=C3,c=myChart(),cs=getComputedStyle(document.documentElement),P=(l,r,z)=>p3(l,r,z,W,H);
 // 夜空
 const g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.8);g.addColorStop(0,"#26214A");g.addColorStop(1,"#0E0C22");
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(const[x,y,r,a]of bg){ctx.globalAlpha=0.3+a*0.5;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 ctx.globalAlpha=1;
 const poly=(ps,fill,stroke,lw)=>{ctx.beginPath();ps.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke()}};
 const arc=(l0,l1,r0,r1)=>{const a=[],n=8;for(let i=0;i<=n;i++)a.push(P(l0+(l1-l0)*i/n,r1,0));for(let i=n;i>=0;i--)a.push(P(l0+(l1-l0)*i/n,r0,0));return a};
 // 12星座の帯（エレメントの色）
 for(let i=0;i<12;i++)poly(arc(i*30,i*30+30,1,1.14),ECOL[SG[i][2]]+(i%2?"55":"77"),"rgba(255,255,255,.25)",0.6);
 // ハウスの扇（出生時間がわかるときだけ）
 if(c.known){const cu=c.h.cusps;for(let i=0;i<12;i++){const a=cu[i],b=a+nrm(cu[(i+1)%12]-a);poly(arc(a,b,0.3,0.97),BAND[Math.floor(i/4)]+(c.P.some(x=>x.k<10&&x.h===i+1)?"40":"1C"),"rgba(255,255,255,.18)",0.6);
  const m=P(a+nrm(cu[(i+1)%12]-a)/2,0.38,0);ctx.fillStyle="rgba(255,255,255,.55)";ctx.font="10px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(i+1,m[0],m[1])}}
 // 光る黄道の輪
 ctx.save();ctx.shadowColor="#BFD7FF";ctx.shadowBlur=10;poly([...Array(97)].map((_,i)=>P(i*3.75,1,0)),null,"#E6F0FF",1.6);ctx.restore();
 // ASC—DSC と MC—IC の軸
 if(c.known)for(const[a,t]of[[c.h.asc,"AC"],[c.h.mc,"MC"]]){const p=P(a,1.2,0),q=P(a+180,1.2,0);ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();const r=P(a,1.3,0);ctx.fillStyle="#fff";ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t,Math.max(14,Math.min(W-14,r[0])),Math.max(10,Math.min(H-10,r[1])))}
 // 星座の記号
 ctx.font="15px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 for(let i=0;i<12;i++){const p=P(i*30+15,1.24,0);ctx.fillStyle=ECOL[SG[i][2]];ctx.globalAlpha=0.5+0.5*Math.max(0,Math.min(1,(p[2]+1.3)/2));ctx.fillText(SG[i][0]+"︎",p[0],p[1])}
 ctx.globalAlpha=1;
 // 地球と天体（奥から手前の順に描く）
 const ex=V3.lat;let used=[];
 const bodies=[...Array(10).keys()].map(k=>{const l=c.lon[k];let r=0.8;while(used.some(u=>Math.abs(dif(u[0],l))<7&&Math.abs(u[1]-r)<0.05))r-=0.09;used.push([l,r]);
  const z=ex?r*Math.tan(plat(k,c.jd)*ex*R):0;return{k,l,r,z,p:P(l,r,z),f:P(l,r,0)}});
 const earth={k:-1,p:P(0,0,0)};
 const all=[...bodies,earth].sort((a,b)=>a.p[2]-b.p[2]);C3.pl=[];
 for(const b of all){
  const[x,y,,s]=b.p;
  if(b.k<0){const r=13*s*V3.zoom,e=ctx.createRadialGradient(x-r/3,y-r/3,1,x,y,r);e.addColorStop(0,"#9FE3FF");e.addColorStop(0.55,"#2E86AB");e.addColorStop(1,"#173E6B");ctx.fillStyle=e;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();continue}
  const col=cs.getPropertyValue("--pc"+b.k).trim()||"#fff",r=(b.k<2?9:b.k<5?6:7.5)*s*V3.zoom;
  if(ex&&Math.abs(b.z)>0.003){ctx.strokeStyle="rgba(255,255,255,.45)";ctx.setLineDash([2,2]);ctx.beginPath();ctx.moveTo(b.f[0],b.f[1]);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([])}
  if(V3.sel===b.k){ctx.save();ctx.shadowColor=col;ctx.shadowBlur=18;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r+3,0,7);ctx.fill();ctx.restore()}
  const q=ctx.createRadialGradient(x-r/3,y-r/3,0.5,x,y,r);q.addColorStop(0,"#fff");q.addColorStop(0.35,col);q.addColorStop(1,"rgba(0,0,0,.55)");
  ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.font=`${Math.round(11*s)}px sans-serif`;ctx.fillText(BG[b.k]+"︎",x,y-r-8);
  C3.pl.push({k:b.k,x,y});
 }
}
function chartV(){
 const fresh=again!==chartV;idle(chartV);
 if(!S.me){show(head("マイホロスコープ","生まれた瞬間の星の配置")+`<div class="card"><h2>あなたのホロスコープを作ろう</h2><p>生年月日・出生時間・出生地から、生まれた瞬間の星の配置（ネイタルチャート）を計算します。一度入力すれば保存され、学習と占いに使われます。</p></div><button class="btn" onclick="entry('me')">出生データを入力する</button>`+tabs(1));return}
 const c=myChart(),p=S.me;
 show(head("マイホロスコープ",`${esc(c.n)}・${p.d.replace(/-/g,"/")} ${p.t||"（時間不明）"}・${p.p>=0?PF[p.p][0]:"その他"}`)+lvSel()+qSel()+`<div class="card wheel${fresh?" appear":""}"><div class="hlc" id="hlc" hidden><span></span><button onclick="hlBack()">解除して戻る</button></div>${wheel(c)}<button class="btn ghost" onclick="sky3d()">3Dで見る（ベータ・回転・拡大できます）</button></div>`+explain(c)+`<button class="btn" onclick="myQuiz()">自分のホロスコープでクイズ</button><button class="btn ghost" onclick="entry('me')">出生データを編集</button>`+tabs(1));
}
function counts(c){
 const ec={},mc={};for(let k=0;k<10;k++){const x=sgn(c.lon[k]);ec[x[2]]=(ec[x[2]]||0)+1;mc[x[3]]=(mc[x[3]]||0)+1}
 const te=EL4.reduce((a,b)=>(ec[b]||0)>(ec[a]||0)?b:a),tm=["活動","固定","柔軟"].reduce((a,b)=>(mc[b]||0)>(mc[a]||0)?b:a);
 let q=[0,0,0,0];if(c.known)for(let k=0;k<10;k++)q[Math.floor((c.P[k].h-1)/3)]++;
 return{ec,mc,te,tm,q,N:q[0]+q[1],So:q[2]+q[3],E:q[0]+q[3],W:q[1]+q[2]};
}
// 最初に読む3〜5行の要約。どの配置から言えるのか（→ の左）を必ず書く。
// 説明のレベルで中身を変える：初心者＝用語を使わない3行、中級＝配置の根拠つき、上級＝オーブ・品位・チャートルーラーまで
// インテグラルの見る角度（象限）を選んでいるときは、その角度で読んだ1行を先頭に置く
function summary(c){
 const s=k=>sgn(c.lon[k]),n=counts(c),r=[],lv=S.lv;
 if(qOn()){const q=S.qd,P=IG.pq.planets;r.push(`<b>${QN[q]}（${q}）の角度で読むと</b> → 太陽は${P[0][q]}に「${s(0)[5]}」として、月は${P[1][q]}に「${s(1)[5]}」として表れます。`)}
 if(lv===0){
  r.push(`太陽は${s(0)[1]}、月は${s(1)[1]}${c.known?`、ASC（第一印象の星座）は${s(11)[1]}`:""}。`);
  r.push(`生き方のキーワードは「${s(0)[5]}」、心のキーワードは「${s(1)[5]}」${c.known?`、まわりから見た印象は「${s(11)[5]}」`:""}。`);
  r.push(`いちばん多いのは${n.te}のエレメント → ${EDESC[n.te]}が自然に使える力です。`);
  return r;
 }
 r.push(`太陽が${s(0)[1]}、月が${s(1)[1]}${c.known?`、ASCが${s(11)[1]}`:""} → 生き方は「${s(0)[5]}」、心は「${s(1)[5]}」${c.known?`、第一印象は「${s(11)[5]}」`:""}がキーワード。`);
 r.push(`${n.te}のエレメントに${n.ec[n.te]}天体、${n.tm}宮に${n.mc[n.tm]}天体 → ${EDESC[n.te]}を、${MDESC[n.tm]}で使うタイプ。`);
 if(c.known){const ns=n.So-n.N,ew=n.E-n.W;
  if(Math.max(Math.abs(ns),Math.abs(ew))>=4)r.push(Math.abs(ns)>=Math.abs(ew)?(ns>0?`天体が南半球（7〜12室）に${n.So}つ集中 → 人との関わりや社会の中で自分が育つタイプ。`:`天体が北半球（1〜6室）に${n.N}つ集中 → 自分の内面や身近な暮らしを土台に育つタイプ。`):(ew>0?`天体が東半球（ASC側）に${n.E}つ集中 → 自分の意志で道を切り開くタイプ。`:`天体が西半球（DSC側）に${n.W}つ集中 → 人との出会いが道を開くタイプ。`));
 }
 const a=allAsp(c).find(a=>a.i<5&&a.y<10);
 if(a)r.push(lv>=2?`いちばん強いアスペクトは${BN[a.x]}${AX(a.i)[0]}${BN[a.y]}（${AX(a.i)[1]}・オーブ${a.o.toFixed(1)}°） → ${TH[a.x]}と${TH[a.y]}が${phr(GRP(a.i),a.id)}。`:`いちばん強いアスペクトは${BN[a.x]}と${BN[a.y]}の${AX(a.i)[1]} → ${TH[a.x]}と${TH[a.y]}が${phr(GRP(a.i),a.id)}。`);
 const p=patterns(c)[0];if(p)r.push(`${p.n}（${p.t}）を持つホロスコープ → 詳しくは「全体のパターン」へ。`);
 if(lv<2)return r.slice(0,qOn()?6:5);
 const dg=[0,1,2,3,4,5,6].map(k=>[k,dign(k,c.lon[k])]).filter(x=>x[1]>=0);
 r.push(dg.length?`品位（天体と星座の相性）：${dg.map(([k,t])=>`${BN[k]}は${s(k)[1]}で${DGN[t].split("（")[0]}`).join("、")} → ${dg.some(x=>x[1]<2)?"ドミサイル・エグザルテーションの天体は力を素直に出しやすく、":""}${dg.some(x=>x[1]>=2)?"デトリメント・フォールの天体は工夫して使うほど味が出ます。":"のびのびと働きます。"}`:"品位（天体と星座の相性）：太陽〜土星に、ドミサイル・エグザルテーション・デトリメント・フォールの天体はありません → どの天体も中立（ペレグリン）で、ほかの天体との関係で色が決まります。");
 if(c.known){const ru=s(11)[4],rk=pn.indexOf(ru);r.push(`チャートルーラーは${ru}（ASC ${s(11)[1]}の支配星）。${s(rk)[1]}・第${c.P[rk].h}ハウス → 人生の舵が「${HS[c.P[rk].h-1]}」に向かいやすい。`)}
 return r;
}
// 品位：0 ドミサイル 1 エグザルテーション 2 デトリメント 3 フォール −1 どれでもない（太陽〜土星のみ。表は js/lessons.js の EXA・DGN・domS）
const dign=(k,l)=>{if(k>6)return-1;const s=Math.floor(l/30),d=domS(k);return d.includes(s)?0:EXA[k]===s?1:d.some(j=>(j+6)%12===s)?2:(EXA[k]+6)%12===s?3:-1};
function hemi(c,n){
 const q=n.q,f=v=>`fill-opacity="${(.08+v/10*.9).toFixed(2)}"`,pos=[[-30,22],[30,22],[30,-22],[-30,-22]];
 return`<div class="hemi"><svg viewBox="-60 -60 120 120" role="img" aria-label="半球ごとの天体の数"><path d="M-50 0A50 50 0 0 0 0 50L0 0Z" fill="var(--ac)" ${f(q[0])}/><path d="M0 50A50 50 0 0 0 50 0L0 0Z" fill="var(--ac)" ${f(q[1])}/><path d="M50 0A50 50 0 0 0 0 -50L0 0Z" fill="var(--ac)" ${f(q[2])}/><path d="M0 -50A50 50 0 0 0 -50 0L0 0Z" fill="var(--ac)" ${f(q[3])}/><circle r="50" fill="none" class="w2"/><line x1="-56" y1="0" x2="56" y2="0" class="w2"/><line x1="0" y1="-56" x2="0" y2="56" class="w3"/>${q.map((v,i)=>`<text x="${pos[i][0]}" y="${pos[i][1]}" class="hq">${v}</text>`).join("")}<text x="0" y="-55" class="hl2">南</text><text x="0" y="57" class="hl2">北</text><text x="-57" y="-7" class="hl2">東</text><text x="57" y="-7" class="hl2">西</text></svg><div><b>南 ${n.So}・北 ${n.N}</b><br><b>東 ${n.E}・西 ${n.W}</b><small>南＝7〜12室（図の上半分）、東＝ASC側（図の左半分）。数字はそこにある天体の数。濃いところほど多い。</small></div></div>`;
}
function explain(c){
 const s=k=>sgn(c.lon[k]),lv=S.lv,note=[],n=counts(c),row=(a,b)=>`<div class="row"><span>${a}</span><span>${b}</span></div>`;
 if(c.dst)note.push("生まれた日が日本のサマータイム期間（1948〜1951年）なので、1時間戻して計算しました。");
 if(!c.known){note.push("出生時間がわからないので、正午で計算しています。ASC・MC・ハウスは表示していません。");const m=c.lon[1]%30;if(m<7||m>23)note.push("月が星座の境目に近いため、生まれた時間によっては月が隣の星座になります。")}
 let h=(note.length?`<div class="card memo"><p>${note.join("<br>")}</p></div>`:"")+`<div class="card sum"><h2>ひとことで言うと<small class="lvt">${["初心者","中級","上級"][lv]}${qOn()?"・"+QN[S.qd]:""}</small></h2>${summary(c).map(t=>`<p>${t}</p>`).join("")}</div>`;
 // ビッグスリー
 h+=acc("a-big","ビッグスリー",`<p class="lg">占星術でまず見る3つのポイントです。</p>`+(c.known?[0,1,11]:[0,1]).map(k=>`<div class="big3"><span class="gg" style="color:${ECOL[s(k)[2]]}">${s(k)[0]}︎</span><div><b>${k===11?"ASC（上昇点）":BN[k]}は ${s(k)[1]}</b><small>${ROLE[k]}</small><div>${SD[Math.floor(c.lon[k]/30)]}</div></div></div>`).join(""),lv===0);
 // 天体
 h+=acc("a-pl",`天体の配置（${lv>=2?11:10}）`,[...Array(lv>=2?11:10)].map((_,k)=>{const x=s(k),hh=c.P[k].h;return`<div class="it"><b>${BG[k]} ${BN[k]}：${x[1]}${lv>=1&&hh?` ／ 第${hh}ハウス`:""}${c.P[k].r?" ℞":""}${lv>=2?` <span class="st">${fmt(c.lon[k]).split(" ")[1]}</span>`:""}</b>${qOn()&&k<10?qPl(k,x):`<div>${ROLE[k]}${lv>=1?`が、${x[1]}らしい「${x[5]}」のスタイルで表れます。${hh?`${HS[hh-1]}の場面で発揮されやすい配置です。`:""}`:`。${x[1]}らしく「${x[5]}」。`}</div>`}${lv>=2&&dign(k,c.lon[k])>=0?`<small><b class="why">品位</b>${DGN[dign(k,c.lon[k])]}：${DGD[dign(k,c.lon[k])]}</small>`:""}${lv>=2&&c.P[k].r?`<small><b class="why">逆行</b>地球から見て後ろ向きに進んで見える時期に生まれました。この天体のテーマは、内側でじっくり育ちやすいとされます。</small>`:""}</div>`}).join("")+(lv>=2&&c.known?row("ASC（上昇点）",fmt(c.h.asc))+row("MC（天頂）",fmt(c.h.mc)):""),false);
 // ハウス
 if(c.known){
  const occ=i=>[...Array(10).keys()].filter(k=>c.P[k].h===i+1);
  let hb=hemi(c,n)+BANDN.map(([t,d],b)=>{const hs=[0,1,2,3].map(j=>b*4+j),cnt=hs.reduce((a,i)=>a+occ(i).length,0);return`<div class="band" style="--b:${BAND[b]}"><b>${t}（${cnt}天体）</b><small>${d}</small>${hs.map(i=>{const o=occ(i);return`<div class="hrow ${o.length?"":"empty"} ${["ang","suc","cad"][i%3]}"><span>第${i+1}ハウス <em>${HS[i]}</em>${qHs(i)}</span><span>${o.map(k=>BG[k]).join(" ")||"—"}</span></div>`}).join("")}</div>`}).join("");
  hb+=`<p class="lg">線の形の意味：<b>アンギュラー</b>（1・4・7・10室＝太い線）は力が表に出やすい場所。<b>サクシデント</b>（2・5・8・11室＝中くらいの線）は安定させる場所。<b>ケーダント</b>（3・6・9・12室＝点線）は調整し学ぶ場所。天体のいないハウスは薄く表示しています。</p>`;
  if(lv>=2){const ru=SG[Math.floor(c.h.asc/30)][4],rh=c.P[pn.indexOf(ru)].h;
   hb+=`<h3>カスプと支配星</h3>${c.h.cusps.map((l,i)=>{const r=sgn(l)[4];return row(`第${i+1}ハウス ${fmt(l)}`,`支配星 ${r}（${c.P[pn.indexOf(r)].h}H）`)}).join("")}<div class="it"><b>チャートルーラー：${ru}</b><div>ASCが${s(11)[1]}なので、その支配星の${ru}が「人生の舵取り役」。${ru}が第${rh}ハウスにあるので、人生の舵が「${HS[rh-1]}」に向かいやすい配置です。</div></div><div class="it"><b>☊ ノースノード：${fmt(c.lon[10])}（${c.P[10].h}H）</b><div>人生で伸ばしていく方向。反対側のサウスノードは、すでに得意な過去のパターンを表します。</div></div>`}
  h+=acc("a-hs","ハウス（人生の12の場面）",hb,false);
 }
 // アスペクト
 const AA=allAsp(c).filter(a=>a.i<5||S.minor),lab=a=>`${nb(a.x)}${AX(a.i)[0]}${nb(a.y)}`;
 const item=(a,p)=>`<div class="it tap" id="${p}${a.id}" onclick="hl('${a.id}','${lab(a)}','${p}${a.id}')"><b><i class="dot" style="background:${GCOL[GRP(a.i)]}"></i>${nb(a.x)} ${AX(a.i)[0]} ${nb(a.y)} <span class="st">${STR(a.o)}</span></b>${qOn()&&a.x<10&&a.y<10?qAs(a):`<div>${lv===0?`${GNAME[GRP(a.i)]}の関係：`:`${AX(a.i)[1]}（${AX(a.i)[2]}・${GNAME[GRP(a.i)]}）：`}${TH[a.x]}と${TH[a.y]}が${phr(GRP(a.i),a.id)}。</div>`}${lv>=1?`<small>オーブ ${a.o.toFixed(1)}°${lv>=2?`（${AX(a.i)[2]}から${a.o.toFixed(1)}°ずれ・${a.o<1?"ほぼぴったりで、とても強く働く":a.o<3?"はっきり働く":"ゆるやかに働く"}）`:""}</small>`:""}</div>`;
 let ab=`<div class="chips">${["hm","tn","fu"].concat(S.minor?["mn"]:[]).map(g=>`<span style="background:${GCOL[g]}">${GNAME[g]}</span>`).join("")}</div><p class="lg">調和＝トライン・セクスタイル、緊張＝スクエア・オポジション、融合＝コンジャンクション。オーブ（ぴったりの角度からのずれ）が小さいほど強く働き、図の線も太くなります。「強・中・弱」はオーブ1°未満・3°未満・それ以上。タップすると図の同じ線が光ります。</p><h3>このホロスコープで強いアスペクト TOP3</h3>`+AA.slice(0,3).map(a=>item(a,"t")).join("");
 if(lv>=1){
  ab+=["hm","tn","fu","mn"].map(g=>{const l=AA.filter(a=>GRP(a.i)===g);return l.length?`<h3><i class="dot" style="background:${GCOL[g]}"></i>${GNAME[g]}（${l.length}）</h3>`+l.map(a=>item(a,"g")).join(""):""}).join("");
  const ks=pts(c),m={};AA.forEach(a=>m[a.id]=a);
  ab+=`<h3>アスペクト・マトリクス</h3><p class="lg">縦と横の天体が交わるマスに、2つの角度を表示。タップすると図の線が光ります。</p><div class="mxw" id="mxw"><table class="mx"><tbody>`+ks.slice(1).map((y,r)=>`<tr><th>${BG[y]}</th>${ks.slice(0,r+1).map(x=>{const a=m[x+"-"+y];return`<td>${a?`<button style="color:${GCOL[GRP(a.i)]}" onclick="hl('${a.id}','${lab(a)}','mxw')" aria-label="${BN[a.x]}と${BN[a.y]}：${AX(a.i)[1]}">${AX(a.i)[0]}</button>`:""}</td>`}).join("")}</tr>`).join("")+`<tr><th></th>${ks.slice(0,-1).map(x=>`<th>${BG[x]}</th>`).join("")}</tr></tbody></table></div>`;
 }
 if(lv>=2)ab+=`<button class="btn ghost" onclick="tgMinor()">マイナーアスペクト（30°・45°・135°・150°）：${S.minor?"表示中":"非表示"}</button>`;
 h+=acc("a-as",`アスペクト（${AA.length}）`,ab,false);
 // 全体のパターン
 const bar=(k,v,col)=>`<div class="meter"><span>${k}</span><i><b style="width:${v*10}%;background:${col}"></b></i><span>${v}</span></div>`,pt=patterns(c);
 h+=acc("a-pt",`全体のパターン${pt.length?`（${pt.length}）`:""}`,`<h3>エレメント</h3>${EL4.map(e=>bar(e,n.ec[e]||0,ECOL[e])).join("")}<h3>クオリティ（モダリティ）</h3>${["活動","固定","柔軟"].map(m=>bar(m+(m==="固定"?"（不動）":""),n.mc[m]||0,"var(--ac)")).join("")}<div class="it"><div>いちばん多いのは<b class="in">${n.te}</b>（${EDESC[n.te]}）と<b class="in">${n.tm}</b>（${MDESC[n.tm]}）。${EL4.some(e=>!n.ec[e])?`${EL4.filter(e=>!n.ec[e]).join("・")}のエレメントには天体がありません。意識して補うと、バランスがとれます。`:""}</div></div><h3>主要な形</h3>`+(pt.length?pt.map((p,i)=>`<div class="it tap" id="pt${i}" onclick="hl('${p.ids.join(",")}','${p.n}','pt${i}')"><b>${p.n}</b><small>${p.t}</small><div>${p.b}</div></div>`).join(""):`<p class="lg">グランドトラインのような目立つ形は見つかりませんでした。天体がほどよく散らばった、バランス型のホロスコープです。</p>`),false);
 h+=stageAcc(c);
 return h+memo(lv===0?[["<b>太陽星座</b>は「生き方」、<b>月星座</b>は「素の心」、<b>ASC</b>は「第一印象」。この3つを組み合わせて読むのが基本です。",0],["慣れてきたら、上の「中級」を選ぶと、ハウスやアスペクトの説明が詳しくなります。",5]]:lv===1?[["<b>エレメント</b>：火・地・風・水。多いエレメントは、自然に使える力を表します。",1],["<b>モダリティ</b>：活動・固定・柔軟。物事への取り組み方を表します。",2],[c.known?"<b>ハウス</b>：天体が「人生のどの場面」で働くかを表します。":"出生時間がわかると、ハウスも読めるようになります。",6],["<b>アスペクト</b>：天体どうしの角度。",7]]:[["<b>支配星</b>：ハウスの支配星をたどると、人生の分野どうしのつながりが読めます。",4],["<b>ASC・MC・ノード</b>などの用語のおさらい。",8],["計算：天体はJPLの軌道要素、月はMeeusの式、ノードは平均ノード、ハウスはプラシーダス方式。プロ用の天文計算と比べた誤差は1°未満です。",-1]]);
}
