  // src/watch.js
  var bufT = 0;
  var stallT = 0;
  var pl;
  var P2;
  var S = null;
  var osdT = 0;
  var saveT = 0;
  var root2 = () => document.documentElement;
  function initWatch() {
    addEventListener("drekz-guia", pintaOsdGuia);
    P2 = pl = new Player($("#v"), {
      time: (t, d, b) => {
        if (!S) return;
        S.t = t;
        S.d = d;
        S.bf = b || 0;
        paint();
        if (S.kind === "vod" && S.serie) auto();
        if (S.kind === "vod" && Date.now() - saveT > 8e3) {
          saveT = Date.now();
          grava2();
        }
      },
      buf: (b) => {
        $("#pl").classList.toggle("buf", !!b);
        clearTimeout(stallT);
        if (b) {
          bufT = Date.now();
          if (S && S.kind === "live" && S.up && !S.restart) {
            const my = S.tok, lim = prefs.get().buffer === "maximo" ? 18e3 : 12e3;
            stallT = setTimeout(() => {
              if (S && S.tok === my && S.up && !S.restart) erroLive("Travou por mais de " + Math.round(lim / 1e3) + " s");
            }, lim);
          } else if (S && S.kind === "vod" && S.vok && S.srcs.length > 1 && (S.vsw || 0) < 2) {
            const my = S.tok;
            stallT = setTimeout(() => {
              if (S && S.kind === "vod" && S.tok === my && S.vok) {
                S.vsw = (S.vsw || 0) + 1;
                hostRep.marca(host2(S.srcs[S.si]), false);
                toast("Fonte lenta. Trocando...", 2500);
                abreVod((S.si + 1) % S.srcs.length, S.t, false);
              }
            }, 22e3);
          }
        } else if (bufT && S) {
          const ms = Date.now() - bufT;
          bufT = 0;
          if (ms > 1500) {
            const o = { ms, tipo: S.kind, eng: pl.act === pl.nat ? "nativo" : "web" };
            if (S.kind === "live" && S.ch) {
              o.canal = S.ch.name;
              o.fonte = S.vi + 1;
              o.host = host2(S.ch.variants[S.vi] && S.ch.variants[S.vi].url);
            } else if (S.srcs) {
              o.fonte = S.si + 1;
              o.host = host2(S.srcs[S.si]);
              if (ms > 8e3) hostRep.marca(o.host, false, 0.5);
            }
            track("trava", o);
          }
        }
      },
      end: () => {
        if (!S) return;
        S.kind === "live" ? erroLive("A transmiss\xE3o terminou") : fimVod();
      },
      err: (m) => {
        if (!S) return;
        S.kind === "live" ? erroLive(m) : erroVod(m);
      },
      msg: (m) => toast(m, 2500)
    });
    const pe = $("#pl");
    let dtap = null;
    initGestos(pe);
    pe.addEventListener("click", (e) => {
      if (Date.now() - gestAt < 400) return;
      const sp = pe.querySelector(".spd");
      if (sp && !e.target.closest(".spd,.f")) {
        sp.remove();
        return;
      }
      if (e.target.closest(".f,#gv,.pbw,.pnl,.dim,.skipc,.nx,.spd")) return;
      if (S && S.kind === "vod" && pe.classList.contains("tc")) {
        const now = Date.now(), x = e.clientX / innerWidth, side = x < 0.4 ? -1 : x > 0.6 ? 1 : 0;
        if (side && dtap && dtap.side === side && now - dtap.t < 320) {
          dtap = null;
          pl.seek(S.t + side * 10);
          flash(side);
          osd(false);
          return;
        }
        dtap = side ? { t: now, side } : null;
      }
      osd(!pe.classList.contains("osd"));
    });
    let y0 = null, x0 = null;
    pe.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      y0 = t.clientY;
      x0 = t.clientX;
    }, { passive: true });
    pe.addEventListener("touchend", (e) => {
      if (y0 == null || !S || S.kind !== "live" || e.target.closest("#gv")) return;
      const t = e.changedTouches[0], dy = t.clientY - y0, dx = t.clientX - x0;
      y0 = null;
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5) zap(dy < 0 ? 1 : -1);
    });
    initWatch.pl = pl;
    return pl;
  }
  var assistindo = () => !!S;
  var estadoWatch = () => S ? { kind: S.kind, ch: S.ch || null } : null;
  function irParaCanal(c, L) {
    if (S && S.kind === "live") {
      const ix = S.lista.findIndex((x) => x.id === c.id);
      if (ix < 0) S.lista = L;
      prefs.set({ ultimoCanal: c.id });
      sintoniza(c, 0, false);
      monta();
      osd(true);
      return;
    }
    if (S) sair();
    abrirLive(L, L.findIndex((x) => x.id === c.id));
  }
  function osd(on, fixo) {
    if (S && S.kind === "live" && !TC()) return lvInfo(on, fixo);
    const pe = $("#pl");
    pe.classList.toggle("osd", on);
    clearTimeout(osdT);
    if (on) {
      setScope(() => $("#pl"));
      if (!current() || !current().isConnected || !pe.contains(current())) focus(pe.querySelector("[data-first]") || pe.querySelector(".f"));
      if (!fixo) osdT = setTimeout(() => osd(false), 6e3);
    } else {
      const f = current();
      f && f.classList.remove("on");
      pe.querySelectorAll(".spd").forEach((e) => e.remove());
    }
  }
  var TC = () => !!window.DrekzMob;
  var NM = () => TC() || !!S && S.kind === "vod";
  var SVGI = {
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">10</text></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-3-6.2M20 4v4h-4"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">10</text></svg>'
  };
  function flash(side) {
    const pe = $("#pl");
    pe.querySelectorAll(".dt").forEach((x) => x.remove());
    const el2 = h("div", { class: "dt " + (side < 0 ? "l" : "r") }, h("div", { html: (side < 0 ? ICO.ll : ICO.rr) + "<span>10 s</span>" }));
    pe.append(el2);
    setTimeout(() => el2.remove(), 720);
  }
  function arrasta(w) {
    const pb = w.querySelector(".pb"), fi = pb.querySelector("i"), th = w.querySelector(".th"), bub = w.querySelector(".bub");
    let a = null;
    const apply = (r) => {
      r = Math.max(0, Math.min(1, r));
      a.r = r;
      const t = r * S.d, p = r * 100 + "%";
      fi.style.width = p;
      th.style.left = p;
      bub.style.left = p;
      const t2 = $("#pl .t2");
      if (t2) t2.textContent = "-" + fr(S.d - t);
      bub.textContent = fmt(t) + " de " + fmt(S.d) + "  (" + (t >= a.t0 ? "+" : "\u2212") + fmt(Math.abs(t - a.t0)) + ")" + (a.fine ? "  \xB7 ajuste fino" : "");
    };
    const fim = (ok) => {
      if (!a) return;
      const r = a.r;
      a = null;
      S.drag = false;
      w.classList.remove("drag");
      if (ok && S && S.d) {
        S.t = r * S.d;
        pl.seek(S.t);
      }
      paint();
      osd(true);
    };
    w.addEventListener("pointerdown", (e) => {
      if (!S || !S.d) return;
      e.preventDefault();
      try {
        w.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      const b = pb.getBoundingClientRect(), r0 = Math.max(0, Math.min(1, (e.clientX - b.left) / (b.width || 1)));
      a = { y: e.clientY, t0: S.t, w: b.width || 1, base: r0, x0: e.clientX, fine: false, r: r0 };
      S.drag = true;
      clearTimeout(osdT);
      w.classList.add("drag");
      apply(r0);
    });
    w.addEventListener("pointermove", (e) => {
      if (!a) return;
      const fine = e.clientY - a.y > 50;
      if (fine !== a.fine) {
        a.fine = fine;
        a.base = a.r;
        a.x0 = e.clientX;
      }
      apply(a.base + (e.clientX - a.x0) / a.w * (a.fine ? 0.25 : 1));
    });
    w.addEventListener("pointerup", (e) => fim(!(e.clientX < 0 || e.clientX > innerWidth || e.clientY < 0 || e.clientY > innerHeight)));
    w.addEventListener("pointercancel", () => fim(false));
  }
  function paint() {
    if (!S) return;
    const pb = $("#pl .pb i");
    if (S.kind === "vod" && !S.drag) {
      const pc = S.d ? Math.min(100, S.t / S.d * 100) : 0;
      pb.style.width = pc + "%";
      const th = $("#pl .th");
      if (th) th.style.left = pc + "%";
      $("#pl .t1").textContent = fmt(S.t);
      $("#pl .t2").textContent = NM() ? "-" + fr(S.d - S.t) : fmt(S.d);
      const bf = $("#pl .bf");
      if (bf && S.d) bf.style.width = Math.min(100, Math.max(pc, (S.bf || 0) / S.d * 100)) + "%";
    }
    const sk = $("#pl .skip");
    if (sk) sk.style.display = S.kind === "vod" && S.serie && S.t < 240 ? "" : "none";
  }
  function monta() {
    const pe = $("#pl");
    pe.innerHTML = "";
    pe.classList.remove("pn");
    pe.classList.toggle("tc", NM());
    pe.classList.toggle("nm", !TC() && NM());
    if (S.kind === "live" && !TC()) {
      pe.classList.add("lv");
      pe.append(h("span", { class: "tt", style: "display:none" }), h("div", { class: "lvi" }), h("div", { class: "sp" }), h("div", { id: "gv" }), h("div", { id: "lvo" }));
      lvPinta();
      return;
    }
    pe.classList.remove("lv", "inf");
    const live = S.kind === "live", B = (t, fn, x = {}) => h("div", { class: "btn f " + (x.c || ""), "data-first": x.first, onclick: () => {
      fn();
      if (!x.keep) osd(true);
    } }, t);
    const ctl = h("div", { class: "ctl" });
    if (live) {
      ctl.append(
        B("\u25B2 Canal", () => zap(1)),
        B("\u25BC Canal", () => zap(-1)),
        B("\u2630 Canais", gaveta, { first: 1, keep: 1 }),
        B("\u2699 Fontes", fontes, { keep: 1 }),
        B("Programa\xE7\xE3o", programacao, { keep: 1 }),
        B(favs.has(S.ch.id) ? "\u2605 Favorito" : "\u2606 Favoritar", (e) => {
          favs.toggle(S.ch.id);
          monta2();
        }, { keep: 1 })
      );
    } else if (NM()) {
      if (S.serie) {
        const sk = B("Pular abertura \u23ED", () => {
          aprendeAb();
          pl.seek(S.t + 85);
        });
        sk.classList.add("skip");
        ctl.append(B("\u2699 Fontes", fontes, { keep: 1 }), B("\u23EE Ep.", () => vaiEp(-1), { keep: 1 }), B("Ep. \u23ED", () => {
          aprendeCred();
          vaiEp(1);
        }, { keep: 1 }), sk);
      } else ctl.append(B("\u2699 Fontes", fontes, { keep: 1 }));
    } else {
      ctl.append(B("\u23EA 30s", () => pl.seek(S.t - 30)), B("\u23EA 10s", () => pl.seek(S.t - 10)), B("\u23EF", toggle, { first: 1 }), B("10s \u23E9", () => pl.seek(S.t + 10)), B("30s \u23E9", () => pl.seek(S.t + 30)));
      if (S.serie) {
        const sk = B("Pular abertura \u23ED", () => {
          aprendeAb();
          pl.seek(S.t + 85);
        });
        sk.classList.add("skip");
        ctl.append(B("\u23EE Ep.", () => vaiEp(-1), { keep: 1 }), B("Ep. \u23ED", () => {
          aprendeCred();
          vaiEp(1);
        }, { keep: 1 }), sk);
      }
      ctl.append(B("\u2699 Fontes", fontes, { keep: 1 }));
    }
    if (NM() && !live) {
      montaTC();
      return;
    }
    pe.append(
      h("div", { class: "top" }, document.documentElement.classList.contains("touch") ? h("div", { class: "vbtn f", onclick: () => sair() }, "\u2039 Voltar") : null, h("span", { class: "tt" }, S.titulo || ""), h("div", { class: "ag2" })),
      h("div", { class: "sp" }),
      h("div", { class: "bot" }, live ? null : h("div", { class: "pb" }, h("i")), live ? null : h("div", { class: "tm" }, h("span", { class: "t1" }, "00:00"), h("span", { class: "t2" }, "00:00")), ctl),
      h("div", { id: "gv" })
    );
    pintaOsdGuia();
    function monta2() {
      const o = pe.classList.contains("osd"), b = pe.querySelector(".buf");
      monta();
      pe.classList.toggle("osd", o);
      if (o) focus(pe.querySelector(".f"));
    }
  }
  function auto() {
    const m = marcas.get(S.it.id), p = prefs.get();
    if (!S.abrOk && m && m.a != null && S.t >= m.a - 1 && S.t < m.a + 25) {
      S.abrOk = true;
      ofertaAb(p.abrAuto, m);
      return;
    }
    if (!S.abrOk && (!m || m.a == null) && S.t >= 3 && S.t < 20) {
      S.abrOk = true;
      ofertaAb(false, null);
      return;
    }
    if (p.proximoAuto && S.d > 900 && !S.credOk && proxEp(1) && S.t > S.d / 2 && S.d - S.t <= (m && m.c || 45) + 5) {
      S.credOk = true;
      ev("cred_auto", { falta: m && m.c || 45 });
      contagem();
      return;
    }
    if (TC() && !S.credOk && S.d > 0 && proxEp(1) && S.t > S.d / 2 && S.d - S.t <= 20) {
      S.credOk = true;
      contagem(true);
    }
  }
  function ofertaAb(auto3, m) {
    cancelaAb();
    const mine = S, tc = TC();
    let n = 5, k = 0;
    const fimJ = m && m.a != null ? m.a + (m.l || 85) + 3 : 100;
    const el2 = h("div", { class: tc ? "skipc" : "prox pab", onclick: () => pulaAb() });
    $("#pl").append(el2);
    mine.ab = { el: el2, m, auto: auto3 };
    const pinta = () => {
      if (tc) el2.innerHTML = ICO.next + "<span>Pular abertura" + (auto3 ? " em " + n + " s" : "") + "</span>";
      else el2.textContent = "Pular abertura \u23ED" + (auto3 ? " em " + n + " s" : "") + "  \xB7  OK pula agora" + (auto3 ? "  \xB7  Voltar cancela" : "");
    };
    pinta();
    mine.ab.iv = setInterval(() => {
      if (S !== mine || !mine.ab) {
        clearInterval(mine.ab && mine.ab.iv);
        el2.remove();
        return;
      }
      if (auto3) {
        if (--n <= 0) {
          pulaAb();
          return;
        }
        pinta();
      } else if (tc ? mine.t > fimJ : ++k >= 10) cancelaAb();
    }, 1e3);
  }
  function cancelaAb(cancelou) {
    if (S && S.ab) {
      if (cancelou && S.ab.auto) ev("abr_cancel", { ini: Math.round(S.t) });
      clearInterval(S.ab.iv);
      S.ab.el.remove();
      S.ab = null;
    }
  }
  function pulaAb() {
    if (!S || !S.ab) return;
    const m = S.ab.m;
    cancelaAb();
    if (m && m.a != null) {
      toast("Abertura pulada", 2200);
      ev("abr_auto", { ini: m.a, dur: m.l || 85 });
      pl.seek(Math.max(S.t, m.a + (m.l || 85)));
    } else {
      aprendeAb();
      pl.seek(S.t + 85);
    }
  }
  function contagem(estatico) {
    cancelaCont();
    const mine = S;
    let n = 5;
    if (TC()) {
      const nx = proxEp(1), R = 63;
      const el3 = h("div", { class: "nx", html: '<div class="r1"><div class="th2" style="' + thumbCss(nx.ep.n, tmi(nx.s, nx.ep.n).still) + '"></div><div class="tx"><span>A SEGUIR</span><b>' + esc(epRot(nx.ep, nx.s)) + '</b></div></div><div class="r2"></div>' });
      const go2 = h("button", { class: "go", onclick: () => {
        aprendeCred();
        cancelaCont();
        vaiEp(1);
      } }), no = h("button", { onclick: () => cancelaCont(true) }, estatico ? "Fechar" : "Cancelar");
      const pinta2 = () => {
        go2.innerHTML = estatico ? '<svg class="pl" viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.5l12 7.5-12 7.5z"/></svg>Reproduzir' : '<svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="#cdd3ea" stroke-width="3"/><circle class="rg" cx="13" cy="13" r="10" fill="none" stroke="#0D0E12" stroke-width="3" stroke-dasharray="' + R + '" stroke-dashoffset="' + Math.round(R * (1 - n / 5)) + '" stroke-linecap="round" transform="rotate(-90 13 13)"/></svg>Em ' + n + " s";
      };
      pinta2();
      el3.querySelector(".r2").append(go2, no);
      $("#pl").append(el3);
      mine.cd = { el: el3 };
      carregaTemp(nx.s, () => {
        if (S !== mine || !mine.cd) return;
        const t = el3.querySelector(".th2"), b = el3.querySelector(".tx b");
        if (t) t.style.cssText = thumbCss(nx.ep.n, tmi(nx.s, nx.ep.n).still);
        if (b) b.textContent = epRot(nx.ep, nx.s);
      });
      if (!estatico) mine.cd.iv = setInterval(() => {
        if (S !== mine || !mine.cd) {
          clearInterval(mine.cd && mine.cd.iv);
          el3.remove();
          return;
        }
        if (--n <= 0) {
          cancelaCont();
          vaiEp(1);
          return;
        }
        pinta2();
      }, 1e3);
      return;
    }
    const el2 = h("div", { class: "prox", onclick: () => cancelaCont(true) });
    $("#pl").append(el2);
    mine.cd = { el: el2 };
    const pinta = () => {
      el2.textContent = "Pr\xF3ximo epis\xF3dio em " + n + " s  \xB7  toque ou OK cancela";
    };
    pinta();
    mine.cd.iv = setInterval(() => {
      if (S !== mine || !mine.cd) {
        clearInterval(mine.cd && mine.cd.iv);
        el2.remove();
        return;
      }
      if (--n <= 0) {
        cancelaCont();
        vaiEp(1);
        return;
      }
      pinta();
    }, 1e3);
  }
  function cancelaCont(cancelou) {
    if (S && S.cd) {
      if (cancelou) ev("cred_cancel", { falta: Math.round(S.d - S.t) });
      clearInterval(S.cd.iv);
      S.cd.el.remove();
      S.cd = null;
    }
  }
  var ev = (k, o) => track(k, __spreadValues({ serie: S.it.id, ep: "T" + S.s + "E" + S.e, total: Math.round(S.d) }, o));
  var aprendeAb = () => {
    if (S.serie && S.t < 240) {
      const a = Math.max(0, Math.round(S.t));
      marcas.set(S.it.id, { a, l: 85 });
      ev("marca_abr", { ini: a, dur: 85 });
    }
  };
  var aprendeCred = () => {
    if (S.serie && S.d > 900) {
      const r = S.d - S.t;
      if (r >= 15 && r <= 240) {
        marcas.set(S.it.id, { c: Math.round(r) });
        ev("marca_cred", { falta: Math.round(r) });
      }
    }
  };
  function toggle() {
    if (S.paused) {
      pl.resume();
      S.paused = false;
    } else {
      pl.pause();
      S.paused = true;
    }
    const pp = $("#pl .pp");
    if (pp) pp.innerHTML = SVGI[S.paused ? "play" : "pause"];
  }
  var spd = 1;
  var gestAt = 0;
  var briV = null;
  var sv = (p, x = "") => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + x + ">" + p + "</svg>";
  var ICO = {
    chev: sv('<path d="M15 5l-7 7 7 7"/>', ' stroke-width="2.2"'),
    clock: sv('<path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/>'),
    cast: sv('<path d="M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M3 12a8 8 0 0 1 8 8M3 16a4 4 0 0 1 4 4M3 20h.01"/>'),
    cc: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 11h4M13 11h4M7 15h2M12 15h5"/>'),
    list: sv('<path d="M4 6h16M4 12h16M4 18h10"/>'),
    next: sv('<path d="M5 5l9 7-9 7zM17 5v14"/>', ' stroke-width="2.2"'),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>', ' stroke-width="2.2"'),
    down: sv('<path d="M6 9l6 6 6-6"/>', ' stroke-width="2.4"'),
    ok: sv('<path d="M5 12l5 5 9-10"/>', ' stroke="#4ADE80" stroke-width="2.6"'),
    vol: sv('<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),
    ll: sv('<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>'),
    rr: sv('<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>'),
    pz: '<svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>'
  };
  var fr = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const h2 = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, "0");
    return h2 ? h2 + ":" + String(m).padStart(2, "0") + ":" + x : m + ":" + x;
  };
  var esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var GR = [["#171922", "#22263A"], ["#22263A", "#2A2E3B"], ["#20232E", "#22263A"], ["#171922", "#2A2E3B"], ["#171922", "#22263A"], ["#22263A", "#171922"]];
  function thumbCss(i, still) {
    const g = GR[(+i || 0) % GR.length], p = still || S && S.it && (S.it.fundo || S.it.poster);
    return "background:" + (p && /^https?:/.test(p) ? "url('" + String(p).replace(/['"()\s]/g, (c) => "%" + c.charCodeAt(0).toString(16)) + "') center 22%/cover no-repeat," : "") + "linear-gradient(135deg," + g[0] + "," + g[1] + ")";
  }
  var epGen = (ep) => /^Epis[oó]dio \d+$/i.test(ep.title || "");
  var tmi = (s, n) => S && S.tm && S.tm[s] && S.tm[s][n] || {};
  var epNome = (s, ep) => epGen(ep) ? tmi(s, ep.n).name || "" : ep.title;
  var epRot = (ep, s) => {
    const nm = epNome(s, ep);
    return nm ? ep.n + ". " + nm : "Epis\xF3dio " + ep.n;
  };
  function carregaTemp(s, fn) {
    const mine = S;
    if (!mine || !mine.it.serie) return;
    if (mine.tm && mine.tm[s]) {
      fn && fn();
      return;
    }
    temporadaInfo(mine.it, s).then((o) => {
      if (S !== mine) return;
      (mine.tm = mine.tm || {})[s] = o;
      fn && fn();
    });
  }
  function fechaPn() {
    const pe = $("#pl");
    pe.querySelectorAll(".pnl,.dim,.spd").forEach((e) => e.remove());
    pe.classList.remove("pn");
    osd(true);
  }
  function abrePn(el2, leve) {
    const pe = $("#pl");
    pe.querySelectorAll(".pnl,.dim,.spd").forEach((e) => e.remove());
    clearTimeout(osdT);
    pe.classList.add("pn");
    pe.append(h("div", { class: "dim" + (leve ? "" : " a"), onclick: fechaPn }), el2);
    if (!TC()) {
      setScope(() => el2);
      setTimeout(() => focaPn(el2), 30);
    }
  }
  function focaPn(el2) {
    const f = el2.querySelector(".er.c,.op.sl,.sb,.op,.tam u,.f");
    f && focus(f);
  }
  var subCfg = () => {
    try {
      return __spreadValues({ sz: 1, bg: 1 }, JSON.parse(localStorage.getItem("drk_sub") || "{}"));
    } catch (e) {
      return { sz: 1, bg: 1 };
    }
  };
  function aplicaSub() {
    const c = subCfg();
    pl.subStyle(c.sz, c.bg);
  }
  function montaTC() {
    const pe = $("#pl"), ib = (c, html, fn, first) => h("div", { class: "mb f " + c, "data-first": first, onclick: () => {
      fn();
      osd(true);
    }, html }), bt = (ico, t, fn, cl) => h("div", { class: "btn f " + (cl || ""), onclick: fn, html: ico + "<span>" + t + "</span>" });
    const ep = S.serie && S.seasons && (S.seasons.find((x) => x.n === S.s) || { eps: [] }).eps.find((x) => x.n === S.e);
    const sub = S.serie ? "Temporada " + S.s + " \xB7 Epis\xF3dio " + S.e + (ep && epNome(S.s, ep) ? " \xB7 " + epNome(S.s, ep) : "") : "";
    const w = h("div", { class: "pbw" }, h("div", { class: "pb" }, h("div", { class: "bf" }), h("i")), h("div", { class: "th" }), h("div", { class: "bub" }));
    const left = h("div", { class: "g" }, bt(ICO.clock, "Velocidade (" + spd + "x)", speedMenu, "bsp"), bt(ICO.cc, "\xC1udio e legendas", audPanel), window.DrekzExo && window.DrekzExo.dlnaBusca ? bt(ICO.cast, "Transmitir", transmitir) : null), right = h("div", { class: "g" });
    if (S.serie) {
      if (!TC()) {
        const sk2 = bt(ICO.next, "Pular abertura", () => {
          aprendeAb();
          pl.seek(S.t + 85);
        }, "skip");
        right.append(sk2);
      }
      right.append(bt(ICO.list, "Epis\xF3dios", epsPanel), bt(ICO.next, "Pr\xF3ximo ep.", () => {
        aprendeCred();
        vaiEp(1);
      }));
    }
    pe.append(
      h("div", { class: "top" }, h("div", { class: "vbtn f", onclick: () => sair(), html: ICO.chev }), h("div", { class: "tt" }, h("b", null, S.it.title || S.titulo || ""), sub ? h("small", null, sub) : null)),
      h("div", { class: "sp" }),
      h("div", { class: "mid" }, ib("sk", SVGI.back, () => pl.seek(S.t - 10)), ib("pp", SVGI[S.paused ? "play" : "pause"], toggle, 1), ib("sk", SVGI.fwd, () => pl.seek(S.t + 10))),
      h("div", { class: "bot" }, h("div", { class: "pbrow" }, w, h("span", { class: "t1" }), h("span", { class: "t2" }, "")), h("div", { class: "ctl" }, left, right)),
      h("div", { class: "gp v", html: '<div class="tr"><i></i></div>' + ICO.vol }),
      h("div", { class: "gp b", html: '<div class="tr"><i></i></div>' + ICO.sun }),
      h("div", { id: "gv" })
    );
    if (briV != null && !nbri()) nivelBri(briV);
    if (S.serie) carregaTemp(S.s, () => {
      const sm = $("#pl .tt small"), e2 = ep && epNome(S.s, ep);
      if (sm && e2) sm.textContent = "Temporada " + S.s + " \xB7 Epis\xF3dio " + S.e + " \xB7 " + e2;
    });
    arrasta(w);
    paint();
  }
  function speedMenu() {
    const pe = $("#pl");
    if (pe.querySelector(".spd")) {
      pe.querySelector(".spd").remove();
      return;
    }
    clearTimeout(osdT);
    const m = h("div", { class: "spd" });
    [0.5, 0.75, 1, 1.25, 1.5, 2].forEach((v) => m.append(h("div", { class: "f " + (v === spd ? "sl" : ""), onclick: (e) => {
      e.stopPropagation();
      spd = v;
      pl.speed(v);
      m.remove();
      setScope(() => $("#pl"));
      const b = pe.querySelector(".bsp span");
      if (b) b.textContent = "Velocidade (" + v + "x)";
      osd(true);
    } }, v + "x")));
    pe.append(m);
    if (!TC()) {
      setScope(() => m);
      setTimeout(() => focus(m.querySelector(".sl") || m.querySelector(".f")), 30);
    }
  }
  function epsPanel() {
    if (!S.seasons) return;
    const all = [];
    S.seasons.forEach((se) => se.eps.forEach((e) => all.push(se.n + ":" + e.n)));
    const ci = all.indexOf(S.s + ":" + S.e);
    let sel = S.s, menu = false;
    const p = h("div", { class: "pnl eps" });
    const draw = () => {
      p.innerHTML = "";
      const se = S.seasons.find((x) => x.n === sel) || S.seasons[0];
      if (!(S.tm && S.tm[se.n])) carregaTemp(se.n, () => {
        if (p.isConnected && sel === se.n) draw();
      });
      const sb = h("div", { class: "sb f", onclick: () => {
        menu = !menu;
        draw();
      }, html: "Temporada " + sel + ICO.down });
      const hd = h("div", { class: "hd" }, sb, h("div", { class: "xb f", onclick: fechaPn, html: ICO.x }));
      if (menu && S.seasons.length > 1) {
        const m = h("div", { class: "sm" });
        S.seasons.forEach((x) => m.append(h("div", { class: "f " + (x.n === sel ? "sl" : ""), onclick: () => {
          sel = x.n;
          menu = false;
          draw();
        } }, "Temporada " + x.n)));
        hd.append(m);
      }
      const ls = h("div", { class: "ls" });
      let cur2 = null;
      se.eps.forEach((e) => {
        const ix = all.indexOf(se.n + ":" + e.n), isC = ix === ci, w = ix < ci, pc = isC ? S.d ? Math.min(100, S.t / S.d * 100) : 0 : w ? 100 : 0;
        const row = h("div", {
          class: "er f" + (isC ? " c" : w ? " w" : ""),
          onclick: () => {
            if (isC) {
              fechaPn();
              return;
            }
            irEp({ s: se.n, ep: e });
          },
          html: '<div class="th2" style="' + thumbCss(e.n, tmi(se.n, e.n).still) + '">' + (isC ? '<div class="ic">' + ICO.pz + "</div>" : "") + (pc ? '<div class="pg"><i style="width:' + pc + '%"></i></div>' : "") + '</div><div class="tx"><b>' + esc(epRot(e, se.n)) + "</b><span>" + (isC ? "Reproduzindo agora" : w ? "Assistido" : tmi(se.n, e.n).min ? tmi(se.n, e.n).min + " min" : "Toque para assistir") + "</span></div>"
        });
        if (isC) cur2 = row;
        ls.append(row);
      });
      p.append(hd, ls);
      if (!TC()) setTimeout(() => focaPn(p), 40);
      if (cur2) setTimeout(() => {
        try {
          cur2.scrollIntoView({ block: "center" });
        } catch (x) {
        }
      }, 30);
    };
    draw();
    abrePn(p, true);
  }
  var LEGK = "drekz2_leg";
  var legChave = () => S && S.it ? "v:" + S.it.id + ":" + (S.s || 0) + ":" + (S.e || 0) : "";
  function legLe() {
    try {
      return JSON.parse(localStorage.getItem(LEGK) || "{}");
    } catch (e) {
      return {};
    }
  }
  function legGrava(x) {
    try {
      const o = legLe(), k = legChave();
      delete o[k];
      o[k] = { id: x.id, l: x.l };
      const ks = Object.keys(o);
      ks.slice(0, Math.max(0, ks.length - 80)).forEach((z) => delete o[z]);
      localStorage.setItem(LEGK, JSON.stringify(o));
    } catch (e) {
    }
  }
  async function legAuto() {
    const g = legLe()[legChave()], tk = conta().token, my = S && S.tok;
    if (!g || !tk || !S || S.kind !== "vod") return;
    try {
      const d = await api("/legenda/baixar", { token: tk, id: g.id });
      if (S && S.tok === my) pl.addSub(d.vtt, "Online (" + (g.l || "pt") + ")");
    } catch (e) {
    }
  }
  async function legendasOnline() {
    if (!S || S.kind !== "vod") return;
    const tk = conta().token;
    if (!tk) return toast("Entre na conta para buscar legendas online.");
    const tmdb = S.it && S.it.tmdb;
    if (!tmdb) return toast("N\u00e3o consegui identificar este t\u00edtulo para buscar legenda.");
    if (S.serie && !(S.s && S.e)) return toast("Aguarde o epis\u00f3dio carregar.");
    toast("Buscando legendas...");
    let r;
    try {
      r = await api("/legenda/buscar", { token: tk, tmdb, serie: !!S.serie, s: S.s, e: S.e });
    } catch (e) {
      return toast(e.message || "N\u00e3o consegui buscar legendas.");
    }
    if (!r.itens || !r.itens.length) return toast("Nenhuma legenda em portugu\u00eas encontrada.");
    modal("Legendas online", r.itens.map((x) => ({ t: (x.l === "pt-PT" ? "Portugu\u00eas (PT) \xb7 " : "Portugu\u00eas (BR) \xb7 ") + (x.n || "legenda"), fn: async () => {
      toast("Baixando legenda...");
      try {
        const d = await api("/legenda/baixar", { token: tk, id: x.id });
        if (pl.addSub(d.vtt, "Online (" + (x.l || "pt") + ")")) {
          legGrava(x);
          toast("Legenda ligada. Vou lembrar dela neste t\u00edtulo.");
        }
        else toast("Este aparelho ainda n\u00e3o aceita legenda online.");
      } catch (e) {
        toast(e.message || "N\u00e3o consegui baixar a legenda.");
      }
    } })));
  }
  function transmitir() {
    const E = window.DrekzExo;
    if (!E || !E.dlnaBusca) return toast("Transmitir precisa do app Drekz Connect atualizado.");
    let url = "", ua = "", ref = "";
    if (S.kind === "live") {
      const v = S.ch && S.ch.variants && S.ch.variants[S.vi];
      if (v) { url = v.url; ua = v.userAgent || ""; ref = v.referer || ""; }
    } else if (S.srcs) url = S.srcs[S.si] || "";
    if (!url || /^embed:/.test(url)) return toast("Esta fonte n\u00e3o pode ser transmitida. Tente outra fonte.");
    const titulo = (S.it && S.it.title) || S.titulo || (S.ch && S.ch.name) || "Drekz TV";
    clearTimeout(osdT);
    toast("Procurando TVs na sua rede Wi-Fi...");
    try { E.dlnaBusca(); } catch (e) { return toast("N\u00e3o consegui procurar TVs."); }
    setTimeout(() => {
      let tvs = [];
      try { tvs = JSON.parse(E.dlnaLista()).tvs || []; } catch (e) {}
      const L = tvs.map((d) => ({
        t: d.n,
        s: "Toque para transmitir",
        fn: () => {
          toast("Enviando para " + d.n + "...");
          setTimeout(() => {
            let r = "Falhou";
            try { r = E.dlnaEnviar(d.c, url, ua, ref, titulo); } catch (e) { r = String(e && e.message || e); }
            if (r === "ok") {
              try { pl.pause && pl.pause(); } catch (e) {}
              toast("Tocando em " + d.n + ". O celular fica como ponte: mantenha-o ligado e no Wi-Fi.");
            } else toast("N\u00e3o deu para transmitir: " + r);
          }, 50);
        }
      }));
      if (!L.length) L.push({ t: "Nenhuma TV encontrada", s: "O celular e a TV precisam estar no mesmo Wi-Fi e a TV ligada" });
      L.push({ t: "Espelhar a tela do celular", s: "Miracast / Smart View / Chromecast: abre as configura\u00e7\u00f5es", fn: () => { try { E.espelhar(); } catch (e) {} } });
      modal("Transmitir para a TV", L);
    }, 4300);
  }
  function audPanel() {
    const p = h("div", { class: "pnl aud" });
    let tam = false;
    const draw = () => {
      const T = pl.tracks(), A = T.filter((x) => x.k === "a"), L = T.filter((x) => x.k === "t"), off2 = !L.some((x) => x.s), c = subCfg();
      const op = (on, t, fn) => h("div", { class: "op f" + (on ? " sl" : ""), onclick: fn, html: (on ? ICO.ok : "<i></i>") + "<span>" + esc(t) + "</span>" });
      const ca = h("div", { class: "col" }, h("div", { class: "lb" }, "\xC1UDIO"));
      if (A.length) A.forEach((x) => ca.append(op(x.s, x.l, () => {
        pl.sel(x.g, x.i);
        A.forEach((y) => y.s = y === x);
        setTimeout(draw, 250);
      })));
      else ca.append(h("div", { class: "vz" }, "Este v\xEDdeo tem uma s\xF3 faixa de \xE1udio."));
      ca.append(h("div", { class: "tam" }, h("u", { class: "f", onclick: () => {
        fechaPn();
        fontes();
      } }, "Trocar fonte \u203A")));
      const cl = h("div", { class: "col" }, h("div", { class: "lb" }, "LEGENDAS"));
      if (L.length) {
        cl.append(op(off2, "Desativadas", () => {
          pl.sel(-1, 0);
          setTimeout(draw, 250);
        }));
        L.forEach((x) => cl.append(op(x.s, x.l, () => {
          pl.sel(x.g, x.i);
          setTimeout(draw, 250);
        })));
      } else cl.append(h("div", { class: "vz" }, "Este v\xEDdeo n\xE3o traz legendas."));
      if (S && S.kind === "vod") cl.append(h("div", { class: "tam" }, h("u", { class: "f", onclick: () => {
        fechaPn();
        legendasOnline();
      } }, "Buscar legenda online \u203A")));
      const sz = [["Pequena", 0.75], ["M\xE9dia", 1], ["Grande", 1.4]], bg = [["Sem fundo", 0], ["Transl\xFAcido", 1], ["S\xF3lido", 2]];
      const ex = h("span", { class: "ex", style: "font-size:" + 0.875 * c.sz + "em;background:" + ["transparent", "#000000b3", "#000"][c.bg] }, "Exemplo de legenda");
      const tm = h("div", { class: "tam" }, ex, h("u", { class: "f", onclick: () => {
        tam = !tam;
        draw();
      } }, "Tamanho e fundo \u203A"));
      cl.append(tm);
      if (tam) {
        const mk = (arr, key) => h("div", { class: "tp" }, arr.map(([n, v]) => h("em", { class: "f" + (c[key] === v ? " sl" : ""), onclick: () => {
          const d = __spreadProps(__spreadValues({}, c), { [key]: v });
          try {
            localStorage.setItem("drk_sub", JSON.stringify(d));
          } catch (e) {
          }
          aplicaSub();
          draw();
        } }, n)));
        cl.append(mk(sz, "sz"), mk(bg, "bg"));
      }
      p.innerHTML = "";
      if (!TC()) setTimeout(() => focaPn(p), 280);
      p.append(h("div", { class: "hd" }, h("span", null, "\xC1udio e legendas"), h("div", { class: "xb f", onclick: fechaPn, html: ICO.x })), h("div", { class: "cols" }, ca, h("div", { class: "vl" }), cl));
    };
    draw();
    abrePn(p);
  }
  var mob = () => window.DrekzMob;
  var nvol = () => {
    const m = mob();
    return !!(m && typeof m.setVol === "function");
  };
  var nbri = () => {
    const m = mob();
    return !!(m && typeof m.setBri === "function");
  };
  var getVol = () => nvol() ? +mob().vol() : $("#v").volume;
  var getBri = () => briV != null ? briV : nbri() ? +mob().bri() : 1;
  function nivelBri(v) {
    briV = v;
    if (nbri()) mob().setBri(v);
    else {
      let d = $("#pl .bdim");
      if (!d) {
        d = h("div", { class: "bdim" });
        $("#pl").append(d);
      }
      d.style.opacity = String((1 - v) * 0.85);
    }
  }
  function initGestos(pe) {
    let gs = null, tm = 0;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const nivel = (m, v) => {
      const g = pe.querySelector(".gp." + m);
      if (!g) return;
      g.classList.add("on");
      g.querySelector("i").style.height = Math.round(v * 100) + "%";
      clearTimeout(tm);
      tm = setTimeout(() => g.classList.remove("on"), 900);
    };
    pe.addEventListener("touchstart", (e) => {
      if (!S || S.kind !== "vod" || !pe.classList.contains("tc") || pe.classList.contains("pn") || e.touches.length !== 1 || e.target.closest(".f,.pbw,.pnl,.dim,.skipc,.nx,.spd,#gv")) {
        gs = null;
        return;
      }
      const t = e.touches[0];
      gs = { x: t.clientX, y: t.clientY, m: 0 };
    }, { passive: true });
    pe.addEventListener("touchmove", (e) => {
      if (!gs) return;
      const t = e.touches[0], dx = t.clientX - gs.x, dy = t.clientY - gs.y;
      if (!gs.m) {
        if (Math.abs(dy) < 12 || Math.abs(dy) < Math.abs(dx) * 1.3) {
          if (Math.abs(dx) > 24) gs = null;
          return;
        }
        gs.m = gs.x < innerWidth / 2 ? "b" : "v";
        gs.base = gs.m === "v" ? getVol() : getBri();
        gs.y0 = t.clientY;
        osd(false);
      }
      const v = clamp(gs.base + (gs.y0 - t.clientY) / (innerHeight * 0.6));
      if (gs.m === "v") {
        if (nvol()) mob().setVol(v);
        else $("#v").volume = v;
      } else nivelBri(v);
      nivel(gs.m, v);
    }, { passive: true });
    pe.addEventListener("touchend", () => {
      if (gs && gs.m) gestAt = Date.now();
      gs = null;
    });
  }
  async function abrirLive(lista2, idx) {
    S = { kind: "live", lista: lista2, ch: lista2[idx], vi: 0, rt: 0, okT: 0, tok: 0 };
    root2().classList.add("assistindo");
    monta();
    osd(true);
    prefs.set({ ultimoCanal: S.ch.id });
    setScope(() => $("#pl"));
    const off2 = onBack(sair);
    S.off = off2;
    await sintoniza(S.ch, 0, false);
  }
  async function sintoniza(ch, vi, manual, ult) {
    const my = ++S.tok;
    S.ch = ch;
    S.vi = vi;
    S.manual = !!manual;
    S.rt = 0;
    S.restart = false;
    S.up = false;
    S.rf = false;
    clearTimeout(stallT);
    $("#pl .tt").textContent = ch.num + " \xB7 " + ch.name + (ch.variants.length > 1 ? "  (fonte " + (vi + 1) + "/" + ch.variants.length + ")" : "");
    osd(true);
    $("#pl").classList.add("buf");
    const n = ch.variants.length;
    if (!manual && ult == null && vi === 0) {
      const u = fonteOk.get("c:" + ch.id), ix = ch.variants.findIndex((x) => x.url === u);
      if (ix > 0) vi = ix;
      else if (n > 1) {
        const nt = (x) => hostRep.nota(host2(ch.variants[x].url));
        let b = 0;
        for (let x = 1; x < n; x++) if (nt(x) < nt(b)) b = x;
        if (nt(0) - nt(b) >= 0.25) vi = b;
      }
    }
    const ord = manual ? [...Array(n).keys()].map((k) => (vi + k) % n) : ordena(ch, vi, ult);
    for (let k = 0; k < n; k++) {
      const i = ord[k], v = ch.variants[i], t0 = Date.now();
      try {
        await pl.open({ url: v.url, live: true, manual, ua: v.userAgent, ref: v.referer, clearKey: v.clearKey });
        if (!S || my !== S.tok) return;
        S.vi = i;
        S.okT = Date.now();
        S.up = true;
        hostRep.marca(host2(v.url), true);
        fonteOk.set("c:" + ch.id, v.url);
        track("live_ok", { canal: ch.name, fonte: i + 1, ms: Date.now() - t0, eng: pl.act === pl.nat ? "nativo" : "web", host: host2(v.url) });
        $("#pl").classList.remove("buf");
        $("#pl .tt").textContent = ch.num + " \xB7 " + ch.name + (n > 1 ? "  (fonte " + (i + 1) + "/" + n + ")" : "");
        osd(true);
        return;
      } catch (e) {
        if (!S || my !== S.tok || e.message === "cancelado") return;
        hostRep.marca(host2(v.url), false);
        track("live_falha", { canal: ch.name, fonte: i + 1, ms: Date.now() - t0, host: host2(v.url), msg: e.message, manual });
        if (manual) {
          $("#pl").classList.remove("buf");
          toast("Essa fonte n\xE3o abriu. Escolha outra em Fontes.");
          return;
        }
        if (k < n - 1) toast("Fonte " + (i + 1) + " falhou, tentando a pr\xF3xima...", 2e3);
      }
    }
    $("#pl").classList.remove("buf");
    track("live_sem_fonte", { canal: ch.name, n });
    toast("Nenhuma fonte abriu esse canal agora.");
  }
  function ordena(ch, vi, ult) {
    const n = ch.variants.length, nt = (i) => hostRep.nota(host2(ch.variants[i].url));
    const rest = [...Array(n).keys()].filter((i) => i !== vi && i !== ult).sort((a, b) => nt(a) - nt(b) || a - b);
    return ult != null && ult !== vi ? [vi, ...rest, ult] : [vi, ...rest];
  }
  function erroLive(m, rf) {
    if (!S || S.kind !== "live" || S.restart) return;
    clearTimeout(stallT);
    if (!rf && Date.now() - S.okT > 3e4) S.rt = 0;
    const ch = S.ch, vi = S.vi, my = S.tok, n = ch.variants.length, max = n > 1 ? 1 : 1e9, est = Math.round((Date.now() - S.okT) / 1e3);
    S.up = false;
    track("live_queda", { canal: ch.name, fonte: vi + 1, tent: S.rt + 1, msg: m, estavel_s: est });
    if (est < 120) hostRep.marca(host2(ch.variants[vi].url), false);
    if (S.rt < max) {
      S.rt++;
      S.restart = true;
      toast(n > 1 ? "A fonte caiu. Reiniciando..." : "Reconectando... (tentativa " + S.rt + ")", 2500);
      $("#pl").classList.add("buf");
      setTimeout(async () => {
        if (!S || S.tok !== my) return;
        S.restart = false;
        const v = ch.variants[vi];
        $("#pl").classList.add("buf");
        try {
          await pl.open({ url: v.url, live: true, manual: S.manual, ua: v.userAgent, ref: v.referer, clearKey: v.clearKey });
          if (S && S.tok === my) {
            S.okT = Date.now();
            S.up = true;
            $("#pl").classList.remove("buf");
            track("live_reinicio_ok", { canal: ch.name, fonte: vi + 1 });
          }
        } catch (e) {
          if (S && S.tok === my && e.message !== "cancelado") {
            track("live_reinicio_falha", { canal: ch.name, fonte: vi + 1, msg: e.message });
            S.restart = false;
            erroLive(e.message, true);
          }
        }
      }, n > 1 ? 1500 : Math.min(1500 * Math.pow(2, S.rt - 1), 8e3));
    } else {
      S.rt = 0;
      if (S.manual) toast("A fonte caiu. Abra Fontes e escolha outra.");
      else {
        toast("A fonte n\xE3o voltou. Trocando de fonte...");
        sintoniza(ch, ordena(ch, vi)[1], false, vi);
      }
    }
  }
  var lvAsp = 0;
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
        h("div", { class: "lvi-n" }, h("span", { class: "av-live" }, "AO VIVO"), h("span", null, c.num + " \xB7 " + c.name)),
        a ? h("div", { class: "lvi-p" }, a.cur.t) : h("div", { class: "lvi-p mu" }, "Programa\xE7\xE3o indispon\xEDvel"),
        a ? h("div", { class: "lvi-s" }, hhmm(a.cur.i) + " \u2013 " + hhmm(a.cur.f) + " \xB7 faltam " + a.rest + " min" + (a.next ? "   \xB7   A seguir: " + a.next.t : "")) : null,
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
      h("span", { class: "lvo-a" }, "\u203A")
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
      rows.push(lin("q", "Qualidade", v.quality || "Autom\xE1tica", () => nv > 1 ? fontes(volta) : toast("Este canal tem uma s\xF3 qualidade.")));
      rows.push(lin("a", "\xC1udio", A.length ? (A.find((x) => x.s) || A[0]).l : "Padr\xE3o", () => A.length > 1 ? modal("\xC1udio", A.map((x) => ({ t: x.l, sel: x.s, fn: () => {
        pl.sel(x.g, x.i);
        A.forEach((y) => y.s = y === x);
        setTimeout(() => re2(1), 300);
      } })), { onClose: volta }) : toast("Este canal tem uma s\xF3 faixa de \xE1udio.")));
      rows.push(lin("l", "Legenda", L.length ? L.some((x) => x.s) ? L.find((x) => x.s).l : "Desligada" : "N\xE3o dispon\xEDvel", () => L.length ? modal("Legenda", [{ t: "Desligada", sel: !L.some((x) => x.s), fn: () => {
        pl.sel(-1, 0);
        setTimeout(() => re2(2), 300);
      } }].concat(L.map((x) => ({ t: x.l, sel: x.s, fn: () => {
        pl.sel(x.g, x.i);
        setTimeout(() => re2(2), 300);
      } }))), { onClose: volta }) : toast("Este canal n\xE3o traz legendas.")));
      rows.push(lin("f", "Favoritar canal", favs.has(S.ch.id) ? "Nos favoritos" : "Adicionar a Favoritos", () => {
        favs.toggle(S.ch.id);
        re2(3);
      }));
      if (!semPlayerHtml) rows.push(lin("p", "Propor\xE7\xE3o da tela", ASP[lvAsp][0], () => {
        lvAsp = (lvAsp + 1) % ASP.length;
        const vv = $("#v");
        if (vv) vv.style.objectFit = ASP[lvAsp][1];
        re2(4);
      }));
      rows.push(lin("s", "Fontes do canal", nv + (nv === 1 ? " dispon\xEDvel" : " dispon\xEDveis") + " \xB7 Fonte " + (S.vi + 1) + " ativa", () => fontes(volta)));
      if (ag) rows.push(lin("g", "Programa\xE7\xE3o", "Ver os pr\xF3ximos programas", () => programacao(volta)));
      rows.push(lin("d", "Desligar em\u2026", lvSlpAt ? "em " + Math.max(1, Math.ceil((lvSlpAt - Date.now()) / 6e4)) + " min" : "Desativado", () => modal("Desligar em\u2026", [["Desativado", 0], ["15 minutos", 15], ["30 minutos", 30], ["1 hora", 60], ["1 hora e meia", 90], ["2 horas", 120]].map(([t, mn]) => ({ t, sel: mn ? lvSlpAt && Math.round((lvSlpAt - Date.now()) / 6e4) <= mn && Math.round((lvSlpAt - Date.now()) / 6e4) > mn - 15 : !lvSlpAt, fn: () => {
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
      p.append(h("div", { class: "lvo-h" }, "Op\u00E7\u00F5es"), ...rows, h("div", { style: "flex:1" }), h("div", { class: "lvo-d" }, h("em", null, "Voltar"), "Fechar op\u00E7\u00F5es"));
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
    const el2 = $("#pl .ag2");
    if (!el2) return;
    el2.innerHTML = "";
    if (!S || S.kind !== "live") return;
    const a = agora(S.ch.name);
    if (!a) return;
    el2.append(h("div", { class: "a1" }, "No ar: " + a.cur.t), h("div", { class: "a2" }, hhmm(a.cur.i) + " \u2013 " + hhmm(a.cur.f) + " \xB7 faltam " + a.rest + " min" + (a.next ? "   \xB7   A seguir: " + a.next.t : "")));
  }
  function programacao(oc) {
    const L = proximos(S.ch.name, 8);
    clearTimeout(osdT);
    if (!L.length) {
      toast("Sem programa\xE7\xE3o dispon\xEDvel para este canal agora.");
      return;
    }
    modal("Programa\xE7\xE3o \xB7 " + S.ch.name, L.map((x) => ({ t: hhmm(x.i) + "   " + x.t, s: Date.now() >= x.i ? "No ar agora \xB7 faltam " + Math.max(0, Math.round((x.f - Date.now()) / 6e4)) + " min" : "At\xE9 " + hhmm(x.f) })), oc ? { onClose: oc } : void 0);
  }
  function zap(d) {
    if (!S || S.kind !== "live") return;
    const l = S.lista, i = (l.findIndex((c) => c.id === S.ch.id) + d + l.length) % l.length;
    prefs.set({ ultimoCanal: l[i].id });
    sintoniza(l[i], 0, false);
    monta();
    osd(true);
  }
  function gaveta() {
    const g = $("#gv");
    if (g.classList.contains("on2")) {
      g.classList.remove("on2");
      setScope(() => $("#pl"));
      gOff && gOff();
      gOff = null;
      return;
    }
    g.innerHTML = "";
    S.lista.forEach((c, i) => g.append(h(
      "div",
      { class: "ch f", onclick: () => {
        g.classList.remove("on2");
        setScope(() => $("#pl"));
        gOff && gOff();
        gOff = null;
        sintoniza(c, 0, false);
        monta();
        osd(true);
      } },
      logoCanal(c),
      h("div", { class: "n" }, c.num + " \xB7 " + c.name, h("small", { class: "ag" })),
      h("i", { class: "pg" })
    )));
    g.querySelectorAll(".ch").forEach((el2, i) => {
      el2.setAttribute("data-ch", S.lista[i].name);
      pintaTile(el2);
    });
    g.classList.add("on2");
    setScope(() => g);
    gOff && gOff();
    gOff = onBack(() => gaveta());
    const cur2 = [...g.children].find((_, i) => S.lista[i].id === S.ch.id) || g.firstChild;
    focus(cur2);
  }
  function fontes(oc) {
    const L = S.kind === "live" ? S.ch.variants.map((v, i) => ({ t: "Fonte " + (i + 1) + (v.quality ? " \xB7 " + v.quality : ""), s: v.url.split("/")[2], sel: i === S.vi, fn: () => sintoniza(S.ch, i, true) })) : S.srcs.map((u, i) => ({ t: "Fonte " + (i + 1), s: u.split("/")[2], sel: i === S.si, fn: () => abreVod(i, S.t, true) }));
    clearTimeout(osdT);
    modal("Fontes", L, oc ? { onClose: oc } : void 0);
  }
  async function abrirVod(it, ctx) {
    if (ctx.srcs && ctx.srcs.some((u) => /^embed:/i.test(u))) return toast("Player externo removido. Esta mídia precisa de uma fonte direta.");
    if (!ctx.srcs || !ctx.srcs.length) return toast("Este episódio ainda não tem uma fonte direta cadastrada.");
    S = { kind: "vod", it, serie: !!it.serie, srcs: (() => {
      const f = peneira(ctx.srcs);
      return f.length ? f : ctx.srcs;
    })(), si: 0, titulo: ctx.titulo, s: ctx.s, e: ctx.e, seasons: ctx.seasons, t: ctx.start || 0, d: 0, tok: 0, rt: 0 };
    root2().classList.add("assistindo");
    monta();
    setScope(() => $("#pl"));
    S.off = onBack(() => {
      if (NM() && $("#pl .pnl")) fechaPn();
      else sair();
    });
    saveT = Date.now();
    if (!NM()) $("#pl .tt").textContent = S.titulo;
    await abreVod(0, S.t, false);
  }
  var capaT = 0, logos = {};
  function capaOn(it, titulo) {
    capaOff();
    const d = document.createElement("div");
    d.id = "capa";
    d.style.cssText = "position:fixed;inset:0;z-index:60;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;pointer-events:none";
    const lg = document.createElement("div");
    lg.style.cssText = "max-width:46vw;max-height:22vh;display:flex;align-items:center;justify-content:center;color:#fff;font:600 clamp(22px,4vw,44px)/1.2 system-ui,sans-serif;text-align:center;letter-spacing:.08em;text-transform:uppercase";
    lg.textContent = (it && it.title) || titulo || "";
    const tx = document.createElement("div");
    tx.style.cssText = "color:#fff;font:400 clamp(16px,2.4vw,26px) system-ui,sans-serif;opacity:.92";
    tx.textContent = "Abrindo...";
    d.append(lg, tx);
    document.body.append(d);
    capaT = setTimeout(capaOff, 45e3);
    if (it && it.tmdb) {
      const k = (it.serie ? "tv" : "movie") + it.tmdb;
      const mostra = (u) => {
        if (!u || !d.isConnected) return;
        const im = new Image();
        im.alt = it.title || "";
        im.style.cssText = "max-width:46vw;max-height:22vh;object-fit:contain";
        im.onload = () => {
          if (d.isConnected) lg.replaceChildren(im);
        };
        im.src = imgFix(u);
      };
      if (k in logos) mostra(logos[k]);
      else get(TMDB + "/" + (it.serie ? "tv" : "movie") + "/" + it.tmdb + "/images?api_key=" + KEY2 + "&include_image_language=pt,en,null", { text: false, timeout: 6e3 }).then((j) => {
        const L = (j.logos || []).filter((x) => x.file_path && !/\.svg$/i.test(x.file_path)).sort((a, b) => (b.iso_639_1 === "pt") - (a.iso_639_1 === "pt") || (b.vote_average || 0) - (a.vote_average || 0));
        logos[k] = L[0] ? "https://image.tmdb.org/t/p/w500" + L[0].file_path : "";
        mostra(logos[k]);
      }).catch(() => {
      });
    }
  }
  function capaOff() {
    clearTimeout(capaT);
    const e = document.getElementById("capa");
    e && e.remove();
  }
  async function abreVod(i, start, manual) {
    const my = ++S.tok;
    S.si = i;
    if (i === 0 && !manual && !S.vok) capaOn(S.it, S.titulo);
    osd(true);
    $("#pl").classList.add("buf");
    const n = S.srcs.length, fk = "v:" + S.it.id + ":" + (S.s || 0) + ":" + (S.e || 0);
    S.vok = false;
    if (!manual && i === 0) {
      const nt = (x) => hostRep.nota(host2(S.srcs[x]));
      let b = 0;
      for (let x = 1; x < n; x++) if (nt(x) < nt(b) - 0.01) b = x;
      const ix = S.srcs.indexOf(fonteOk.get(fk));
      i = ix > 0 && nt(ix) <= nt(b) + 0.15 ? ix : b;
    }
    const tot = n <= 2 ? n * 2 : n, mortos = new Set();
    for (let k = 0; k < tot; k++) {
      const j = (i + k) % n, t0 = Date.now();
      if (!manual && mortos.has(host2(S.srcs[j]))) continue;
      if (k > 0 && k % n === 0) await new Promise((r) => setTimeout(r, 1500));
      if (!S || my !== S.tok) return;
      try {
        await pl.open({ url: S.srcs[j], live: false, manual: !!manual, start });
        if (!S || my !== S.tok) return;
        S.si = j;
        S.vok = true;
        capaOff();
        Date.now() - t0 < 9e3 ? hostRep.marca(host2(S.srcs[j]), true) : hostRep.marca(host2(S.srcs[j]), false, 0.5);
        fonteOk.set(fk, S.srcs[j]);
        track("vod_ok", { sr: S.serie && S.it ? S.it.id : void 0, ep: S.serie ? "T" + S.s + "E" + S.e : void 0, tipo: S.serie ? "serie" : "filme", fonte: j + 1, ms: Date.now() - t0, eng: pl.act === pl.nat ? "nativo" : "web", host: host2(S.srcs[j]) });
        $("#pl").classList.remove("buf");
        if (spd !== 1) pl.speed(spd);
        aplicaSub();
        legAuto();
        osd(true);
        return;
      } catch (e) {
        if (!S || my !== S.tok || e.message === "cancelado") return;
        hostRep.marca(host2(S.srcs[j]), false);
        if (/Erro de v/i.test(e.message || "")) mortos.add(host2(S.srcs[j]));
        track("vod_falha", { sr: S.serie && S.it ? S.it.id : void 0, ep: S.serie ? "T" + S.s + "E" + S.e : void 0, tipo: S.serie ? "serie" : "filme", fonte: j + 1, ms: Date.now() - t0, host: host2(S.srcs[j]), msg: e.message });
        if (manual) {
          toast("Essa fonte n\xE3o abriu.");
          $("#pl").classList.remove("buf");
          return;
        }
        if (k < tot - 1) toast(n > 1 ? "Fonte " + (j + 1) + " falhou, tentando a pr\xF3xima..." : "Fonte lenta, tentando de novo...", 2e3);
      }
    }
    capaOff();
    $("#pl").classList.remove("buf");
    toast("Nenhuma fonte abriu esse v\xEDdeo.");
  }
  function erroVod(m) {
    if (!S || S.kind !== "vod" || S.restart) return;
    track("vod_queda", { sr: S.serie && S.it ? S.it.id : void 0, ep: S.serie ? "T" + S.s + "E" + S.e : void 0, tipo: S.serie ? "serie" : "filme", fonte: S.si + 1, msg: m, pos: Math.round(S.t) });
    if (S.rt < 1) {
      S.rt++;
      S.restart = true;
      toast("Falha no v\xEDdeo. Reiniciando...", 2500);
      const t = S.t;
      setTimeout(() => {
        if (S) {
          S.restart = false;
          abreVod(S.si, t, false);
        }
      }, 1500);
    } else {
      S.rt = 0;
      if (S.srcs.length > 1) {
        toast("Trocando de fonte...");
        abreVod((S.si + 1) % S.srcs.length, S.t, false);
      } else toast("O v\xEDdeo parou de carregar.");
    }
  }
  function grava2() {
    if (!S || S.kind !== "vod" || !S.d) return;
    const it = S.it, done = S.d - S.t < 120;
    progress.set(it.id, { t: S.t, d: S.d, title: it.title, poster: it.poster, serie: it.serie, s: S.s, e: S.e, season: S.s, episode: S.e, done: done && !it.serie ? true : false, letra: it.letra, tmdb: it.tmdb });
  }
  function proxEp(d) {
    if (!S || !S.seasons) return null;
    const all = [];
    S.seasons.forEach((se) => se.eps.forEach((ep) => all.push({ s: se.n, ep })));
    const i = all.findIndex((x) => x.s === S.s && x.ep.n === S.e), n = all[i + d];
    return n || null;
  }
  function vaiEp(d) {
    const n = proxEp(d);
    if (!n) {
      toast(d > 0 ? "Esse \xE9 o \xFAltimo epis\xF3dio." : "Esse \xE9 o primeiro epis\xF3dio.");
      return;
    }
    irEp(n);
  }
  function irEp(n) {
    grava2();
    const it = S.it, seasons = S.seasons;
    progress.set(it.id, { t: 0, d: 0, title: it.title, poster: it.poster, serie: true, s: n.s, e: n.ep.n, season: n.s, episode: n.ep.n, letra: it.letra, tmdb: it.tmdb });
    const off2 = S.off;
    pl.stop();
    S = null;
    off2 && off2();
    abrirVod(it, { srcs: n.ep.sources, titulo: it.title + " \xB7 T" + n.s + " E" + n.ep.n, start: 0, s: n.s, e: n.ep.n, seasons });
  }
  function fimVod() {
    if (S.serie && prefs.get().proximoAuto && proxEp(1)) {
      toast("Pr\xF3ximo epis\xF3dio...", 1500);
      vaiEp(1);
    } else {
      grava2();
      progress.set(S.it.id, { done: !S.serie, t: 0 });
      sair();
    }
  }
  function sair() {
    capaOff();
    if (!S) return;
    if (S.kind === "vod") grava2();
    const off2 = S.off;
    S.tok++;
    clearTimeout(stallT);
    pl.stop();
    S = null;
    off2 && off2();
    clearTimeout(osdT);
    root2().classList.remove("assistindo");
    $("#pl").classList.remove("osd", "buf");
    setScope(() => $("#ui"));
    window.dispatchEvent(new Event("drekz-voltou"));
  }
  var dig = "";
  var digT = 0;
  function digito(d) {
    dig = (dig + d).slice(-4);
    toast("Canal " + dig, 1600);
    clearTimeout(digT);
    digT = setTimeout(() => {
      const n = +dig;
      dig = "";
      if (!S || S.kind !== "live") return;
      const l = S.lista, c = l.find((x) => x.num === n);
      c ? (prefs.set({ ultimoCanal: c.id }), sintoniza(c, 0, false), monta(), osd(true)) : toast("N\xE3o existe o canal " + n, 2e3);
    }, 1600);
  }
  function playerKey(e) {
    if (!S) return false;
    if (S.cd) {
      cancelaCont(true);
      return true;
    }
    if (S.ab) {
      if (is(e, "ENTER")) {
        pulaAb();
        return true;
      }
      if (is(e, "BACK")) {
        cancelaAb(true);
        return true;
      }
    }
    if (S.kind === "live" && !$("#gv").classList.contains("on2") && document.getElementById("modal").style.display !== "flex") {
      const k = e.keyCode, d = k >= 48 && k <= 57 ? k - 48 : k >= 96 && k <= 105 ? k - 96 : -1;
      if (d >= 0) {
        digito(d);
        return true;
      }
    }
    const pe = $("#pl"), vis = pe.classList.contains("osd"), g = $("#gv").classList.contains("on2");
    if (is(e, "CHUP") && S.kind === "live") {
      zap(1);
      return true;
    }
    if (is(e, "CHDOWN") && S.kind === "live") {
      zap(-1);
      return true;
    }
    if (is(e, "PLAY") || is(e, "PAUSE")) {
      if (S.kind === "vod") toggle();
      return true;
    }
    if (is(e, "FF") && S.kind === "vod") {
      pl.seek(S.t + 30);
      osd(true);
      return true;
    }
    if (is(e, "RW") && S.kind === "vod") {
      pl.seek(S.t - 30);
      osd(true);
      return true;
    }
    if (S.kind === "live" && !TC()) {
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
    if (pe.classList.contains("pn") || pe.querySelector(".spd")) {
      if (is(e, "BACK")) {
        pe.querySelector(".spd") && !pe.classList.contains("pn") ? (pe.querySelector(".spd").remove(), setScope(() => $("#pl")), osd(true)) : fechaPn();
        return true;
      }
      return false;
    }
    if (!vis) {
      if (is(e, "ENTER")) {
        osd(true);
        return true;
      }
      if (is(e, "UP") || is(e, "DOWN")) {
        if (S.kind === "live") {
          zap(is(e, "UP") ? 1 : -1);
          return true;
        }
        osd(true);
        return true;
      }
      if (is(e, "LEFT") || is(e, "RIGHT")) {
        if (S.kind === "vod") {
          pl.seek(S.t + (is(e, "LEFT") ? -10 : 10));
          osd(true);
          return true;
        }
        osd(true);
        return true;
      }
    } else if (is(e, "BACK")) {
      osd(false);
      return true;
    } else {
      clearTimeout(osdT);
      osdT = setTimeout(() => osd(false), 6e3);
    }
    return false;
  }
