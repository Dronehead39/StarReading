// index.html が読み込む js/*.js を、書いてある順に集める（tests/smoke.js・tests/astro.js から使う）
const fs=require("fs"),path=require("path");
module.exports=file=>{
 const root=path.dirname(path.resolve(file)),html=fs.readFileSync(file,"utf8");
 const files=[...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m=>m[1]);
 if(!files.length)throw new Error(file+" に js/*.js の <script src> がありません");
 const src=files.map(f=>({f,code:fs.readFileSync(path.join(root,f),"utf8")}));
 return{root,html,files,src,js:src.map(x=>x.code).join("\n")};
};
