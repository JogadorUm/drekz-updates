  // src/track.js
  var K3 = "drekz2_trk";
  var rd2 = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  };
  var wr2 = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
    }
  };
  var trk = {
    ligado() {
      return rd2(K3 + "_on", null);
    },
    // null = ainda não perguntou
    set(v) {
      wr2(K3 + "_on", !!v);
      if (!v) wr2(K3 + "_q", []);
    },
    id() {
      let i = rd2(K3 + "_id", null);
      if (!i) {
        i = Array.from({ length: 10 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.random() * 31 | 0]).join("");
        wr2(K3 + "_id", i);
      }
      return i;
    }
  };
  var fila = rd2(K3 + "_q", []);
  var url2 = null;
  var urlT = 0;
  var envT = 0;
  var voando = false;
  var sessao = Date.now().toString(36);
  var cut = (s, n) => String(s == null ? "" : s).slice(0, n);
  function track(tipo, d) {
    if (trk.ligado() !== true) return;
    const e = { t: Date.now(), k: tipo };
    if (d) for (const k in d) e[k] = typeof d[k] === "number" || typeof d[k] === "boolean" ? d[k] : cut(d[k], 200);
    fila.push(e);
    if (fila.length > 300) fila = fila.slice(-200);
    wr2(K3 + "_q", fila);
    if (fila.length >= 15 || tipo === "js_erro") envia();
  }
  var host2 = (u) => {
    try {
      return String(u).split("/")[2] || "?";
    } catch (e) {
      return "?";
    }
  };
  function aparelho() {
    const d = window.__DREKZ || {}, ua = navigator.userAgent || "";
    const tz = /Tizen[ \/]([\d.]+)/.exec(ua), ch = /Chrom(?:e|ium)\/(\d+)/.exec(ua);
    return {
      app: "drekz2",
      ver: VER,
      build: d.build || 0,
      plat: window.webapis && window.webapis.avplay ? "tizen" : window.DrekzExo ? "android" : "web",
      tizen: tz ? tz[1] : "",
      chrome: ch ? ch[1] : "",
      tela: screen.width + "x" + screen.height,
      modelo: (() => {
        try {
          return window.webapis.productinfo.getRealModel();
        } catch (e) {
          return "";
        }
      })(),
      fw: (() => {
        try {
          return window.webapis.productinfo.getFirmware();
        } catch (e) {
          return "";
        }
      })()
    };
  }
  async function endpoint() {
    if (url2 && Date.now() - urlT < 36e5) return url2;
    const d = window.__DREKZ;
    if (!d) return null;
    try {
      const j = JSON.parse(await get(d.base + "v2/config.json?t=" + Date.now(), { timeout: 8e3, cache: "no-store" }));
      url2 = j.tracker || null;
      urlT = Date.now();
    } catch (e) {
    }
    return url2;
  }
  async function envia() {
    if (voando || trk.ligado() !== true || !fila.length || Date.now() - envT < 5e3) return;
    envT = Date.now();
    voando = true;
    try {
      await envia2();
    } finally {
      voando = false;
    }
  }
  async function envia2() {
    const u = await endpoint();
    if (!u) return;
    const lote = fila.slice(0, 40);
    try {
      const r = await fetch(u, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ id: trk.id(), sessao, dev: aparelho(), ev: lote }) });
      if (r.ok) {
        fila = fila.slice(lote.length);
        wr2(K3 + "_q", fila);
        if (fila.length) setTimeout(envia, 6e3);
      }
    } catch (e) {
    }
  }
  var ERRK = "drekz2_errlog";
  function errLog(msg) {
    try {
      const a = JSON.parse(localStorage.getItem(ERRK) || "[]");
      a.push(new Date().toISOString().slice(0, 19) + " " + String(msg).slice(0, 300));
      localStorage.setItem(ERRK, JSON.stringify(a.slice(-40)));
    } catch (e) {
    }
  }
  try {
    window.addEventListener("error", (e) => errLog(e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno));
    window.addEventListener("unhandledrejection", (e) => errLog("promise: " + (e.reason && e.reason.message || e.reason)));
  } catch (e) {
  }
  function relatorioErros() {
    let a = [];
    try {
      a = JSON.parse(localStorage.getItem(ERRK) || "[]");
    } catch (e) {
    }
    return "Drekz TV " + (window.__DREKZ && window.__DREKZ.versao || "") + "\n" + navigator.userAgent + "\nPerfil: " + perfilId() + " (" + nivelPerfil() + ")\n\n" + (a.join("\n") || "(sem erros registrados)");
  }
  function copiaTexto(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t);
        return true;
      }
    } catch (e) {
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = t;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }
  function iniciarTrack() {
    window.addEventListener("error", (e) => track("js_erro", { msg: e.message, onde: (e.filename || "").split("/").pop() + ":" + e.lineno }));
    window.addEventListener("unhandledrejection", (e) => track("js_erro", { msg: "promise: " + (e.reason && e.reason.message || e.reason) }));
    track("abriu");
    setInterval(envia, 6e4);
    document.addEventListener("visibilitychange", () => document.hidden && envia());
  }
