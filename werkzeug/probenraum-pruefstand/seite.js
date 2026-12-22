// Gemeinsames für Seitentests: Server auf Kartenordner + Modellordner, Chrome
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require(process.env.PLAYWRIGHT||'playwright-core');
module.exports=async({breite=1280,hoehe=800,url='?stumm',arg=[]}={})=>{
 const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.wasm':'application/wasm'};
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);const f=path.join(__dirname,'../..',p.endsWith('/')?p+'index.html':p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-webgpu','--enable-gpu','--mute-audio','--use-angle=metal',...arg]}),pg=await br.newPage({viewport:{width:breite,height:hoehe}}),fehler=[];pg.setDefaultTimeout(6000);
 pg.on('pageerror',e=>{fehler.push(e.message+' '+(e.stack||'').split('\n')[1]);console.log('FEHLER',fehler.at(-1))});pg.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,300))});
 const basis=`http://localhost:${srv.address().port}/spiele/probenraum/`;await pg.goto(basis+url);
 return{pg,br,basis,fehler,warte:ms=>new Promise(r=>setTimeout(r,ms)),ende:async()=>{await br.close();srv.close()}}};
