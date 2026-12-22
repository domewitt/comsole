// Klangrein: Passt, was die Band spielt, zu dem, was Menschen als Akkord des echten Songs aufgeschrieben haben?
// reibt = Klangzeit von Tönen, die nicht im wahren Akkord liegen und einen Halbton neben einem Akkordton (hörbar falsch)
const fs=require('fs'),K=(process.env.KARTE||__dirname+'/../../spiele/probenraum'),A=require(K+'/arrangeur.js'),G=require(K+'/geruest.js'),ref=JSON.parse(fs.readFileSync(__dirname+'/ref.json'));
const stile=(process.argv[2]||'original,pop,techno,walzer,swing').split(','),mod=x=>((x%12)+12)%12,jeder=+process.env.JEDER||2;
const alt=(n)=>JSON.parse(fs.readFileSync(`${__dirname}/${process.env.ORDNER||'geruest'}/${n}.json`));
let ids=fs.readdirSync(__dirname+'/'+(process.env.ORDNER||'geruest')).map(f=>f.slice(0,-5)).filter(i=>ref[i]&&ref[i].g>=0.6).filter((x,i)=>i%jeder===(+process.env.REST||0));
if(process.env.SICHER){const[a,b,c,d]=process.env.SICHER.split(',').map(Number);Object.assign(A.SICHER,{ton:a,leiter:b,mal:c,sieben:d})}const RAND=+process.env.RAND||0,NUR=process.env.NUR;if(NUR)ids=ids.filter(i=>fs.existsSync(NUR+'/'+i+'.f32'));
const S={},proSong=[];
for(const id of ids){const s=alt(id),R=ref[id];s.teile=G.teile(s);let k=0;const seg=R.seg.map(([t,d,c])=>[t+R.off,t+R.off+d,c]);
 for(const st of stile){const f=A.baue(s,{stil:st}),o={};let j=0;
  for(const e of f.ev){if(e.m===undefined)continue;const zeit=q=>G.zeitBei(s.zeiten,f.plan.pVonQ(q)),a=zeit(e.q),b=zeit(e.q+e.d);if(!(b>a))continue;const u=o[e.s]||=[0,0,0];
   for(const m of [e.m,...(e.mit||[])])for(const[x,y,c]of seg){if(y<=a)continue;if(x>=b)break;const w=Math.min(b,y-RAND)-Math.max(a,x+RAND);if(w<=0)continue;if(c===null)continue;if(!c)continue;u[0]+=w;if(c.includes(mod(m)))u[1]+=w;else if(c.some(z=>Math.abs(mod(m-z+6)-6)===1))u[2]+=w}}
  for(const n in o){const u=o[n];if(u[0]<5)continue;(S[st+' '+n]||=[]).push([u[1]/u[0],u[2]/u[0]]);if(st===stile[0]&&n==='tasten')proSong.push([u[2]/u[0],id,s.titel])}}}
const m=v=>v.reduce((a,b)=>a+b,0)/v.length,md=v=>[...v].sort((a,b)=>a-b)[v.length>>1];
console.log('Songs',ids.length);for(const n in S)console.log(n.padEnd(18),'im Akkord',(100*m(S[n].map(x=>x[0]))).toFixed(1),' reibt',(100*m(S[n].map(x=>x[1]))).toFixed(1),' reibt Median',(100*md(S[n].map(x=>x[1]))).toFixed(1));
if(process.env.LISTE)for(const p of proSong.sort((a,b)=>b[0]-a[0]).slice(0,25))console.log((100*p[0]).toFixed(0),p[1],p[2],ref[p[1]].g.toFixed(2));
