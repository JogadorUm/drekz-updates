from core import *
# osd -> faixa de informação (TV, ao vivo)
rep('''  function osd(on, fixo) {
    const pe = $("#pl");''','''  function osd(on, fixo) {
    if (S && S.kind === "live" && !TC()) return lvInfo(on, fixo);
    const pe = $("#pl");''')
rep('''    pe.classList.toggle("tc", TC());
    const live = S.kind === "live", B =''','''    pe.classList.toggle("tc", TC());
    if (S.kind === "live" && !TC()) {
      pe.classList.add("lv");
      pe.append(h("span", { class: "tt", style: "display:none" }), h("div", { class: "lvi" }), h("div", { class: "sp" }), h("div", { id: "gv" }), h("div", { id: "lvo" }));
      lvPinta();
      return;
    }
    pe.classList.remove("lv", "inf");
    const live = S.kind === "live", B =''')
rep('''  function pintaOsdGuia() {
    const el2 = $("#pl .ag2");''','''  var lvAsp = 0;
  var lvSlp = 0;
  var lvSlpAt = 0;
  var gOff = null;
  function lvPinta() {
    const el2 = $("#pl .lvi");
    if (!el2 || !S || S.kind !== "live") return;
    const c = S.ch, a = agora(c.name);
    el2.innerHTML = "";
    el2.append(
      logoCanal(c, "big"),
      h(
        "div",
        { class: "lvi-t" },
        h("div", { class: "lvi-n" }, h("span", { class: "av-live" }, "AO VIVO"), h("span", null, c.num + " \\xB7 " + c.name)),
        a ? h("div", { class: "lvi-p" }, a.cur.t) : h("div", { class: "lvi-p mu" }, "Programa\\xE7\\xE3o indispon\\xEDvel"),
        a ? h("div", { class: "lvi-s" }, hhmm(a.cur.i) + " \\u2013 " + hhmm(a.cur.f) + " \\xB7 faltam " + a.rest + " min" + (a.next ? "   \\xB7   A seguir: " + a.next.t : "")) : null,
        a ? h("div", { class: "av-bar" }, h("i", { style: "width:" + a.pct + "%" })) : null
      )
    );
  }
  function lvInfo(on, fixo) {
    const pe = $("#pl");
    clearTimeout(osdT);
    pe.classList.toggle("inf", !!on);
    if (on) {
      lvPinta();
      if (!fixo) osdT = setTimeout(() => pe.classList.remove("inf"), 5e3);
    }
  }
  function lvOpcoes() {
    const p = $("#lvo");
    if (!p || !S || S.kind !== "live" || p.classList.contains("on2")) return;
    clearTimeout(osdT);
    const pe = $("#pl");
    pe.classList.add("inf");
    lvPinta();
    let off2 = null;
    const fecha = () => {
      p.classList.remove("on2");
      setScope(() => $("#pl"));
      off2 && off2();
      off2 = null;
      const f = current();
      f && f.classList.remove("on");
      osdT = setTimeout(() => pe.classList.remove("inf"), 3e3);
    };
    const volta = () => {
      setScope(() => p);
    };
    const ASP = [["Original", "contain"], ["Preencher (corta as bordas)", "cover"], ["Esticar", "fill"]];
    const semPlayerHtml = !!(window.DrekzExo || window.webapis && window.webapis.avplay);
    const icone = { q: "M4 6.5h16v11H4zM8 21h8M12 17.5V21", a: "M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4", l: "M4 6.5h16v11H4zM8 12h3M13 12h3M8 15h8", f: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z", p: "M3.5 6h17v12h-17zM8 10V8h2M16 14v2h-2", s: "M12 4v6M12 14v6M4 12h6M14 12h6", g: "M4 6h16M4 12h10M4 18h14", d: "M12 7v5l3.5 2M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z" };
    const lin = (ic, nome, valor, fn) => h(
      "div",
      { class: "lvo-r f", onclick: fn },
      h("span", { class: "lvo-i", html: '<svg viewBox="0 0 24 24"><path d="' + icone[ic] + '"/></svg>' }),
      h("div", { class: "lvo-x" }, h("b", null, nome), h("small", null, valor)),
      h("span", { class: "lvo-a" }, "\\u203A")
    );
    const draw = (k) => {
      p.innerHTML = "";
      const T = pl.tracks && pl.tracks() || [], A = T.filter((x) => x.k === "a"), L = T.filter((x) => x.k === "t");
      const v = S.ch.variants[S.vi] || {}, nv = S.ch.variants.length, ag = agora(S.ch.name);
      const re2 = (i) => {
        draw(i);
        focus(p.querySelectorAll(".f")[i]);
      };
      const idx = () => [...p.querySelectorAll(".f")].indexOf(current());
      const rows = [];
      rows.push(lin("q", "Qualidade", v.quality || "Autom\\xE1tica", () => nv > 1 ? fontes(volta) : toast("Este canal tem uma s\\xF3 qualidade.")));
      rows.push(lin("a", "\\xC1udio", A.length ? (A.find((x) => x.s) || A[0]).l : "Padr\\xE3o", () => A.length > 1 ? modal("\\xC1udio", A.map((x) => ({ t: x.l, sel: x.s, fn: () => {
        pl.sel(x.g, x.i);
        A.forEach((y) => y.s = y === x);
        setTimeout(() => re2(1), 300);
      } })), { onClose: volta }) : toast("Este canal tem uma s\\xF3 faixa de \\xE1udio.")));
      rows.push(lin("l", "Legenda", L.length ? L.some((x) => x.s) ? L.find((x) => x.s).l : "Desligada" : "N\\xE3o dispon\\xEDvel", () => L.length ? modal("Legenda", [{ t: "Desligada", sel: !L.some((x) => x.s), fn: () => {
        pl.sel(-1, 0);
        setTimeout(() => re2(2), 300);
      } }].concat(L.map((x) => ({ t: x.l, sel: x.s, fn: () => {
        pl.sel(x.g, x.i);
        setTimeout(() => re2(2), 300);
      } }))), { onClose: volta }) : toast("Este canal n\\xE3o traz legendas.")));
      rows.push(lin("f", "Favoritar canal", favs.has(S.ch.id) ? "Nos favoritos" : "Adicionar a Favoritos", () => {
        favs.toggle(S.ch.id);
        re2(3);
      }));
      if (!semPlayerHtml) rows.push(lin("p", "Propor\\xE7\\xE3o da tela", ASP[lvAsp][0], () => {
        lvAsp = (lvAsp + 1) % ASP.length;
        const vv = $("#v");
        if (vv) vv.style.objectFit = ASP[lvAsp][1];
        re2(4);
      }));
      rows.push(lin("s", "Fontes do canal", nv + (nv === 1 ? " dispon\\xEDvel" : " dispon\\xEDveis") + " \\xB7 Fonte " + (S.vi + 1) + " ativa", () => fontes(volta)));
      if (ag) rows.push(lin("g", "Programa\\xE7\\xE3o", "Ver os pr\\xF3ximos programas", () => programacao(volta)));
      rows.push(lin("d", "Desligar em\\u2026", lvSlpAt ? "em " + Math.max(1, Math.ceil((lvSlpAt - Date.now()) / 6e4)) + " min" : "Desativado", () => modal("Desligar em\\u2026", [["Desativado", 0], ["15 minutos", 15], ["30 minutos", 30], ["1 hora", 60], ["1 hora e meia", 90], ["2 horas", 120]].map(([t, mn]) => ({ t, sel: mn ? lvSlpAt && Math.round((lvSlpAt - Date.now()) / 6e4) <= mn && Math.round((lvSlpAt - Date.now()) / 6e4) > mn - 15 : !lvSlpAt, fn: () => {
        clearTimeout(lvSlp);
        lvSlpAt = 0;
        if (mn) {
          lvSlpAt = Date.now() + mn * 6e4;
          lvSlp = setTimeout(() => {
            lvSlpAt = 0;
            if (S) {
              toast("Desligado pelo timer.", 4e3);
              sair();
            }
          }, mn * 6e4);
        }
        setTimeout(() => re2(rows.length - 1), 50);
      } })), { onClose: volta })));
      p.append(h("div", { class: "lvo-h" }, "Op\\u00E7\\u00F5es"), ...rows, h("div", { style: "flex:1" }), h("div", { class: "lvo-d" }, h("em", null, "Voltar"), "Fechar op\\u00E7\\u00F5es"));
    };
    draw();
    p.classList.add("on2");
    setScope(() => p);
    off2 = onBack(fecha);
    focus(p.querySelector(".f"));
  }
  var lvK = 0;
  function pintaOsdGuia() {
    if (S && S.kind === "live" && !TC()) return lvPinta();
    const el2 = $("#pl .ag2");''')
