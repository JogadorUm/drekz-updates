  // src/main.js
  var WEB = !window.__DREKZ && !window.webapis && !window.DrekzExo;
  var mobOn = () => !!window.DrekzMob && innerHeight > innerWidth;
  function escala() {
    const app = $("#app");
    const de = document.documentElement, mob2 = mobOn();
    de.classList.toggle("mob", mob2);
    de.classList.toggle("mobd", !!window.DrekzMob);
    {
      const L = Math.max(innerWidth, innerHeight), C = Math.min(innerWidth, innerHeight), s2 = L / C > 16 / 9 ? C / 1080 : L / 1920;
      de.style.setProperty("--u", (window.DrekzMob && !mob2 ? 1 / s2 : 1) + "px");
    }
    if (mob2) {
      app.style.width = "100%";
      app.style.height = "100%";
      app.style.transform = "none";
      if (!window.__mobLock) {
        window.__mobLock = 1;
        const z = () => {
          for (const e of [document.documentElement, document.body, app]) if (e && (e.scrollLeft || e.scrollTop)) {
            e.scrollLeft = 0;
            e.scrollTop = 0;
          }
        };
        addEventListener("scroll", z, true);
        setTimeout(escala, 400);
        setTimeout(escala, 1500);
      }
      app.style.left = "0";
      app.style.top = "0";
      de.style.height = innerHeight + "px";
      document.body.style.height = innerHeight + "px";
      return;
    }
    if (document.getElementById("drk-fill")) {
      app.style.transform = "none";
      app.style.left = "0";
      app.style.top = "0";
      app.style.height = "1080px";
      document.documentElement.style.height = "1080px";
      document.body.style.height = "1080px";
      return;
    }
    const w = innerWidth, hh = innerHeight, fill = /[?&]fill=1/.test(location.search) || !!(window.__DREKZ && window.__DREKZ.pc);
    const s = Math.min(w / 1920, hh / 1080), W = fill ? w / s : 1920, H = fill ? hh / s : 1080;
    app.style.width = W + "px";
    app.style.height = H + "px";
    const x = fill ? 0 : (w - 1920 * s) / 2, y = fill ? 0 : (hh - 1080 * s) / 2;
    app.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
  }
  var MENU = [["inicio", "In\xEDcio", "home"], ["tv", "Ao vivo", "tv"], ["filmes", "Filmes", "movie"], ["series", "S\xE9ries", "serie"], ["biblioteca", "Biblioteca", "lib"], ["busca", "Busca", "search"], ["ajustes", "Ajustes", "cfg"]];
  var MENU_M = [["inicio", "In\xEDcio", "home"], ["tv", "Ao vivo", "tv"], ["controle", "Controle", "remote"], ["biblioteca", "Biblioteca", "lib"], ["perfil", "Perfil", "user"]];
  var MARKUP = '<div id="app"><div id="vl"><video id="v" playsinline></video></div><div id="ui"><nav id="rail"></nav><main id="main"></main></div><div id="pl"></div><div id="toast"></div><div id="modal"></div></div>';
  function dom() {
    if (!document.getElementById("d2css")) {
      const st = document.createElement("style");
      st.id = "d2css";
      st.textContent = style_default;
      document.head.appendChild(st);
    }
    if (!document.getElementById("ui")) {
      const old = document.getElementById("app");
      old && old.remove();
      document.body.insertAdjacentHTML("beforeend", MARKUP);
    }
  }
  function boot() {
    dom();
    splash();
    escala();
    addEventListener("resize", escala);
    const rail2 = $("#rail");
    rail2.append(h("div", { class: "logo" }, "DREKZ"));
    montaPerfilBtn();
    document.documentElement.classList.toggle("anim", prefs.get().anim !== false);
    (window.DrekzMob ? MENU_M : MENU).forEach(([n, t, i]) => rail2.append(h(
      "div",
      { class: "nb f", "data-n": n, onclick: () => n === "controle" && !window.Native ? window.DrekzMob.controle() : go(n, null, { push: false }) },
      n === "perfil" ? h("span", { class: "nb-av" }) : h("span", { html: '<svg viewBox="0 0 24 24"><path d="' + SVG[i] + '"/></svg>', style: "display:flex" }),
      t
    )));
    window.__pfbRefresh && window.__pfbRefresh();
    try {
      const t = window.tizen && window.tizen.tvinputdevice;
      t && t.registerKeyBatch(["MediaPlay", "MediaPause", "MediaPlayPause", "MediaStop", "MediaFastForward", "MediaRewind", "ChannelUp", "ChannelDown", "Info", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    } catch (e) {
    }
    initWatch();
    if (window.DrekzMob && window.Native) {
      const fr2 = document.createElement("iframe");
      fr2.id = "cx";
      fr2.src = "../mobile.html?emb=1";
      $("#app").append(fr2);
      addEventListener("message", (e) => {
        const d = e.data || {};
        if (d.t === "back") go("ajustes", null, { push: false });
        else if (d.t === "nav") {
          go(d.to, null, { push: false });
          setTimeout(() => {
            try {
              document.getElementById("cx").contentWindow.postMessage({ t: "tab", tab: d.tab }, "*");
            } catch (x) {
            }
          }, 60);
        } else if (d.t === "contaPede") {
          enviaContaCx();
        } else if (d.t === "contaSet") {
          const c0 = conta();
          if (d.token && d.token !== c0.token) {
            salva2({ u: d.u, token: d.token, ult: 0, tIn: Date.now() });
            sincroniza(true);
          } else if (d.sair && c0.token) salva2(null);
        } else if (d.t === "info") {
          window.__tvsN = d.tvs;
          window.__tvsCb && window.__tvsCb(d.tvs);
        } else if (d.t === "updst") {
          window.__upd = d;
          window.__updFn && window.__updFn(d);
        }
      });
      const enviaContaCx = () => {
        try {
          const c0 = conta();
          fr2.contentWindow.postMessage({ t: "conta", u: c0.u || "", token: c0.token || "", sair: !c0.token }, "*");
        } catch (x) {
        }
      };
      fr2.addEventListener("load", enviaContaCx);
      addEventListener("drekz-conta", enviaContaCx);
      ["onWs", "onQr", "onApk", "onVolKey", "onVolta"].forEach((fn) => {
        window[fn] = (...a) => {
          try {
            if (fn === "onApk" && window.__apkEv) window.__apkEv(...a);
          } catch (e) {
          }
          try {
            fr2.contentWindow.postMessage({ t: "cb", fn, a }, "*");
          } catch (e) {
          }
        };
      });
    }
    if (window.DrekzMob) {
      let ult = null;
      const gira = () => {
        const v = document.documentElement.classList.contains("assistindo") || document.documentElement.classList.contains("embed");
        if (v === ult) return;
        ult = v;
        try {
          window.DrekzMob.land(v);
        } catch (e) {
        }
      };
      new MutationObserver(gira).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      gira();
    }
    initKeys((e) => assistindo() ? playerKey(e) : false);
    onBack(() => {
      if (!voltar()) {
      }
    });
    try {
      if (matchMedia("(pointer:coarse)").matches) document.documentElement.classList.add("touch");
    } catch (e) {
    }
    window.__drekzAoFundo = () => nivelBack() <= 1 && raiz();
    window.__drekzDbg = () => [nivelBack(), raiz()];
    addEventListener("drekz-voltou", () => {
      reabrir();
    });
    go("inicio", null, { push: false });
    window.__drekz = { go, pl: initWatch.pl, tela: telaAtual, vol: volume, vod: abrirVod, ff: fontesFilme };
    sincNativo();
    iniciarConnect();
    try {
      localStorage.setItem("drekz_boot", JSON.stringify({ build: window.__DREKZ && window.__DREKZ.build || 1, tries: 0 }));
    } catch (e) {
    }
    iniciarUpd();
    iniciarTrack();
    iniciaGuia();
    iniciaConta();
    exigeConta();
    iniciaPerfis();
    iniciaMortos();
    if (WEB) {
      const tc = () => {
        try {
          document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
        } catch (e) {
        }
      };
      document.addEventListener("dblclick", tc);
      document.addEventListener("keydown", (e) => {
        if ((e.key === "f" || e.key === "F") && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) tc();
      });
    }
    if (trk.ligado() === null) setTimeout(() => modal("Ajude a melhorar o Drekz TV", [
      { t: "Permitir relat\xF3rios de erro", s: "Envia s\xF3 dados t\xE9cnicos (modelo da TV, vers\xE3o, erros de canal) e, quando voc\xEA pula abertura ou cr\xE9ditos de uma s\xE9rie, o ponto em que pulou. Sem nome, sem IP e sem hist\xF3rico do que voc\xEA assiste. D\xE1 para desligar em Ajustes.", fn: () => {
        trk.set(true);
      } },
      { t: "N\xE3o permitir", s: "O app funciona igual, nada \xE9 enviado.", fn: () => {
        trk.set(false);
      } }
    ]), 1800);
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", boot) : boot();
})();
