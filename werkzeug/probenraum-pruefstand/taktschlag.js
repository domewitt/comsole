// Anschlagschärfe, Ankunft der Silben und Sitz im neuen Raster: node taktschlag.js silben,stur song…
const fs=require('fs'),{wav,D,A,Geruest}=require('./takt.js');const [MODI,...IDS]=process.argv.slice(2);
const med=x=>x.sort((a,b)=>a-b)[x.length>>1],ges={};
for(const id of IDS){const s=JSON.parse(fs.readFileSync(`ton/${id}.json`));s.teile=Geruest.teile(s);const o=wav(`ton/${id}/vocals.wav`),S=D.silben(o[0],o[1],[],true),F=A.baue(s,s.art!==3?{stil:'walzer'}:{stil:'pop',art:4});
// Raster: Abstand jeder Silbe zum nächsten Achtel, als Anteil eines Achtels (0,25 = Zufall)
const altR=S.an.map(t=>{const p=Geruest.posBei(s.zeiten,t)/2;return Math.abs(p-Math.round(p))});const z=[id.padEnd(19)];
for(const m of MODI.split(',')){const k=JSON.parse(fs.readFileSync(`takt/${id}-${m}.json`)),w=wav(`takt/${id}-${m}.wav`),T=D.silben(w[0],w[1],[],true);let j=0;const nach=t=>{while(j&&k[j][0]>t)j--;while(j<k.length-2&&k[j+1][0]<=t)j++;const[a0,b0]=k[j],[a1,b1]=k[j+1];return b0+(t-a0)*(b1-b0)/(a1-a0)},ab=k[0][1]===0?Math.max(0,-A.karte(s,F,1)[0][1]):0;
const sch=[],zeit=[],r=[];for(const t of S.an){const b=nach(t),i=Math.round(b*44100/256),i0=Math.round(t*44100/256);let best=-1,w0=0;for(let q=i-12;q<=i+12;q++)if((T.steigt[q]||0)>w0){w0=T.steigt[q];best=q}if(best<0)continue;sch.push(w0/S.steigt[i0]);zeit.push(Math.abs(best-i)*5.8);const q=(best*256/44100-ab)*F.bpm/60*2;r.push(Math.abs(q-Math.round(q)))}
const g=ges[m]??=[[],[],[]];g[0].push(med(sch));g[1].push(med(zeit));g[2].push(med(r));z.push(`${m}: Anschlag ${(100*med(sch)).toFixed(0)}% Ankunft ${med(zeit).toFixed(0)}ms (≤25ms ${(100*zeit.filter(x=>x<=25).length/S.an.length).toFixed(0)}%) Raster ${med(r).toFixed(2)}`)}
console.log(...z,'| Raster im Original',med(altR).toFixed(2))}
for(const m in ges)console.log('MITTEL',m,...ges[m].map(x=>(x.reduce((a,b)=>a+b)/x.length).toFixed(2)))