# fontes/programacao aceitam retorno
rep('''  function programacao() {
    const L = proximos(S.ch.name, 8);''','''  function programacao(oc) {
    const L = proximos(S.ch.name, 8);''')
rep('''    modal("Programa\\xE7\\xE3o \\xB7 " + S.ch.name, L.map((x) => ({ t: hhmm(x.i) + "   " + x.t, s: Date.now() >= x.i ? "No ar agora \\xB7 faltam " + Math.max(0, Math.round((x.f - Date.now()) / 6e4)) + " min" : "At\\xE9 " + hhmm(x.f) })));''','''    modal("Programa\\xE7\\xE3o \\xB7 " + S.ch.name, L.map((x) => ({ t: hhmm(x.i) + "   " + x.t, s: Date.now() >= x.i ? "No ar agora \\xB7 faltam " + Math.max(0, Math.round((x.f - Date.now()) / 6e4)) + " min" : "At\\xE9 " + hhmm(x.f) })), oc ? { onClose: oc } : void 0);''')
rep('''  function fontes() {''','''  function fontes(oc) {''')
rep('''    clearTimeout(osdT);
    modal("Fontes", L);''','''    clearTimeout(osdT);
    modal("Fontes", L, oc ? { onClose: oc } : void 0);''')
rep('''    root2().classList.add("assistindo");
    monta();
    prefs.set({ ultimoCanal: S.ch.id });''','''    root2().classList.add("assistindo");
    monta();
    osd(true);
    prefs.set({ ultimoCanal: S.ch.id });''')
