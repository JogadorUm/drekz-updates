from core import *
# ---------- helpers de canal (sigla colorida) ----------
rep('''  function pintaTile(el2) {''','''  function corCanal(n) {
    let x = 0;
    for (const ch of String(n)) x = (x * 31 + ch.charCodeAt(0)) % 360;
    return "hsl(" + x + ",52%,36%)";
  }
  function siglaCanal(n) {
    const w = String(n).replace(/\\b(tv|hd|fhd|sd|canal)\\b/ig, "").trim().split(/\\s+/).filter(Boolean);
    return ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || String(n)).slice(0, 2)) || "?").toUpperCase();
  }
  function logoCanal(c, cls) {
    return h("div", { class: "lg " + (cls || ""), style: "background:" + corCanal(c.name) }, siglaCanal(c.name), c.logo ? h("img", { src: c.logo, loading: "lazy", onerror: (e) => e.target.style.display = "none" }) : null);
  }
  function pintaTile(el2) {''')
rep('''var pintaGuia = (r) => $$(".ch[data-ch]", r || document).forEach(pintaTile);''','''var pintaGuia = (r) => $$(".ch[data-ch],.avr[data-ch]", r || document).forEach(pintaTile);''')

# ---------- Grade G1 ----------
rep('''    m.append(h("h1", null, serie ? "S\\xE9ries" : "Filmes"), abasAssistir(sel));
    aguarda(m);
    const todos = (await fichas()).filter((f) => f.serie === serie), tmOn = await tmdbAtivo();
    m.innerHTML = "";
    m.append(h("h1", null, serie ? "S\\xE9ries" : "Filmes"), abasAssistir(sel));''','''    const TVL = !window.DrekzMob;
    m.append(h("h1", null, serie ? "S\\xE9ries" : "Filmes"), abasAssistir(sel));
    aguarda(m);
    const todos = (await fichas()).filter((f) => f.serie === serie), tmOn = await tmdbAtivo();
    m.innerHTML = "";
    if (!TVL) m.append(h("h1", null, serie ? "S\\xE9ries" : "Filmes"), abasAssistir(sel));''')
rep('''    m.append(h("div", { class: "chips" }, cats.map((c) => h(
      "div",
      { class: "chip f" + (c.n === cat ? " sel" : ""), style: c.n === cat && c.c ? "background:" + c.c + ";color:#0a0612" : "", onclick: () => c.n === cat ? null : re({ cat: c.n, gen: "Todos", letra: "" }) },
      c.c && c.n !== cat ? h("span", { style: "display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:10px;background:" + c.c }) : null,
      c.n
    ))));
    const grid = h("div", { class: "grid" });''','''    const P = TVL ? h("div", { class: "gl-body" }) : m, cnt = h("small", null, "");
    if (TVL) {
      const dot = { Tudo: "#8b94a8", Populares: "#8d73ff", "Mais bem avaliados": "#ffcf5c", "Em cartaz": "#ff6b79", "No ar": "#ff6b79" };
      const grp = (t, ns) => ns.length ? h("div", { class: "gl-g" }, h("div", { class: "gl-t" }, t), ns.map((c) => h(
        "div",
        { class: "gl-i f" + (c.n === cat ? " sel" : ""), onclick: () => c.n === cat ? null : re({ cat: c.n, gen: "Todos", letra: "" }) },
        h("span", { class: "gl-d", style: "background:" + (c.c || dot[c.n] || "#8b94a8") }),
        c.n
      ))) : null;
      m.append(h("div", { class: "gl" }, h("div", { class: "gl-cat" }, h("div", { class: "gl-h1" }, serie ? "S\\xE9ries" : "Filmes"), grp("Explorar", cats.filter((c) => !c.k && !PROV.includes(c))), grp("Tipos", cats.filter((c) => c.k)), grp("Plataformas", cats.filter((c) => PROV.includes(c)))), P));
      P.append(h("div", { class: "gl-h" }, h("span", null, cat === "Tudo" ? "Todos os t\\xEDtulos" : cat), cnt));
    } else m.append(h("div", { class: "chips" }, cats.map((c) => h(
      "div",
      { class: "chip f" + (c.n === cat ? " sel" : ""), style: c.n === cat && c.c ? "background:" + c.c + ";color:#0a0612" : "", onclick: () => c.n === cat ? null : re({ cat: c.n, gen: "Todos", letra: "" }) },
      c.c && c.n !== cat ? h("span", { style: "display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:10px;background:" + c.c }) : null,
      c.n
    ))));
    const grid = h("div", { class: "grid" });''')
