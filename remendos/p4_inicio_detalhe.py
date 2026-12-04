from core import *
# ---------- dados: duração, elenco, parecidos ----------
rep('''      it.ano = (j.release_date || j.first_air_date || "").slice(0, 4);''','''      it.ano = (j.release_date || j.first_air_date || "").slice(0, 4);
      it.min = j.runtime || (j.episode_run_time || [])[0] || 0;
      it.nt = j.number_of_seasons || 0;''')
rep('''  var tpm = {};
  function temporadaInfo(it, n) {''','''  async function elenco(it) {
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
  function temporadaInfo(it, n) {''')

# ---------- Início H1 ----------
rep('''  var TELAS = {
    async inicio(m) {''','''  var fmtMin = (n) => n >= 60 ? Math.floor(n / 60) + "h" + (n % 60 ? String(n % 60).padStart(2, "0") : "") : n + " min";
  async function inicioTv(m) {
    const rec = progress.recentes();
    const fv = favs.all(), cs = await canais(), ds = await destaques();
    m.innerHTML = "";
    let it = null, rotulo = "EM ALTA", pr = null;
    if (rec.length) {
      const r = rec[0];
      it = { id: r.id, title: r.title, poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb };
      pr = progress.get(r.id);
      rotulo = "CONTINUAR ASSISTINDO";
    } else if (ds.length && ds[0].itens.length) it = ds[0].itens[0];
    if (it) {
      const bg = h("div", { class: "hr-bg" }), tt = h("div", { class: "hr-t" }, it.title), mt = h("div", { class: "hr-m" }), sn = h("div", { class: "hr-s" });
      const resta = pr && pr.d ? Math.max(1, Math.round((pr.d - pr.t) / 60)) : 0;
      mt.textContent = (it.serie && rec.length && rec[0].s ? "T" + rec[0].s + " \\xB7 E" + rec[0].e : it.serie ? "S\\xE9rie" : "Filme") + (resta ? "  \\xB7  restam " + resta + " min" : "");
      const hero = h(
        "div",
        { class: "hr" },
        bg,
        h("div", { class: "hr-sh" }),
        h(
          "div",
          { class: "hr-c" },
          h("div", { class: "hr-k" }, rotulo),
          tt,
          mt,
          sn,
          pr && pr.d ? h("div", { class: "hr-pg" }, h("i", { style: "width:" + Math.round(pr.t / pr.d * 100) + "%" })) : null,
          h("div", { class: "hr-b" }, h("div", { class: "btn pri f", "data-first": 1, onclick: () => abre(it) }, rec.length ? "\\u25B6 Continuar" : "\\u25B6 Assistir"), h("div", { class: "btn f", onclick: () => abre(it) }, "Detalhes"))
        )
      );
      m.append(hero);
      detalhes(it).then(() => {
        if (!hero.isConnected) return;
        if (it.fundo) bg.style.backgroundImage = "url('" + it.fundo + "')";
        sn.textContent = it.sinopse || "";
        if (it.ano) mt.textContent = [it.ano, mt.textContent].join("  \\xB7  ");
      }).catch(() => {
      });
    }
    const vivo = fv.length ? cs.filter((c) => fv.includes(c.id)).concat(cs.filter((c) => !fv.includes(c.id))) : cs;
    if (vivo.length) {
      const l = vivo.slice(0, 14);
      m.append(h("div", null, h("h2", null, "Ao vivo agora"), h("div", { class: "rail" }, l.map((c) => chTile(c, vivo)))));
    }
    if (rec.length > 1) m.append(rail("Continuar assistindo", rec.slice(1).map((r) => ({ id: r.id, title: r.title + (r.serie && r.s ? " \\xB7 T" + r.s + "E" + r.e : ""), poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb })), (x) => abre(__spreadProps(__spreadValues({}, x), { title: x.title.replace(/ · T\\d+E\\d+$/, "") })), (x) => {
      const p = progress.get(x.id);
      return p && p.d ? p.t / p.d : null;
    }));
    ds.forEach((r) => m.append(rail(r.titulo, r.itens, abre)));
    if (!ds.length && !rec.length && !vivo.length) m.append(h("div", { class: "vazio" }, "N\\xE3o consegui carregar os destaques. Confira a internet e abra Ajustes."));
    focusFirst(m);
  }
  var TELAS = {
    async inicio(m) {
      if (!window.DrekzMob) return inicioTv(m);''')

