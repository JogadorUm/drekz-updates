from core import *
# ---- cabeçalho / estrutura ----
rep('''  function telaConta(m, opt) {
    opt = opt || {};
    m.innerHTML = "";
    m.append(h("h1", null, opt.gate ? "Entre para usar o Drekz TV" : "Conta"));
    const corpo = h("div"), msg2 = h("div", { class: "vazio", style: "padding:6px 8px 14px;min-height:34px" });
    m.append(msg2, corpo);''','''  function telaConta(m, opt) {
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
          h("div", { class: "lg-mid" }, h("div", { class: "lg-h lg-h1" }, "Sua TV,", h("br"), "sua conta,", h("br"), "tudo junto."), h("div", { class: "lg-h lg-h2" }, "Bem-vindo", h("br"), "de volta."), h("div", { class: "lg-ben" }, ["Favoritos em todos os aparelhos", "Continue de onde parou", "Controle a TV pelo celular"].map((t) => h("div", null, h("span", null, "\\u2713"), t))), h("div", { class: "lg-alt" }, "Prefere o celular?", h("br"), "Volte e use o QR code.")),
          h("div", { class: "lg-v" }, "Pr\\xE9-Alpha " + VER)
        ),
        h("div", { class: "lg-r" }, corpo, msg2)
      );
    } else m.append(tit, msg2, corpo);''')
# ---- inicio: ajusta título (celular) e abre direto o QR (TV) ----
rep('''    async function inicio() {
      limpa2();
      aviso3("");
      const c = await cfg2();''','''    async function inicio() {
      limpa2();
      aviso3("");
      m.classList.remove("f2");
      if (!LG && msg2.parentNode !== m) m.insertBefore(msg2, corpo);
      tit.style.display = MOB && !conta().token ? "none" : "";
      const c = await cfg2();''')
rep('''        corpo.append(
          h("div", { class: "vazio", style: "max-width:900px" }, opt.gate ? "Para usar o Drekz TV''','''        if (LG) return qr();
        if (MOB) return formulario("entrar", { l3: 1 });
        corpo.append(
          h("div", { class: "vazio", style: "max-width:900px" }, opt.gate ? "Para usar o Drekz TV''')
rep('''        if (opt.gate) {
          opt.onOk && opt.onOk();
          return;
        }''','''        if (opt.gate || opt.ov) {
          opt.onOk && opt.onOk();
          return;
        }''')
# ---- QR (L1) ----
rep('''        aviso3(e.message);
        corpo.append(btn("Voltar", inicio));
        foco();
        return;
      }
      const url3 = baseSite() + "conta/?c=" + r.c;
      let cv;
      try {
        cv = qrCanvas(url3, 420);''','''        aviso3(e.message);
        corpo.append(btn("Tentar de novo", qr, 1));
        if (LG && opt.ov) corpo.append(btn("Agora n\\xE3o", () => opt.onNao && opt.onNao()));
        foco();
        return;
      }
      const url3 = baseSite() + "conta/?c=" + r.c;
      let cv;
      try {
        cv = qrCanvas(url3, LG ? 300 : 420);''')
rep('''      cv.style.cssText = "border-radius:14px;flex:none";
      aviso3("");
      corpo.append(
        h(''','''      cv.style.cssText = LG ? "border-radius:22px;flex:none;width:280px;height:280px" : "border-radius:14px;flex:none";
      aviso3("");
      if (LG) {
        const pas = (n, ...t) => h("div", { class: "lg-p" }, h("span", null, n), h("div", null, ...t));
        const bg = (t, fn, cls, first) => h("div", { class: "lgb f " + (cls || ""), onclick: fn, "data-first": first ? 1 : null }, t);
        corpo.append(
          h("div", { class: "lg-t" }, h("div", { class: "lg-t1" }, opt.gate ? "Entre para usar o Drekz TV" : "Entrar na conta"), h("div", { class: "lg-t2" }, "O jeito mais r\\xE1pido \\xE9 pelo celular: sem digitar nada na TV.")),
          h("div", { class: "lg-qc" }, cv, h("div", { class: "lg-st" }, pas(1, "Aponte a c\\xE2mera do celular para o c\\xF3digo"), pas(2, "Entre ou crie a conta na p\\xE1gina que abrir"), pas(3, "Toque em ", h("b", null, "Vincular TV")), h("div", { class: "lg-cd" }, "Sem c\\xE2mera? Abra ", h("b", null, url3.replace(/^https?:\\/\\//, "").replace(/\\?.*/, "")), " e digite ", h("b", null, agrupa(r.c))))),
          h("div", { class: "lg-bt" }, bg("Entrar com usu\\xE1rio e senha", () => formulario("entrar"), "pri", 1), h("div", { class: "lg-b2" }, bg("Criar conta", () => formulario("criar")), opt.ov ? bg("Agora n\\xE3o", () => opt.onNao && opt.onNao()) : null)),
          h("div", { class: "lg-ft" }, "Entrando, seus favoritos e o \\u201CContinuar assistindo\\u201D ficam iguais em todos os seus aparelhos.")
        );
      } else corpo.append(
        h(''')