rep('''      mais();
      if (!l.length) grid.append(h("div", { class: "vazio" }, "Nenhum t\\xEDtulo encontrado nessa sele\\xE7\\xE3o."));''','''      mais();
      cnt.textContent = l.length ? (serie ? "S\\xE9ries" : "Filmes") + " \\xB7 " + l.length.toLocaleString("pt-BR") + " t\\xEDtulos" : "";
      if (!l.length) grid.append(h("div", { class: "vazio" }, "Nenhum t\\xEDtulo encontrado nessa sele\\xE7\\xE3o."));''')
rep('''      m.append(
        h("div", { class: "chips" }, ["Todos", ...topg].map''','''      P.append(
        h("div", { class: "chips" }, ["Todos", ...topg].map''')
rep('''      l = l.slice().sort(colA);
      m.append(grid);''','''      l = l.slice().sort(colA);
      P.append(grid);''')
rep('''      if (c.tm || tmOn && c.k) m.append(h("div", { class: "chips" }''','''      if (c.tm || tmOn && c.k) P.append(h("div", { class: "chips" }''')
rep('''      m.append(grid);
      grid.append(h("div", { class: "vazio" }, "Buscando " + cat + "..."));''','''      P.append(grid);
      grid.append(h("div", { class: "vazio" }, "Buscando " + cat + "..."));''')
rep('''    focus(m.querySelector(".chip.sel"));
  }

  // src/splash.js''','''    focus(m.querySelector(TVL ? ".gl-i.sel" : ".chip.sel"));
  }

  // src/splash.js''')
css('''
/* ===== Grade com categorias na lateral (TV) ===== */
.gl{display:flex;gap:44px;align-items:flex-start}
.gl-cat{flex:none;width:310px;position:sticky;top:-40px;max-height:1040px;margin-top:-40px;padding:40px 0 20px;overflow-y:auto;scrollbar-width:none}.gl-cat::-webkit-scrollbar{display:none}
.gl-h1{font-size:34px;font-weight:700;margin:0 12px 22px}
.gl-g{margin-bottom:16px}.gl-t{font-size:16px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#7c869c;margin:4px 14px 8px}
.gl-i{display:flex;align-items:center;gap:16px;height:58px;padding:0 16px;border-radius:16px;font-size:23px;font-weight:600;color:var(--mu);cursor:pointer}
.gl-i.sel{background:#1c2540;color:var(--tx)}.gl-d{width:14px;height:14px;border-radius:50%;flex:none}
.gl-body{flex:1;min-width:0}.gl-h{display:flex;align-items:baseline;gap:20px;font-size:42px;font-weight:700;letter-spacing:-.5px;margin-bottom:20px}.gl-h small{font-size:22px;font-weight:500;color:var(--mu)}
''')

# ---------- Ao vivo A (TV) ----------
rep('''      const lista2 = cat === "Todos" ? cs : cat === "\\u2605 Favoritos" ? cs.filter((c) => favs.has(c.id)) : cs.filter((c) => c.cat === cat);
      const ult = prefs.get().ultimoCanal, ix''','''      const lista2 = cat === "Todos" ? cs : cat === "\\u2605 Favoritos" ? cs.filter((c) => favs.has(c.id)) : cs.filter((c) => c.cat === cat);
      if (!window.DrekzMob) return avTv(m, lista2, cats, cat, prefs.get().ultimoCanal);
      const ult = prefs.get().ultimoCanal, ix''')
