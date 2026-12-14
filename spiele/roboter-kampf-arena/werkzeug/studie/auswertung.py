# Auswertung der Studie: python3 auswertung.py <ergebnisordner>
import json,glob,sys,collections
d=sys.argv[1]
Z=[json.loads(l) for f in glob.glob(d+'/*.jsonl') for l in open(f) if l.startswith('{')]
by=collections.defaultdict(list)
for z in Z: by[z['reihe']].append(z)
def mw(x): return sum(x)/len(x) if x else 0
print('Kämpfe gesamt',len(Z),'Fehler',sum('fehler' in z for z in Z))
# ---- Waffen
W=by['waffen']
if W:
    typen=sorted({z['a'] for z in W}|{z['b'] for z in W})
    print('\n== Waffen: Siegquote gegen alle anderen (gleiche Stufe, gleicher Unterbau) ==')
    print('Waffe'.ljust(10),*[f'St {s}'.rjust(7) for s in (1,3,5)],'gesamt'.rjust(8),'Dauer'.rjust(7),'K.o.%'.rjust(6))
    ges={}
    for t in typen:
        zeile=[];alle=[]
        for st in (1,3,5):
            x=[z['sieg'] if z['a']==t else 1-z['sieg'] for z in W if z['st']==st and t in (z['a'],z['b'])]
            zeile.append(mw(x));alle+=x
        mine=[z for z in W if t in (z['a'],z['b'])]
        ges[t]=mw(alle)
        print(t.ljust(10),*[f'{v*100:6.0f}%' for v in zeile],f'{mw(alle)*100:7.0f}%',f'{mw([z["zeit"] for z in mine]):6.0f}s',f'{mw([z["ko"] for z in mine])*100:5.0f}%')
    print('Spanne gesamt:',f'{min(ges.values())*100:.0f}% bis {max(ges.values())*100:.0f}%')
    for st in (1,3,5):
        print(f'\nStufe {st}: Zeile schlägt Spalte (Siegquote %)')
        print(' '.ljust(10),*[t[:6].rjust(7) for t in typen])
        for a in typen:
            r=[]
            for b in typen:
                if a==b: r.append('   –   ');continue
                x=[z['sieg'] if z['a']==a else 1-z['sieg'] for z in W if z['st']==st and {z['a'],z['b']}=={a,b}]
                r.append(f'{mw(x)*100:6.0f} ')
            print(a.ljust(10),*r)
    print('\nKampfdauer je Stufe:',{st:round(mw([z['zeit'] for z in W if z['st']==st])) for st in (1,3,5)},' Anteil K.o.:',{st:round(mw([z['ko'] for z in W if z['st']==st])*100) for st in (1,3,5)})
# ---- Crusher
C=by['crusher']
if C:
    print('\n== Crusher gegen Vertikalspinner/Trommel/Axt gleicher Stufe ==')
    for rad in ('standard','kraft2'):
        print(rad.ljust(9),*[f'St{st}: {mw([z["sieg"] for z in C if z["st"]==st and z["rad"]==rad])*100:3.0f}% (Schaden {mw([z["sa"] for z in C if z["st"]==st and z["rad"]==rad]):.0f}:{mw([z["sb"] for z in C if z["st"]==st and z["rad"]==rad]):.0f})' for st in (1,2,3,4,5)])
# ---- Teile
T=by['teile']
if T:
    print('\n== Bauteile: Wirkung gegenüber dem Basis-Bot ==')
    basis=mw([z['sieg'] for z in T if z['name']=='Basis']); bd=mw([z['diff'] for z in T if z['name']=='Basis'])
    print(f'Basis: {basis*100:.0f}% Siege, Unterschied {bd:+.2f}')
    rows=[]
    for n in sorted({z['name'] for z in T}):
        x=[z for z in T if z['name']==n]
        rows.append((mw([z['sieg'] for z in x])-basis, mw([z['diff'] for z in x])-bd, x[0]['de'], n))
    for ds,dd,de,n in sorted(rows,reverse=True):
        eff='' if de==0 else f'{ds*100/de:+.1f} %-Pkt je Energie'
        print(f'{n.ljust(28)} Energie {de:+3d}  Siege {ds*100:+4.0f} %-Pkt  Zustand {dd:+.2f}  {eff}')
