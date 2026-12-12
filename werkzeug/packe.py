# Presst eine Spielkarte: Bild vorne, Spielordner als ZIP hinten dran.
# Aufruf: python3 packe.py kartenbild.png spiel-ordner/ meinspiel.spiel.png
import zipfile,sys,os
bild,ordner,ziel=sys.argv[1:4]
open(ziel,'wb').write(open(bild,'rb').read())
z=zipfile.ZipFile(ziel,'a')
for r,ds,fs in os.walk(ordner):
  ds.sort()
  for f in sorted(fs):
    if f=='.DS_Store': continue
    p=os.path.join(r,f); a=os.path.relpath(p,ordner)
    c=zipfile.ZIP_STORED if f.endswith(('.opus','.png')) else zipfile.ZIP_DEFLATED
    z.write(p,a,compress_type=c,compresslevel=9)
z.close()
print(round(os.path.getsize(ziel)/1048576,1),'MB')
