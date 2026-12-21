// Stadtrennen auf einem Straßenteppich: Das Möbel hat ein normales Straßennetz ('strassen': gerade Stücke [x0, z0, x1, z1]),
// die Strecke mit teppich: '<id>' benutzt nur einen Teil davon. Überall, wo eine Straße vom Kurs abgeht, steht eine Absperrung.
// → [[x, z, dx, dz, breite]]: Mitte, Richtung der gesperrten Straße (vom Kurs weg), Breite der Sperre
export function absperrungen(z, ber) {
  const aus = {};
  for (const m of z.moebel || []) {
    if (!m.strassen) continue;
    const e = ber.find(({ s }) => s.teppich === m.id); if (!e) continue;
    const { s, r } = e, P = r.pk, halb = (s.breite || 10) / 2, sb = (m.strassenbreite || 10) / 2;
    const abst = (x, zz) => { let b = 1e9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ux = q[0] - p[0], uz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * ux + (zz - p[1]) * uz) / (ux * ux + uz * uz || 1))); b = Math.min(b, Math.hypot(p[0] + ux * t - x, p[1] + uz * t - zz)); } return b; };
    const liste = [];
    const kr = m.kreisel || [], imKreisel = (x, zz) => kr.some(([kx, kz, r]) => Math.hypot(x - kx, zz - kz) < r + sb + 0.5);
    // Kreisverkehr: Der Kurs benutzt nur einen Teil des Rings, der Rest wird an beiden Enden gesperrt
    for (const [kx, kz, r] of kr) {
      const freiBei = (g) => { const w = g * Math.PI / 180, c = Math.cos(w), sn = Math.sin(w); return [-1, 0, 1].every((q) => abst(kx + c * (r + q * sb), kz + sn * (r + q * sb)) > halb + 1.9 + 1.1); };
      for (let g = 0; g < 360; g += 2) for (const d of [1, -1]) if (freiBei(g) && !freiBei(g - 2 * d)) {
        const w = g * Math.PI / 180; liste.push([kx + Math.cos(w) * r, kz + Math.sin(w) * r, -Math.sin(w) * d, Math.cos(w) * d, 2 * sb]);
      }
    }
    for (const [x0, z0, x1, z1] of m.strassen) {
      const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L;
      // Sperre frei, wenn sie über die ganze Straßenbreite Abstand zur Bande hat
      const frei = (t) => !imKreisel(x0 + dx * t, z0 + dz * t) && [-1, -0.5, 0, 0.5, 1].every((q) => abst(x0 + dx * t - dz * q * sb, z0 + dz * t + dx * q * sb) > halb + 1.9 + 1.1);
      let von = null;
      for (let t = 0; t <= L + 0.25; t += 0.5) {
        const f = t <= L && frei(t);
        if (f && von === null) von = t;
        if (!f && von !== null) {
          const bis = t - 0.5;
          const amKurs = (t) => abst(x0 + dx * t, z0 + dz * t) < halb + 6; // am Rand des Kreisels steht die Sperre schon im Ring
          if (bis - von >= 1) {
            if (von > 0 && amKurs(von)) liste.push([x0 + dx * von, z0 + dz * von, dx, dz, 2 * sb]);
            if (bis < L - 0.5 && bis - von > 6 && amKurs(bis)) liste.push([x0 + dx * bis, z0 + dz * bis, -dx, -dz, 2 * sb]);
          }
          von = null;
        }
      }
    }
    aus[m.id] = liste.map((a) => a.map((v) => Math.round(v * 100) / 100));
  }
  return aus;
}