# ---- Leiter
L=by['leiter']
if L:
    print('\n== Leiter: Stufe n gegen Stufe n+d (Siegquote der NIEDRIGEREN Stufe) ==')
    for dd in (3,6,10):
        x=[z for z in L if z['d']==dd]
        print(f'd={dd:2d}: gesamt {mw([z["sieg"] for z in x])*100:3.0f}%  |', ' '.join(f'{n}:{mw([z["sieg"] for z in x if z["n"]==n])*100:.0f}' for n in sorted({z['n'] for z in x})))
    print('Kampfdauer Leiter:',round(mw([z['zeit'] for z in L])),'s  K.o.-Anteil',round(mw([z['ko'] for z in L])*100),'%')
    # Siegquote nach Waffe in der Leiter (bereinigt nicht um Stufe)
    ww=collections.defaultdict(list)
    for z in L:
        ww[''.join(c for c in z['wa'] if not c.isdigit())].append(z['sieg']); ww[''.join(c for c in z['wb'] if not c.isdigit())].append(1-z['sieg'])
    print('Leiter-Bots nach Waffe (Siegquote, n):',{k:(round(mw(v)*100),len(v)) for k,v in sorted(ww.items())})
# ---- Prüfstand
P=by['pruefstand']
if P:
    print('\n== Prüfstand: Waffe gegen wehrlosen Sandsack (60 s) – Schaden je Sekunde / Zeit bis K.o. ==')
    typen=sorted({z['t'] for z in P})
    for rad in ('standard','kraft2'):
        print(f'-- Antrieb {rad}')
        print('Waffe'.ljust(10),*[f'Stufe {s}'.center(26) for s in (1,3,5)])
        for t in typen:
            r=[]
            for st in (1,3,5):
                x=[z for z in P if z['t']==t and z['st']==st and z['rad']==rad]
                dps=mw([z['sa']/max(z['zeit'],1) for z in x]); ko=mw([z['ko'] for z in x]); zt=mw([z['zeit'] for z in x])
                r.append(f'{dps:5.1f}/s  {zt:4.0f}s  K.o.{ko*100:4.0f}%'.center(26))
            print(t.ljust(10),*r)

# ---- Spieler-Ersatz
S=by['spieler']
if S:
    print('\n== Spieler-Ersatz (Meister-Pilot, Auto-Attack) gegen den Leiter-Gegner der Stufe n ==')
    typen=sorted({z['t'] for z in S}); stufen=sorted({z['n'] for z in S})
    print('Waffe'.ljust(10),*[f'Stufe {n}'.center(24) for n in stufen],'gesamt')
    for t in typen:
        r=[]
        for n in stufen:
            x=[z for z in S if z['t']==t and z['n']==n]
            r.append(f'{mw([z["sieg"] for z in x])*100:3.0f}% {mw([z["zeit"] for z in x]):3.0f}s heil {mw([z["ia"] for z in x])*100:3.0f}%'.center(24))
        x=[z for z in S if z['t']==t]
        print(t.ljust(10),*r,f'{mw([z["sieg"] for z in x])*100:3.0f}%', f'Griff {mw([z["gz"] for z in x]):.0f}s/{mw([z["gn"] for z in x]):.1f}x' if t=='crusher' else '')
    print('Energie Spieler/Gegner je Stufe:',{n:(round(mw([z['ea'] for z in S if z['n']==n])),round(mw([z['eb'] for z in S if z['n']==n]))) for n in stufen})

# ---- Synergie-Bot am Sandsack
X=by['pruefmax']
if X:
    print('\n== Prüfstand mit Synergie-Bot (breit, Allrad Brushless Pro, Magnete II, Werksfahrwerk), Waffe Stufe V ==')
    for t in sorted({z['t'] for z in X}):
        x=[z for z in X if z['t']==t]
        print(t.ljust(10), 'Schadensfaktor', x[0].get('faktor'), ' Schaden/s', [round(z['sa']/max(z['zeit'],1),1) for z in x], ' K.o. nach', [z['zeit'] for z in x])