# gaveta
rep('''    if (g.classList.contains("on2")) {
      g.classList.remove("on2");
      setScope(() => $("#pl"));
      return;
    }''','''    if (g.classList.contains("on2")) {
      g.classList.remove("on2");
      setScope(() => $("#pl"));
      gOff && gOff();
      gOff = null;
      return;
    }''')
rep('''      { class: "ch f", onclick: () => {
        g.classList.remove("on2");
        setScope(() => $("#pl"));''','''      { class: "ch f", onclick: () => {
        g.classList.remove("on2");
        setScope(() => $("#pl"));
        gOff && gOff();
        gOff = null;''')
rep('''      c.logo ? h("img", { src: c.logo, loading: "lazy" }) : null,
      h("div", { class: "n" }, c.num + " \\xB7 " + c.name, h("small", { class: "ag" })),''','''      logoCanal(c),
      h("div", { class: "n" }, c.num + " \\xB7 " + c.name, h("small", { class: "ag" })),''')
rep('''    g.classList.add("on2");
    setScope(() => g);''','''    g.classList.add("on2");
    setScope(() => g);
    gOff && gOff();
    gOff = onBack(() => gaveta());''')
# teclas
rep('''    if (document.getElementById("modal").style.display === "flex" || g) return false;
    if (!vis) {''','''    if (S.kind === "live" && !TC()) {
      const po = $("#lvo") && $("#lvo").classList.contains("on2"), mo = document.getElementById("modal").style.display === "flex";
      if (po) return false;
      if (!mo && !g) {
        if (is(e, "ENTER")) {
          lvOpcoes();
          return true;
        }
        if (is(e, "LEFT")) {
          gaveta();
          return true;
        }
        if (is(e, "RIGHT")) {
          lvInfo(true);
          return true;
        }
      }
    }
    if (document.getElementById("modal").style.display === "flex" || g) return false;
    if (!vis) {''')
css('''
/* ===== Tela cheia ao vivo (TV) ===== */
#pl.lv .lvi{position:absolute;left:60px;right:60px;bottom:50px;display:flex;gap:30px;align-items:center;padding:28px 36px;border-radius:28px;background:rgba(10,13,22,.93);border:1px solid #2a3350;opacity:0;transform:translateY(22px);transition:opacity .25s,transform .25s;pointer-events:none}
#pl.lv.inf .lvi{opacity:1;transform:none}
.lvi-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.lvi-n{display:flex;align-items:center;gap:16px;font-size:24px;color:#cdd3e6;font-weight:600}
.lvi-p{font-size:38px;font-weight:700;letter-spacing:-.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvi-p.mu{color:#8b94a8;font-size:28px;font-weight:500}
.lvi-s{font-size:23px;color:#c3cadb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pl.lv #gv{width:660px;background:linear-gradient(90deg,#080a12f7 0%,#080a12eb 78%,#080a1200 100%);padding:40px 60px 40px 36px}
#pl.lv #gv .ch{width:100%;height:88px;margin-bottom:10px;border-radius:18px;background:#141a29;gap:20px;padding:0 20px}
#pl.lv #gv .ch.on{background:#1c2540}
#pl.lv #gv .ch .n{font-size:25px;font-weight:600}#pl.lv #gv .ch small.ag{color:#a99cff;font-size:18px}
#pl.lv #gv .lg{width:56px;height:56px;border-radius:13px;font-size:20px}
#lvo{position:absolute;right:56px;top:44px;bottom:44px;width:620px;border-radius:28px;background:#10141ff5;border:1px solid #2a3350;padding:32px 28px;display:none;flex-direction:column;gap:10px}#lvo.on2{display:flex}
.lvo-h{font-size:38px;font-weight:700;letter-spacing:-.5px;margin-bottom:10px}
.lvo-r{display:flex;align-items:center;gap:20px;height:88px;padding:0 24px;border-radius:20px;background:#141a29;cursor:pointer}.lvo-r.on{background:#1c2540}
.lvo-i{width:34px;height:34px;flex:none}.lvo-i svg{width:34px;height:34px;fill:none;stroke:#aab2c6;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.lvo-x{flex:1;min-width:0}.lvo-x b{display:block;font-size:26px;font-weight:600}.lvo-x small{display:block;font-size:20px;color:#9aa3b8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lvo-a{font-size:34px;color:#7c869c}
.lvo-d{display:flex;align-items:center;gap:12px;font-size:20px;color:#9aa3b8}.lvo-d em{font-style:normal;background:#2a3350;color:#eef1f8;border-radius:17px;padding:5px 14px;font-size:18px;font-weight:700}
''')
