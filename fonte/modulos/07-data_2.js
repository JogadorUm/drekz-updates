  // src/data.js
  var TMDB = "https://api.themoviedb.org/3";
  var KEY2 = "15d2ea6d0dc1d476efbca3eba2b9bbfb";
  var IMG0 = "https://image.tmdb.org/t/p/";
  var IMGFB = "https://wsrv.nl/?url=image.tmdb.org/t/p/";
  var imgT = cache.get("imgfb", 0);
  var IMG = imgT && Date.now() - imgT < 216e5 ? IMGFB : IMG0;
  function imgFix(u) {
    return u && IMG !== IMG0 && String(u).indexOf(IMG0) === 0 ? IMGFB + String(u).slice(IMG0.length) : u;
  }
  var imgSondado = false;
  function imgSonda(u) {
    if (imgSondado || IMG !== IMG0 || !u || String(u).indexOf(IMG0) !== 0) return;
    imgSondado = true;
    let fim = false;
    const im = new Image();
    const mau = () => {
      if (fim) return;
      fim = true;
      IMG = IMGFB;
      cache.set("imgfb", Date.now());
      try { errLog("imagens do TMDB nao carregam; usando rota alternativa"); } catch (e) {}
      document.querySelectorAll(".pi,.po,.dt-po,.bg,.dt-bg").forEach((e) => {
        const m = /url\(["']?([^"')]+)/.exec(e.style.backgroundImage || "");
        if (m) e.style.backgroundImage = "url('" + imgFix(m[1]) + "')";
      });
    };
    im.onload = () => { fim = true; };
    im.onerror = mau;
    setTimeout(() => { if (!fim && !im.complete) mau(); }, 8000);
    im.src = u;
  }
  var base = (k) => {
    const p = prefs.get(), v = k === "c" ? p.urlCanais : p.urlFilmes;
    if (!v || /^https:\/\/mix-(canais|filmes)\.pages\.dev\/?$/.test(v)) return k === "c" ? "https://canais-saimo.pages.dev/" : "https://filmes-saimo.pages.dev/";
    return v;
  };
  var CATS = ["TV Aberta", "Filmes e S\xE9ries", "Esportes", "Not\xEDcias", "Infantil", "Document\xE1rios", "Pluto TV", "24 Horas", "Variedades", "Mais canais"];
  var mem = {};
  var tx = {};
  var ESPELHOS = [["https://canais-saimo.pages.dev/", "https://mix-canais.pages.dev/"], ["https://filmes-saimo.pages.dev/", "https://mix-filmes.pages.dev/"]];
  var espelho = (u) => {
    for (const [a, b] of ESPELHOS) if (String(u).indexOf(a) === 0) return b + String(u).slice(a.length);
    return "";
  };
  function txt(u) {
    const e = tx[u];
    if (e && Date.now() - e.t < 18e5) return e.p;
    const ok = (t) => {
      if (typeof t !== "string" || !t.trim() || /^\s*</.test(t)) throw new Error("resposta vazia");
      return t;
    };
    const p = get(u, { timeout: 2e4 }).then(ok).catch((err) => {
      const alt = espelho(u);
      if (!alt) throw err;
      return get(alt, { timeout: 2e4 }).then(ok);
    });
    tx[u] = { t: Date.now(), p };
    p.catch(() => {
      delete tx[u];
    });
    return p;
  }
  function parseCanais(txt2) {
    const out = [];
    let c = null, v = null, n = 1;
    for (let l of txt2.split(/\r?\n/)) {
      l = l.trim();
      if (!l || l[0] === "#") continue;
      const i = l.indexOf(":");
      if (i < 0) continue;
      const k = l.slice(0, i).trim().toLowerCase(), val = l.slice(i + 1).trim();
      if (k === "canal") {
        if (c && c.variants.length) out.push(c);
        c = { id: "ch_" + n, name: val, cat: "Variedades", logo: "", variants: [] };
        n++;
        v = null;
      } else if (c) {
        if (k === "categoria") c.cat = val;
        else if (k === "logo") c.logo = val;
        else if (k === "fonte") {
          v = { url: val };
          c.variants.push(v);
        } else if (v) {
          if (k === "qualidade") v.quality = val;
          else if (k === "referer") v.referer = val;
          else if (k === "agente") v.userAgent = val;
          else if (k === "chave") v.clearKey = val;
        }
      }
    }
    if (c && c.variants.length) out.push(c);
    const o = (x) => {
      const i = CATS.indexOf(x.cat);
      return i < 0 ? CATS.length : i;
    };
    out.forEach((x, i) => x._i = i);
    out.sort((a, b) => o(a) - o(b) || a._i - b._i);
    out.forEach((x, i) => x.num = i + 1);
    return out;
  }
  function vivos(L) {
    let ch = false;
    const o = [];
    for (const c of L) {
      const v = c.variants.filter((x) => peneira([x.url]).length);
      if (!v.length) {
        ch = true;
        continue;
      }
      if (v.length === c.variants.length) o.push(c);
      else {
        ch = true;
        o.push(__spreadProps(__spreadValues({}, c), { variants: v }));
      }
    }
    return filtraCanais(ch ? o : L);
  }
  var chave = (n) => norm(n).replace(/ /g, "").replace(/(hd|fhd|sd)$/, "");
  function comExtras(L) {
    if (mem.listas && mem.listas.length) L = L.concat(mem.listas.map((c, i) => __spreadProps(__spreadValues({}, c), { num: L.length + i + 1 })));
    if (prefs.get().extras === false || !mem.extras || !mem.extras.length) return L;
    const idx = {};
    const o = L.map((c) => {
      const n2 = __spreadProps(__spreadValues({}, c), { variants: c.variants.slice() });
      idx[chave(c.name)] = n2;
      return n2;
    });
    const vis = /* @__PURE__ */ new Set();
    o.forEach((c) => c.variants.forEach((v) => vis.add(v.url)));
    let n = o.length;
    for (const e of mem.extras) {
      const v = e.variants.filter((x) => !vis.has(x.url));
      if (!v.length) continue;
      v.forEach((x) => vis.add(x.url));
      const t = idx[chave(e.name)];
      if (t) t.variants.push(...v);
      else {
        n++;
        const c = __spreadProps(__spreadValues({}, e), { id: "ex_" + chave(e.name), cat: "Mais canais", variants: v, num: n });
        idx[chave(e.name)] = c;
        o.push(c);
      }
    }
    return o;
  }
  var baseOta = () => window.__DREKZ && window.__DREKZ.base || "https://jogadorum.github.io/drekz-updates/";
  async function carregaExtras() {
    if (mem.extras) return;
    try {
      const t = await get(baseOta() + "v2/extras.txt", { timeout: 7e3 });
      const r = parseCanais(t);
      if (r.length) {
        mem.extras = r;
        cache.set("extras", r);
        return;
      }
    } catch (e) {
    }
    mem.extras = cache.get("extras", []);
  }
  async function canais(force) {
    if (mem.canais && !force) return vivos(comExtras(mem.canais));
    if (force) mem.extras = null;
    const ex = Promise.all([carregaExtras(), lista().length ? carregaListas().then((r) => {
      mem.listas = r;
    }).catch(() => {
    }) : mem.listas = []]);
    try {
      const t = await txt(base("c") + "catalogo.txt");
      const r = parseCanais(t);
      if (r.length) {
        cache.set("canais", r);
        mem.canais = r;
        await ex;
        return vivos(comExtras(r));
      }
    } catch (e) {
    }
    mem.canais = cache.get("canais", []);
    await ex;
    return vivos(comExtras(mem.canais));
  }
  function categorias(list) {
    const s = [];
    list.forEach((c) => s.includes(c.cat) || s.push(c.cat));
    return s.sort((a, b) => {
      const i = CATS.indexOf(a), j = CATS.indexOf(b);
      return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
    });
  }
  var poster = (p, w) => !p ? "" : /^https?:/.test(p) ? p : IMG + w + p;
  async function catx() {
    if (mem.catx) return mem.catx;
    return mem.catx = await catalogoExterno();
  }
  var NV_NOMES = { "14": ["terror"], "12": ["terror", "crime", "suspense", "guerra"], K: ["terror", "crime", "suspense", "guerra"] };
  var NV_IDS = { "14": [27], "12": [27, 80, 53, 10752], K: [27, 80, 53, 10752] };
  var NV_KIDS = [16, 10751, 10762];
  var NV_CERT = { K: "10", "12": "12", "14": "14", "16": "16" };
  var nvRestrito = () => nivelPerfil() !== "L";
  function liberaNomes(genres, nv) {
    if (nv === "L" || nv === "16") return true;
    const g = (genres || []).map(norm);
    if (NV_NOMES[nv].some((b) => g.some((x) => x.includes(b)))) return false;
    if (nv === "K") return g.some((x) => ["animacao", "familia", "infantil", "kids"].some((k) => x.includes(k)));
    return true;
  }
  function liberaIds(ids, ad, nv) {
    if (nv === "L") return true;
    if (ad) return false;
    if (nv === "16") return true;
    if (!ids) return nv !== "K";
    if (NV_IDS[nv].some((b) => ids.includes(b))) return false;
    if (nv === "K") return NV_KIDS.some((k) => ids.includes(k));
    return true;
  }
  var RX_ADULTO = /adulto|xxx|sexy|playboy|erot|\+ ?18|18\+|hustler|brazzers|sextreme|venus|private/i;
  var RX_KIDS = /infantil|kids|desenho|cartoon|disney|nick|gloob|baby|zoo ?moo|cartoonito|tooncast|boomerang|cultura|tv escola|discovery k|paramount k|junior|pocoyo|peppa|mundo bita|turma da/i;
  function filtraCanais(L) {
    const nv = nivelPerfil();
    if (nv === "L") return L;
    return L.filter((c) => {
      const t = (c.name || "") + " " + (c.cat || "");
      if (RX_ADULTO.test(t)) return false;
      if (nv === "K") return RX_KIDS.test(t);
      if (nv === "12") return !/terror|horror|crime|investiga/i.test(t);
      return true;
    });
  }
  var RX_PESADO = /simpsons|family guy|south park|american dad|rick and morty|rick e morty|futurama|bob.s burgers|archer|big mouth|bojack|attack on titan|shingeki|bleach|kaiju|chainsaw|jujutsu|demon slayer|kimetsu|death note|berserk|tokyo ghoul|hellsing|one punch|the chosen|os escolhidos|elfen lied|akame|gantz|devilman|dorohedoro|vinland|goblin slayer|overlord|high school of the dead|made in abyss|hunter x hunter|fullmetal|my hero|boku no hero|tokyo revengers|black clover|fire force|solo leveling|dr\.? stone|sword art|haikyu|naruto|dragon ball z|cavaleiros do zodiaco|saint seiya|mob psycho|blue lock|spy x family|cowboy bebop|neon genesis|evangelion|invincible|castlevania|arcane|harley quinn|titans|hazbin|helluva|solar opposites|paradise pd|disenchantment|the boys|love death|primal|kipo|final space|mouse guard/;
  var US_IDADE = { "TV-Y": 0, "TV-G": 0, G: 0, "TV-Y7": 7, "TV-Y7-FV": 7, PG: 10, "TV-PG": 12, "PG-13": 13, "TV-14": 14, R: 17, "TV-MA": 18, "NC-17": 18 };
  var certMem = null, certV = 0, certTimer = null;
  function certLer() {
    if (!certMem) {
      try {
        certMem = JSON.parse(localStorage.getItem(P + "cert") || "{}") || {};
      } catch (e) {
        certMem = {};
      }
    }
    return certMem;
  }
  function certSalva() {
    clearTimeout(certTimer);
    certTimer = setTimeout(() => {
      try {
        localStorage.setItem(P + "cert", JSON.stringify(certLer()));
      } catch (e) {
      }
    }, 1500);
  }
  var certChave = (id, serie) => (serie ? "s" : "m") + id;
  var certSabe = (id, serie) => certLer()[certChave(id, serie)];
  function idadeBR(c) {
    if (!c) return null;
    if (c === "L") return 0;
    const n = parseInt(c, 10);
    return isNaN(n) ? null : n;
  }
  async function certBusca(id, serie) {
    const k = certChave(id, serie), m = certLer();
    if (k in m) return m[k];
    let idade = -1;
    try {
      if (serie) {
        const j = await get("".concat(TMDB, "/tv/").concat(id, "/content_ratings?api_key=").concat(KEY2), { text: false, timeout: 8e3 });
        const r = j.results || [], br = r.find((x) => x.iso_3166_1 === "BR"), us = r.find((x) => x.iso_3166_1 === "US");
        if (br && idadeBR(br.rating) != null) idade = idadeBR(br.rating);
        else if (us && US_IDADE[us.rating] != null) idade = US_IDADE[us.rating];
      } else {
        const j = await get("".concat(TMDB, "/movie/").concat(id, "/release_dates?api_key=").concat(KEY2), { text: false, timeout: 8e3 });
        const pega = (pais) => {
          const r = (j.results || []).find((x) => x.iso_3166_1 === pais);
          const c = r && (r.release_dates || []).map((d) => d.certification).find((c2) => c2);
          return c || "";
        };
        const br = idadeBR(pega("BR")), us = US_IDADE[pega("US")];
        if (br != null) idade = br;
        else if (us != null) idade = us;
      }
    } catch (e) {
      return void 0;
    }
    m[k] = idade;
    certSalva();
    return idade;
  }
  async function certLote(lista, conc, ate) {
    const fila = lista.filter((x) => x.tmdb && certSabe(x.tmdb, x.serie) === void 0);
    if (!fila.length) return;
    let i = 0;
    const fim = Date.now() + ate;
    const trab = async () => {
      while (i < fila.length) {
        const x = fila[i++];
        await certBusca(x.tmdb, x.serie);
      }
    };
    const todos = Promise.all(Array.from({ length: conc }, trab)).then(() => {
      certV++;
    });
    await Promise.race([todos, new Promise((r) => setTimeout(r, ate))]);
  }
  var certMax = (nv) => nv === "K" ? 10 : nv === "12" ? 12 : 99;
  function certOk(x, nv) {
    if (nv !== "K" && nv !== "12") return true;
    if (RX_PESADO.test(norm(x.title || ""))) return false;
    if (!x.tmdb) return nv !== "K";
    const i = certSabe(x.tmdb, x.serie);
    if (i === void 0 || i === -1) return nv !== "K" || (x.genres || []).some((g) => /familia|infantil|kids/.test(norm(g)));
    return i <= certMax(nv);
  }
  async function certFiltra(lista) {
    const nv = nivelPerfil();
    if (nv !== "K" && nv !== "12") return lista;
    await certLote(lista, 12, 5e3);
    return lista.filter((x) => certOk(x, nv));
  }
  async function fichas() {
    const f = await fichasBruto(), nv = nivelPerfil(), bk = bloq.chave();
    if (nv === "L" || nv === "16") return bk ? f.filter((x) => !bloq.has(x.id)) : f;
    if (mem.fxsrc === f && mem.fxnv === nv && mem.fxv === certV && mem.fxb === bk) return mem.fx;
    mem.fxb = bk;
    const base0 = f.filter((x) => !bloq.has(x.id) && liberaNomes(x.genres, nv) && !(nv !== "16" && nv !== "14" && RX_PESADO.test(x.n || "")));
    if (nv === "K") await certLote(base0, 12, 4500);
    else if (nv === "12") certLote(base0.filter((x) => (x.genres || []).some((g) => norm(g).includes("animacao"))), 4, 6e4);
    mem.fxsrc = f;
    mem.fxnv = nv;
    mem.fxv = certV;
    mem.fx = base0.filter((x) => certOk(x, nv));
    mem.fxids = new Set(mem.fx.map((x) => x.id));
    return mem.fx;
  }
  async function fichasBruto() {
    if (mem.fichas) return mem.fichas;
    const out = [];
    try {
      const t = await txt(base("f") + "fichas.txt");
      for (const l of t.split(/\r?\n/)) {
        const o = l.split("	");
        if (o.length < 5) continue;
        const serie = o[0] === "s", title = o[1].trim(), L = title[0].toUpperCase();
        out.push({
          id: (serie ? "s_" : "f_") + title,
          title,
          serie,
          tmdb: parseInt(o[2]) || 0,
          poster: poster(o[3].trim(), "w342"),
          genres: o[4].split(",").map((x) => x.trim()).filter(Boolean),
          letra: /[A-Z]/.test(L) ? L : "#",
          n: norm(title)
        });
      }
    } catch (e) {
    }
    try {
      const ids = new Set(out.map((x) => x.id));
      for (const x of (await catx()).itens) if (!ids.has(x.id) && x.src) {
        ids.add(x.id);
        out.push(x);
      }
    } catch (e) {
    }
    try {
      const ids = new Set(out.map((x) => x.id));
      const add = (L) => L.forEach((x) => {
        if (!ids.has(x.id)) {
          ids.add(x.id);
          out.push(x);
        }
      });
      if (!window.__DREKZ_VOD) throw 0;
      const vp = vodListas();
      const r = await Promise.race([vp, new Promise((ok) => setTimeout(() => ok(null), 8e3))]);
      if (r) add(r);
      else vp.then((L) => {
        if (mem.fichas && mem.fichas === out) {
          add(L);
        }
      }).catch(() => {
      });
    } catch (e) {
    }
    if (out.length) {
      mem.fichas = out;
      return out;
    }
    return [];
  }
  async function destaques() {
    const r = await destaques2();
    if (!bloq.chave()) return r;
    return r.map((x) => __spreadProps(__spreadValues({}, x), { itens: x.itens.filter((i) => !bloq.has(i.id)) })).filter((x) => x.itens.length);
  }
  async function destaques2() {
    const d = await destaquesBruto(), nv = nivelPerfil();
    if (nv === "L" || nv === "16") return d;
    await fichas();
    const ids = mem.fxids || /* @__PURE__ */ new Set();
    const ok = d.map((r) => __spreadProps(__spreadValues({}, r), { itens: r.itens.filter((i) => ids.has(i.id)) })).filter((r) => r.itens.length);
    if (ok.reduce((n, r) => n + r.itens.length, 0) >= 8) return ok;
    const fx = (mem.fx || []).filter((x) => x.poster);
    const gen = (x, k) => (x.genres || []).some((g) => norm(g).includes(k));
    const por = (t, fn) => {
      const itens = fx.filter(fn).slice(0, 24);
      return itens.length >= 3 ? { titulo: t, itens } : null;
    };
    return ok.concat([
      por("Fam\u00edlia", (x) => gen(x, "familia") || gen(x, "infantil")),
      por("Filmes de anima\u00e7\u00e3o", (x) => !x.serie && gen(x, "animacao")),
      por("S\u00e9ries de anima\u00e7\u00e3o", (x) => x.serie && gen(x, "animacao")),
      por("Mais para ver", () => true)
    ].filter(Boolean));
  }
  async function destaquesBruto() {
    if (mem.dest) return mem.dest;
    try {
      const t = await txt(base("f") + "destaques.txt");
      const rails = [];
      let r = null, capa = IMG + "w342";
      for (let l of t.split(/\r?\n/)) {
        l = l.trim();
        if (!l || l[0] === "#") continue;
        if (l.startsWith("capa:")) capa = l.slice(5).trim();
        else if (l.startsWith("fila	")) {
          r = { titulo: l.slice(5).trim(), itens: [] };
          rails.push(r);
        } else if (r) {
          const f = l.split("	");
          if (f.length < 3) continue;
          const serie = f[0].trim() !== "f", title = f[1].trim(), p = (f[4] || "").trim();
          r.itens.push({
            id: (serie ? "s_" : "f_") + title,
            title,
            serie,
            letra: f[2].trim(),
            year: (f[3] || "").trim(),
            poster: p ? /^https?:/.test(p) ? p : capa + p : "",
            genres: []
          });
        }
      }
      if (rails.length) {
        cache.set("dest", rails);
        return mem.dest = rails;
      }
    } catch (e) {
    }
    return mem.dest = cache.get("dest", []);
  }
  async function bases() {
    if (mem.bases) return mem.bases;
    const b = [];
    const ts = await Promise.all(["bases.txt", "indice.txt"].map((f) => txt(base("f") + f).catch(() => "")));
    for (const t of ts) for (const l of t.split(/\r?\n/)) {
      const m = /^\s*(?:base\s*:)?\s*(\d+)\s*[\s:=]\s*(https?:\/\/\S+)/i.exec(l);
      if (m && !b[+m[1]]) b[+m[1]] = m[2].trim();
    }
    if (b.length) mem.bases = b;
    return b;
  }
  function url(s, B) {
    s = s.trim();
    if (/^https?:\/\//.test(s)) return s;
    const i = s.indexOf(":");
    if (i <= 0 || i === s.length - 1) return "";
    const n = parseInt(s.slice(0, i), 10), r = B[n];
    if (isNaN(n) || !r) return "";
    const o = s.slice(i + 1);
    return o.includes(".") ? r + o : r + o + ".mp4";
  }
  var letra = (it) => {
    const L = (it.letra || it.title[0]).toUpperCase();
    return /[A-Z]/.test(L) ? L : "#";
  };
  async function marcas2() {
    if (mem.marcas) return mem.marcas;
    const m = {};
    try {
      const t = await txt(base("f") + "marcas.txt");
      for (const l of t.split(/\r?\n/)) {
        const c = l.split("	");
        if (c.length >= 2 && c[0][0] !== "#") m[c[0].trim()] = c[1].trim().toLowerCase();
      }
    } catch (e) {
    }
    return mem.marcas = m;
  }
  var frente4k = (a, M2) => M2 ? [...a.filter((x) => M2[x.trim()] === "4k"), ...a.filter((x) => M2[x.trim()] !== "4k")] : a;
  var embedUrl = (it, s, e) => it.ponte + (it.ponte.includes("?") ? "&" : "?") + "tipo=" + (it.serie ? "serie" : "filme") + "&id=" + it.tmdb + (it.serie ? "&t=" + s + "&e=" + e : "");
  async function extDe(it) {
    if (it.ext) return it;
    const f = (await fichas()).find((x) => x.id === it.id);
    if (f && f.ext) Object.assign(it, { ext: 1, ponte: f.ponte, src: f.src, eps: f.eps, tmdb: it.tmdb || f.tmdb });
    else if (!f && it.tmdb) {
      const X = await catx();
      if (X.tmdb && X.ponte) Object.assign(it, { ext: 1, ponte: X.ponte });
    }
    return it;
  }
  async function origem(it) {
    await extDe(it);
    return it.ext ? it.src ? "Link direto (seu cat\xE1logo)" : "Drekz \xB7 sua ponte (jogadorum.github.io)" : "Saimo";
  }
  async function fontesFilme(it) {
    if (it.sources && it.sources.length) return it.sources;
    await extDe(it);
    if (it.ext) return it.sources = it.src ? [it.src] : [];
    const [B, t, M2] = await Promise.all([bases(), txt(base("f") + "filmes-" + letra(it).replace("#", "%23") + ".txt"), marcas2()]);
    for (const l of t.split(/\r?\n/)) {
      const c = l.split("	");
      if (c.length < 2) continue;
      const nm = c[0].trim();
      if (nm === it.title || nm.startsWith(it.title)) {
        const s = [];
        for (let i = 1; i < c.length; i++) {
          const f = c[i].trim(), e = f.indexOf("=");
          if (e > 0) for (const m of frente4k(f.slice(e + 1).split(","), M2)) {
            const u = url(m, B);
            u && s.push(u);
          }
        }
        return it.sources = s;
      }
    }
    return [];
  }
  async function temporadas(it) {
    if (it.seasons) return it.seasons;
    await extDe(it);
    if (it.ext) {
      let eps = it.eps || [];
      if (!eps.length && it.tmdb) {
        try {
          const j = await get("".concat(TMDB, "/tv/").concat(it.tmdb, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false });
          const ss = (j.seasons || []).filter((x) => x.season_number > 0 && x.episode_count > 0);
          ss.forEach((x) => {
            eps[x.season_number - 1] = x.episode_count;
          });
          eps = Array.from(eps, (x) => x || 0);
        } catch (e) {
        }
      }
      return it.seasons = eps.map((c, i) => ({ n: i + 1, eps: Array.from({ length: c }, (_, k2) => ({ n: k2 + 1, title: "Epis\xF3dio " + (k2 + 1), sources: it.ponte && it.tmdb ? ["embed:" + embedUrl(it, i + 1, k2 + 1)] : [] })) })).filter((s) => s.eps.length);
    }
    const L = letra(it), bp = bases();
    const idx = await txt(base("f") + "series-" + L.replace("#", "%23") + ".txt");
    let k = 0;
    for (const l of idx.split(/\r?\n/)) {
      const c = l.split("	");
      if (c.length >= 3 && c[0].trim() === it.title) {
        k = parseInt(c[2].trim(), 10) || 0;
        break;
      }
    }
    const [B, t, M2] = await Promise.all([bp, txt(base("f") + "series-" + L.replace("#", "%23") + "-" + k + ".txt"), marcas2()]);
    const map = /* @__PURE__ */ new Map();
    let on = false;
    for (const l of t.split(/\r?\n/)) {
      if (l[0] === "@") {
        if (on) break;
        on = l.slice(1).split("	")[0].trim() === it.title;
        continue;
      }
      if (!on) continue;
      const c = l.split("	");
      if (c.length < 4) continue;
      const s = parseInt(c[0]) || 1, e = parseInt(c[1]) || 1, src = frente4k(c[3].split(","), M2).map((x) => url(x, B)).filter(Boolean);
      if (!map.has(s)) map.set(s, /* @__PURE__ */ new Map());
      const m = map.get(s);
      m.has(e) ? m.get(e).sources.push(...src) : m.set(e, { n: e, title: "Epis\xF3dio " + e, sources: src });
    }
    const out = [...map].map(([s, m]) => ({ n: s, eps: [...m.values()].sort((a, b) => a.n - b.n) })).sort((a, b) => a.n - b.n);
    return it.seasons = out;
  }
  async function detalhes(it) {
    if (it._det) return it;
    it._det = 1;
    const f = (await fichas()).find((x) => x.id === it.id);
    if (f) {
      it.tmdb = f.tmdb;
      it.genres = f.genres;
      it.poster = it.poster || f.poster;
    }
    if (!it.tmdb) return it;
    try {
      const j = await get("".concat(TMDB, "/").concat(it.serie ? "tv" : "movie", "/").concat(it.tmdb, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false });
      it.sinopse = j.overview || "";
      it.nota = j.vote_average || 0;
      it.ano = (j.release_date || j.first_air_date || "").slice(0, 4);
      it.min = j.runtime || (j.episode_run_time || [])[0] || 0;
      it.nt = j.number_of_seasons || 0;
      if (j.backdrop_path) it.fundo = IMG + "w1280" + j.backdrop_path;
      if (j.poster_path && !it.poster) it.poster = IMG + "w342" + j.poster_path;
      if (j.genres && j.genres.length) it.genres = j.genres.map((g) => g.name);
    } catch (e) {
    }
    return it;
  }
  async function tmdbBusca(q) {
    try {
      const j = await get("".concat(TMDB, "/search/multi?api_key=").concat(KEY2, "&language=pt-BR&query=").concat(encodeURIComponent(q)), { text: false, timeout: 8e3 });
      return (j.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv").map((r) => ({ tmdb: r.id, tv: r.media_type === "tv" }));
    } catch (e) {
      return [];
    }
  }
  var epgFor = () => null;
  var canaisSync = () => vivos(mem.canais || []);
  var destaquesSync = () => {
    const d = mem.dest || [], nv = nivelPerfil();
    if (nv === "L" || nv === "16") return d;
    const ids = mem.fxids;
    if (!ids) return [];
    return d.map((r) => __spreadProps(__spreadValues({}, r), { itens: r.itens.filter((i) => ids.has(i.id)) })).filter((r) => r.itens.length);
  };
  function recarregar() {
    for (const k in mem) delete mem[k];
  }
  var PROV = [
    { n: "Netflix", id: "8", c: "#e50914" },
    { n: "Prime Video", id: "119|9", c: "#00a8e1" },
    { n: "Disney+", id: "337", c: "#2b59ff" },
    { n: "Max", id: "1899|384", c: "#FF6B4A" },
    { n: "Paramount+", id: "531", c: "#1e7bff" },
    { n: "Apple TV+", id: "350|2", c: "#9aa3b8" },
    { n: "Globoplay", id: "307", c: "#ff5a1f" },
    { n: "Crunchyroll", id: "283", c: "#f47521" }
  ];
  async function porTipo(chave2, serie) {
    const [ds, f] = await Promise.all([destaques(), fichas()]), by = new Map(f.map((x) => [x.id, x])), seen = /* @__PURE__ */ new Set(), out = [];
    ds.filter((r) => norm(r.titulo).includes(chave2)).forEach((r) => r.itens.forEach((it) => {
      if (it.serie !== serie || seen.has(it.id)) return;
      seen.add(it.id);
      out.push(by.get(it.id) || it);
    }));
    f.forEach((x) => {
      if (x.serie === serie && !seen.has(x.id) && x.genres.some((g) => norm(g).includes(chave2))) {
        seen.add(x.id);
        out.push(x);
      }
    });
    return out;
  }
  async function porProvedor(p, serie) {
    const K4 = "prov_" + p.id + (serie ? "t" : "m"), c = cache.get(K4, null);
    let ids;
    if (c && Date.now() - c.t < 432e5) ids = c.ids;
    else {
      const ty = serie ? "tv" : "movie", get1 = async (pg) => {
        try {
          const j = await get("".concat(TMDB, "/discover/").concat(ty, "?api_key=").concat(KEY2, "&language=pt-BR&watch_region=BR&with_watch_providers=").concat(encodeURIComponent(p.id), "&with_watch_monetization_types=flatrate&sort_by=popularity.desc&page=").concat(pg), { text: false, timeout: 1e4 });
          return (j.results || []).map((x) => x.id);
        } catch (e) {
          return [];
        }
      };
      ids = (await Promise.all([1, 2, 3, 4, 5, 6].map(get1))).flat();
      if (ids.length) cache.set(K4, { t: Date.now(), ids });
    }
    const pos = new Map(ids.map((id, i) => [id, i])), f = await fichas();
    return f.filter((x) => x.serie === serie && x.tmdb && pos.has(x.tmdb)).sort((a, b) => pos.get(a.tmdb) - pos.get(b.tmdb));
  }
  async function elenco(it) {
    if (!it || !it.tmdb) return [];
    try {
      const j = await get("".concat(TMDB, "/").concat(it.serie ? "tv" : "movie", "/").concat(it.tmdb, "/credits?api_key=").concat(KEY2, "&language=pt-BR"), { text: false, timeout: 9e3 });
      return (j.cast || []).slice(0, 12).map((c) => ({ name: c.name, char: c.character || "", foto: c.profile_path ? IMG + "w185" + c.profile_path : "" }));
    } catch (e) {
      return [];
    }
  }
  async function maisComo(it) {
    if (!it || !it.tmdb) return [];
    try {
      const ty = it.serie ? "tv" : "movie";
      let r = [];
      for (const ep of ["recommendations", "similar"]) {
        const j = await get("".concat(TMDB, "/").concat(ty, "/").concat(it.tmdb, "/").concat(ep, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false, timeout: 9e3 });
        r = (j.results || []).filter((x) => x.poster_path).map((x) => ({ tmdb: x.id, title: x.title || x.name, poster: x.poster_path, serie: !!it.serie }));
        if (r.length >= 6) break;
      }
      return (await tmItens(r)).filter((x) => x.id !== it.id).slice(0, 16);
    } catch (e) {
      return [];
    }
  }
  var tpm = {};
  function temporadaInfo(it, n) {
    if (!it || !it.tmdb) return Promise.resolve({});
    const k = it.tmdb + ":" + n;
    return tpm[k] || (tpm[k] = get("".concat(TMDB, "/tv/").concat(it.tmdb, "/season/").concat(n, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false, timeout: 12e3 }).then((j) => {
      const o = {};
      (j.episodes || []).forEach((e) => {
        o[e.episode_number] = { name: e.name || "", still: e.still_path ? IMG + "w300" + e.still_path : "", min: e.runtime || 0 };
      });
      return o;
    }).catch(() => {
      delete tpm[k];
      return {};
    }));
  }
  var GM = {
    m: { "A\xE7\xE3o": 28, "Aventura": 12, "Anima\xE7\xE3o": 16, "Com\xE9dia": 35, "Crime": 80, "Document\xE1rio": 99, "Drama": 18, "Fam\xEDlia": 10751, "Fantasia": 14, "Terror": 27, "Romance": 10749, "Fic\xE7\xE3o cient\xEDfica": 878, "Suspense": 53 },
    t: { "A\xE7\xE3o e Aventura": 10759, "Anima\xE7\xE3o": 16, "Com\xE9dia": 35, "Crime": 80, "Document\xE1rio": 99, "Drama": 18, "Fam\xEDlia": 10751, "Mist\xE9rio": 9648, "Sci-Fi e Fantasia": 10765, "Reality": 10764 }
  };
  var GAN = {
    m: { "A\xE7\xE3o": 28, "Aventura": 12, "Com\xE9dia": 35, "Drama": 18, "Fantasia": 14, "Fic\xE7\xE3o cient\xEDfica": 878, "Romance": 10749, "Terror": 27 },
    t: { "A\xE7\xE3o e Aventura": 10759, "Com\xE9dia": 35, "Drama": 18, "Sci-Fi e Fantasia": 10765, "Mist\xE9rio": 9648, "Crime": 80 }
  };
  var GDO = { m: { "Com\xE9dia": 35, "Romance": 10749, "Mist\xE9rio": 9648, "A\xE7\xE3o": 28 }, t: { "Com\xE9dia": 35, "Crime": 80, "Mist\xE9rio": 9648, "Sci-Fi e Fantasia": 10765, "A\xE7\xE3o e Aventura": 10759, "Fam\xEDlia": 10751 } };
  var gmapa = (tm, serie) => (tm === "anime" ? GAN : tm === "dorama" ? GDO : GM)[serie ? "t" : "m"];
  var TMGEN = (serie, tm) => Object.keys(gmapa(tm, serie));
  async function tmdbAtivo() {
    const X = await catx();
    return !!(X.tmdb && X.ponte);
  }
  function idsDe(j) {
    const a = Array.isArray(j) ? j : j && (j.data || j.results || j.ids || j.items) || [];
    return a.map((x) => x && typeof x === "object" ? x.tmdb_id || x.tmdb || x.id : x).map(Number).filter((n) => n > 0);
  }
  async function disponiveis() {
    if (mem.disp) return mem.disp;
    const X = await catx(), o = { f: null, s: null, ef: "", es: "" };
    await Promise.all([["f", X.apiF], ["s", X.apiS]].map(async ([k, u]) => {
      if (!u) return;
      const K4 = "disp_" + k, c = cache.get(K4, null);
      let a = null;
      if (c && Date.now() - c.t < 432e5) a = c.s.split(",").map(Number);
      else {
        try {
          a = idsDe(await get(u, { text: false, timeout: 25e3 }));
          if (a.length) cache.set(K4, { t: Date.now(), s: a.join(",") });
        } catch (e) {
          a = c ? c.s.split(",").map(Number) : null;
          o["e" + k] = c ? "" : "n\xE3o carregou";
        }
      }
      if (a && a.length) o[k] = new Set(a);
    }));
    return mem.disp = o;
  }
  async function tmItens(l) {
    const X = await catx(), f = await fichas(), DP = await disponiveis(), by = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Set(), out = [];
    f.forEach((x) => {
      if (!x.ext && x.tmdb) by.set((x.serie ? "s" : "f") + x.tmdb, x);
    });
    for (const r of l) {
      const k = (r.serie ? "s" : "f") + r.tmdb;
      if (seen.has(k) || !r.title || bloq.has((r.serie ? "s_" : "f_") + r.title)) continue;
      if (!by.has(k) && !liberaIds(r.g, r.ad, nivelPerfil())) continue;
      const SS = r.serie ? DP.s : DP.f;
      if (!by.has(k) && SS && !SS.has(r.tmdb)) continue;
      seen.add(k);
      out.push(by.get(k) || {
        id: (r.serie ? "s_" : "f_") + r.title,
        title: r.title,
        serie: !!r.serie,
        tmdb: r.tmdb,
        poster: r.poster ? IMG + "w342" + r.poster : "",
        genres: [],
        letra: /[A-Z]/.test(r.title[0].toUpperCase()) ? r.title[0].toUpperCase() : "#",
        n: norm(r.title),
        ext: 1,
        ponte: X.ponte
      });
    }
    return out;
  }
  var tmCache = async (K4, mk) => {
    K4 = K4 + "_" + nivelPerfil();
    const c = cache.get(K4, null);
    if (c && Date.now() - c.t < 432e5) return c.l;
    const l = await mk();
    if (l && l.length) cache.set(K4, { t: Date.now(), l });
    return l || [];
  };
  var tmPaginas = async (ep, serie, n) => {
    const sep = ep.includes("?") ? "&" : "?";
    const nv = nivelPerfil();
    let xr = "&include_adult=false";
    if (nv !== "L") {
      if (/^discover\/movie/.test(ep) && !/certification/.test(ep)) xr += "&certification_country=BR&certification.lte=" + NV_CERT[nv];
      const bl = NV_IDS[nv];
      if (bl && /^discover\//.test(ep) && !/without_genres/.test(ep)) xr += "&without_genres=" + bl.join(",");
    }
    const g1 = async (pg) => {
      try {
        const j = await get("".concat(TMDB, "/").concat(ep).concat(sep, "api_key=").concat(KEY2, "&language=pt-BR&page=").concat(pg).concat(xr), { text: false, timeout: 1e4 });
        return certFiltra((j.results || []).filter((r) => r.poster_path).map((r) => ({ tmdb: r.id, title: r.title || r.name, poster: r.poster_path, serie, g: r.genre_ids, ad: r.adult })));
      } catch (e) {
        return [];
      }
    };
    return (await Promise.all(Array.from({ length: n }, (_, i) => i + 1).map(g1))).flat();
  };
  async function tmdbLista(tm, serie, gen) {
    if (!await tmdbAtivo()) return [];
    const ty = serie ? "tv" : "movie", gid = gen && gen !== "Todos" ? gmapa(tm, serie)[gen] : 0, DP = await disponiveis(), NP = ((serie ? DP.s : DP.f) ? 6 : 3) + (tm === "anime" || tm === "dorama" ? 2 : 0);
    const K4 = "tm_" + tm + "_" + ty + "_" + (gid || 0) + "_" + NP;
    const l = await tmCache(K4, async () => {
      if (tm === "anime") {
        const g = [16, gid].filter(Boolean).join(",");
        const [a, b] = await Promise.all([
          tmPaginas("discover/".concat(ty, "?with_genres=").concat(g, "&with_origin_country=").concat(encodeURIComponent("JP|CN|KR|TW|HK|TH"), "&sort_by=popularity.desc"), serie, NP),
          gid ? [] : tmPaginas("discover/".concat(ty, "?watch_region=BR&with_watch_providers=283&with_watch_monetization_types=flatrate&sort_by=popularity.desc"), serie, 3)
        ]);
        return [...a, ...b];
      }
      if (tm === "kids") {
        const q = serie ? "with_genres=" + (gid || "10762|10751") : "with_genres=" + (gid || "16|10751") + "&certification_country=BR&certification.lte=12";
        return tmPaginas("discover/".concat(ty, "?").concat(q, "&without_genres=").concat(gid === 27 ? "0" : "27,53,80", "&sort_by=popularity.desc"), serie, NP);
      }
      if (tm === "dorama") return tmPaginas("discover/".concat(ty, "?with_origin_country=").concat(encodeURIComponent("KR|JP|CN|TW|TH"), "&with_genres=").concat(gid || 18, "&without_genres=16&sort_by=popularity.desc"), serie, NP);
      const ep = gid ? "discover/".concat(ty, "?with_genres=").concat(gid, "&sort_by=").concat(tm === "top" ? "vote_average.desc&vote_count.gte=500" : "popularity.desc") : { popular: ty + "/popular", top: ty + "/top_rated", now: serie ? "tv/on_the_air" : "movie/now_playing" }[tm];
      return tmPaginas(ep, serie, NP);
    });
    return tmItens(l);
  }
  async function tmdbProv(p, serie) {
    if (!await tmdbAtivo()) return [];
    const ty = serie ? "tv" : "movie", DP = await disponiveis(), NP = (serie ? DP.s : DP.f) ? 6 : 3;
    const l = await tmCache("tp_" + p.id + "_" + ty + "_" + NP, () => tmPaginas("discover/".concat(ty, "?watch_region=BR&with_watch_providers=").concat(encodeURIComponent(p.id), "&with_watch_monetization_types=flatrate&sort_by=popularity.desc"), serie, NP));
    return tmItens(l);
  }
  async function tipoTM(chave2, serie, gen) {
    const [a, b] = await Promise.all([porTipo(chave2, serie), tmdbLista(chave2, serie, gen)]), seen = new Set(b.map((x) => x.tmdb).filter(Boolean));
    const extra = a.filter((x) => !x.tmdb || !seen.has(x.tmdb)).filter((x) => !gen || gen === "Todos" || (x.genres || []).some((g) => norm(g).includes(norm(gen))));
    return [...b, ...extra];
  }
  async function tmdbBuscaItens(q) {
    if (!await tmdbAtivo()) return [];
    try {
      const j = await get("".concat(TMDB, "/search/multi?api_key=").concat(KEY2, "&language=pt-BR&query=").concat(encodeURIComponent(q)), { text: false, timeout: 8e3 });
      return tmItens(await certFiltra((j.results || []).filter((r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path).map((r) => ({ tmdb: r.id, title: r.title || r.name, poster: r.poster_path, serie: r.media_type === "tv", g: r.genre_ids, ad: r.adult }))));
    } catch (e) {
      return [];
    }
  }
