  // src/ajustes.js
  var sv2 = (p, sz = 18, w = 2, col = "currentColor") => '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  var I = {
    skip: '<path d="M5 5l9 7-9 7zM17 5v14"/>',
    next: '<path d="M4 6h12M4 12h12M4 18h8M18 14l4 4-4 4" transform="scale(.9)"/>',
    buf: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    anim: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
    logo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    ch: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 3l4 4 4-4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="18" r="1"/>',
    dl: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    bug: '<path d="M9 9h6v6a3 3 0 0 1-6 0zM9 6a3 3 0 0 1 6 0M4 12h5M15 12h5M5 6l3 3M19 6l-3 3"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    gente: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M15 14c3 0 6 1.5 6 5"/>',
    conta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
    engr: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
  };
  var TV = () => !window.DrekzMob;
  var chev = () => sv2(I.chev, 16, 2, "#9aa3b8");
  function swEl(on, label) {
    const b = h("button", { class: "as-sw" + (on ? " on" : ""), role: "switch", "aria-checked": on ? "true" : "false", "aria-label": label });
    return b;
  }
  function setSw(b, on) {
    b.classList.toggle("on", !!on);
    b.setAttribute("aria-checked", on ? "true" : "false");
  }
  function linha(o) {
    const r = h("div", { class: "as-row" + (o.fn || o.sw ? " tap" + (TV() ? " f" : "") : ""), "data-q": (o.t + " " + (o.s || "")).toLowerCase() });
    r.append(h("span", { class: "as-ch", html: sv2(I[o.ic]) }), h("div", { class: "as-tx" }, h("b", null, o.t), o.s ? h("small", null, o.s) : null));
    let v = null;
    if (o.sw) {
      const b = swEl(o.sw.on, o.t);
      v = b;
      r.onclick = () => {
        const n = !b.classList.contains("on");
        setSw(b, n);
        o.sw.fn(n);
      };
    } else {
      if (o.val != null || o.nav) {
        v = h("span", { class: "as-val", html: (o.val != null ? "<span>" + o.val + "</span>" : "") + (o.nav ? chev() : "") });
        r.val = v.firstChild;
      }
      if (o.fn) r.onclick = () => o.fn(r);
    }
    if (v) r.append(v);
    return r;
  }
  function cartao() {
    const c = h("div", { class: "as-card" });
    [...arguments].filter(Boolean).forEach((x) => c.append(x));
    return c;
  }
  function ajustesMob(m, X) {
    const p = () => X.prefs.get(), L = { normal: "Normal", grande: "Grande", maximo: "M\xE1ximo" };
    const logada = X.contaEstado && X.contaEstado() !== "Entrar";
    const busca = h("div", { class: "as-busca" });
    busca.innerHTML = sv2(I.search);
    const inp = h("input", { type: "search", placeholder: "Buscar nos ajustes", "aria-label": "Buscar nos ajustes", autocomplete: "off" });
    busca.append(inp);
    const sec = (t, ...rs2) => ({ t, el: [h("div", { class: "as-sec" }, t), cartao(...rs2)] });
    const buf = linha({ ic: "buf", t: "Buffer ao vivo", s: "Mais buffer, menos travadas", val: L[p().buffer], nav: 1, fn: (r) => {
      const o = ["normal", "grande", "maximo"];
      X.prefs.set({ buffer: o[(o.indexOf(p().buffer) + 1) % 3] });
      r.val.textContent = L[p().buffer];
    } });
    const nTvs = () => window.__tvsN;
    const ctl = TV() ? linha({ ic: "phone", t: "Conectar celular", s: "Usar o celular como controle e trocar de canal pelo app", val: X.cxEstado ? X.cxEstado() : "", nav: 1, fn: () => X.go("conectar") }) : linha({ ic: "phone", t: "Controle e celular", s: "Nome, vibra\xE7\xE3o, TVs pareadas", val: nTvs() != null ? nTvs() + (nTvs() === 1 ? " TV" : " TVs") : "", nav: 1, fn: () => {
      X.go("ctlcfg");
      const c = document.getElementById("cx");
      setTimeout(() => {
        try {
          c.contentWindow.postMessage({ t: "cfg" }, "*");
        } catch (e) {
        }
      }, 80);
    } });
    window.__tvsCb = (n) => {
      const v = ctl.val;
      if (v && v.isConnected) v.textContent = n + (n === 1 ? " TV" : " TVs");
    };
    const nl = X.listasUsuario().length;
    const upd = linha({ ic: "dl", t: "Atualiza\xE7\xE3o", s: "Vers\xE3o " + X.versao() + " \xB7 Toque para verificar", val: "", nav: 1, fn: () => X.go("atualizacao") });
    const grupos0 = [
      sec(
        "REPRODU\xC7\xC3O",
        linha({ ic: "skip", t: "Pular abertura", s: "Nas s\xE9ries, aprende com voc\xEA", sw: { on: !!p().abrAuto, fn: (v) => X.prefs.set({ abrAuto: v }) } }),
        linha({ ic: "next", t: "Pr\xF3ximo epis\xF3dio", s: "Avisa 5 s antes dos cr\xE9ditos", sw: { on: !!p().proximoAuto, fn: (v) => X.prefs.set({ proximoAuto: v }) } }),
        buf,
        window.__ponte ? linha({ ic: "phone", t: "Sempre usar a ponte do celular", s: "Ajuda em canais que a TV n\xE3o abre", sw: { on: !!p().ponteSempre, fn: (v) => X.prefs.set({ ponteSempre: v }) } }) : null
      ),
      sec(
        "APAR\xCANCIA",
        linha({ ic: "anim", t: "Anima\xE7\xF5es", s: "Desligue em celular lento", sw: { on: p().anim !== false, fn: (v) => {
          X.prefs.set({ anim: v });
          document.documentElement.classList.toggle("anim", v);
        } } }),
        linha({ ic: "logo", t: "Anima\xE7\xE3o de abertura", sw: { on: p().splash !== false, fn: (v) => X.prefs.set({ splash: v }) } })
      ),
      sec(
        "CONTE\xDADO",
        TV() ? linha({ ic: "list", t: "Perfis", s: "Quem est\xE1 assistindo e faixa et\xE1ria", val: perfilNome(), nav: 1, fn: () => X.perfis({ fechavel: true }) }) : null,
        TV() ? linha({ ic: "list", t: "Minhas listas (M3U)", val: nl ? nl + (nl === 1 ? " lista" : " listas") : "", nav: 1, fn: () => X.go("listas") }) : null,
        linha({ ic: "ch", t: "Canais extras", s: "Reserva e \u201CMais canais\u201D", sw: { on: p().extras !== false, fn: (v) => {
          X.prefs.set({ extras: v });
          X.D.recarregar && X.D.recarregar();
        } } }),
        TV() ? linha({ ic: "trash", t: "Limpar \u201CContinuar assistindo\u201D", fn: () => {
          progress.limpa();
          X.toast("Lista limpa");
        } }) : null
      ),
      TV() && !window.__DREKZ ? null : sec(TV() ? "CELULAR" : "CELULAR E TV", ctl),
      sec(
        "SUPORTE",
        upd,
        linha({ ic: "bug", t: "Testar cat\xE1logo", s: "Confere as fontes e copia o resultado", fn: () => testaCatalogo(X) }),
        linha({ ic: "bug", t: "Copiar relat\xF3rio de erros", s: "Cole numa conversa para me mandar", fn: () => X.toast(copiaTexto(relatorioErros()) ? "Relat\xF3rio copiado." : "N\xE3o consegui copiar neste aparelho.") }),
        linha({ ic: "bug", t: "Enviar relat\xF3rios autom\xE1ticos", s: "Sem dados pessoais", sw: { on: X.trk.ligado(), fn: (v) => {
          X.trk.set(v);
          if (v) X.envia();
        } } })
      )
    ];
    const grupos = grupos0.filter(Boolean);
    const vz = h("div", { class: "as-vazio hide" }, "Nenhum ajuste encontrado");
    const w = h("div", { class: "as-w" });
    m.append(w);
    w.append(h("h1", { class: "as-h" }, "Ajustes"));
    if (!TV()) w.append(busca);
    if (X.contaAtiva()) {
      const nome = logada ? X.contaEstado() : "Entrar";
      w.append(h(
        "div",
        { class: "as-prof tap" + (TV() ? " f" : ""), onclick: () => X.go("conta") },
        (() => { const s2 = h("span", { class: "as-av" }); avatarFill(s2, avatarPerfil(), perfilNome()); return s2; })(),
        h("div", { class: "as-tx" }, h("b", null, logada ? perfilNome() : "Entrar na conta"), h("small", null, h("i", { class: "as-dot" }), logada ? "Favoritos e hist\xF3rico sincronizados" : "Entre para sincronizar entre aparelhos")),
        h("span", { html: sv2(I.chev, 18, 2, "#cdd3ea") })
      ));
    }
    grupos.forEach((g) => w.append(...g.el));
    w.append(vz);
    w.append(h("div", { class: "as-rod" }, "Drekz TV \xB7 " + X.VERSAO));
    inp.oninput = () => {
      const q = inp.value.trim().toLowerCase();
      let any = false;
      grupos.forEach((g) => {
        const rows = [...g.el[1].querySelectorAll(".as-row")];
        let n = 0;
        rows.forEach((r) => {
          const ok = !q || r.dataset.q.includes(q);
          r.classList.toggle("hide", !ok);
          if (ok) n++;
        });
        g.el[0].classList.toggle("hide", !n);
        g.el[1].classList.toggle("hide", !n);
        if (n) any = true;
      });
      vz.classList.toggle("hide", any || !q);
    };
  }
  function telaAtualiza(m, X) {
    const N = window.Native, vApp = N && N.versaoNome && N.versaoNome() || X.VERSAO.replace(/^Pre-Alpha /, "");
    const topo = h("div", { class: "as-hd" }, TV() ? null : h("button", { class: "as-bk", "aria-label": "Voltar para Ajustes", html: sv2(I.back, 26, 2.2), onclick: () => X.go("ajustes", null, { push: false }) }), h("span", null, "Atualiza\xE7\xE3o e sobre"));
    const tit = h("b", null, "Vers\xE3o do app"), sub = h("small", null, "Toque para verificar"), bar = h("div", { class: "as-bar hide" }, h("i")), btn2 = h("button", { class: "as-btn" + (TV() ? " f" : "") }, "Verificar");
    const nov = h("div", { class: "as-nv" }, h("b", null, "Novidades"), h("small", null, "Sem novidades pendentes."));
    const vcard = cartao(h("div", { class: "as-pad" }, h("div", { class: "as-row0" }, h("span", { class: "as-ch", html: sv2(I.dl) }), h("div", { class: "as-tx" }, tit, sub), btn2), bar), nov);
    const pinta = (u) => {
      if (!u) return;
      const bx = u.est === "baixando";
      tit.textContent = u.novo ? bx ? "Baixando a vers\xE3o " + u.novo.v : "Nova vers\xE3o " + u.novo.v + " dispon\xEDvel" : u.est === "check" ? "Procurando atualiza\xE7\xE3o\u2026" : "Vers\xE3o do app";
      sub.textContent = bx ? u.pct + "%" : u.novo ? u.est === "pronto" ? "Baixada. Toque em Instalar" : "Toque para baixar e instalar" : u.txt || "Toque para verificar";
      bar.classList.toggle("hide", !bx);
      bar.firstChild.style.width = u.pct + "%";
      btn2.textContent = u.btn || "Verificar";
      btn2.disabled = !!u.dis;
      nov.lastChild.textContent = u.novo && u.novo.n ? u.novo.n : u.novo ? "Melhorias e corre\xE7\xF5es." : "Sem novidades pendentes.";
    };
    const ask = (a) => {
      const c = document.getElementById("cx");
      try {
        c.contentWindow.postMessage({ t: "upd", a }, "*");
      } catch (e) {
      }
    };
    if (TV()) {
      btn2.onclick = () => X.verificar();
      sub.textContent = "Toque para verificar o Drekz TV 2";
      tit.textContent = "Vers\xE3o do n\xFAcleo";
    } else {
      btn2.onclick = () => ask("click");
      window.__updFn = pinta;
      pinta(window.__upd);
      ask("req");
    }
    const rel = cartao(linha({ ic: "bug", t: "Enviar relat\xF3rios", s: "Dados t\xE9cnicos e pontos de abertura que voc\xEA marca. Sem nome, IP ou hist\xF3rico.", sw: { on: X.trk.ligado(), fn: (v) => {
      X.trk.set(v);
      if (v) X.envia();
    } } }));
    const sobre = cartao(
      h("div", { class: "as-row" }, h("div", { class: "as-tx" }, h("b", null, "Drekz TV"), h("small", null, TV() ? X.VERSAO : "Pre-Alpha " + vApp + " \xB7 n\xFAcleo " + X.VERSAO.replace(/^Pre-Alpha /, "")))),
      h("div", { class: "as-row" }, h("div", { class: "as-tx" }, h("b", null, "Plataforma"), h("small", null, TV() ? window.tizen ? "Samsung (Tizen)" : window.Native ? "Android TV" : "Navegador" : "Android"))),
      linha({ ic: "info", t: "Cat\xE1logo", s: "Toque para contar filmes e s\xE9ries", fn: (r) => {
        const sm = r.querySelector("small");
        sm.textContent = "Contando\u2026";
        Promise.all([X.D.fichas(), X.D.disponiveis(), X.D.catx()]).then(([f, dp, cx]) => {
          const n = (x) => x.toLocaleString("pt-BR"), ss = f.filter((x) => !x.ext), se = f.filter((x) => x.ext), a = ss.filter((x) => x.serie).length, b = se.filter((x) => x.serie).length, p = [];
          if (ss.length) p.push("Saimo " + n(ss.length - a) + " filmes \xB7 " + n(a) + " s\xE9ries");
          if (se.length) p.push("Seu cat\xE1logo " + n(se.length - b) + " filmes \xB7 " + n(b) + " s\xE9ries");
          if (cx.tmdb && cx.ponte) p.push("Fornecedor " + (dp.f || dp.s ? n(dp.f ? dp.f.size : 0) + " filmes \xB7 " + n(dp.s ? dp.s.size : 0) + " s\xE9ries" : cx.apiF || cx.apiS ? "lista n\xE3o carregou" : "sem lista (TMDB completo)"));
          sm.textContent = p.length ? p.join(" | ") : "Cat\xE1logo ainda n\xE3o carregou. Tente de novo.";
        }).catch(() => {
          sm.textContent = "N\xE3o foi poss\xEDvel contar agora.";
        });
      } })
    );
    const w = h("div", { class: "as-w" });
    m.append(w);
    w.append(topo, h("div", { class: "as-sec" }, "VERS\xC3O"), vcard, h("div", { class: "as-sec" }, "RELAT\xD3RIOS DE ERRO"), rel, h("div", { class: "as-nota" }, "ID do aparelho: " + X.trk.id()), h("div", { class: "as-sec" }, "SOBRE"), sobre);
  }async function testaCatalogo(X) {
    X.toast("Testando as fontes... aguarde uns segundos.", 4e3);
    const hosts = ["https://filmes-saimo.pages.dev/", "https://mix-filmes.pages.dev/", "https://canais-saimo.pages.dev/", "https://mix-canais.pages.dev/"];
    const arq = ["fichas.txt", "bases.txt", "indice.txt", "series-S.txt", "series-S-1.txt", "filmes-A.txt", "catalogo.txt", "destaques.txt"];
    const lin = ["Drekz " + (typeof VER !== "undefined" ? VER : "") + " \xB7 teste de cat\xE1logo"];
    const um = async (u) => {
      const c = typeof AbortController !== "undefined" ? new AbortController() : null;
      const t = setTimeout(() => c && c.abort(), 8e3);
      try {
        const r = await fetch(u, c ? { signal: c.signal, cache: "no-store" } : { cache: "no-store" });
        const tx = await r.text();
        return u.replace(/^https:\/\//, "") + " -> " + r.status + " " + tx.length + "B | " + tx.slice(0, 140).replace(/\s+/g, " ");
      } catch (e) {
        return u.replace(/^https:\/\//, "") + " -> ERRO " + (e && e.message || e);
      } finally {
        clearTimeout(t);
      }
    };
    for (const h of hosts) {
      const isC = /canais/.test(h);
      const L = await Promise.all((isC ? ["catalogo.txt", ""] : arq).map((f) => um(h + f)));
      L.forEach((x) => lin.push(x));
    }
    try {
      const B = await bases();
      lin.push("bases carregadas: " + Object.keys(B).length);
      const F = await fichas();
      lin.push("fichas: " + F.length);
      const fm = F.filter((x) => !x.serie && !x.m3u).slice(0, 3), fs = F.filter((x) => x.serie && !x.m3u).slice(0, 2);
      for (const it of fm) {
        const r = await fontesFilme(it).catch((e) => ({ length: "erro " + (e && e.message) }));
        lin.push("filme " + it.title + " -> fontes: " + r.length);
      }
      for (const it of fs) {
        const r = await temporadas(it).catch((e) => ({ length: "erro " + (e && e.message) }));
        lin.push("serie " + it.title + " -> temporadas: " + r.length + " eps com fonte: " + (r.length ? r[0].eps.filter((e) => e.sources.length).length + "/" + r[0].eps.length : 0));
      }
    } catch (e) {
      lin.push("erro no teste: " + (e && e.message));
    }
    const txt = lin.join("\n");
    X.toast(copiaTexto(txt) ? "Resultado copiado. Cole no chat." : "N\xE3o consegui copiar neste aparelho.", 5e3);
  }
  
