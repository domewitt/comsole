#!/bin/sh
# Verkleinert eine Tondatei für eine Karte (braucht ffmpeg). Pfade unter stimme/ werden als Sprache kodiert, unter musik/ als Musik.
# Aufruf aus dem Spielordner: kodiere.sh musik/titel.opus ../klein
f="$1"; Z="$2"
case "$f" in
  stimme/*) a="-ac 1 -b:a 14k -application voip" ;;
  musik/*) a="-b:a 28k -application audio" ;;
  *) a="-b:a 40k -application audio" ;;
esac
ffmpeg -nostdin -loglevel error -y -i "$f" -map_metadata -1 -c:a libopus $a -vbr on "$Z/$f"
