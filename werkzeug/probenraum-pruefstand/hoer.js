// Rendert die Band mit den echten Klängen (Chrome) und lässt Takt- und Akkordmodell zuhören. node hoer.js <stile> <songs> [sek] [einst-json]
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require(process.env.PLAYWRIGHT||'playwright-core'),O=process.env.ORT||require('path').dirname(require.resolve('onnxruntime-web'))+'/';
const K=__dirname+'/../../spiele/probenraum',Takt=require(K+'/takt.js'),Akkord=require(K+'/akkord.js'),G=require(K+'/geruest.js');
const [st,so,sek=50,ein='{}']=process.argv.slice(2),ORD=process.env.ORDNER||'m_a0+a5+bo+bo5',W=process.env.WAV;
(async()=>{const ort=global.ort=require(O+'ort.min.js');ort.env.wasm.wasmPaths=O;ort.env.wasm.numThreads=1;
 const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'../..',decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(0);
 const br=await chromium.launch({channel:'chrome',headless:true});const pg=await br.newPage();pg.on('pageerror',e=>console.log('FEHLER',e.message));await pg.goto(`http://localhost:${srv.address().port}/werkzeug/probenraum-pruefstand/klang.html`);
 const [sT,sA]=await Promise.all(['takt','akkord'].map(m=>ort.InferenceSession.create(fs.readFileSync(`${K}/${m}.onnx`))));
 const ids=/^\d+$/.test(so)?fs.readdirSync(path.resolve(__dirname,ORD)).map(f=>f.slice(0,-5)).filter((x,i)=>i%Math.max(1,Math.floor(30/so))===0).slice(0,+so):so.split(','),Z={};
 for(const stil of st.split(','))for(const id of ids){const s=JSON.parse(fs.readFileSync(path.resolve(__dirname,ORD,id+".json")));const w=stil.split(':');
  const r=await pg.evaluate(([s,w,v,k,e])=>rendere(s,w,v,k,null,e),[s,{stil:w[0],...(w[1]?{art:+w[1]}:{})},8,+sek,JSON.parse(ein)]);const b=Buffer.from(r.b64,'base64'),x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
  let sp=0,q=0;for(const v of x){sp=Math.max(sp,Math.abs(v));q+=v*v}const rms=20*Math.log10(Math.sqrt(q/x.length));
  if(W){const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+x.length*2,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(88200,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(x.length*2,40);const d=Buffer.alloc(x.length*2);x.forEach((v,i)=>d.writeInt16LE(Math.max(-1,Math.min(1,v))*32767|0,i*2));fs.mkdirSync(W,{recursive:true});fs.writeFileSync(`${W}/${id}-${w[0]}.wav`,Buffer.concat([h,d]))}
  const T=await Takt.analysiere(x,sT,()=>{}),A=await Akkord.analysiere(x,sA,()=>{});
  const f=(soll,ist,tol=.07)=>{const l=soll.filter(t=>t>1&&t<sek-2),m=ist.filter(t=>t>1&&t<sek-2);const a=l.filter(t=>m.some(y=>Math.abs(y-t)<=tol)).length,c=m.filter(t=>l.some(y=>Math.abs(y-t)<=tol)).length;const p=c/(m.length||1),r=a/(l.length||1);return p+r?2*p*r/(p+r):0};
  const fb=f(r.beats,T.beats),halb=Math.max(fb,f(r.beats.filter((_,i)=>i%2===0),T.beats),f(r.beats.filter((_,i)=>i%2),T.beats),f(r.beats.concat(r.beats.slice(1).map((t,i)=>(t+r.beats[i])/2)).sort((a,b)=>a-b),T.beats)),fe=f(r.eins,T.downbeats);
  const N=A.labels.length,n=A.wahrsch.length/N;let g=0,o=0,o3=0;for(let i=0;i<n;i++){const t=(i+.5)*A.frame;if(t>sek-1)break;const h=r.akk.find(y=>y[0]<=t&&y[1]>t);if(!h||!h[2])continue;if(t-h[0]<.15||h[1]-t<.1)continue;let bi=0;for(let c=0;c<N;c++)if(A.wahrsch[i*N+c]>A.wahrsch[i*N+bi])bi=c;const a=G.ausHarte(A.labels[bi]);g++;if(a&&a.r===h[2].r){o++;if(!!a.m===!!h[2].m)o3++}}
  const e=(Z[stil]||=[]);e.push([fb,halb,fe,o/g,o3/g,sp,rms]);if(process.env.LISTE)console.log(stil,id,r.bpm,[fb,halb,fe,o/g,o3/g].map(v=>(100*v).toFixed(0)).join(' '),sp.toFixed(2),rms.toFixed(1))}
 if(!process.env.KNAPP)console.log('Stil        Schlag  (½/2×)  Eins  Grundton  +Dur/Moll  Spitze  RMS');
 for(const k in Z){const m=i=>Z[k].reduce((a,x)=>a+x[i],0)/Z[k].length;console.log(k.padEnd(10),...[0,1,2,3,4].map(i=>(100*m(i)).toFixed(1).padStart(7)),Math.max(...Z[k].map(x=>x[5])).toFixed(2).padStart(7),m(6).toFixed(1).padStart(7))}
 await br.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
