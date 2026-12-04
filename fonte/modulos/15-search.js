  // src/search.js
  function score(q, qt, it) {
    const t = it.n;
    if (!t) return 0;
    if (t === q) return 100;
    if (t.startsWith(q)) return 90;
    if (t.includes(q)) return 75;
    const w = t.split(" ");
    let s = 0, ok = 0;
    for (const x of qt) {
      let best = 0;
      for (const y of w) {
        if (y === x) best = Math.max(best, 1);
        else if (y.startsWith(x)) best = Math.max(best, 0.85);
        else if (x.length >= 4 || y.length >= 4) {
          const d = lev(x, y), m = Math.max(x.length, y.length);
          if (d <= (m >= 8 ? 2 : 1) && d / m <= 0.34) best = Math.max(best, 0.6);
        }
      }
      if (best) {
        ok++;
        s += best;
      }
    }
    if (ok < qt.length) return 0;
    return 40 + 30 * s / qt.length;
  }
  async function buscar(texto2) {
    const q = norm(texto2);
    if (q.length < 2) return [];
    const lista2 = await fichas(), qt = q.split(" ");
    let r = lista2.map((it) => ({ it, s: score(q, qt, it) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.it);
    if (r.length < 6) {
      const ids = await tmdbBusca(texto2);
      const seen2 = new Set(r.map((x) => x.id));
      for (const x of ids) {
        const f = lista2.find((y) => y.tmdb === x.tmdb && y.serie === x.tv);
        if (f && !seen2.has(f.id)) {
          seen2.add(f.id);
          r.push(f);
        }
      }
    }
    const seen = new Set(r.map((x) => (x.serie ? "s" : "f") + x.tmdb));
    for (const it of await tmdbBuscaItens(texto2)) {
      const k = (it.serie ? "s" : "f") + it.tmdb;
      if (!seen.has(k)) {
        seen.add(k);
        r.push(it);
      }
    }
    return r.slice(0, 120);
  }
