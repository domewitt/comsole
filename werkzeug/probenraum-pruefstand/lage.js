// Akkordwechsel auf den Schlag legen: verschiedene Regeln gegen die Akkorde von Menschen
const fs=require('fs'),G=require('../../spiele/probenraum/geruest.js'),R=JSON.parse(fs.readFileSync('ref.json'));
const gl=(a,b)=>(!a&&!b)||!!(a&&b&&a.r===b.r&&!a.m===!b.m);
const wechsel=s=>{const W=[];s.takte.forEach((t,i)=>G.lagen(t).forEach((p,k)=>{if(p<G.taktSchritte(t)){const c=t.c[k];if(!W.length||!gl(W.at(-1).a,c))W.push({p:i*16+p,a:c})}}));return W};
// Regel: ziel(q) = wohin wandert ein Wechsel auf Schritt q (relativ)
const regeln={heute:q=>0, 'nur 14→Eins':q=>q===14?2:0, '14,6 vor; 2,10 zurück':q=>({14:2,6:2,2:-2,10:-2}[q]||0), 'alle Achtel vor':q=>q%4===2?2:0, 'dazu 12→Eins wenn kurz':q=>({14:2,6:2,2:-2,10:-2}[q]||0),'nur 14 und 2':q=>({14:2,2:-2}[q]||0)};
const lege=(W,s,f,kurz)=>{let l=W.map(w=>({p:w.p+f(w.p%16),a:w.a,p0:w.p}));l[0]&&(l[0].p=Math.min(l[0].p,W[0].p));if(kurz)l.forEach((w,i)=>{if(w.p%16===12&&(l[i+1]?l[i+1].p:1e9)-w.p>=16+4)w.p+=4});const o=[];l.forEach((w,i)=>{const n=l[i+1];if(n&&n.p<=w.p)return;if(o.length&&gl(o.at(-1).a,w.a))return;o.push(w)});return o};
for(const [name,f] of Object.entries(regeln)){let ov=0,ges=0,tr=0,n=0,ref=0,rt=0;for(const fn of fs.readdirSync('geruest')){const s=JSON.parse(fs.readFileSync('geruest/'+fn)),r=R[s.id];if(!r||r.g<.75||s.art!==4)continue;
 const z=s.zeiten,T=p=>G.zeitBei(z,p),W0=wechsel(s);const seg=r.seg.map(([t,d,x])=>[t,t+d,x&&typeof x[0]==='number'&&x[0]<12&&Number.isInteger(x[0])?x[0]:null]);
 // Songversatz am heutigen Stand bestimmen, für alle Regeln gleich
 const rw=[];let v;for(const [a,,c] of seg){if(c!==v)rw.push([a,c]);v=c}
 const dl=[];for(const w of W0){if(!w.a||w.p%16)continue;let b=9;for(const [a,c] of rw)if(c===w.a.r&&Math.abs(T(w.p)-a)<Math.abs(b))b=T(w.p)-a;if(Math.abs(b)<.5)dl.push(b)}const m=dl.sort((a,b)=>a-b)[dl.length>>1]||0;
 const W=lege(W0,s,f,name.startsWith('dazu')),ende=T(s.takte.length*16);
 for(let i=0,k=0;i<W.length;i++){const a=T(W[i].p)-m,e=(i+1<W.length?T(W[i+1].p):ende)-m,c=W[i].a?W[i].a.r:null;for(const [x,y,q] of seg){const u=Math.min(e,y)-Math.max(a,x);if(u>0){ges+=u;if(q===c)ov+=u}}
  if(c!==null&&i){n++;const b=(z.at(-1)-z[0])/z.length;let d=9;for(const [t,q] of rw)if(q===c)d=Math.min(d,Math.abs(t-a));if(d<.2*b)tr++}}
 for(const [t,q] of rw){if(q===null)continue;ref++;const b=(z.at(-1)-z[0])/z.length;if(W.some(w=>w.a&&w.a.r===q&&Math.abs(T(w.p)-m-t)<.2*b))rt++}}
 console.log(name.padEnd(26),'Grundton stimmt',(100*ov/ges).toFixed(1)+'% der Zeit | Wechsel genau',(100*tr/n).toFixed(1)+'% von',n,'| Menschen-Wechsel getroffen',(100*rt/ref).toFixed(1)+'%')}