# ---------- Detalhe D1 / D2 ----------
rep('''    async detalhe(m, it) {
      const pr = progress.get(it.id);''','''    async detalhe(m, it) {
      if (!window.DrekzMob) return detTv(m, it);
      const pr = progress.get(it.id);''')
rep('''  function chTile(c, lista2) {''','''  async function detTv(m, it) {
    const pr = progress.get(it.id);
    const bg = h("div", { class: "dt-bg", style: it.fundo ? "background-image:url('" + it.fundo + "')" : "" });
    const po = h("div", { class: "dt-po", style: it.poster ? "background-image:url('" + it.poster + "')" : "" });
    const gen = h("div", { class: "dt-g" }), meta = h("div", { class: "dt-m" }), sin = h("p", { class: "dt-s" }, it.sinopse || "");
    const orEl = h("div", { class: "dt-o" }, "");
    origem(it).then((o) => {
      orEl.textContent = "Fonte: " + o;
    }).catch(() => {
    });
    const btns = h("div", { class: "dt-b" });
    const hero = h("div", { class: "dt-hero" }, bg, h("div", { class: "dt-sh" }), h("div", { class: "dt-x" }, gen, h("h1", null, it.title), meta, sin, btns, orEl), po);
    const secEp = h("div", { class: "dt-sec" }), secCast = h("div", { class: "dt-sec" }), secMais = h("div", { class: "dt-sec" });
    m.append(h("div", { class: "dt" }, hero, secEp, secCast, secMais));
    const pinta0 = () => {
      meta.textContent = [it.nota ? "\\u2605 " + it.nota.toFixed(1) : "", it.ano, it.serie ? it.nt ? it.nt + (it.nt > 1 ? " temporadas" : " temporada") : "S\\xE9rie" : it.min ? fmtMin(it.min) : ""].filter(Boolean).join("   \\xB7   ");
      gen.innerHTML = "";
      (it.genres || []).slice(0, 4).forEach((g) => gen.append(h("span", null, g)));
    };
    pinta0();
    detalhes(it).then(() => {
      if (!hero.isConnected) return;
      pinta0();
      sin.textContent = it.sinopse || "";
      if (it.fundo) bg.style.backgroundImage = "url('" + it.fundo + "')";
      if (it.poster && !po.style.backgroundImage) po.style.backgroundImage = "url('" + it.poster + "')";
    }).catch(() => {
    });
    const fav = h("div", { class: "btn f", onclick: () => {
      const on = favs.toggle(it.id);
      fav.textContent = on ? "\\u2605 Na minha lista" : "\\u2606 Favoritar";
    } }, favs.has(it.id) ? "\\u2605 Na minha lista" : "\\u2606 Favoritar");
    if (!it.serie) {
      fontesFilme(it).catch(() => {
      });
      btns.append(h("div", { class: "btn pri f", "data-first": 1, onclick: async () => {
        try {
          const s = await fontesFilme(it);
          if (!s.length) return toast("Esse filme ainda n\\xE3o tem fonte.");
          abrirVod(it, { srcs: s, titulo: it.title, start: pr && !pr.done ? pr.t : 0 });
        } catch (e) {
          toast("N\\xE3o consegui carregar as fontes: " + e.message);
        }
      } }, pr && pr.t > 30 && !pr.done ? "\\u25B6 Continuar" : "\\u25B6 Assistir"), fav);
    } else {
      btns.append(h("div", { class: "btn pri f", "data-first": 1, onclick: () => toast("Carregando epis\\xF3dios...") }, "\\u25B6 Assistir"), fav);
      secEp.append(h("div", { class: "vazio" }, "Carregando epis\\xF3dios..."));
      temporadas(it).then((ss) => {
        if (!secEp.isConnected) return;
        secEp.innerHTML = "";
        if (!ss.length) return secEp.append(h("div", { class: "vazio" }, "Sem epis\\xF3dios dispon\\xEDveis."));
        let sel = pr && pr.s && ss.find((x) => x.n === pr.s) ? pr.s : ss[0].n;
        const play = (se, ep) => {
          const p = progress.get(it.id), ini = p && p.s === se.n && p.e === ep.n ? p.t : 0;
          if (!ep.sources.length) return toast("Epis\\xF3dio sem fonte.");
          abrirVod(it, { srcs: ep.sources, titulo: it.title + " \\xB7 T" + se.n + " E" + ep.n, start: ini, s: se.n, e: ep.n, seasons: ss });
        };
        const cont = pr && pr.s ? ss.find((x) => x.n === pr.s) : null, epc = cont && cont.eps.find((x) => x.n === pr.e);
        const b1 = btns.querySelector(".pri");
        b1.textContent = epc ? "\\u25B6 Continuar T" + pr.s + " \\xB7 E" + pr.e : "\\u25B6 Assistir";
        b1.onclick = null;
        b1.replaceWith(b1.cloneNode(true));
        const b2 = btns.querySelector(".pri");
        b2.addEventListener("click", () => epc ? play(cont, epc) : play(ss[0], ss[0].eps[0]));
        const pinta = () => {
          secEp.innerHTML = "";
          secEp.append(h("h2", null, "Epis\\xF3dios"), h("div", { class: "chips" }, ss.map((s) => h("div", { class: "chip f" + (s.n === sel ? " sel" : ""), onclick: () => {
            sel = s.n;
            pinta();
            focus(secEp.querySelector(".chip.sel"));
          } }, "Temporada " + s.n))));
          const se = ss.find((s) => s.n === sel), pp = progress.get(it.id), box = h("div", { class: "dt-eps" });
          const cards = se.eps.map((ep) => {
            const cur2 = pp && pp.s === se.n && pp.e === ep.n;
            const c = h(
              "div",
              { class: "epc f" + (pp && pp.s === se.n && pp.e > ep.n ? " vis" : ""), onclick: () => play(se, ep) },
              h("div", { class: "ept" }, cur2 && pp.d ? h("i", { class: "epb", style: "width:" + Math.round(pp.t / pp.d * 100) + "%" }) : null),
              h("div", { class: "epx" }, h("small", null, "EPIS\\xD3DIO " + ep.n), h("b", null, ep.title), h("small", { class: "epm" }, ""))
            );
            return c;
          });
          cards.forEach((c) => box.append(c));
          secEp.append(box);
          temporadaInfo(it, se.n).then((info) => {
            if (!box.isConnected) return;
            se.eps.forEach((ep, i) => {
              const d = info[ep.n];
              if (!d) return;
              const c = cards[i];
              if (d.still) c.querySelector(".ept").style.backgroundImage = "url('" + d.still + "')";
              if (d.name && /^Epis[o\\xF3]dio \\d+$/i.test(ep.title)) c.querySelector("b").textContent = d.name;
              if (d.min) c.querySelector(".epm").textContent = d.min + " min";
            });
          }).catch(() => {
          });
        };
        pinta();
      }).catch((e) => {
        secEp.textContent = "N\\xE3o consegui carregar os epis\\xF3dios: " + e.message;
      });
    }
    elenco(it).then((L) => {
      if (!secCast.isConnected || !L.length) return;
      secCast.append(h("h2", null, "Elenco"), h("div", { class: "dt-cast" }, L.map((c) => h("div", { class: "cs" }, h("div", { class: "cf", style: c.foto ? "background-image:url('" + c.foto + "')" : "" }, c.foto ? "" : c.name.slice(0, 1)), h("b", null, c.name), h("small", null, c.char)))));
    });
    maisComo(it).then((L) => {
      if (!secMais.isConnected || !L.length) return;
      secMais.append(rail("Mais como este", L, abre));
    });
    focusFirst(m);
  }
  function chTile(c, lista2) {''')