rep('''  function chTile(c, lista2) {''','''  function avTv(m, lista2, cats, cat, ult) {
    m.innerHTML = "";
    const CH = 48, ix = Math.max(0, lista2.findIndex((c) => c.id === ult));
    let nc = 0, cur2 = null;
    const list = h("div", { class: "av-list" }), pv = h("div", { class: "av-p" }), dyn = h("div", { class: "av-dyn" });
    const star = () => $$(".avr", list).forEach((r) => {
      const f = r.querySelector(".avf");
      f && (f.style.display = favs.has(r.getAttribute("data-id")) ? "" : "none");
    });
    const bF = h("div", { class: "btn f", onclick: () => {
      if (!cur2) return;
      favs.toggle(cur2.id);
      bF.textContent = favs.has(cur2.id) ? "\\u2605 Favorito" : "\\u2606 Favoritar";
      star();
    } }, "\\u2606 Favoritar");
    const bP = h("div", { class: "btn pri f", onclick: () => cur2 && abrirLive(lista2, lista2.indexOf(cur2)) }, "\\u25B6 Assistir");
    pv.append(dyn, h("div", { class: "av-bt" }, bP, bF));
    const pinta = (c) => {
      cur2 = c;
      const a = agora(c.name), nx = proximos(c.name, 5).filter((x) => !a || x.i >= a.cur.f).slice(0, 3), cor = corCanal(c.name);
      pv.style.background = "linear-gradient(150deg," + cor + " 0%,#141a29 62%)";
      dyn.innerHTML = "";
      dyn.append(...[
        h("div", { class: "av-top" }, h("span", { class: "av-live" }, "AO VIVO"), h("span", null, "Canal " + c.num + " \\xB7 " + c.cat)),
        h("div", { class: "av-id" }, logoCanal(c, "big"), h("div", { class: "av-nm" }, c.name)),
        a ? h("div", { class: "av-pg" }, h("div", { class: "av-pt" }, a.cur.t), h("div", { class: "av-ps" }, hhmm(a.cur.i) + " \\u2013 " + hhmm(a.cur.f) + " \\xB7 faltam " + a.rest + " min"), h("div", { class: "av-bar" }, h("i", { style: "width:" + a.pct + "%" }))) : h("div", { class: "av-pg" }, h("div", { class: "av-ps" }, "Programa\\xE7\\xE3o indispon\\xEDvel no momento")),
        nx.length ? h("div", { class: "av-nx" }, h("small", null, "A SEGUIR"), nx.map((x) => h("div", null, h("b", null, hhmm(x.i)), x.t))) : null
      ].filter(Boolean));
      bF.textContent = favs.has(c.id) ? "\\u2605 Favorito" : "\\u2606 Favoritar";
    };
    const row = (c) => {
      const r = h(
        "div",
        { class: "avr f", "data-ch": c.name, "data-id": c.id, onclick: () => abrirLive(lista2, lista2.indexOf(c)) },
        h("span", { class: "avn" }, String(c.num)),
        logoCanal(c),
        h("div", { class: "avt" }, h("b", null, c.name), h("small", { class: "ag" })),
        h("span", { class: "avf", style: favs.has(c.id) ? "" : "display:none" }, "\\u2605"),
        h("i", { class: "pg" })
      );
      r.addEventListener("drekzfoco", () => pinta(c));
      pintaTile(r);
      return r;
    };
    const mais = () => {
      lista2.slice(nc, nc + CH).forEach((c) => list.append(row(c)));
      nc += CH;
    };
    while (nc < ix + CH && nc < lista2.length) mais();
    list.addEventListener("drekzfoco", (e) => {
      const k = [...list.children].indexOf(e.target);
      if (k >= nc - 12 && nc < lista2.length) mais();
    }, true);
    const chips = h("div", { class: "chips" }, cats.map((c) => h("div", { class: "chip f" + (c === cat ? " sel" : ""), onclick: () => go("tv", { cat: c }, { push: false }) }, c)));
    m.append(h("div", { class: "av" }, h("div", { class: "av-l" }, h("div", { class: "av-h" }, h("span", null, "Ao vivo"), h("small", null, lista2.length + " canais")), chips, list), pv));
    addEventListener("drekz-guia", () => {
      if (pv.isConnected && cur2) pinta(cur2);
    });
    const first = list.children[Math.min(ix, list.children.length - 1)];
    if (first) {
      focus(first);
      pinta(lista2[Math.min(ix, lista2.length - 1)]);
    } else focus(m.querySelector(".chip.sel"));
  }
  function chTile(c, lista2) {''')
