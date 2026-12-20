  // src/screens.js
  var VERSAO = "Pre-Alpha " + VER;
  var main = () => $("#main");
  var XA = () => ({ perfis: abrePerfis, cxEstado: estado, verificar, prefs, trk, envia, listasUsuario: lista, go, toast, D: data_exports, contaEstado, contaAtiva, VERSAO, versao: () => {
    const N = window.Native;
    return N && N.versaoNome && N.versaoNome() || VER;
  } });
  var hist = [];
  var cur = null;
  function go(nome, arg, { push = true } = {}) {
    const prev = cur && cur.nome;
    if (push && cur) hist.push(cur);
    cur = { nome, arg };
    document.documentElement.setAttribute("data-tela", nome);
    const alvo = window.DrekzMob ? /^(inicio|filmes|series|detalhe|busca)$/.test(nome) ? "inicio" : nome === "tv" ? "tv" : nome === "controle" ? "controle" : /^(biblioteca|minhalista|historico|listas)$/.test(nome) ? "biblioteca" : "perfil" : nome === "detalhe" ? arg && arg.serie ? "series" : "filmes" : /^(minhalista|historico|listas)$/.test(nome) ? "biblioteca" : nome;
    document.querySelectorAll(".nb").forEach((b) => b.classList.toggle("sel", b.dataset.n === alvo));
    const cx = document.getElementById("cx");
    if (cx) {
      cx.classList.toggle("on", nome === "controle" || nome === "ctlcfg");
      if (prev === "ctlcfg" && nome !== "ctlcfg") {
        try {
          cx.contentWindow.postMessage({ t: "leave" }, "*");
        } catch (e) {
        }
      }
    }
    const m = main();
    m.scrollTop = 0;
    m.innerHTML = "";
    if (document.documentElement.classList.contains("anim")) {
      m.classList.remove("ent");
      void m.offsetWidth;
      m.classList.add("ent");
    }
    (TELAS[nome] || TELAS.inicio)(m, arg);
  }
  function voltar() {
    const p = hist.pop();
    if (!p) return false;
    go(p.nome, p.arg, { push: false });
    return true;
  }
  var raiz = () => hist.length === 0;
  var telaAtual = () => cur && cur.nome;
  var reabrir = () => cur && go(cur.nome, cur.arg, { push: false });
  var aguarda = (m) => m.append(h("div", { class: "sk-grid" }, [1, 2, 3, 4, 5, 6, 7, 8].map(() => h("div", { class: "sk" }))));
  var abasAssistir = (sel) => window.DrekzMob ? h("div", { class: "chips" }, [["inicio", "Tudo"], ["filmes", "Filmes"], ["series", "S\xE9ries"], ["busca", "Buscar"]].map(([n, t]) => h("div", { class: "chip f" + (n === sel ? " sel" : ""), onclick: () => n !== sel && go(n, null, { push: false }) }, t))) : document.createDocumentFragment();
  function rail(titulo, itens, fn, pctFn) {
    const R = h("div", { class: "rail" }), P3 = 14;
    let n = 0;
    const mais = () => {
      itens.slice(n, n + P3).forEach((it) => R.append(card(it, () => fn(it), pctFn && pctFn(it))));
      n += P3;
    };
    mais();
    if (itens.length > P3) {
      R.addEventListener("drekzfoco", (e) => {
        const k = [...R.children].indexOf(e.target);
        if (k >= n - 6 && n < itens.length) mais();
      }, true);
      R.addEventListener("scroll", () => {
        if (n < itens.length && R.scrollLeft + R.clientWidth > R.scrollWidth - 600) mais();
      });
    }
    return h("div", null, h("h2", null, titulo), R);
  }
  var esqFilas = (n) => h("div", { class: "esq" }, Array.from({ length: n || 2 }, () => h("div", { class: "esq-f" }, h("i", { class: "esq-h" }), h("div", { class: "esq-c" }, [1, 2, 3, 4, 5, 6].map(() => h("i", { class: "sk" }))))));
  async function minhaLista() {
    const ids = favs.all().filter((id) => /^[fs]_/.test(id));
    if (!ids.length) return [];
    let fx = [];
    try {
      fx = await fichas();
    } catch (e) {
    }
    const por = new Map(fx.map((x) => [x.id, x]));
    return ids.map((id) => {
      const x = por.get(id);
      if (x) return x;
      const p = progress.get(id);
      return p && p.title ? { id, title: p.title, poster: p.poster, serie: p.serie, letra: p.letra, tmdb: p.tmdb } : null;
    }).filter((x) => x && x.poster && !bloq.has(x.id)).reverse();
  }
  var abre = (it) => go("detalhe", it);
  var fmtMin = (n) => n >= 60 ? Math.floor(n / 60) + "h" + (n % 60 ? String(n % 60).padStart(2, "0") : "") : n + " min";
  async function inicioTv(m) {
    const rec = progress.recentes();
    m.append(esqFilas(3));
    const fv = favs.all(), cs = await canais(), ds = await destaques(), ml = await minhaLista();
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
      mt.textContent = (it.serie && rec.length && rec[0].s ? "T" + rec[0].s + " \xB7 E" + rec[0].e : it.serie ? "S\xE9rie" : "Filme") + (resta ? "  \xB7  restam " + resta + " min" : "");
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
          h("div", { class: "hr-b" }, h("div", { class: "btn pri f", "data-first": 1, onclick: () => abre(it) }, rec.length ? "\u25B6 Continuar" : "\u25B6 Assistir"), h("div", { class: "btn f", onclick: () => abre(it) }, "Detalhes"))
        )
      );
      m.append(hero);
      detalhes(it).then(() => {
        if (!hero.isConnected) return;
        if (it.fundo) bg.style.backgroundImage = "url('" + imgFix(it.fundo) + "')";
        sn.textContent = it.sinopse || "";
        if (it.ano) mt.textContent = [it.ano, mt.textContent].join("  \xB7  ");
      }).catch(() => {
      });
    }
    const vivo = fv.length ? cs.filter((c) => fv.includes(c.id)).concat(cs.filter((c) => !fv.includes(c.id))) : cs;
    if (vivo.length) {
      const l = vivo.slice(0, 14);
      m.append(h("div", null, h("h2", null, "Ao vivo agora"), h("div", { class: "rail" }, l.map((c) => chTile(c, vivo)))));
    }
    if (rec.length > 1) m.append(rail("Continuar assistindo", rec.slice(1).map((r) => ({ id: r.id, title: r.title + (r.serie && r.s ? " \xB7 T" + r.s + "E" + r.e : ""), poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb })), (x) => abre(__spreadProps(__spreadValues({}, x), { title: x.title.replace(/ · T\d+E\d+$/, "") })), (x) => {
      const p = progress.get(x.id);
      return p && p.d ? p.t / p.d : null;
    }));
    if (ml.length) m.append(rail("Minha lista", ml, abre));
    ds.forEach((r) => m.append(rail(r.titulo, r.itens, abre)));
    if (!ds.length && !rec.length && !vivo.length) m.append(h("div", { class: "vazio" }, "N\xE3o consegui carregar os destaques. Confira a internet e abra Ajustes."));
    focusFirst(m);
  }
  var TELAS = {
    async inicio(m) {
      if (!window.DrekzMob) return inicioTv(m);
      m.append(h("h1", null, "Drekz TV"), abasAssistir("inicio"));
      const rec = progress.recentes();
      if (rec.length) m.append(rail(
        "Continuar assistindo",
        rec.map((r) => ({ id: r.id, title: r.title + (r.serie && r.s ? " \xB7 T" + r.s + "E" + r.e : ""), poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb })),
        (it) => abre(__spreadProps(__spreadValues({}, it), { title: it.title.replace(/ · T\d+E\d+$/, "") })),
        (it) => {
          const p = progress.get(it.id);
          return p && p.d ? p.t / p.d : null;
        }
      ));
      const fv = favs.all();
      const esq = esqFilas(3);
      m.append(esq);
      const cs = await canais();
      if (fv.length) {
        const l = cs.filter((c) => fv.includes(c.id));
        if (l.length) m.append(h("div", null, h("h2", null, "Canais favoritos"), h("div", { class: "rail" }, l.map((c) => chTile(c, l)))));
      }
      const ds = await destaques(), ml = await minhaLista();
      esq.remove();
      if (ml.length) m.append(rail("Minha lista", ml, abre));
      ds.forEach((r) => m.append(rail(r.titulo, r.itens, abre)));
      if (!ds.length && !rec.length) m.append(h("div", { class: "vazio" }, "N\xE3o consegui carregar os destaques. Confira a internet."), h("div", { class: "btn f", style: "margin:14px 20px", onclick: () => go("inicio", null, { push: false }) }, "Tentar de novo"));
      focusFirst(m);
    },
    async tv(m, arg) {
      m.append(h("h1", null, "TV ao vivo"), abasAssistir("tv"));
      aguarda(m);
      const cs = await canais();
      m.innerHTML = "";
      m.append(h("h1", null, "TV ao vivo"), abasAssistir("tv"));
      if (!cs.length) return m.append(h("div", { class: "vazio" }, "Nenhum canal carregado. Confira a internet."));
      const cats = ["Todos", ...favs.all().length ? ["\u2605 Favoritos"] : [], ...categorias(cs)];
      const cat = arg && arg.cat || "Todos";
      const chips = h("div", { class: "chips" }, cats.map((c) => h("div", { class: "chip f" + (c === cat ? " sel" : ""), onclick: () => go("tv", { cat: c }, { push: false }) }, c)));
      const lista2 = cat === "Todos" ? cs : cat === "\u2605 Favoritos" ? cs.filter((c) => favs.has(c.id)) : cs.filter((c) => c.cat === cat);
      if (!window.DrekzMob) return avTv(m, lista2, cats, cat, prefs.get().ultimoCanal);
      const ult = prefs.get().ultimoCanal, ix = Math.max(0, lista2.findIndex((c) => c.id === ult)), CH = 48;
      let nc = 0;
      const box = h("div", { class: "chs" });
      m.append(chips, box);
      const maisCh = () => {
        lista2.slice(nc, nc + CH).forEach((c) => box.append(chTile(c, lista2)));
        nc += CH;
      };
      while (nc < ix + CH && nc < lista2.length) maisCh();
      box.addEventListener("drekzfoco", (e) => {
        const k = [...box.children].indexOf(e.target);
        if (k >= nc - 12 && nc < lista2.length) maisCh();
      }, true);
      m.addEventListener("scroll", () => {
        if (nc < lista2.length && m.scrollTop + m.clientHeight > m.scrollHeight - 700) maisCh();
      });
      const first = [...m.querySelectorAll(".ch")][ix];
      focus(first || m.querySelector(".chip.sel"));
    },
    async filmes(m, arg) {
      return catalogo(m, arg, false);
    },
    async series(m, arg) {
      return catalogo(m, arg, true);
    },
    async detalhe(m, it) {
      if (!window.DrekzMob) return detTv(m, it);
      const pr = progress.get(it.id);
      const bg = h("div", { class: "bg", style: it.fundo ? "background-image:url('" + it.fundo + "')" : "" });
      const metaTxt = () => [it.ano, it.serie ? "S\xE9rie" : "Filme", it.genres && it.genres.join(" \xB7 "), it.nota ? "\u2605 " + it.nota.toFixed(1) : ""].filter(Boolean).join("  \xB7  ");
      const metaEl = h("div", { class: "meta" }, metaTxt()), sinEl = h("p", null, it.sinopse || "");
      const orEl = h("div", { class: "meta", style: "opacity:.75;margin:-4px 0 8px" }, "");
      origem(it).then((o) => {
        orEl.textContent = "Fonte: " + o;
      }).catch(() => {
      });
      const tx2 = h("div", { class: "tx" }, h("h1", null, it.title), metaEl, orEl, sinEl);
      const btns = h("div", { style: "margin-bottom:28px" });
      tx2.append(btns);
      m.append(h("div", { class: "det" }, bg, h("div", { class: "in" }, h("div", { class: "po", style: it.poster ? "background-image:url('" + it.poster + "')" : "" }), tx2)));
      detalhes(it).then(() => {
        if (!metaEl.isConnected) return;
        metaEl.textContent = metaTxt();
        sinEl.textContent = it.sinopse || "";
        if (it.fundo) bg.style.backgroundImage = "url('" + imgFix(it.fundo) + "')";
        const po = m.querySelector(".po");
        if (po && it.poster && !po.style.backgroundImage) po.style.backgroundImage = "url('" + imgFix(it.poster) + "')";
      }).catch(() => {
      });
      if (!it.serie) fontesFilme(it).catch(() => {
      });
      if (!it.serie) {
        btns.append(h(
          "div",
          { class: "btn pri f", "data-first": 1, onclick: async () => {
            try {
              const s = await fontesFilme(it);
              if (!s.length) return toast("Esse filme ainda n\xE3o tem fonte.");
              abrirVod(it, { srcs: s, titulo: it.title, start: pr && !pr.done ? pr.t : 0 });
            } catch (e) {
              toast("N\xE3o consegui carregar as fontes: " + e.message);
            }
          } },
          pr && pr.t > 30 && !pr.done ? "\u25B6 Continuar" : "\u25B6 Assistir"
        ));
      } else {
        tx2.append(h("div", { class: "vazio", id: "epl" }, "Carregando epis\xF3dios..."));
        temporadas(it).then((ss) => {
          const box = $("#epl");
          if (!box) return;
          box.className = "";
          box.innerHTML = "";
          if (!ss.length) return box.append(h("div", { class: "vazio" }, "Sem epis\xF3dios dispon\xEDveis."));
          let sel = pr && pr.s && ss.find((x) => x.n === pr.s) ? pr.s : ss[0].n;
          const play = (se, ep) => {
            const p = progress.get(it.id), ini = p && p.s === se.n && p.e === ep.n ? p.t : 0;
            if (!ep.sources.length) return toast("Epis\xF3dio sem fonte.");
            abrirVod(it, { srcs: ep.sources, titulo: it.title + " \xB7 T" + se.n + " E" + ep.n, start: ini, s: se.n, e: ep.n, seasons: ss });
          };
          const pinta = () => {
            box.innerHTML = "";
            const cont = pr && pr.s ? ss.find((x) => x.n === pr.s) : null, epc = cont && cont.eps.find((x) => x.n === pr.e);
            btns.innerHTML = "";
            btns.append(h("div", { class: "btn pri f", "data-first": 1, onclick: () => epc ? play(cont, epc) : play(ss[0], ss[0].eps[0]) }, epc ? "\u25B6 Continuar T" + pr.s + " E" + pr.e : "\u25B6 Assistir"));
            box.append(h("div", { class: "chips" }, ss.map((s) => h("div", { class: "chip f" + (s.n === sel ? " sel" : ""), onclick: () => {
              sel = s.n;
              pinta();
              focus(box.querySelector(".chip.sel"));
            } }, "Temporada " + s.n))));
            const se = ss.find((s) => s.n === sel), pp = progress.get(it.id);
            box.append(h("div", { class: "eps" }, se.eps.map((ep) => h(
              "div",
              { class: "ep f" + (pp && pp.s === se.n && pp.e > ep.n ? " vis" : ""), onclick: () => play(se, ep) },
              "Ep. " + ep.n,
              pp && pp.s === se.n && pp.e === ep.n && pp.d ? h("i", { class: "bar", style: "width:" + Math.round(pp.t / pp.d * 100) + "%" }) : null
            ))));
          };
          pinta();
          if (!document.querySelector(".f.on") || !main().contains(document.querySelector(".f.on"))) focusFirst(m);
        }).catch((e) => {
          const box = $("#epl");
          box && (box.textContent = "N\xE3o consegui carregar os epis\xF3dios: " + e.message);
        });
      }
      btns.append(h("div", { class: "btn f", onclick: (e) => {
        const on = favs.toggle(it.id);
        e.currentTarget.textContent = on ? "\u2605 Na minha lista" : "\u2606 Minha lista";
      } }, favs.has(it.id) ? "\u2605 Na minha lista" : "\u2606 Minha lista"));
      btns.append(h("div", { class: "btn f", onclick: () => pedePinAcao(() => {
        bloq.add(it.id, it.title);
        toast("Bloqueado neste perfil.");
        voltar();
      }) }, "\u26d4 Bloquear neste perfil"));
      focusFirst(m);
    },
    conectar(m) {
      telaConectar(m);
    },
    controle() {
    },
    ctlcfg() {
    },
    atualizacao(m) {
      telaAtualiza(m, XA());
    },
    listas(m) {
      pinNaTela(m, () => telaListas(m));
    },
    conta(m) {
      pinNaTela(m, () => telaConta(m));
    },
    avatar(m) {
      telaAvatar(m);
    },
    busca(m, arg) {
      const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");
      const inp = h("input", { class: "f", placeholder: "Digite o nome (sem acento tudo bem)", autocomplete: "off", "data-first": 1 });
      const res = h("div", { class: "grid" });
      let tm = 0;
      const atual = () => inp.value;
      const rodar = () => {
        clearTimeout(tm);
        tm = setTimeout(async () => {
          const q = atual();
          if (q.trim().length < 2) {
            res.innerHTML = "";
            return;
          }
          res.innerHTML = "";
          res.append(h("div", { class: "vazio" }, "Buscando..."));
          const r = await buscar(q);
          if (atual() !== q) return;
          res.innerHTML = "";
          if (!r.length) res.append(h("div", { class: "vazio" }, 'Nada encontrado para "' + q + '".'));
          r.forEach((it) => res.append(card(it, () => abre(it))));
        }, 250);
      };
      inp.addEventListener("input", rodar);
      const k = (t) => h("div", { class: "k f", onclick: () => {
        t === "\u232B" ? inp.value = inp.value.slice(0, -1) : t === "\u2423" ? inp.value += " " : inp.value += t.toLowerCase();
        rodar();
      } }, t);
      const vzst = h("div", { class: "vzst", style: "min-height:34px;margin:10px 0 0;opacity:.85;font-size:26px" });
      const WS = !/Electron/i.test(navigator.userAgent) && (window.SpeechRecognition || window.webkitSpeechRecognition);
      const vozOk = !!(window.DrekzVoz || WS);
      const MSG = { ouvindo: "\u{1F3A4} Ouvindo\u2026 fale o nome", processando: "Entendendo\u2026", nada: "N\xE3o entendi. Toque em Falar e tente de novo.", negado: "Permita o microfone para usar a voz.", indisponivel: "Voz n\xE3o dispon\xEDvel neste aparelho. Use o teclado ou o celular." };
      let rec = null;
      window.__voz = (t, e) => {
        if (!inp.isConnected) return;
        if (t) {
          inp.value = t;
          rodar();
        }
        vzst.textContent = e === "ok" ? 'Voc\xEA disse: "' + t + '" \u2014 pode corrigir abaixo' : e === "parcial" ? t : MSG[e] || "Erro no microfone (" + e + ")";
      };
      const falar = () => {
        if (window.DrekzVoz) {
          try { window.DrekzVoz.ouvir(); } catch (x) { window.__voz("", "indisponivel"); }
          return;
        }
        try {
          rec && rec.abort();
          rec = new WS();
          rec.lang = "pt-BR";
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          rec.onstart = () => window.__voz("", "ouvindo");
          rec.onresult = (ev) => {
            let tx = "", fin = false;
            for (let i = 0; i < ev.results.length; i++) { tx += ev.results[i][0].transcript; fin = ev.results[i].isFinal; }
            window.__voz(tx, fin ? "ok" : "parcial");
          };
          rec.onerror = (ev) => window.__voz("", ev.error === "not-allowed" || ev.error === "service-not-allowed" ? "negado" : ev.error === "no-speech" ? "nada" : "indisponivel");
          rec.start();
        } catch (x) { window.__voz("", "indisponivel"); }
      };
      const vozBtn = vozOk ? h("div", { class: "k f vz", style: "width:518px;height:76px;margin-bottom:14px;gap:12px;background:#171922;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600;border:3px solid transparent;cursor:pointer", onclick: falar }, "\u{1F3A4} Falar") : null;
      m.append(h("h1", null, "Busca"), h("div", { class: "sb" }, h("div", null, vozBtn, h("div", { class: "kb" }, [...letras, "\u2423", "\u232B"].map(k))), h("div", { style: "flex:1;min-width:0" }, inp, vzst, res)));
      focus(m.querySelector(".k"));
    },
    perfil(m) {
      perfilMob(m);
    },
    async biblioteca(m) {
      m.append(h("h1", null, "Biblioteca"));
      const rec = progress.recentes();
      if (rec.length) m.append(rail("Continuar assistindo", rec.map((r) => ({ id: r.id, title: r.title + (r.serie && r.s ? " \xB7 T" + r.s + "E" + r.e : ""), poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb })), abre, (x) => {
        const p = progress.get(x.id);
        return p && p.d ? p.t / p.d : null;
      }));
      const ml = await minhaLista();
      if (ml.length) m.append(rail("Minha lista", ml.slice(0, 40), abre));
      const nl = (XA().listasUsuario() || []).length;
      m.append(
        h("div", { style: "height:10px" }),
        cartao(
          linha({ ic: "list", t: "Minha lista", s: "Filmes e s\u00e9ries favoritos", nav: 1, fn: () => go("minhalista") }),
          linha({ ic: "hist", t: "Hist\u00f3rico", s: "O que voc\u00ea j\u00e1 assistiu", nav: 1, fn: () => go("historico") }),
          favs.all().some((id) => !/^[fs]_/.test(id)) ? linha({ ic: "ch", t: "Canais favoritos", nav: 1, fn: () => go("tv", { cat: "\u2605 Favoritos" }) }) : null,
          linha({ ic: "list", t: "Minhas listas (M3U)", s: "Listas e canais extras", val: nl ? String(nl) : "", nav: 1, fn: () => go("listas") })
        )
      );
      focusFirst(m);
    },
    async minhalista(m) {
      m.append(h("h1", null, "Minha lista"));
      aguarda(m);
      const l = await minhaLista();
      m.innerHTML = "";
      m.append(h("h1", null, "Minha lista"));
      if (!l.length) return m.append(h("div", { class: "vazio" }, "Nada por aqui ainda. Abra um filme ou s\u00e9rie e toque em Minha lista."));
      const g = h("div", { class: "grid" });
      l.forEach((it) => g.append(card(it, () => abre(it))));
      m.append(g);
      focusFirst(m);
    },
    bloqueados(m) {
      pinNaTela(m, () => {
        m.innerHTML = "";
        bloqueadosMob(m);
      });
    },
    historico(m) {
      m.append(h("h1", null, "Hist\u00f3rico"));
      const lista = progress.historico();
      if (!lista.length) {
        m.append(h("div", { class: "vazio" }, "Voc\u00ea ainda n\u00e3o assistiu nada neste perfil."));
        return;
      }
      const quando = (t) => {
        const d = Math.floor((Date.now() - t) / 864e5);
        return d <= 0 ? "Hoje" : d === 1 ? "Ontem" : "H\u00e1 " + d + " dias";
      };
      const col = h("div", { class: "hist" });
      const pinta = () => {
        col.innerHTML = "";
        progress.historico().forEach((r) => {
          const it = { id: r.id, title: r.title, poster: r.poster, serie: r.serie, letra: r.letra, tmdb: r.tmdb };
          const pct = r.d ? Math.min(100, Math.round(r.t / r.d * 100)) : 0;
          col.append(h(
            "div",
            { class: "hist-r" },
            h("div", { class: "hist-i f", onclick: () => abre(it) }, h("img", { src: r.poster || "", alt: "" }), h("div", { class: "hist-t" }, h("b", null, r.title), h("small", null, (r.serie && r.s ? "T" + r.s + "E" + r.e + " \xb7 " : "") + quando(r.updatedAt) + (r.done ? " \xb7 conclu\u00eddo" : pct ? " \xb7 " + pct + "%" : "")))),
            h("div", { class: "hist-x f", "aria-label": "Remover", onclick: () => {
              progress.del(r.id);
              pinta();
            } }, "\u2715")
          ));
        });
      };
      pinta();
      m.append(col, h("div", { class: "btn f", style: "margin-top:16px", onclick: () => {
        progress.limpa();
        go("historico");
      } }, "Limpar hist\u00f3rico"));
      focusFirst(m);
    },
    ajustes(m) {
      ajustesMob(m, XA());
      return;
      const p = () => prefs.get(), L = { normal: "Normal (~4 s)", grande: "Grande (~8 s)", maximo: "M\xE1ximo (~15 s)" };
      const lin = (t, s, val, fn, nav) => {
        const r = h("div", { class: "row f", onclick: () => {
          fn();
          if (!nav) reabrirAj();
        } }, h("div", null, t, s && h("small", null, s)), h("b", null, val));
        return r;
      };
      const reabrirAj = () => {
        const i = [...m.querySelectorAll(".f")].indexOf(document.querySelector(".f.on"));
        m.innerHTML = "";
        TELAS.ajustes(m);
        const l = [...m.querySelectorAll(".f")];
        focus(l[Math.max(0, i)]);
      };
      const sec = (t) => h("div", { class: "sec" }, t), uni = window.DrekzMob && window.Native;
      m.append(...[
        h("h1", null, "Ajustes"),
        sec("Reprodu\xE7\xE3o"),
        lin("Buffer ao vivo", "Maior = menos travadas, mas demora mais para abrir o canal", L[p().buffer], () => {
          const o = ["normal", "grande", "maximo"];
          prefs.set({ buffer: o[(o.indexOf(p().buffer) + 1) % 3] });
        }),
        lin("Pular abertura autom\xE1tico", 'Nas s\xE9ries, pula a abertura sozinho. Aprende na 1\xAA vez que voc\xEA toca em "Pular abertura"', p().abrAuto ? "Ligado" : "Desligado", () => prefs.set({ abrAuto: !p().abrAuto })),
        lin("Pr\xF3ximo epis\xF3dio autom\xE1tico", "Passa sozinho para o pr\xF3ximo quando come\xE7am os cr\xE9ditos (avisa 5 s antes)", p().proximoAuto ? "Ligado" : "Desligado", () => prefs.set({ proximoAuto: !p().proximoAuto })),
        window.__ponte ? lin("Sempre usar a ponte do celular", "Carrega tudo pelo celular (ajuda em canais que a TV n\xE3o abre)", p().ponteSempre ? "Ligado" : "Desligado", () => prefs.set({ ponteSempre: !p().ponteSempre })) : null,
        sec("Interface"),
        lin("Anima\xE7\xF5es da interface", "Transi\xE7\xF5es leves entre telas e cartazes entrando em escada. Desligue se a TV ou o celular engasgar", p().anim !== false ? "Ligado" : "Desligado", () => {
          prefs.set({ anim: p().anim === false });
          document.documentElement.classList.toggle("anim", p().anim !== false);
        }),
        lin("Anima\xE7\xE3o de abertura", "Mostra o logo animado quando o app abre (qualquer tecla pula)", p().splash !== false ? "Ligado" : "Desligado", () => prefs.set({ splash: p().splash === false })),
        sec("Conte\xFAdo"),
        lin("Minhas listas (M3U)", "Adicionar uma lista de canais sua (fica s\xF3 neste aparelho)", lista().length ? lista().length + " lista(s)" : "", () => go("listas"), 1),
        lin("Canais extras", 'Mais canais brasileiros (lista p\xFAblica iptv-org) como reserva e em "Mais canais". Se n\xE3o rodarem, desligue', p().extras !== false ? "Ligado" : "Desligado", () => {
          prefs.set({ extras: p().extras === false });
          recarregar && recarregar();
        }),
        lin('Limpar "Continuar assistindo"', null, "", () => {
          localStorage.removeItem("drekz2_prog");
          toast("Lista limpa");
        }),
        lin("Recarregar cat\xE1logos", "Baixa canais e filmes de novo", "", () => {
          recarregar && recarregar();
          toast("Recarregando...", 1500);
        }),
        sec(window.DrekzMob ? "Celular e conta" : "Conta"),
        uni ? lin("Controle e celular", "Nome do celular, vibra\xE7\xE3o, TVs pareadas, ligar TV pelo c\xF3digo, listas na TV e atualiza\xE7\xE3o do app", "", () => {
          go("ctlcfg");
          const c = document.getElementById("cx");
          setTimeout(() => {
            try {
              c.contentWindow.postMessage({ t: "cfg" }, "*");
            } catch (e) {
            }
          }, 80);
        }, 1) : window.DrekzMob ? lin("Controle e TVs pareadas", "Usar o celular como controle remoto, digitar na TV e ver as TVs", "", () => window.DrekzMob.controle(), 1) : null,
        contaAtiva() ? lin("Conta", 'Entre para sincronizar favoritos e "Continuar assistindo" entre TV, celular e outros aparelhos', contaEstado(), () => go("conta"), 1) : null,
        window.__DREKZ && !window.DrekzMob ? lin("Conectar celular", "Usar o celular como controle e trocar de canal pelo app", estado(), () => go("conectar"), 1) : null,
        sec("Sistema"),
        lin("Relat\xF3rios de erro (Pre-Alpha)", "Envia dados t\xE9cnicos para eu corrigir problemas e os pontos de abertura/cr\xE9ditos que voc\xEA marca nas s\xE9ries. Sem nome, IP ou hist\xF3rico do que voc\xEA assiste. ID do aparelho: " + trk.id(), trk.ligado() ? "Ligado" : "Desligado", () => {
          trk.set(!trk.ligado());
          if (trk.ligado()) envia();
        }),
        window.__DREKZ ? lin("Verificar atualiza\xE7\xE3o", "Procura uma vers\xE3o nova do Drekz TV 2", "", () => verificar(true)) : lin("Atualiza\xE7\xE3o", "No navegador a vers\xE3o mais nova \xE9 carregada sozinha a cada abertura", "Autom\xE1tica", () => toast("Recarregue a p\xE1gina (F5) para pegar a vers\xE3o mais nova")),
        h("div", { class: "vazio" }, "Drekz TV " + VERSAO)
      ].filter(Boolean));
      focus(m.querySelector(".f"));
    }
  };
  function avTv(m, lista2, cats, cat, ult) {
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
      bF.textContent = favs.has(cur2.id) ? "\u2605 Favorito" : "\u2606 Favoritar";
      star();
    } }, "\u2606 Favoritar");
    const bP = h("div", { class: "btn pri f", onclick: () => cur2 && abrirLive(lista2, lista2.indexOf(cur2)) }, "\u25B6 Assistir");
    pv.append(dyn, h("div", { class: "av-bt" }, bP, bF));
    const pinta = (c) => {
      cur2 = c;
      const a = agora(c.name), nx = proximos(c.name, 5).filter((x) => !a || x.i >= a.cur.f).slice(0, 3), cor = corCanal(c.name);
      pv.style.background = "linear-gradient(150deg," + cor + " 0%,#171922 62%)";
      dyn.innerHTML = "";
      dyn.append(...[
        h("div", { class: "av-top" }, h("span", { class: "av-live" }, "AO VIVO"), h("span", null, "Canal " + c.num + " \xB7 " + c.cat)),
        h("div", { class: "av-id" }, logoCanal(c, "big"), h("div", { class: "av-nm" }, c.name)),
        a ? h("div", { class: "av-pg" }, h("div", { class: "av-pt" }, a.cur.t), h("div", { class: "av-ps" }, hhmm(a.cur.i) + " \u2013 " + hhmm(a.cur.f) + " \xB7 faltam " + a.rest + " min"), h("div", { class: "av-bar" }, h("i", { style: "width:" + a.pct + "%" }))) : h("div", { class: "av-pg" }, h("div", { class: "av-ps" }, "Programa\xE7\xE3o indispon\xEDvel no momento")),
        nx.length ? h("div", { class: "av-nx" }, h("small", null, "A SEGUIR"), nx.map((x) => h("div", null, h("b", null, hhmm(x.i)), x.t))) : null
      ].filter(Boolean));
      bF.textContent = favs.has(c.id) ? "\u2605 Favorito" : "\u2606 Favoritar";
    };
    const row = (c) => {
      const r = h(
        "div",
        { class: "avr f", "data-ch": c.name, "data-id": c.id, onclick: () => abrirLive(lista2, lista2.indexOf(c)) },
        h("span", { class: "avn" }, String(c.num)),
        logoCanal(c),
        h("div", { class: "avt" }, h("b", null, c.name), h("small", { class: "ag" })),
        h("span", { class: "avf", style: favs.has(c.id) ? "" : "display:none" }, "\u2605"),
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
  async function detTv(m, it) {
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
      meta.textContent = [it.nota ? "\u2605 " + it.nota.toFixed(1) : "", it.ano, it.serie ? it.nt ? it.nt + (it.nt > 1 ? " temporadas" : " temporada") : "S\xE9rie" : it.min ? fmtMin(it.min) : ""].filter(Boolean).join("   \xB7   ");
      gen.innerHTML = "";
      (it.genres || []).slice(0, 4).forEach((g) => gen.append(h("span", null, g)));
    };
    pinta0();
    detalhes(it).then(() => {
      if (!hero.isConnected) return;
      pinta0();
      sin.textContent = it.sinopse || "";
      if (it.fundo) bg.style.backgroundImage = "url('" + imgFix(it.fundo) + "')";
      if (it.poster && !po.style.backgroundImage) po.style.backgroundImage = "url('" + imgFix(it.poster) + "')";
    }).catch(() => {
    });
    const fav = h("div", { class: "btn f", onclick: () => {
      const on = favs.toggle(it.id);
      fav.textContent = on ? "\u2605 Na minha lista" : "\u2606 Favoritar";
    } }, favs.has(it.id) ? "\u2605 Na minha lista" : "\u2606 Favoritar");
    const blqBtn = h("div", { class: "btn f", onclick: () => pedePinAcao(() => {
      bloq.add(it.id, it.title);
      toast("Bloqueado neste perfil.");
      voltar();
    }) }, "\u26d4 Bloquear");
    if (!it.serie) {
      fontesFilme(it).catch(() => {
      });
      btns.append(h("div", { class: "btn pri f", "data-first": 1, onclick: async () => {
        try {
          const s = await fontesFilme(it);
          if (!s.length) return toast("Esse filme ainda n\xE3o tem fonte.");
          abrirVod(it, { srcs: s, titulo: it.title, start: pr && !pr.done ? pr.t : 0 });
        } catch (e) {
          toast("N\xE3o consegui carregar as fontes: " + e.message);
        }
      } }, pr && pr.t > 30 && !pr.done ? "\u25B6 Continuar" : "\u25B6 Assistir"), fav, blqBtn);
    } else {
      btns.append(h("div", { class: "btn pri f", "data-first": 1, onclick: () => toast("Carregando epis\xF3dios...") }, "\u25B6 Assistir"), fav, blqBtn);
      secEp.append(h("div", { class: "vazio" }, "Carregando epis\xF3dios..."));
      temporadas(it).then((ss) => {
        if (!secEp.isConnected) return;
        secEp.innerHTML = "";
        if (!ss.length) return secEp.append(h("div", { class: "vazio" }, "Sem epis\xF3dios dispon\xEDveis."));
        let sel = pr && pr.s && ss.find((x) => x.n === pr.s) ? pr.s : ss[0].n;
        const play = (se, ep) => {
          const p = progress.get(it.id), ini = p && p.s === se.n && p.e === ep.n ? p.t : 0;
          if (!ep.sources.length) return toast("Epis\xF3dio sem fonte.");
          abrirVod(it, { srcs: ep.sources, titulo: it.title + " \xB7 T" + se.n + " E" + ep.n, start: ini, s: se.n, e: ep.n, seasons: ss });
        };
        const cont = pr && pr.s ? ss.find((x) => x.n === pr.s) : null, epc = cont && cont.eps.find((x) => x.n === pr.e);
        const b1 = btns.querySelector(".pri");
        b1.textContent = epc ? "\u25B6 Continuar T" + pr.s + " \xB7 E" + pr.e : "\u25B6 Assistir";
        b1.onclick = null;
        b1.replaceWith(b1.cloneNode(true));
        const b2 = btns.querySelector(".pri");
        b2.addEventListener("click", () => epc ? play(cont, epc) : play(ss[0], ss[0].eps[0]));
        const pinta = () => {
          secEp.innerHTML = "";
          secEp.append(h("h2", null, "Epis\xF3dios"), h("div", { class: "chips" }, ss.map((s) => h("div", { class: "chip f" + (s.n === sel ? " sel" : ""), onclick: () => {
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
              h("div", { class: "epx" }, h("small", null, "EPIS\xD3DIO " + ep.n), h("b", null, ep.title), h("small", { class: "epm" }, ""))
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
              if (d.name && /^Epis[o\xF3]dio \d+$/i.test(ep.title)) c.querySelector("b").textContent = d.name;
              if (d.min) c.querySelector(".epm").textContent = d.min + " min";
            });
          }).catch(() => {
          });
        };
        pinta();
      }).catch((e) => {
        secEp.textContent = "N\xE3o consegui carregar os epis\xF3dios: " + e.message;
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
  function chTile(c, lista2) {
    const t = h(
      "div",
      { class: "ch f", "data-ch": c.name, onclick: () => abrirLive(lista2, lista2.indexOf(c)) },
      c.logo ? h("img", { src: c.logo, loading: "lazy", onerror: (e) => e.target.style.display = "none" }) : null,
      h("div", { class: "n" }, c.name, h("small", null, c.num + " \xB7 " + c.cat), h("small", { class: "ag" })),
      h("i", { class: "pg" })
    );
    pintaTile(t);
    return t;
  }
  var CAP = 60;
  var COL = typeof Intl !== "undefined" && Intl.Collator ? new Intl.Collator("pt-BR") : null;
  var colA = (a, b) => COL ? COL.compare(a.title, b.title) : a.title.localeCompare(b.title, "pt-BR");
  async function catalogo(m, arg, serie) {
    const sel = serie ? "series" : "filmes";
    const TVL = !window.DrekzMob;
    m.append(h("h1", null, serie ? "S\xE9ries" : "Filmes"), abasAssistir(sel));
    aguarda(m);
    const todos = (await fichas()).filter((f) => f.serie === serie), tmOn = await tmdbAtivo();
    m.innerHTML = "";
    if (!TVL) m.append(h("h1", null, serie ? "S\xE9ries" : "Filmes"), abasAssistir(sel));
    if (!todos.length && !tmOn) return m.append(h("div", { class: "vazio" }, "Cat\xE1logo n\xE3o carregou. Confira a internet."));
    const cat = arg && arg.cat || "Tudo", gn = arg && arg.gen || "Todos", lt = arg && arg.letra || "";
    const re = (a) => go(serie ? "series" : "filmes", __spreadValues({ cat, gen: gn, letra: lt }, a), { push: false });
    const cats = [{ n: "Tudo" }, ...tmOn ? [{ n: "Populares", tm: "popular" }, { n: "Mais bem avaliados", tm: "top" }, { n: serie ? "No ar" : "Em cartaz", tm: "now" }, { n: "Infantil", tm: "kids", c: "#4ADE80" }] : [], { n: "Animes", k: "anime", c: "#FF8A70" }, { n: "Doramas", k: "dorama", c: "#FF8A70" }, ...PROV.filter((p) => !(tmOn && p.n === "Crunchyroll"))];
    const P = TVL ? h("div", { class: "gl-body" }) : m, cnt = h("small", null, "");
    if (TVL) {
      const dot = { Tudo: "#A4A9B8", Populares: "#FF6B4A", "Mais bem avaliados": "#4ADE80", "Em cartaz": "#FF8A70", "No ar": "#FF8A70" };
      const grp = (t, ns) => ns.length ? h("div", { class: "gl-g" }, h("div", { class: "gl-t" }, t), ns.map((c) => h(
        "div",
        { class: "gl-i f" + (c.n === cat ? " sel" : ""), onclick: () => c.n === cat ? null : re({ cat: c.n, gen: "Todos", letra: "" }) },
        h("span", { class: "gl-d", style: "background:" + (c.c || dot[c.n] || "#A4A9B8") }),
        c.n
      ))) : null;
      m.append(h("div", { class: "gl" }, h("div", { class: "gl-cat" }, h("div", { class: "gl-h1" }, serie ? "S\xE9ries" : "Filmes"), grp("Explorar", cats.filter((c) => !c.k && !PROV.includes(c))), grp("Tipos", cats.filter((c) => c.k)), grp("Plataformas", cats.filter((c) => PROV.includes(c)))), P));
      P.append(h("div", { class: "gl-h" }, h("span", null, cat === "Tudo" ? "Todos os t\xEDtulos" : cat), cnt));
    } else m.append(h("div", { class: "chips" }, cats.map((c) => h(
      "div",
      { class: "chip f" + (c.n === cat ? " sel" : ""), style: c.n === cat && c.c ? "background:" + c.c + ";color:#0D0E12" : "", onclick: () => c.n === cat ? null : re({ cat: c.n, gen: "Todos", letra: "" }) },
      c.c && c.n !== cat ? h("span", { style: "display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:10px;background:" + c.c }) : null,
      c.n
    ))));
    const grid = h("div", { class: "grid" });
    let l = [], n = 0;
    const mais = () => {
      l.slice(n, n + CAP).forEach((it) => grid.append(card(it, () => abre(it))));
      n += CAP;
    };
    const mostra = () => {
      n = 0;
      grid.innerHTML = "";
      mais();
      cnt.textContent = l.length ? (serie ? "S\xE9ries" : "Filmes") + " \xB7 " + l.length.toLocaleString("pt-BR") + " t\xEDtulos" : "";
      if (!l.length) grid.append(h("div", { class: "vazio" }, "Nenhum t\xEDtulo encontrado nessa sele\xE7\xE3o."));
    };
    if (cat === "Tudo") {
      const gens = {};
      todos.forEach((f) => f.genres.forEach((g) => gens[g] = (gens[g] || 0) + 1));
      const topg = Object.keys(gens).sort((a, b) => gens[b] - gens[a]).slice(0, 14);
      P.append(
        h("div", { class: "chips" }, ["Todos", ...topg].map((g) => h("div", { class: "chip f" + (g === gn ? " sel" : ""), onclick: () => re({ gen: g }) }, g))),
        h("div", { class: "chips" }, ["", ..."#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")].map((x) => h("div", { class: "chip f" + (x === lt ? " sel" : ""), onclick: () => re({ letra: x }) }, x || "A\u2013Z")))
      );
      l = todos;
      if (gn !== "Todos") l = l.filter((f) => f.genres.includes(gn));
      if (lt) l = l.filter((f) => f.letra === lt);
      l = l.slice().sort(colA);
      P.append(grid);
      mostra();
    } else {
      const c = cats.find((x) => x.n === cat) || cats[0];
      if (c.tm || tmOn && c.k) P.append(h("div", { class: "chips" }, ["Todos", ...TMGEN(serie, c.tm || c.k)].map((g) => h("div", { class: "chip f" + (g === gn ? " sel" : ""), onclick: () => re({ gen: g }) }, g))));
      P.append(grid);
      grid.append(h("div", { class: "vazio" }, "Buscando " + cat + "..."));
      (c.tm ? tmdbLista(c.tm, serie, gn) : c.k ? tmOn ? tipoTM(c.k, serie, gn) : porTipo(c.k, serie) : tmOn ? tmdbProv(c, serie) : porProvedor(c, serie)).then((r) => {
        if (!grid.isConnected) return;
        l = r;
        mostra();
      }).catch(() => {
        grid.innerHTML = "";
        grid.append(h("div", { class: "vazio" }, "N\xE3o consegui carregar agora."));
      });
    }
    m.addEventListener("scroll", () => {
      if (n < l.length && m.scrollTop + m.clientHeight > m.scrollHeight - 600) mais();
    });
    new MutationObserver(() => {
      const on = document.querySelector(".card.f.on");
      if (on && n < l.length && [...grid.children].indexOf(on) > n - 12) mais();
    }).observe(grid, { subtree: true, attributes: true, attributeFilter: ["class"] });
    focus(m.querySelector(TVL ? ".gl-i.sel" : ".chip.sel"));
  }