css('''
/* ===== Início (hero) ===== */
.hr{position:relative;height:470px;border-radius:30px;overflow:hidden;background:#141a29;margin-bottom:6px}
.hr-bg{position:absolute;inset:0;background:linear-gradient(135deg,#1c2a4d,#3a2a6b 55%,#6b2f5e) center/cover}
.hr-sh{position:absolute;inset:0;background:linear-gradient(90deg,#0b0d12f2 0%,#0b0d12bf 38%,#0b0d1200 78%),linear-gradient(0deg,#0b0d12cc 0%,#0b0d1200 45%)}
.hr-c{position:absolute;left:56px;bottom:46px;max-width:860px;display:flex;flex-direction:column;gap:12px}
.hr-k{font-size:19px;font-weight:700;letter-spacing:2px;color:#a99cff}
.hr-t{font-size:62px;font-weight:800;letter-spacing:-1.5px;line-height:1.05}
.hr-m{font-size:24px;color:#cdd3e6;font-weight:500}.hr-s{font-size:22px;color:#c3cadb;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.hr-s:empty{display:none}
.hr-pg{height:7px;border-radius:4px;background:#ffffff33;width:520px;overflow:hidden}.hr-pg i{display:block;height:100%;background:var(--ac2)}
.hr-b{display:flex;gap:6px;margin-top:10px}
/* ===== Detalhe (D1/D2) ===== */
.dt{margin:-40px -56px -80px}
.dt-hero{position:relative;height:640px;overflow:hidden}
.dt-bg{position:absolute;inset:0;background:#141a29 center 20%/cover}
.dt-sh{position:absolute;inset:0;background:linear-gradient(90deg,#0b0d12 0%,#0b0d12f2 32%,#0b0d1299 62%,#0b0d1233 100%),linear-gradient(0deg,#0b0d12 0%,#0b0d1200 38%)}
.dt-x{position:absolute;left:56px;top:64px;width:1000px;display:flex;flex-direction:column;gap:16px}
.dt-g{display:flex;gap:10px;flex-wrap:wrap}.dt-g span{padding:7px 18px;border-radius:20px;background:#ffffff1f;font-size:19px;font-weight:600;color:#e3e7f4}
.dt-x h1{font-size:62px;line-height:1.05;letter-spacing:-1.5px;margin:0}
.dt-m{font-size:25px;color:#cdd3e6;font-weight:500}
.dt-s{font-size:22px;line-height:1.5;color:#d6dbe8;max-width:900px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.dt-b{display:flex;gap:6px;margin-top:6px}.dt-o{font-size:19px;color:#8b94a8}
.dt-po{position:absolute;right:110px;top:64px;width:340px;height:510px;border-radius:22px;background:#222 center/cover;box-shadow:0 24px 60px #000a}
.dt-sec{padding:0 56px}.dt-sec:empty{display:none}
.dt-sec .rail{margin:0 -8px}.dt-sec .chips{margin-bottom:22px}
.dt-eps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:6px 8px 20px}
.epc{display:flex;gap:18px;align-items:center;padding:12px;border-radius:18px;background:#141a29;cursor:pointer;min-width:0}.epc.on{background:#1c2540}
.ept{position:relative;width:220px;height:124px;flex:none;border-radius:12px;background:#222a3e center/cover;overflow:hidden}
.epb{position:absolute;left:0;bottom:0;height:5px;background:var(--ac2)}
.epx{min-width:0;display:flex;flex-direction:column;gap:5px}.epx small{font-size:16px;font-weight:700;letter-spacing:1.2px;color:#8b94a8}.epx small.epm{letter-spacing:0;font-weight:500;color:#9aa3b8;font-size:18px}.epx small.epm:empty{display:none}
.epx b{font-size:23px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.epc.vis .epx small:first-child{color:var(--ac2)}
.dt-cast{display:flex;gap:26px;overflow:hidden;padding:4px 0 24px}
.cs{width:150px;flex:none;display:flex;flex-direction:column;gap:6px}
.cf{width:150px;height:150px;border-radius:50%;background:#222a3e center/cover;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:700;color:#7c869c}
.cs b{font-size:19px;font-weight:600;text-align:center;line-height:1.2}.cs small{font-size:16px;color:#8b94a8;text-align:center;line-height:1.2}
html.anim .det .tx>*{animation:none}
''')