rep('''        btn("Gerar outro c\\xF3digo", qr),
        btn("Voltar", inicio)
      );
      foco();
      let vivo = true;''','''        btn("Gerar outro c\\xF3digo", qr),
        btn("Voltar", inicio)
      );
      foco();
      let vivo = true;''')
rep('''        if (Date.now() - t0 > 3e5) {
          aviso3("O c\\xF3digo expirou.");
          return;
        }''','''        if (Date.now() - t0 > 3e5) {
          if (LG) return qr();
          aviso3("O c\\xF3digo expirou.");
          return;
        }''')
rep('''          if (v.st === "expirou") {
            aviso3(''','''          if (v.st === "expirou") {
            if (LG) return qr();
            aviso3(''')
# ---- formulário (L2 na TV, L3 no celular) ----
rep('''    function formulario(modo, ctx) {
      limpa2();
      aviso3("");''','''    function formulario(modo, ctx) {
      limpa2();
      aviso3("");
      ctx = ctx || {};
      const L3 = MOB && !conta().token;
      if (L3) m.insertBefore(msg2, corpo);
      m.classList.toggle("f2", LG);
      tit.style.display = L3 ? "none" : "";''')
rep('''style: "width:100%;max-width:720px;font-size:26px;padding:12px 18px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin-bottom:12px;display:block" });''','''style: LG || L3 ? null : "width:100%;max-width:720px;font-size:26px;padding:12px 18px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin-bottom:12px;display:block" });
        if (LG || L3) inp.classList.add("lgi");''')
rep('''const kb = h("div", { class: "kb" }), teclas = "abcdefghijklmnopqrstuvwxyz0123456789._-@!#$%&*".split("").concat(["Aa", "\\u232B"]);''','''const kb = h("div", { class: "kb" + (LG ? " lgk" : "") }), teclas = LG ? "1234567890qwertyuiopasdfghjkl.zxcvbnm_-@".split("").concat(["Aa", "!", "#", "$", "%", "&", "*", "+", "?", "\\u232B"]) : "abcdefghijklmnopqrstuvwxyz0123456789._-@!#$%&*".split("").concat(["Aa", "\\u232B"]);''')
rep('''      const col = h("div", { style: "flex:none" });
      col.append(kb);
      corpo.append(h("h2", { style: "margin:0 0 12px" }, titulo), h("div", { style: "display:flex;gap:30px;align-items:flex-start" }, col, h(''','''      const col = h("div", { style: "flex:none" });
      col.append(kb);
      const rotulo = (inp, ph) => h("label", { class: "lg-f" }, h("span", null, ph.split(" (")[0]), inp);
      if (LG) {
        const tt = { entrar: "Entrar com usu\\xE1rio e senha", criar: "Criar conta", recuperar: "Recuperar senha", apagar: "Apagar conta", aprovar: "Confirmar aparelho" }[modo];
        const dica = { criar: "Usu\\xE1rio: 3 a 20 letras min\\xFAsculas, n\\xFAmeros . _ -  \\xB7  Senha: m\\xEDnimo 6", recuperar: "Perdeu o c\\xF3digo tamb\\xE9m? Fale com o suporte do Drekz pelo e-mail que voc\\xEA cadastrou." }[modo];
        corpo.append(...[
          h("div", { class: "lg-t1 f2t" }, tt),
          dica ? h("div", { class: "lg-dica" }, dica) : null,
          h("div", { class: "lg-fs" }, linhas.map((inp, i) => rotulo(inp, campos[i][1]))),
          kb,
          h("div", { class: "lg-ac" }, h("div", { class: "lgb pri f", onclick: enviar }, titulo), h("div", { class: "lgb f", onclick: inicio }, "Voltar"), modo === "entrar" ? h("div", { class: "lg-esq f", onclick: () => formulario("recuperar") }, "Esqueci a senha") : null)
        ].filter(Boolean));
        foco();
        return;
      }
      if (L3) {
        const tt = { entrar: ["Entre e leve", "tudo com voc\\xEA."], criar: ["Crie sua conta", "em segundos."], recuperar: ["Recupere", "sua conta."], apagar: ["Apagar", "conta."], aprovar: ["Confirme", "este aparelho."] }[modo];
        corpo.append(
          h("div", { class: "l3h" }, h("div", { class: "l3b" }, "DREKZ"), h("div", { class: "l3t" }, tt[0], h("br"), tt[1]), h("div", { class: "l3s" }, "Favoritos e hist\\xF3rico em todos os aparelhos.")),
          h(
            "div",
            { class: "l3c" },
            linhas.map((inp, i) => rotulo(inp, campos[i][1])),
            modo === "entrar" ? h("div", { class: "l3e", onclick: () => formulario("recuperar", { l3: 1 }) }, "Esqueci a senha") : null,
            h("div", { class: "l3btn pri", onclick: enviar }, titulo),
            modo === "entrar" ? h("div", { class: "l3ou" }, h("i"), "ou", h("i")) : null,
            modo === "entrar" ? h("div", { class: "l3btn", onclick: () => formulario("criar", { l3: 1 }) }, "Criar conta") : h("div", { class: "l3btn", onclick: inicio }, "Voltar"),
            msg2,
            modo === "entrar" ? h("div", { class: "l3dica" }, "J\\xE1 est\\xE1 na TV? Aponte a c\\xE2mera do celular para o QR code da tela de login dela.") : null
          )
        );
        return;
      }
      corpo.append(h("h2", { style: "margin:0 0 12px" }, titulo), h("div", { style: "display:flex;gap:30px;align-items:flex-start" }, col, h(''')
