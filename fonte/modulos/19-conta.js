  // src/conta.js
  var conta = () => cache.get("conta", {});
  var salva2 = (o) => {
    const c = __spreadValues(__spreadValues({}, conta()), o);
    if (o === null) return cache.set("conta", {});
    cache.set("conta", c);
  };
  var contaEstado = () => {
    const c = conta();
    return c.token ? c.u : "Entrar";
  };
  var contaAtiva = () => !!conta().token || !!cache.get("conta_ativa", false);
  var cfgJ = null;
  var cfgT = 0;
  async function cfg2() {
    if (cfgJ && Date.now() - cfgT < 36e5) return cfgJ;
    const d = window.__DREKZ;
    try {
      cfgJ = JSON.parse(await get((d ? d.base : baseSite()) + "v2/config.json?t=" + Date.now(), { timeout: 8e3, cache: "no-store" }));
      cache.set("conta_obrig", !!(cfgJ && cfgJ.sync && cfgJ.conta_obrig));
    } catch (e) {
      cfgJ = cfgJ || {};
    }
    cfgT = Date.now();
    cache.set("conta_ativa", !!(cfgJ && cfgJ.sync));
    return cfgJ;
  }
  var baseSite = () => window.__DREKZ && window.__DREKZ.base || "https://jogadorum.github.io/drekz-updates/";
  async function api(rota, corpo) {
    const c = await cfg2();
    if (!c.sync) throw new Error("O servi\xE7o de contas ainda n\xE3o foi ativado.");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null, tm = setTimeout(() => ctl && ctl.abort(), 15e3);
    try {
      const r = await fetch(c.sync.replace(/\/+$/, "") + rota, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(corpo || {}), signal: ctl && ctl.signal });
      let j;
      try {
        j = await r.json();
      } catch (e) {
        throw new Error("Sem resposta do servidor (" + r.status + ").");
      }
      if (!j.ok) {
        const e = new Error(j.erro || "Erro");
        e.st = r.status;
        e.cs = j.st;
        throw e;
      }
      return j;
    } catch (e) {
      if (e.name === "AbortError") throw new Error("O servidor demorou demais. Tente de novo.");
      if (/Failed to fetch|NetworkError|Load failed/i.test(e.message)) throw new Error("Sem conex\xE3o com o servidor.");
      throw e;
    } finally {
      clearTimeout(tm);
    }
  }

  function telaAvatar(m) {
    const u = conta();
    const prev = h("div", { class: "ct-av ct-big" });
    const st = h("div", { class: "ct-tx", style: "min-height:30px" });
    const mostra = () => avatarFill(prev, avatarPerfil(), perfilNome());
    async function escolher(av) {
      if (perfilId() !== "1") {
        const o = pfLer();
        o.lista = o.lista.map((x) => x.id === perfilId() ? Object.assign({}, x, { av }) : x);
        pfSalvar(o);
        mostra();
        grade();
        st.textContent = "Foto atualizada.";
        return;
      }
      try {
        localStorage.setItem("drekz2_av", av);
        localStorage.setItem("drekz2_avh", "");
      } catch (e) {
      }
      mostra();
      grade();
      if (window.__pfbRefresh) window.__pfbRefresh();
      st.textContent = "Salvando...";
      try {
        await api("/avatar", { token: conta().token, a: av });
        st.textContent = "Foto atualizada.";
        sincroniza(false);
      } catch (e) {
        st.textContent = "Foto trocada neste aparelho, mas n\xE3o foi enviada \xE0 conta: " + String(e && e.message || "erro") + (e && e.st ? " (" + e.st + ")" : "");
      }
      try {
        if (typeof toast === "function") toast(st.textContent);
      } catch (e) {
      }
    }
    const gr = h("div", { class: "av-g" });
    function grade() {
      gr.textContent = "";
      const cur = avatarPerfil();
      AVATARES.forEach((a, i) => {
        const id = "p" + (i + 1);
        const e = h("div", { class: "av-o f" + (cur === id ? " cur" : ""), title: a[0], onclick: () => escolher(id) });
        e.innerHTML = a[1];
        gr.append(e);
      });
    }
    function enviarFoto(file) {
      if (!file) {
        st.textContent = "Nenhuma imagem escolhida.";
        return;
      }
      st.textContent = "Lendo a foto...";
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = async () => {
          const c = document.createElement("canvas");
          c.width = c.height = 192;
          const x = c.getContext("2d"), lado = Math.min(im.width, im.height);
          x.drawImage(im, (im.width - lado) / 2, (im.height - lado) / 2, lado, lado, 0, 0, 192, 192);
          let q = 0.85, d = c.toDataURL("image/jpeg", q);
          while (d.length > 38000 && q > 0.3) {
            q -= 0.1;
            d = c.toDataURL("image/jpeg", q);
          }
          escolher(d);
        };
        im.onerror = () => st.textContent = "N\xE3o consegui abrir essa imagem.";
        im.src = rd.result;
      };
      rd.onerror = () => st.textContent = "N\xE3o consegui ler a foto.";
      rd.readAsDataURL(file);
    }
    const podeFoto = false;
    const inp = h("input", { type: "file", accept: "image/*", style: "display:none", onclick: (e) => e.stopPropagation(), onchange: (e) => enviarFoto(e.target.files[0]) });
    mostra();
    grade();
    m.append(h(
      "div",
      { class: "ct" },
      h("div", { class: "ct-h" }, prev, h("div", { class: "ct-hi" }, h("div", { class: "ct-n" }, "Foto de perfil"), h("div", { class: "ct-s" }, "Escolha o seu personagem"))),
      h("div", { class: "ct-c" }, h("div", { class: "ct-ct" }, "Personagens"), gr, st),
      podeFoto ? h("div", { class: "ct-r f", onclick: () => inp.click() }, h("div", { class: "ct-rt" }, "Enviar minha foto"), h("div", { class: "ct-ch" }, "\u203A"), inp) : null,
      h("div", { class: "ct-r f", onclick: () => escolher("") }, h("div", { class: "ct-rt" }, "Usar a inicial do meu nome"), h("div", { class: "ct-ch" }, "\u203A")),
      h("div", { class: "ct-r f", onclick: () => window.__drekz.go("conta") }, h("div", { class: "ct-rt" }, "Voltar"), h("div", { class: "ct-ch" }, "\u2039"))
    ));
    focusFirst(m);
  }
  function limpaLocal() {
    try {
      ["prog", "favs", "favt", "marc", "ap", "listas", "listas2", "av", "avh", "perfis", "pid", "p2_prog", "p2_favs", "p2_favt", "p2_marc", "p2_ap", "p3_prog", "p3_favs", "p3_favt", "p3_marc", "p3_ap", "p4_prog", "p4_favs", "p4_favt", "p4_marc", "p4_ap", "p5_prog", "p5_favs", "p5_favt", "p5_marc", "p5_ap"].forEach((k) => localStorage.removeItem("drekz2_" + k));
    } catch (e) {
    }
    try {
      espelha({});
    } catch (e) {
    }
  }
  function saiConta() {
    salva2(null);
    limpaLocal();
    cache.set("dono", "");
    try {
      recarregar();
    } catch (e) {
    }
  }
  function trocaDono(u) {
    u = String(u || "").toLowerCase();
    const d = cache.get("dono", "");
    if (d !== u) limpaLocal();
    cache.set("dono", u);
  }
  var ocupado3 = false;
  var apVisto = "";
  function pedido(ap, manual) {
    if (!ap || !ap.c) {
      cache.set("ap", null);
      return;
    }
    cache.set("ap", { c: ap.c, n: ap.n, t: Date.now() });
    if (ap.c !== apVisto || manual) {
      apVisto = ap.c;
      toast("Um aparelho novo (" + (ap.n || "?") + ") quer entrar na sua conta. C\xF3digo: " + ap.c + ". Se n\xE3o foi voc\xEA, ignore.", 2e4);
    }
  }
  async function sincroniza(manual) {
    const c = conta();
    if (!c.token || ocupado3) return false;
    ocupado3 = true;
    const pid0 = perfilId();
    try {
      const prog = {}, p = progress.all();
      for (const k in p) if (/^[fs]_/.test(k) && p[k] && p[k].title) prog[k] = p[k];
      const r = await api("/sync", { token: c.token, prog, fav: favs.mapa(), lst: listasMapa(), pid: perfilId(), pft: pfLer().t || 0, avh: (() => { try { return localStorage.getItem("drekz2_avh") || ""; } catch (e) { return ""; } })() });
      if (perfilId() !== pid0) {
        ocupado3 = false;
        setTimeout(() => sincroniza(false), 300);
        return false;
      }
      const a = progress.mergeIn(r.prog), b = favs.mergeIn(r.fav), l = listasMerge(r.lst);
      if (l) recarregar();
      salva2({ ult: Date.now() });
      if (r.u && r.u !== c.u) {
        salva2({ u: r.u });
        cache.set("dono", String(r.u).toLowerCase());
      }
      if (typeof r.email === "string" && r.email !== (c.e || "")) salva2({ e: r.email });
      if (r.pf) pfMescla(r.pf);
      else if (pfLer().t > (r.pft || 0)) pfEnvia();
      if (typeof r.av === "string") {
        try {
          localStorage.setItem("drekz2_av", r.av);
          localStorage.setItem("drekz2_avh", r.avh || "");
        } catch (e) {
        }
      }
      pedido(r.ap, manual);
      if (manual) toast(a || b || l ? "Sincronizado: dados de outros aparelhos chegaram." : "Tudo sincronizado.");
      try {
        dispatchEvent(new Event("drekz-conta"));
      } catch (e) {
      }
      return true;
    } catch (e) {
      try {
        errLog("sync: " + (e && e.st || "?") + " " + (e && e.message || ""));
      } catch (x) {
      }
      if (e.st === 401 && !manual && Date.now() - (c.tIn || 0) < 3e5 && (sincroniza._r = (sincroniza._r || 0) + 1) <= 6) {
        // login acabou de acontecer: o servidor pode ainda nao enxergar a sessao nova. Tenta de novo sem deslogar.
        setTimeout(() => sincroniza(false), 8e3);
        return false;
      }
      if (e.st === 401) {
        try {
          errLog("sessao removida (401)");
        } catch (x) {
        }
        salva2(null);
        toast(e.cs ? e.message : "Sua sess\xE3o expirou. Entre na conta de novo.", 8e3);
        setTimeout(() => exigeConta(), 400);
      } else if (manual) toast(e.message, 4e3);
      return false;
    } finally {
      ocupado3 = false;
    }
  }
  function iniciaConta() {
    if (conta().token && !cache.get("dono", "")) {
      limpaLocal();
      cache.set("dono", String(conta().u || "").toLowerCase());
    }
    setTimeout(() => cfg2(), 3e3);
    setTimeout(() => sincroniza(false), 6e3);
    setInterval(() => sincroniza(false), 6e5);
    let t = 0;
    addEventListener("drekz-prog", () => {
      if (!conta().token) return;
      clearTimeout(t);
      t = setTimeout(() => sincroniza(false), 45e3);
    });
  }
  var btn = (t, fn, x) => h("div", { class: "btn f" + (x ? " pri" : ""), onclick: fn }, t);
  var aparelho2 = () => {
    const u = navigator.userAgent || "";
    return /Tizen/i.test(u) ? "TV Samsung" : /Android/i.test(u) ? "Android" : "Navegador";
  };
  var aleat = (n) => {
    const A = "abcdefghjkmnpqrstuvwxyz23456789";
    let s = "";
    const b = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(b);
    for (let i = 0; i < n; i++) s += A[b[i] % A.length];
    return s;
  };
  var agrupa = (c) => String(c).replace(/(.{3})(?=.)/g, "$1 ");
  function telaConta(m, opt) {
    opt = opt || {};
    if (!window.DrekzMob && !conta().token && !opt.gate && !opt.ov) {
      const raiz2 = document.getElementById("app") || document.body, el3 = h("div", { id: "gate", class: "lgn" });
      if (document.getElementById("gate")) return;
      raiz2.append(el3);
      setScope(() => el3);
      let off3 = null;
      const fim = (ok) => {
        off3 && off3();
        off3 = null;
        el3.remove();
        setScope(() => document.getElementById("ui"));
        ok ? go("conta", null, { push: false }) : voltar() || go("inicio", null, { push: false });
      };
      off3 = onBack(() => fim(false));
      telaConta(el3, { ov: true, onOk: () => fim(true), onNao: () => fim(false) });
      return;
    }
    m.innerHTML = "";
    const LG = !window.DrekzMob && !!(opt.gate || opt.ov), MOB = !!window.DrekzMob;
    const tit = h("h1", null, opt.gate ? "Entre para usar o Drekz TV" : "Conta");
    const corpo = h("div"), msg2 = h("div", { class: "vazio", style: "padding:6px 8px 14px;min-height:34px" });
    if (LG) {
      m.classList.add("lgn");
      m.append(
        h(
          "div",
          { class: "lg-b" },
          h("div", { class: "lg-logo" }, "DREKZ"),
          h("div", { class: "lg-mid" }, h("div", { class: "lg-h lg-h1" }, "Sua TV,", h("br"), "sua conta,", h("br"), "tudo junto."), h("div", { class: "lg-h lg-h2" }, "Bem-vindo", h("br"), "de volta."), h("div", { class: "lg-ben" }, ["Favoritos em todos os aparelhos", "Continue de onde parou", "Controle a TV pelo celular"].map((t) => h("div", null, h("span", null, "\u2713"), t))), h("div", { class: "lg-alt" }, "Prefere o celular?", h("br"), "Volte e use o QR code.")),
          h("div", { class: "lg-v" }, "Pr\xE9-Alpha " + VER)
        ),
        h("div", { class: "lg-r" }, corpo, msg2)
      );
    } else m.append(tit, msg2, corpo);
    const aviso3 = (t) => {
      msg2.textContent = t || "";
    };
    let parar = null;
    const limpa2 = () => {
      if (parar) {
        parar();
        parar = null;
      }
      corpo.innerHTML = "";
    };
    const foco = () => {
      const f0 = corpo.querySelector("[data-first]") || corpo.querySelector(".f");
      focus(f0);
      [250, 900, 2200, 4500].forEach((ms) => setTimeout(() => {
        const c = document.querySelector(".f.on");
        if (f0 && f0.isConnected && (!c || !m.contains(c))) focus(f0);
      }, ms));
    };
    async function inicio() {
      limpa2();
      aviso3("");
      m.classList.remove("f2");
      if (!LG && msg2.parentNode !== m) m.insertBefore(msg2, corpo);
      tit.style.display = MOB && !conta().token ? "none" : "";
      const c = await cfg2();
      if (!c.sync) {
        corpo.append(h("div", { class: "vazio" }, "O servi\xE7o de contas ainda n\xE3o foi ativado nesta vers\xE3o do Drekz."));
        return;
      }
      const u = conta();
      if (u.token) {
        if (opt.gate || opt.ov) {
          opt.onOk && opt.onOk();
          return;
        }
        const ap = cache.get("ap", null);
        if (ap && Date.now() - ap.t < 3e5) corpo.append(h("div", { style: "font-size:28px;max-width:900px;margin:0 0 16px;padding:14px 18px;border-radius:14px;background:var(--card)" }, "Um aparelho novo (" + (ap.n || "?") + ") quer entrar na sua conta. C\xF3digo: ", h("b", null, ap.c), ". Se n\xE3o foi voc\xEA, ignore."));
        aviso3("");
        const row = (t, val, fn, cls) => h("div", { class: "ct-r f" + (cls || ""), onclick: fn }, h("div", { class: "ct-rt" }, t), val ? h("div", { class: "ct-rv" }, val) : null, h("div", { class: "ct-ch" }, "\u203A"));
        corpo.append(h(
          "div",
          { class: "ct" },
          h("div", { class: "ct-h" }, (() => { const a = h("div", { class: "ct-av f", onclick: () => window.__drekz.go("avatar") }); avatarFill(a, avatarPerfil(), perfilNome()); a.append(h("i", { class: "ct-ed" }, "\u270E")); return a; })(), h("div", { class: "ct-hi" }, h("div", { class: "ct-n" }, u.u), h("div", { class: "ct-s" }, h("i", { class: "ct-d" }), u.ult ? "Sincronizado \xE0s " + new Date(u.ult).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Ainda n\xE3o sincronizado")), h("div", { class: "ct-e" }, u.e || "Sem e-mail salvo")),
          h("div", { class: "ct-c" }, h("div", { class: "ct-ct" }, "Sincroniza\xE7\xE3o"), h("div", { class: "ct-tx" }, 'Seus favoritos, "Continuar assistindo" e listas ficam iguais em todos os aparelhos desta conta.'), btn("Sincronizar agora", async () => {
            aviso3("Sincronizando...");
            await sincroniza(true);
            inicio();
          }, 1)),
          h(
            "div",
            { class: "ct-c" },
            h("div", { class: "ct-ct" }, "Dados da conta"),
            row("Nome de usu\xE1rio", u.u, () => formulario("usuario")),
            row("E-mail de recupera\xE7\xE3o", u.e || "Adicionar", () => formulario("email")),
            row("Sair deste aparelho", "", () => {
              saiConta();
              toast("Voc\xEA saiu da conta.");
              inicio();
              setTimeout(() => exigeConta(), 300);
            })
          ),
          row("Apagar minha conta", "", () => formulario("apagar"), " ct-red")
        ));
      } else {
        if (LG) return qr();
        if (MOB) return formulario("entrar", { l3: 1 });
        corpo.append(
          h("div", { class: "vazio", style: "max-width:900px" }, opt.gate ? "Para usar o Drekz TV, entre ou crie uma conta gratuita. N\xE3o precisa de e-mail nem de pagamento. Ela guarda o que voc\xEA assiste, para continuar de onde parou em qualquer TV ou celular." : 'Entre para levar seus favoritos e o "Continuar assistindo" para a TV, o celular e outros aparelhos. \xC9 opcional.'),
          btn("Entrar com o celular (QR code)", () => qr(), 1),
          btn("Entrar com usu\xE1rio e senha", () => formulario("entrar")),
          btn("Criar conta", () => formulario("criar")),
          btn("Esqueci a senha", () => formulario("esqueci"))
        );
      }
      foco();
    }
    async function qr() {
      limpa2();
      aviso3("Gerando c\xF3digo...");
      const seg = aleat(24);
      let r;
      try {
        r = await api("/vinc/novo", { s: seg });
      } catch (e) {
        aviso3(e.message);
        corpo.append(btn("Tentar de novo", qr, 1));
        if (LG && opt.ov) corpo.append(btn("Agora n\xE3o", () => opt.onNao && opt.onNao()));
        foco();
        return;
      }
      const url3 = baseSite() + "conta/?c=" + r.c;
      let cv;
      try {
        cv = qrCanvas(url3, LG ? 300 : 420);
      } catch (e) {
        cv = h("div", { class: "vazio" }, "N\xE3o foi poss\xEDvel desenhar o QR code.");
      }
      cv.style.cssText = LG ? "border-radius:22px;flex:none;width:280px;height:280px" : "border-radius:14px;flex:none";
      aviso3("");
      if (LG) {
        const pas = (n, ...t) => h("div", { class: "lg-p" }, h("span", null, n), h("div", null, ...t));
        const bg = (t, fn, cls, first) => h("div", { class: "lgb f " + (cls || ""), onclick: fn, "data-first": first ? 1 : null }, t);
        corpo.append(
          h("div", { class: "lg-t" }, h("div", { class: "lg-t1" }, opt.gate ? "Entre para usar o Drekz TV" : "Entrar na conta"), h("div", { class: "lg-t2" }, "O jeito mais r\xE1pido \xE9 pelo celular: sem digitar nada na TV.")),
          h("div", { class: "lg-qc" }, cv, h("div", { class: "lg-st" }, pas(1, "Aponte a c\xE2mera do celular para o c\xF3digo"), pas(2, "Entre ou crie a conta na p\xE1gina que abrir"), pas(3, "Toque em ", h("b", null, "Vincular TV")), h("div", { class: "lg-cd" }, "Sem c\xE2mera? Abra ", h("b", null, url3.replace(/^https?:\/\//, "").replace(/\?.*/, "")), " e digite ", h("b", null, agrupa(r.c))))),
          h("div", { class: "lg-bt" }, bg("Entrar com usu\xE1rio e senha", () => formulario("entrar"), "pri", 1), h("div", { class: "lg-b2" }, bg("Criar conta", () => formulario("criar")), opt.ov ? bg("Agora n\xE3o", () => opt.onNao && opt.onNao()) : null)),
          h("div", { class: "lg-ft" }, "Entrando, seus favoritos e o \u201CContinuar assistindo\u201D ficam iguais em todos os seus aparelhos.")
        );
      } else corpo.append(
        h(
          "div",
          { style: "display:flex;gap:44px;align-items:center;margin-bottom:22px" },
          cv,
          h(
            "div",
            { style: "font-size:26px;line-height:1.45;max-width:760px" },
            h("div", null, "1. Aponte a c\xE2mera do celular para o QR code."),
            h("div", null, "2. Entre (ou crie a conta) e toque em ", h("b", null, "Vincular TV"), "."),
            h("div", { style: "margin-top:16px;color:var(--mu);font-size:22px" }, "Sem c\xE2mera? Abra ", h("b", { style: "color:var(--tx)" }, url3.replace(/^https?:\/\//, "").replace(/\?.*/, "")), " e digite o c\xF3digo:"),
            h("div", { style: "font-size:56px;font-weight:800;letter-spacing:6px;margin-top:6px" }, agrupa(r.c)),
            h("div", { style: "color:var(--mu);font-size:20px;margin-top:6px" }, "O c\xF3digo vale 5 minutos.")
          )
        ),
        btn("Gerar outro c\xF3digo", qr),
        btn("Voltar", inicio)
      );
      foco();
      let vivo = true;
      parar = () => {
        vivo = false;
      };
      const t0 = Date.now();
      const volta = async () => {
        if (!vivo || !cv.isConnected) return;
        if (Date.now() - t0 > 3e5) {
          if (LG) return qr();
          aviso3("O c\xF3digo expirou.");
          return;
        }
        try {
          const v = await api("/vinc/ver", { c: r.c, s: seg });
          if (v.st === "ok") {
            try {
              salva2({ u: v.u, token: v.token, ult: 0, tIn: Date.now() });
              toast("Conectado como " + v.u, 3500);
              try {
                const ev2 = new Event("drekz-conta-vinc");
                ev2.ip = v.ip || "";
                dispatchEvent(ev2);
              } catch (e) {
              }
              await sincroniza(true);
            } catch (e) {
              aviso3("Conta vinculada, mas deu um erro ao sincronizar: " + (e && e.message || e));
            }
            if (vivo) inicio();
            return;
          }
          if (v.st === "expirou") {
            if (LG) return qr();
            aviso3("O c\xF3digo expirou. Toque em Gerar outro c\xF3digo.");
            return;
          }
          aviso3("Aguardando o celular confirmar...");
        } catch (e) {
          aviso3("N\xE3o consegui conferir com o servidor (" + (e && e.message || e) + "). Vou tentar de novo...");
        }
        setTimeout(volta, 2500);
      };
      setTimeout(volta, 2500);
    }
    function formulario(modo, ctx) {
      limpa2();
      aviso3("");
      ctx = ctx || {};
      const L3 = MOB;
      if (L3) m.insertBefore(msg2, corpo);
      m.classList.toggle("f2", LG);
      tit.style.display = L3 ? "none" : "";
      const campos = {
        entrar: [["u", "Usu\xE1rio", 0], ["p", "Senha", 1]],
        criar: [["u", "Usu\xE1rio (3 a 20: letras min\xFAsculas, n\xFAmeros . _ -)", 0], ["p", "Senha (m\xEDnimo 6)", 1], ["e", "E-mail de recupera\xE7\xE3o (opcional)", 0]],
        recuperar: [["u", "Usu\xE1rio", 0], ["r", "C\xF3digo de recupera\xE7\xE3o (12 caracteres)", 0], ["n", "Nova senha (m\xEDnimo 6)", 1]],
        apagar: [["p", "Digite sua senha para apagar a conta", 1]],
        aprovar: [["c", "C\xF3digo de 6 n\xFAmeros", 0]],
        usuario: [["n", "Novo usu\xE1rio (3 a 20: letras min\xFAsculas, n\xFAmeros . _ -)", 0], ["p", "Sua senha", 1]],
        email: [["e", "Seu e-mail", 0], ["p", "Sua senha", 1]],
        emailcod: [["c", "C\xF3digo de 6 n\xFAmeros enviado ao e-mail", 0]],
        esqueci: [["u", "Usu\xE1rio ou e-mail", 0]],
        redefinir: [["c", "C\xF3digo de 6 n\xFAmeros enviado ao e-mail", 0], ["n", "Nova senha (m\xEDnimo 6)", 1]]
      }[modo];
      const titulo = { entrar: "Entrar", criar: "Criar conta", recuperar: "Recuperar senha", apagar: "Apagar conta", aprovar: "Confirmar aparelho", usuario: "Trocar usu\xE1rio", email: "Salvar e-mail", emailcod: "Confirmar e-mail", esqueci: "Enviar c\xF3digo", redefinir: "Criar nova senha" }[modo];
      const ins = {};
      let alvo = null;
      const linhas = campos.map(([k, ph, sn], i) => {
        const inp = h("input", { class: "f", type: sn ? "password" : "text", placeholder: LG || L3 ? ph.split(" (")[0] : ph, autocomplete: "off", autocapitalize: "off", spellcheck: "false", style: LG || L3 ? null : "width:100%;max-width:720px;font-size:26px;padding:12px 18px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin-bottom:12px;display:block" });
        if (LG || L3) inp.classList.add("lgi");
        if (i === 0) inp.setAttribute("data-first", "1");
        ins[k] = inp;
        inp.addEventListener("drekzfoco", () => {
          alvo = inp;
        });
        inp.addEventListener("click", () => {
          alvo = inp;
        });
        return inp;
      });
      alvo = linhas[0];
      let up = false;
      const kb = h("div", { class: "kb" + (LG ? " lgk" : "") }), teclas = LG ? "1234567890qwertyuiopasdfghjkl.zxcvbnm_-@".split("").concat(["Aa", "!", "#", "$", "%", "&", "*", "+", "?", "\u232B"]) : "abcdefghijklmnopqrstuvwxyz0123456789._-@!#$%&*".split("").concat(["Aa", "\u232B"]);
      const desenhaKb = () => {
        kb.innerHTML = "";
        teclas.forEach((t) => kb.append(h("div", { class: "k f", onclick: () => {
          if (!alvo) return;
          if (t === "\u232B") alvo.value = alvo.value.slice(0, -1);
          else if (t === "Aa") {
            up = !up;
            desenhaKb();
            return;
          } else alvo.value += up ? t.toUpperCase() : t;
        } }, t === "Aa" || t === "\u232B" ? t : up ? t.toUpperCase() : t)));
      };
      desenhaKb();
      const enviar = async () => {
        const v = (k) => ins[k] ? ins[k].value : "";
        aviso3("Aguarde...");
        try {
          if (modo === "entrar") {
            const base2 = { u: v("u").trim(), p: v("p"), dev: aparelho2() };
            let r;
            try {
              r = await api("/entrar", base2);
            } catch (e) {
              if (e.cs === "pausada") {
                pausada(base2);
                return;
              }
              throw e;
            }
            if (r.st === "aprovar") {
              aprovar(base2, r.em);
              return;
            }
            await entrou(r);
          } else if (modo === "aprovar") {
            const r = await api("/entrar", __spreadProps(__spreadValues({}, ctx.base), { ap: v("c").trim() }));
            await entrou(r);
          } else if (modo === "criar") {
            const r = await api("/registrar", { u: v("u").trim().toLowerCase(), p: v("p"), e: v("e").trim() });
            trocaDono(r.u);
            salva2({ u: r.u, token: r.token, ult: 0, tIn: Date.now() });
            codigoRec(r.recuperacao);
          } else if (modo === "recuperar") {
            const r = await api("/recuperar", { u: v("u").trim(), p: v("r"), n: v("n") });
            trocaDono(r.u);
            salva2({ u: r.u, token: r.token, ult: 0, tIn: Date.now() });
            toast("Senha alterada. Conectado como " + r.u, 4e3);
            await sincroniza(true);
            inicio();
          } else if (modo === "usuario") {
            const r = await api("/usuario", { token: conta().token, n: v("n").trim().toLowerCase(), p: v("p") });
            salva2({ u: r.u });
            cache.set("dono", String(r.u).toLowerCase());
            toast("Usu\xE1rio alterado para " + r.u, 4e3);
            inicio();
          } else if (modo === "email") {
            const v0 = v("e").trim();
            const r = await api("/email", { token: conta().token, e: v0, p: v("p") });
            formulario("emailcod", {});
            aviso3("Enviamos um c\xF3digo para " + v0 + ". Veja tamb\xE9m o spam.");
          } else if (modo === "emailcod") {
            const r = await api("/email/ok", { token: conta().token, c: v("c").trim() });
            salva2({ e: r.email });
            toast("E-mail salvo: " + r.email, 4e3);
            inicio();
          } else if (modo === "esqueci") {
            await api("/senha/pedir", { u: v("u").trim() });
            const id = v("u").trim();
            formulario("redefinir", { id });
            aviso3("Se existir uma conta com e-mail salvo, enviamos um c\xF3digo. Veja tamb\xE9m o spam.");
          } else if (modo === "redefinir") {
            const r = await api("/senha/redefinir", { u: ctx.id, c: v("c").trim(), n: v("n") });
            trocaDono(r.u);
            salva2({ u: r.u, token: r.token, ult: 0, tIn: Date.now() });
            toast("Senha alterada. Conectado como " + r.u, 4e3);
            await sincroniza(true);
            inicio();
          } else if (modo === "apagar") {
            await api("/apagar", { token: conta().token, p: v("p") });
            saiConta();
            toast("Conta apagada.");
            inicio();
            setTimeout(() => exigeConta(), 300);
          }
        } catch (e) {
          aviso3(e.message);
        }
      };
      const col = h("div", { style: "flex:none" });
      col.append(kb);
      const rotulo = (inp, ph) => h("label", { class: "lg-f" }, h("span", null, ph.split(" (")[0]), ph.includes(" (") ? h("small", null, "(" + ph.split(" (").slice(1).join(" (")) : null, inp);
      if (LG) {
        const tt = { entrar: "Entrar com usu\xE1rio e senha", criar: "Criar conta", recuperar: "Recuperar senha", apagar: "Apagar conta", aprovar: "Confirmar aparelho", usuario: "Trocar nome de usu\xE1rio", email: "Salvar conta com e-mail", emailcod: "Confirmar e-mail", esqueci: "Esqueci a senha", redefinir: "Nova senha" }[modo];
        const dica = { criar: "Usu\xE1rio: 3 a 20 letras min\xFAsculas, n\xFAmeros . _ -  \xB7  Senha: m\xEDnimo 6", recuperar: "Perdeu o c\xF3digo tamb\xE9m? Fale com o suporte do Drekz pelo e-mail que voc\xEA cadastrou." }[modo];
        corpo.append(...[
          h("div", { class: "lg-t1 f2t" }, tt),
          dica ? h("div", { class: "lg-dica" }, dica) : null,
          h("div", { class: "lg-fs" }, linhas.map((inp, i) => rotulo(inp, campos[i][1]))),
          kb,
          h("div", { class: "lg-ac" }, h("div", { class: "lgb pri f", onclick: enviar }, titulo), h("div", { class: "lgb f", onclick: inicio }, "Voltar"), modo === "entrar" ? h("div", { class: "lg-esq f", onclick: () => formulario("esqueci") }, "Esqueci a senha") : modo === "esqueci" ? h("div", { class: "lg-esq f", onclick: () => formulario("recuperar") }, "Tenho o c\xF3digo de recupera\xE7\xE3o") : null)
        ].filter(Boolean));
        foco();
        return;
      }
      if (L3) {
        const tt = { entrar: ["Entre e leve", "tudo com voc\xEA."], criar: ["Crie sua conta", "em segundos."], recuperar: ["Recupere", "sua conta."], apagar: ["Apagar", "conta."], aprovar: ["Confirme", "este aparelho."], usuario: ["Novo", "usu\xE1rio."], email: ["Salve", "sua conta."], emailcod: ["Confirme", "o e-mail."], esqueci: ["Esqueci", "a senha."], redefinir: ["Crie uma", "senha nova."] }[modo];
        corpo.append(
          h("div", { class: "l3h" }, h("div", { class: "l3b" }, "DREKZ"), h("div", { class: "l3t" }, tt[0], h("br"), tt[1]), h("div", { class: "l3s" }, "Favoritos e hist\xF3rico em todos os aparelhos.")),
          h(
            "div",
            { class: "l3c" },
            linhas.map((inp, i) => rotulo(inp, campos[i][1])),
            modo === "entrar" ? h("div", { class: "l3e", onclick: () => formulario("esqueci", { l3: 1 }) }, "Esqueci a senha") : modo === "esqueci" ? h("div", { class: "l3e", onclick: () => formulario("recuperar", { l3: 1 }) }, "Tenho o c\xF3digo de recupera\xE7\xE3o") : null,
            h("div", { class: "l3btn pri", onclick: enviar }, titulo),
            modo === "entrar" ? h("div", { class: "l3ou" }, h("i"), "ou", h("i")) : null,
            modo === "entrar" ? h("div", { class: "l3btn", onclick: () => formulario("criar", { l3: 1 }) }, "Criar conta") : h("div", { class: "l3btn", onclick: inicio }, "Voltar"),
            msg2,
            modo === "entrar" ? h("div", { class: "l3dica" }, "J\xE1 est\xE1 na TV? Aponte a c\xE2mera do celular para o QR code da tela de login dela.") : null
          )
        );
        return;
      }
      corpo.append(h("h2", { style: "margin:0 0 12px" }, titulo), h("div", { style: "display:flex;gap:30px;align-items:flex-start" }, col, h(
        "div",
        { style: "flex:1;min-width:0" },
        ...linhas,
        btn(titulo, enviar, 1),
        btn("Cancelar", inicio),
        modo === "esqueci" ? btn("Tenho o c\xF3digo de recupera\xE7\xE3o", () => formulario("recuperar")) : null,
        modo === "recuperar" ? h("div", { class: "vazio", style: "font-size:20px" }, "Perdeu o c\xF3digo tamb\xE9m? Fale com o suporte do Drekz pelo e-mail que voc\xEA cadastrou.") : null
      )));
      foco();
    }
    async function entrou(r) {
      trocaDono(r.u);
      salva2({ u: r.u, token: r.token, ult: 0, tIn: Date.now() });
      toast("Conectado como " + r.u, 3500);
      await sincroniza(true);
      inicio();
    }
    function pausada(base2) {
      limpa2();
      aviso3("");
      corpo.append(
        h("div", { style: "font-size:26px;max-width:900px;line-height:1.5;margin-bottom:18px" }, "Sua conta est\xE1 pausada. Quer reativar e entrar agora?"),
        btn("Reativar e entrar", async () => {
          aviso3("Aguarde...");
          try {
            const r = await api("/entrar", __spreadProps(__spreadValues({}, base2), { reativar: 1 }));
            if (r.st === "aprovar") {
              aprovar(__spreadProps(__spreadValues({}, base2), { reativar: 1 }), r.em);
              return;
            }
            await entrou(r);
          } catch (e) {
            aviso3(e.message);
          }
        }, 1),
        btn("Cancelar", inicio)
      );
      foco();
    }
    function aprovar(base2, em) {
      formulario("aprovar", { base: base2, em });
      corpo.prepend(h("div", { class: "vazio", style: "max-width:1000px;margin-bottom:14px" }, em ? "Para proteger sua conta, enviamos um c\xF3digo de 6 n\xFAmeros para " + em + ". Digite-o aqui. Ele vale 5 minutos. Confira tamb\xE9m a caixa de spam." : "Para proteger sua conta, este aparelho precisa ser aprovado. Abra o Drekz em um aparelho onde voc\xEA j\xE1 est\xE1 logado: um c\xF3digo de 6 n\xFAmeros aparece l\xE1 (se n\xE3o aparecer, v\xE1 em Ajustes > Conta e toque em Sincronizar agora). Digite o c\xF3digo aqui. Ele vale 5 minutos. Sem acesso a nenhum aparelho? Use Recuperar senha com o c\xF3digo de recupera\xE7\xE3o."));
      foco();
    }
    function codigoRec(rec) {
      limpa2();
      aviso3("");
      const g = String(rec).replace(/(.{4})(?=.)/g, "$1-");
      corpo.append(
        h("div", { style: "font-size:26px;max-width:900px;line-height:1.5" }, "Conta criada! Anote seu ", h("b", null, "c\xF3digo de recupera\xE7\xE3o"), ". Ele aparece s\xF3 desta vez e serve para criar uma senha nova se voc\xEA esquecer a atual."),
        h("div", { style: "font-size:58px;font-weight:800;letter-spacing:5px;margin:22px 0" }, g),
        btn("J\xE1 anotei", () => {
          toast("Conectado como " + conta().u, 3e3);
          sincroniza(true);
          inicio();
        }, 1)
      );
      foco();
    }
    inicio();
  }
  async function exigeConta() {
    if (document.getElementById("gate")) return;
    let obrig = cache.get("conta_obrig", false);
    try {
      await cfg2();
      obrig = cache.get("conta_obrig", false);
    } catch (e) {
    }
    if (!obrig) return;
    const raiz2 = document.getElementById("app") || document.body;
    const el2 = h("div", { id: "gate" });
    raiz2.append(el2);
    setScope(() => el2);
    const off2 = onBack(() => {
    });
    const fecha = () => {
      off2();
      el2.remove();
      setScope(() => document.getElementById("ui"));
      try {
        window.__drekz && window.__drekz.go("inicio", null, { push: false });
      } catch (e) {
      }
    };
    const msg2 = (t, tent) => {
      el2.innerHTML = "";
      el2.append(h("h1", null, "Drekz TV"), h("div", { class: "vazio", style: "max-width:900px" }, t));
      if (tent) {
        const b = btn("Tentar de novo", () => valida(), 1);
        el2.append(b);
        focus(b);
      }
    };
    const login = () => telaConta(el2, { gate: true, onOk: fecha });
    async function valida() {
      if (!conta().token) {
        login();
        return;
      }
      msg2("Verificando sua conta...");
      const ok = await sincroniza(false);
      if (ok) {
        fecha();
        return;
      }
      if (!conta().token) {
        login();
        return;
      }
      msg2("N\xE3o consegui falar com o servidor de contas. Verifique a internet e tente de novo.", true);
    }
    valida();
  }