css('''
/* ===== Ao vivo A (TV): lista + prévia ===== */
.lg{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex:none;width:64px;height:64px;border-radius:14px;font-size:24px;letter-spacing:.5px}
.lg img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#141a29;padding:6px}
.lg.big{width:96px;height:96px;border-radius:22px;font-size:36px}
.av{display:flex;gap:40px;align-items:flex-start}.av-l{flex:1;min-width:0}
.av-h{display:flex;align-items:baseline;gap:20px;font-size:44px;font-weight:700;margin-bottom:22px}.av-h small{font-size:22px;color:var(--mu);font-weight:500}
.av-list{display:flex;flex-direction:column;gap:10px;padding:6px 8px}
.avr{position:relative;display:flex;align-items:center;gap:20px;height:92px;padding:0 22px;border-radius:18px;background:#141a29;overflow:hidden;cursor:pointer}
.avr.on{background:#1c2540}
.avn{width:52px;text-align:right;font-size:24px;font-weight:700;color:#7c869c}
.avr .lg{width:60px;height:60px;border-radius:14px;font-size:22px}
.avt{flex:1;min-width:0}.avt b{display:block;font-size:26px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.avt small{display:block;font-size:19px;color:#a99cff;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.avt small:empty{display:none}
.avf{color:#ffcf5c;font-size:26px}.avr .pg{position:absolute;left:0;bottom:0;height:4px;background:var(--ac2)}
.av-p{flex:none;width:720px;height:820px;position:sticky;top:0;border-radius:30px;padding:36px 40px;display:flex;flex-direction:column;border:1px solid #2a3350;overflow:hidden}
.av-dyn{flex:1;display:flex;flex-direction:column;gap:22px;min-height:0}
.av-top{display:flex;align-items:center;gap:16px;font-size:21px;color:#d4daea;font-weight:500}
.av-live{display:inline-flex;align-items:center;gap:8px;background:#ff4d5e;color:#fff;font-weight:700;font-size:18px;letter-spacing:1px;padding:6px 16px;border-radius:999px}
.av-live:before{content:"";width:9px;height:9px;border-radius:50%;background:#fff}
.av-id{display:flex;align-items:center;gap:22px;margin-top:6px}.av-nm{font-size:46px;font-weight:800;letter-spacing:-1px}
.av-pt{font-size:32px;font-weight:700;line-height:1.2}.av-ps{font-size:21px;color:#d4daea;margin-top:6px}
.av-bar{height:7px;border-radius:4px;background:#ffffff33;margin-top:16px;overflow:hidden}.av-bar i{display:block;height:100%;background:var(--ac2)}
.av-nx{margin-top:10px;background:#0b0e1699;border-radius:18px;padding:18px 22px;font-size:22px;display:flex;flex-direction:column;gap:10px}
.av-nx small{font-size:15px;letter-spacing:1.6px;font-weight:700;color:#8b94a8}.av-nx b{display:inline-block;min-width:76px;color:#a99cff}
.av-bt{display:flex;gap:14px;margin-top:20px}.av-bt .btn{margin:0}
''')