css('''
/* ===== Login (L1/L2 TV, L3 celular) ===== */
#gate.lgn{padding:0;display:flex;overflow:hidden;background:#0b0e16}
.lgn .lg-b{width:900px;flex:none;position:relative;overflow:hidden;background:linear-gradient(150deg,#16204a 0%,#33276f 55%,#7a2f66 100%);padding:80px 90px;display:flex;flex-direction:column;justify-content:space-between;transition:width .25s}
.lgn .lg-b:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 20% 85%,rgba(141,115,255,.35),rgba(141,115,255,0) 60%)}
.lgn .lg-b>*{position:relative}
.lg-logo{font-weight:800;font-size:40px;letter-spacing:3px;color:#fff}
.lg-h{font-size:74px;font-weight:800;letter-spacing:-2px;line-height:1.02}.lg-h2{display:none;font-size:56px;letter-spacing:-1.5px}
.lg-ben{display:flex;flex-direction:column;gap:18px;margin-top:34px;font-size:26px;color:#e3e7f4;font-weight:500}
.lg-ben div{display:flex;align-items:center;gap:18px}.lg-ben span{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;flex:none}
.lg-alt{display:none;font-size:23px;color:#c9cfe6;line-height:1.5}.lg-v{font-size:21px;color:#b9c0d8}
.lgn.f2 .lg-b{width:620px;padding:80px 70px}.lgn.f2 .lg-h1,.lgn.f2 .lg-ben{display:none}.lgn.f2 .lg-h2,.lgn.f2 .lg-alt{display:block}
.lgn .lg-r{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:28px;padding:0 90px;overflow:hidden}
.lgn .lg-r>div:first-child{display:flex;flex-direction:column;gap:28px}.lgn .lg-r .vazio{padding:0;min-height:0;font-size:22px;color:#a99cff}
.lg-t1{font-size:54px;font-weight:700;letter-spacing:-1px}.lg-t1.f2t{font-size:48px}.lg-t2{font-size:25px;color:#9aa3b8;line-height:1.45;margin-top:10px}
.lg-qc{display:flex;align-items:center;gap:40px;padding:30px;border-radius:30px;background:#141a29;border:1px solid #232c45}
.lg-st{display:flex;flex-direction:column;gap:18px;font-size:24px;line-height:1.35}
.lg-p{display:flex;gap:16px;align-items:flex-start}.lg-p>span{width:40px;height:40px;border-radius:20px;background:#8d73ff;color:#0b0e16;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;font-size:22px}
.lg-cd{font-size:19px;color:#8b94a8;margin-top:4px}.lg-cd b{color:#eef1f8}
.lg-bt{display:flex;flex-direction:column;gap:14px}.lg-b2{display:flex;gap:14px}
.lgb{display:flex;align-items:center;justify-content:center;height:76px;padding:0 40px;border-radius:22px;background:#141a29;font-size:25px;font-weight:600;color:#c3cadb;cursor:pointer;flex:1}
.lgb.pri{height:84px;background:#1c2540;color:#fff;font-size:27px;font-weight:700;flex:none}.lgb.on{background:#1c2540;color:#fff}
.lg-ft{font-size:21px;color:#7c869c;line-height:1.5}
.lg-dica{font-size:21px;color:#8b94a8;margin-top:-14px}.lg-fs+.lgk{margin-top:-6px}
.lg-fs{display:flex;gap:24px}.lg-f{flex:1;display:flex;flex-direction:column;gap:10px;font-size:22px;color:#9aa3b8;font-weight:500}
.lgi{height:84px;border-radius:20px;background:#141a29;border:3px solid #232c45;padding:0 26px;font-size:32px;font-weight:500;color:var(--tx);width:100%;outline:none}.lgi.on{border-color:var(--ac2)}
.lgk{display:grid;grid-template-columns:repeat(10,1fr);gap:10px;margin:0}
.lgk .k{height:76px;border-radius:18px;background:#141a29;font-size:30px;font-weight:600;border:3px solid transparent}.lgk .k.on{background:#1c2540}
.lg-ac{display:flex;align-items:center;gap:18px}.lg-ac .lgb{flex:none;height:80px}.lg-ac .lgb.pri{background:#8d73ff;color:#0b0e16;padding:0 60px;font-size:28px}.lg-ac .lgb.pri.on{background:#a58fff;color:#0b0e16}
.lg-esq{margin-left:auto;font-size:23px;color:#8d73ff;font-weight:600;padding:14px 18px;border-radius:14px;border:3px solid transparent;cursor:pointer}.lg-esq.on{background:#1c2540}
/* celular */
.l3h{margin:-22px -14px 0;height:300px;position:relative;overflow:hidden;background:linear-gradient(150deg,#16204a 0%,#33276f 55%,#7a2f66 100%);padding:max(env(safe-area-inset-top),44px) 28px 0}
#gate .l3h{margin:-28px -18px 0}
.l3h:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 20% 100%,rgba(141,115,255,.4),rgba(141,115,255,0) 60%)}.l3h>*{position:relative}
.l3b{font-weight:800;font-size:20px;letter-spacing:2.5px;color:#fff}.l3t{margin-top:56px;font-size:34px;font-weight:800;letter-spacing:-1px;line-height:1.08;color:#fff}.l3s{margin-top:12px;font-size:15px;color:#cdd3ea}
.l3c{margin:-26px -14px 0;border-radius:28px 28px 0 0;background:#0f1320;padding:30px 24px 24px;display:flex;flex-direction:column;gap:16px;position:relative;min-height:520px}
#gate .l3c{margin:-26px -18px 0}
.l3c .vazio{padding:0;min-height:0;font-size:14px;color:#ff8f9b;text-align:center}.l3c .vazio:empty{display:none}.l3c .lg-f{display:flex;flex-direction:column;gap:8px;font-size:14px;color:#9aa3b8;font-weight:500}
.l3c .lgi{height:54px;border-radius:14px;border:2px solid #232c45;padding:0 16px;font-size:18px;background:#141a29}.l3c .lgi:focus{border-color:#8d73ff}
.l3e{text-align:right;font-size:14px;color:#a995ff;font-weight:600}
.l3btn{height:54px;border-radius:16px;background:#141a29;border:2px solid #232c45;color:#eef1f8;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center}.l3btn.pri{height:56px;background:#8d73ff;border-color:#8d73ff;color:#0b0e16;font-size:18px;font-weight:700}
.l3ou{display:flex;align-items:center;gap:12px;color:#7c869c;font-size:13px}.l3ou i{flex:1;height:1px;background:#232c45}
.l3dica{font-size:13px;color:#7c869c;text-align:center;line-height:1.5;margin-top:4px}
''')
