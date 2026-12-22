// Gerechnete Instrumente: Stimmung (Cent), Spitze, Naht der Schleife, Rechenzeit
const R=require('../../spiele/probenraum/rechenklang.js'),sr=44100;
const pegel=(x,f,a,n)=>{let c=0,s=0;const w=2*Math.PI*f/sr;for(let i=0;i<n;i++){const h=.5-.5*Math.cos(2*Math.PI*i/n),v=x[a+i]*h;c+=v*Math.cos(w*i);s+=v*Math.sin(w*i)}return Math.hypot(c,s)};
for(const id in R){const t0=performance.now();let schief=0,naht=0,sp=0,nan=0,lang=0,ton0=0;for(const m of R[id].tasten){const f=440*2**((m-69)/12),t1=performance.now(),{x,schleife}=R[id].ton(f,sr);lang=Math.max(lang,performance.now()-t1);
 for(const v of x){if(!(Math.abs(v)<1e3))nan++;sp=Math.max(sp,Math.abs(v))}
 const a=Math.floor(.06*sr),n=Math.min(x.length-a,Math.floor(.7*sr));let best=0,bc=0;for(let c=-40;c<=40;c+=1){const p=pegel(x,f*2**(c/1200),a,n);if(p>best){best=p;bc=c}}if(Math.abs(bc)>Math.abs(schief)){schief=bc;ton0=m}
 if(schleife){const i=Math.round(schleife[0]*sr),j=i+(schleife[1]-schleife[0])*sr,at=q=>{const k=Math.floor(q);return x[k]+(q-k)*(x[k+1]-x[k])};let e=0,g=0;for(let k=0;k<2000;k++){e+=(at(j+k)-x[i+k])**2;g+=x[i+k]**2}naht=Math.max(naht,Math.sqrt(e/g))}}
 console.log(id.padEnd(16),'schief',String(schief).padStart(4),'Cent bei',ton0,' Spitze',sp.toFixed(2),' Naht',(100*naht).toFixed(1)+'%',' kaputt',nan,' ms gesamt',Math.round(performance.now()-t0),'längster Ton',Math.round(lang))}
