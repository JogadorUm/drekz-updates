(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/util.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "html") e.innerHTML = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  var norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  function lev(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  }
  async function get(url3, { timeout = 15e3, text = true, cache: cache2 } = {}) {
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), timeout);
    try {
      const r = await fetch(url3, { signal: ctl && ctl.signal, cache: cache2 });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return text ? await r.text() : await r.json();
    } finally {
      clearTimeout(t);
    }
  }
  var b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  var fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const h2 = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = (n) => String(n).padStart(2, "0");
    return (h2 ? h2 + ":" : "") + p(m) + ":" + p(x);
  };

  // src/nav.js
  var backs = [];
  var nivelBack = () => backs.length;
  var onBack = (fn) => {
    backs.push(fn);
    return () => {
      const i = backs.indexOf(fn);
      i >= 0 && backs.splice(i, 1);
    };
  };
  var scopeFn = () => $("#ui");
  var setScope = (f) => {
    scopeFn = f;
  };
  var KEY = {
    ENTER: [13],
    BACK: [10009, 27, 8, 4, 461],
    UP: [38],
    DOWN: [40],
    LEFT: [37],
    RIGHT: [39],
    CHUP: [427, 33, 166],
    CHDOWN: [428, 34, 167],
    PLAY: [415, 10252, 179],
    PAUSE: [19],
    STOP: [413],
    FF: [417, 228],
    RW: [412, 227]
  };
  var is = (e, k) => KEY[k].includes(e.keyCode);
  function focusables(root3) {
    return $$(".f", root3 || scopeFn()).filter((e) => e.offsetParent !== null && !e.hasAttribute("disabled"));
  }
  function focus(el2, { scroll = true } = {}) {
    if (!el2) return;
    const c = $(".f.on");
    c && c !== el2 && c.classList.remove("on");
    el2.classList.add("on");
    el2.dispatchEvent(new Event("drekzfoco"));
    if (scroll) {
      try {
        el2.scrollIntoView({ block: "nearest", inline: "nearest" });
      } catch (e) {
      }
    }
    if (el2.tagName === "INPUT") el2.focus();
    else if (document.activeElement && document.activeElement.tagName === "INPUT") document.activeElement.blur();
  }
  var current = () => $(".f.on");
  function focusFirst(root3) {
    const l = focusables(root3);
    const p = l.find((e) => e.hasAttribute("data-first")) || l[0];
    focus(p);
    return p;
  }
  function rc(e) {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom };
  }
  function move(dir) {
    const list = focusables(), cur2 = current();
    if (!cur2 || !list.includes(cur2)) return focus(list[0]);
    const c = rc(cur2);
    const zona = (e) => e.closest && e.closest("#rail") ? 1 : 0, zc = zona(cur2), vert = dir === "UP" || dir === "DOWN";
    let best = null, bs = 1e9;
    for (const e of list) {
      if (e === cur2) continue;
      if (vert && zona(e) !== zc) continue;
      const r = rc(e);
      let dx = r.x - c.x, dy = r.y - c.y, pri, sec;
      if (dir === "LEFT") {
        if (r.x >= c.x - 2) continue;
        pri = -dx;
        sec = Math.abs(dy);
      } else if (dir === "RIGHT") {
        if (r.x <= c.x + 2) continue;
        pri = dx;
        sec = Math.abs(dy);
      } else if (dir === "UP") {
        if (r.y >= c.y - 2) continue;
        pri = -dy;
        sec = Math.abs(dx);
      } else {
        if (r.y <= c.y + 2) continue;
        pri = dy;
        sec = Math.abs(dx);
      }
      const s = pri + sec * 3;
      if (s < bs) {
        bs = s;
        best = e;
      }
    }
    if (best && dir === "LEFT" && !zc && zona(best)) {
      const sel = best.parentElement && best.parentElement.querySelector(".f.sel");
      if (sel) best = sel;
    }
    if (best) focus(best);
    return !!best;
  }
  function initKeys(hook) {
    window.addEventListener("keydown", (e) => {
      const inp = e.target && e.target.tagName === "INPUT";
      if (hook && hook(e) === true) {
        e.preventDefault();
        return;
      }
      for (const d of ["UP", "DOWN", "LEFT", "RIGHT"]) if (is(e, d)) {
        if (inp && (d === "LEFT" || d === "RIGHT")) return;
        e.preventDefault();
        move(d);
        return;
      }
      if (is(e, "ENTER")) {
        const c = current();
        if (c) {
          if (c.tagName === "INPUT") return;
          e.preventDefault();
          c.click();
        }
        return;
      }
      if (is(e, "BACK")) {
        if (inp && e.keyCode === 8) return;
        e.preventDefault();
        const f = backs[backs.length - 1];
        f && f();
        return;
      }
    });
    document.addEventListener("click", (e) => {
      const f = e.target.closest && e.target.closest(".f");
      if (f && f !== current()) focus(f, { scroll: false });
    }, true);
  }

  // src/data.js
  var data_exports = {};
  __export(data_exports, {
    PROV: () => PROV,
    TMGEN: () => TMGEN,
    canais: () => canais,
    canaisSync: () => canaisSync,
    categorias: () => categorias,
    catx: () => catx,
    destaques: () => destaques,
    destaquesSync: () => destaquesSync,
    detalhes: () => detalhes,
    disponiveis: () => disponiveis,
    epgFor: () => epgFor,
    fichas: () => fichas,
    fontesFilme: () => fontesFilme,
    origem: () => origem,
    parseCanais: () => parseCanais,
    porProvedor: () => porProvedor,
    porTipo: () => porTipo,
    recarregar: () => recarregar,
    temporadaInfo: () => temporadaInfo,
    temporadas: () => temporadas,
    tipoTM: () => tipoTM,
    tmdbAtivo: () => tmdbAtivo,
    tmdbBusca: () => tmdbBusca,
    tmdbBuscaItens: () => tmdbBuscaItens,
    tmdbLista: () => tmdbLista,
    tmdbProv: () => tmdbProv
  });

  // src/store.js
  var P = "drekz2_";
  var avisa = () => {
    try {
      dispatchEvent(new Event("drekz-prog"));
    } catch (e) {
    }
  };
  var PF_K = { prog: 1, favs: 1, favt: 1, marc: 1, ap: 1, blq: 1 };
  function perfilId() {
    try {
      return localStorage.getItem(P + "pid") || "1";
    } catch (e) {
      return "1";
    }
  }
  var kp = (k) => PF_K[k] && perfilId() !== "1" ? "p" + perfilId() + "_" + k : k;
  function nivelPerfil() {
    try {
      const o = JSON.parse(localStorage.getItem(P + "perfis") || "null");
      if (!o || !o.lista) return "L";
      const p = o.lista.find((x) => x.id === perfilId());
      return p && p.r || "L";
    } catch (e) {
      return "L";
    }
  }
  function rd(k, d) {
    try {
      const v = localStorage.getItem(P + kp(k));
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  }
  var VITAIS = /^drekz2_(conta|perfis|pid|dono|conta_ativa|prog|favs|favt|marc|ap|listas|listas2|av|avh|blq|p\d_.*)$/;
  function liberaEspaco() {
    try {
      const ks = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || VITAIS.test(k)) continue;
        ks.push([k, (localStorage.getItem(k) || "").length]);
      }
      ks.sort((a, b) => b[1] - a[1]);
      ks.slice(0, 4).forEach((x) => localStorage.removeItem(x[0]));
      return ks.length > 0;
    } catch (e) {
      return false;
    }
  }
  function wr(k, v) {
    const s = JSON.stringify(v), kk = P + kp(k);
    for (let t = 0; t < 4; t++) {
      try {
        localStorage.setItem(kk, s);
        return true;
      } catch (e) {
        if (!liberaEspaco()) break;
      }
    }
    return false;
  }
  var DEF = {
    urlCanais: "https://canais-saimo.pages.dev/",
    urlFilmes: "https://filmes-saimo.pages.dev/",
    buffer: "normal",
    proximoAuto: false,
    abrAuto: false,
    splash: true,
    anim: true,
    extras: true,
    ponteSempre: false,
    ultimoCanal: ""
  };
  var prefs = { get() {
    return __spreadValues(__spreadValues({}, DEF), rd("prefs", {}));
  }, set(o) {
    wr("prefs", __spreadValues(__spreadValues({}, rd("prefs", {})), o));
  } };
  var marcas = { get(id) {
    return rd("marc", {})[id] || null;
  }, set(id, o) {
    const m = rd("marc", {});
    m[id] = __spreadValues(__spreadValues({}, m[id] || {}), o);
    const k = Object.keys(m);
    if (k.length > 200) delete m[k[0]];
    wr("marc", m);
  } };
  var nativo = () => window.DrekzExo && window.DrekzExo.setProg ? window.DrekzExo : null;
  var progress = {
    all() {
      return rd("prog", {});
    },
    mergeIn(o) {
      const a = rd("prog", {});
      let n = 0;
      for (const k in o || {}) {
        const x = o[k];
        if (x && typeof x === "object" && x.title && (!a[k] || (x.updatedAt || 0) > (a[k].updatedAt || 0))) {
          a[k] = x;
          n++;
        }
      }
      if (n) {
        wr("prog", a);
        espelha(a);
      }
      return n;
    },
    get(id) {
      return rd("prog", {})[id];
    },
    set(id, o) {
      const a = rd("prog", {});
      a[id] = __spreadProps(__spreadValues(__spreadValues({}, a[id]), o), { updatedAt: Date.now() });
      const k = Object.keys(a);
      if (k.length > 200) {
        k.sort((x, y) => a[x].updatedAt - a[y].updatedAt).slice(0, k.length - 200).forEach((i) => delete a[i]);
      }
      wr("prog", a);
      espelha(a);
      avisa();
    },
    del(id) {
      const a = rd("prog", {});
      delete a[id];
      wr("prog", a);
    },
    historico() {
      const a = rd("prog", {});
      return Object.keys(a).map((id) => __spreadValues({ id }, a[id])).filter((x) => x.title).sort((x, y) => y.updatedAt - x.updatedAt).slice(0, 100);
    },
    limpa() {
      wr("prog", {});
      avisa();
    },
    recentes() {
      const a = rd("prog", {});
      return Object.keys(a).map((id) => __spreadValues({ id }, a[id])).filter((x) => x.title && !x.done).sort((x, y) => y.updatedAt - x.updatedAt).slice(0, 20);
    }
  };
  function espelha(a) {
    const N = perfilId() === "1" ? nativo() : null;
    try {
      N && N.setProg(JSON.stringify(a));
    } catch (e) {
    }
  }
  function sincNativo() {
    const N = perfilId() === "1" ? nativo() : null;
    if (!N || !N.getProg) return;
    try {
      progress.mergeIn(JSON.parse(N.getProg() || "{}"));
    } catch (e) {
    }
  }
  var bloq = {
    all() {
      return rd("blq", {});
    },
    has(id) {
      return !!rd("blq", {})[id];
    },
    add(id, t) {
      const a = rd("blq", {});
      a[id] = t || id;
      wr("blq", a);
    },
    del(id) {
      const a = rd("blq", {});
      delete a[id];
      wr("blq", a);
    },
    chave() {
      return Object.keys(rd("blq", {})).join("|");
    }
  };
  var favs = {
    all() {
      return rd("favs", []);
    },
    has(id) {
      return rd("favs", []).includes(id);
    },
    toggle(id) {
      const a = rd("favs", []), i = a.indexOf(id);
      i < 0 ? a.push(id) : a.splice(i, 1);
      wr("favs", a);
      const t = rd("favt", {});
      t[id] = { t: Date.now(), on: i < 0 ? 1 : 0 };
      wr("favt", t);
      avisa();
      return i < 0;
    },
    // para sincronizar: {id:{t:quando mudou,on:1|0}} (favoritos antigos, sem data, entram com t=1)
    mapa() {
      const a = rd("favs", []), o = __spreadValues({}, rd("favt", {}));
      a.forEach((id) => {
        if (!o[id]) o[id] = { t: 1, on: 1 };
      });
      return o;
    },
    mergeIn(m) {
      const t = rd("favt", {}), a = rd("favs", []);
      let n = 0;
      for (const id in m || {}) {
        const x = m[id];
        if (!x || typeof x.t !== "number") continue;
        const cur2 = t[id] || (a.includes(id) ? { t: 1, on: 1 } : null);
        if (!cur2 || x.t > cur2.t) {
          t[id] = { t: x.t, on: x.on ? 1 : 0 };
          n++;
        }
      }
      if (!n) return 0;
      wr("favt", t);
      const s = new Set(a);
      for (const id in t) t[id].on ? s.add(id) : s.delete(id);
      wr("favs", [...s]);
      return n;
    }
  };
  var fonteOk = { get(k) {
    return rd("fok", {})[k];
  }, set(k, u) {
    const a = rd("fok", {});
    if (a[k] === u) return;
    a[k] = u;
    const ks = Object.keys(a);
    if (ks.length > 400) delete a[ks[0]];
    wr("fok", a);
  } };
  var hostRep = {
    // Reputacao por dominio (sem porta e sem subdominios com hash), com decaimento de 7 dias.
    chave(h2) {
      let h = String(h2 || "").toLowerCase().replace(/:\d+$/, "");
      if (!h || h === "?") return "";
      if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return h;
      const p = h.split(".");
      if (p.length > 2) {
        const n = p.length >= 3 && p[p.length - 1].length === 2 && /^(com|net|org|co|gov|edu)$/.test(p[p.length - 2]) ? 3 : 2;
        return p.slice(-n).join(".");
      }
      return h;
    },
    ler(k) {
      const x = rd("hrep2", {})[k];
      if (!x) return { g: 0, b: 0, t: 0 };
      const f = Math.pow(0.5, (Date.now() - (x.t || 0)) / 6048e5);
      return { g: x.g * f, b: x.b * f, t: x.t };
    },
    // 0 = otima, 1 = pessima, 0.5 = sem dados suficientes
    nota(h2) {
      const k = this.chave(h2);
      if (!k) return 0.5;
      const x = this.ler(k);
      if (x.g + x.b < 3) return /(^|\.)nixplay\.lat$/.test(k) ? 0.95 : 0.5;
      return (x.b + 1) / (x.g + x.b + 2);
    },
    marca(h2, ok, peso) {
      const k = this.chave(h2);
      if (!k) return;
      try {
        if (navigator.onLine === false) return;
      } catch (e) {
      }
      const a = rd("hrep2", {}), x = this.ler(k);
      if (ok) x.g += 1;
      else x.b += peso || 1;
      x.t = Date.now();
      a[k] = { g: Math.round(x.g * 100) / 100, b: Math.round(x.b * 100) / 100, t: x.t };
      const ks = Object.keys(a);
      if (ks.length > 120) {
        ks.sort((p, q) => (a[p].t || 0) - (a[q].t || 0));
        for (let n = 0; n < ks.length - 120; n++) delete a[ks[n]];
      }
      wr("hrep2", a);
    }
  };
  var cache = { get: rd, set: wr };

  // src/mortos.js
  var FONTE = "https://saimo-tv.pages.dev/fontes-desativadas.json";
  var K = "drekz2_mortos";
  var VAL = 36e5;
  var hosts = /* @__PURE__ */ new Set();
  var em = 0;
  var voo = null;
  try {
    const s = JSON.parse(localStorage.getItem(K) || "null");
    if (s && Array.isArray(s.h)) {
      hosts = new Set(s.h);
      em = +s.em || 0;
    }
  } catch (e) {
  }
  function desligado(u) {
    if (!hosts.size) return false;
    try {
      return hosts.has(String(u).split("/")[2].split(":")[0].toLowerCase());
    } catch (e) {
      return false;
    }
  }
  var peneira = (a) => hosts.size ? a.filter((u) => !desligado(u)) : a;
  function atualiza() {
    if (Date.now() - em < VAL) return Promise.resolve(false);
    return voo || (voo = (async () => {
      try {
        const j = await get(FONTE, { text: false, timeout: 8e3, cache: "no-store" }), L = j && j.desativados;
        if (!Array.isArray(L)) return false;
        const n = new Set(L.filter((x) => typeof x === "string").map((x) => x.trim().toLowerCase()).filter(Boolean));
        em = Date.now();
        try {
          localStorage.setItem(K, JSON.stringify({ h: [...n], em }));
        } catch (e) {
        }
        const mudou = n.size !== hosts.size || [...n].some((x) => !hosts.has(x));
        hosts = n;
        return mudou;
      } catch (e) {
        return false;
      } finally {
        voo = null;
      }
    })());
  }
  function iniciaMortos() {
    atualiza();
    setInterval(atualiza, 18e5);
  }

  // src/listas.js
  var K2 = "drekz2_listas2";
  var mapa = () => {
    try {
      const o = JSON.parse(localStorage.getItem(K2) || "null");
      if (o && typeof o === "object") return o;
      const v = JSON.parse(localStorage.getItem("drekz2_listas") || "[]"), m = {};
      (Array.isArray(v) ? v : []).forEach((x) => {
        if (x && x.id && x.url) m[x.id] = { t: 1, on: 1, url: x.url, nome: x.nome || "" };
      });
      return m;
    } catch (e) {
      return {};
    }
  };
  var grava = (m) => {
    try {
      localStorage.setItem(K2, JSON.stringify(m));
    } catch (e) {
    }
  };
  var semeou = false;
  function semeia() {
    if (semeou) return;
    semeou = true;
    try {
      if (!localStorage.getItem("drekz2_sem2")) {
        localStorage.setItem("drekz2_sem2", "1");
        const m0 = mapa();
        let ch = 0;
        Object.keys(m0).forEach((id) => {
          const x = m0[id];
          if (x && x.on && /Iptv-Brasil-2027|IPTV-Brazuka\/refs\/heads\/main\/Filmes|DEVianaFlix/.test(x.url || "")) {
            m0[id] = Object.assign({}, x, { on: 0, t: Date.now() });
            ch = 1;
          }
        });
        if (ch) grava(m0);
      }
      if (localStorage.getItem("drekz2_sem1")) return;
      const m = mapa();
      SUGERIDAS.forEach(([nm, u]) => {
        const id = hash(u);
        if (!m[id]) m[id] = { t: 1, on: 1, url: u, nome: nm };
      });
      grava(m);
      localStorage.setItem("drekz2_sem1", "1");
    } catch (e) {
    }
  }
  var lista = () => {
    semeia();
    const m = mapa();
    return Object.keys(m).filter((k) => m[k].on).map((k) => ({ id: k, url: m[k].url, nome: m[k].nome }));
  };
  var listasMapa = mapa;
  function listasMerge(r) {
    const m = mapa();
    let n = 0;
    for (const k in r || {}) {
      const x = r[k];
      if (!x || typeof x.t !== "number" || !x.url) continue;
      const c = m[k];
      if (!c || x.t > c.t) {
        m[k] = { t: x.t, on: x.on ? 1 : 0, url: x.url, nome: x.nome || "" };
        n++;
      }
    }
    if (n) grava(m);
    return n;
  }
  var aviso = () => {
    try {
      window.dispatchEvent(new Event("drekz-prog"));
    } catch (e) {
    }
  };
  var removeLista = (id) => {
    const m = mapa();
    if (m[id]) {
      m[id] = __spreadProps(__spreadValues({}, m[id]), { t: Date.now(), on: 0 });
      grava(m);
      aviso();
    }
  };
  function normaliza(u) {
    u = String(u || "").trim();
    let m;
    if (m = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/i.exec(u)) return { url: "https://raw.githubusercontent.com/" + m[1] + "/" + m[2] + "/" + m[3].replace(/[?#].*$/, "") };
    if (m = /^https?:\/\/gist\.github\.com\/([^/]+)\/([0-9a-f]+)\/?$/i.exec(u)) return { url: "https://gist.githubusercontent.com/" + m[1] + "/" + m[2] + "/raw" };
    if (/^https?:\/\/github\.com\/[^/]+(\/[^/]+)?(\/tree\/.*)?\/?$/i.test(u)) return { erro: "Esse \xE9 o endere\xE7o da p\xE1gina do GitHub, n\xE3o de uma lista. Abra o arquivo .m3u no GitHub, toque em Raw (ou Download raw file) e copie esse endere\xE7o." };
    return { url: u };
  }
  async function adicionaLista(u) {
    const nz = normaliza(u);
    if (nz.erro) return { ok: false, msg: nz.erro };
    u = nz.url;
    if (!/^https?:\/\/\S+$/i.test(u)) return { ok: false, msg: "Digite um endere\xE7o que comece com http:// ou https://" };
    const id = hash(u), m = mapa();
    if (m[id] && m[id].on) return { ok: false, msg: "Essa lista j\xE1 foi adicionada." };
    let r;
    try {
      const texto = await get(u, { timeout: 25e3 });
      if (texto.length > 20e6) return { ok: false, msg: "Essa lista ultrapassa 20 MB. Use uma versão menor para evitar travamentos no aparelho." };
      r = parseM3U(texto, id);
      if (r.length) plDados[id] = r;
    } catch (e) {
      return { ok: false, msg: "Não consegui abrir esse endereço (sem acesso, bloqueado ou fora do ar)." };
    }
    if (!r.length) return { ok: false, msg: "Não encontrei canais nesse endereço. Confira se é uma lista M3U." };
    let nm = "";
    try {
      nm = u.split("/")[2] || "";
    } catch (e) {
    }
    m[id] = { t: Date.now(), on: 1, url: u, nome: (nm || "Lista") + " (" + r.length + " canais)" };
    grava(m);
    recarregar();
    aviso();
    return { ok: true, n: r.length, msg: r.length + " canais adicionados em categorias com \u2605. Eles aparecem em TV ao vivo." };
  }
  var hash = (s) => {
    let x = 5381;
    for (let i = 0; i < s.length; i++) x = (x * 33 ^ s.charCodeAt(i)) >>> 0;
    return x.toString(36);
  };
  function parseM3U(t, id) {
    const out = [];
    const texto = String(t);
    let nome = "", logo = "", grupo = "", ref = "", ua = "", n = 0, inicio = 0;
    // Percorre o texto linha a linha sem criar um array gigante com split().
    while (inicio < texto.length) {
      let fim = texto.indexOf("\n", inicio);
      if (fim < 0) fim = texto.length;
      let l = texto.slice(inicio, fim);
      inicio = fim + 1;
      if (l.charCodeAt(l.length - 1) === 13) l = l.slice(0, -1);
      l = l.trim();
      if (!l) continue;
      if (l.startsWith("#EXTINF")) {
        const i = l.lastIndexOf(",");
        nome = i >= 0 ? l.slice(i + 1).trim() : "";
        const g = /group-title="([^"]*)"/.exec(l), lg = /tvg-logo="([^"]*)"/.exec(l);
        grupo = g ? g[1] : "";
        logo = lg ? lg[1] : "";
        ref = "";
        ua = "";
      } else if (l.startsWith("#EXTVLCOPT:http-referrer=")) ref = l.slice(l.indexOf("=") + 1);
      else if (l.startsWith("#EXTVLCOPT:http-user-agent=")) ua = l.slice(l.indexOf("=") + 1);
      else if (l[0] !== "#" && (l.startsWith("http://") || l.startsWith("https://")) && nome) {
        const v = { url: l };
        if (ref) v.referer = ref;
        if (ua) v.userAgent = ua;
        out.push({ id: "ml_" + id + "_" + n++, name: nome, cat: "★ Minhas listas", grupo: grupo || "", logo, variants: [v] });
        nome = "";
      }
    }
    return out;
  }
  // Reutiliza o resultado da validação para evitar baixar e analisar a mesma lista duas vezes.
  var plDados = Object.create(null);
  var plChave = "", plP = null;
  function listasCarga() {
    const L = lista(), ch = L.map((x) => x.id).join(",");
    if (plP && ch === plChave) return plP;
    plChave = ch;
    return plP = (async () => {
      const rs = new Array(L.length);
      let proximo = 0;
      // Limita a duas listas simultâneas para reduzir picos de memória em aparelhos modestos.
      const worker = async () => {
        while (proximo < L.length) {
          const i = proximo++, it = L[i];
          let r = plDados[it.id] || null;
          if (!r) {
            try {
              const t = await get(it.url, { timeout: 25e3 });
              r = t.length > 20e6 ? [] : parseM3U(t, it.id);
              if (r.length) plDados[it.id] = r;
              if (r.length && r.length < 4e3) cache.set("ml_" + it.id, r);
            } catch (e) {
            }
          }
          if (!r || !r.length) r = cache.get("ml_" + it.id, []);
          rs[i] = r;
        }
      };
      await Promise.all(Array.from({ length: Math.min(2, L.length) }, worker));
      const canais = [], vod = [];
      rs.forEach((r) => r.forEach((c) => (ehVod(c) ? vod : canais).push(c)));
      return { canais, itens: montaVod(vod) };
    })();  }
  async function carregaListas() {
    return (await listasCarga()).canais;
  }
  async function vodListas() {
    return (await listasCarga()).itens;
  }
  var RE_SE = /^(.*?)[\s._\-\u2013]*\bS(\d{1,2})\s*[E\.x](\d{1,3})\b/i;
  var RE_VOD = /(filme|movie|cinema|vod|lan[cç]amento|s[eé]rie|serie|dorama|anime|novela|temporada)/i;
  var RE_LIVE = /(ao vivo|24 ?h|canais?\b|tv aberta|esporte|not[ií]cia)/i;
  function ehVod(c) {
    const g = c.grupo || "";
    if (RE_SE.test(c.name || "")) return true;
    const u = c.variants && c.variants[0] && c.variants[0].url || "";
    return RE_VOD.test(g) && !RE_LIVE.test(g) && /(\.(mp4|mkv|avi|mov)(\?|$)|\/(movie|series)\/)/i.test(u);
  }
  var limpaT = (t) => String(t).replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/\b(dublado|legendado|dual|leg|dub|4k|fhd|hd|1080p|720p)\b/gi, " ").replace(/[\s._\-\u2013]+$/g, "").replace(/\s+/g, " ").trim();
  function montaVod(L) {
    const mp = new Map();
    for (const c of L) {
      const u = c.variants && c.variants[0] && c.variants[0].url;
      if (!u) continue;
      const m = RE_SE.exec(c.name || "");
      const serie = !!m || /s[eé]rie|dorama|anime|novela/i.test(c.grupo || "");
      let titulo = limpaT(m ? m[1] : c.name);
      if (!titulo) continue;
      const id = (m ? "s_" : "f_") + titulo;
      let it = mp.get(id);
      if (!it) {
        const L1 = titulo[0].toUpperCase();
        it = { id, title: titulo, serie: !!m, tmdb: 0, poster: c.logo || "", genres: c.grupo ? [c.grupo] : [], letra: /[A-Z]/.test(L1) ? L1 : "#", n: norm(titulo), m3u: 1, sources: [], _se: {} };
        mp.set(id, it);
      }
      if (!it.poster && c.logo) it.poster = c.logo;
      if (m) {
        const sn = +m[2], en = +m[3];
        const se = it._se[sn] || (it._se[sn] = {});
        (se[en] || (se[en] = [])).push(u);
      } else it.sources.push(u);
    }
    const out = [];
    mp.forEach((it) => {
      if (it.serie) {
        it.seasons = Object.keys(it._se).map(Number).sort((a, b) => a - b).map((sn) => ({ n: sn, eps: Object.keys(it._se[sn]).map(Number).sort((a, b) => a - b).map((en) => ({ n: en, title: "Epis\xF3dio " + en, sources: it._se[sn][en] })) }));
        delete it.sources;
      }
      delete it._se;
      out.push(it);
    });
    return out;
  }
  var SUGERIDAS = [
    ["IPTV Brasil (iptv-org)", "https://iptv-org.github.io/iptv/countries/br.m3u"],
    ["Free-TV", "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"],
    ["Pluto TV Brasil", "https://raw.githubusercontent.com/Llorchico/Pluto/refs/heads/main/pluto_br.m3u"],
    ["Brazuka \xB7 Canais", "https://raw.githubusercontent.com/xKzin/IPTV-Brazuka/refs/heads/main/IPTV-Brazuka.m3u"],
    ["Whale TV", "https://raw.githubusercontent.com/Llorchico/Whale_TV/refs/heads/main/whaletv.m3u"],
    ["Lista IPTV", "https://raw.githubusercontent.com/Lu-a-png/Lista-IPTV/refs/heads/main/Canais.m3u"]
  ];
  function telaListas(m) {
    const st = h("div", { class: "vazio", style: "padding:6px 8px 14px" }, "");
    const ls = h("div", { class: "ct-ls" });
    const cnt = h("div", { class: "ct-s" }, "");
    const inp = h("input", { class: "f cx-txt", type: "text", placeholder: "Endere\xE7o da lista (http://... .m3u)", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "data-first": 1, style: "width:100%;max-width:900px;font-size:26px;padding:14px 20px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin:10px 0" });
    const btn2 = (t, fn, x) => h("div", { class: "btn f" + (x ? " pri" : ""), onclick: fn }, t);
    const desenha = () => {
      ls.innerHTML = "";
      cnt.textContent = lista().length ? lista().length + (lista().length === 1 ? " lista" : " listas") : "Nenhuma lista ainda";
      lista().forEach((it) => ls.append(h(
        "div",
        { class: "ct-r f", onclick: () => {
          removeLista(it.id);
          recarregar();
          toast("Lista removida", 2500);
          desenha();
        } },
        h("div", { class: "ct-rt", style: "min-width:0" }, h("div", { style: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, it.nome), h("small", { class: "ct-sm" }, it.url)),
        h("div", { class: "ct-rm" }, "Remover")
      )));
      if (!lista().length) ls.append(h("div", { class: "ct-tx" }, "Nenhuma lista ativa. Toque em uma sugerida para ativar."));
    };
    const add = async () => {
      st.textContent = "Conferindo a lista...";
      const r = await adicionaLista(inp.value);
      st.textContent = r.msg;
      if (r.ok) {
        inp.value = "";
        desenha();
      }
    };
    st.className = "ct-tx";
    st.style.cssText = "min-height:0";
    inp.style.cssText = "";
    inp.classList.add("ct-in");
    m.append(h(
      "div",
      { class: "ct" },
      h("div", { class: "ct-h" }, h("div", { class: "ct-av" }, "M3U"), h("div", { class: "ct-hi" }, h("div", { class: "ct-n" }, "Minhas listas"), cnt)),
      h("div", { class: "ct-c" }, h("div", { class: "ct-ct" }, "Listas sugeridas"), h("div", { class: "ct-tx" }, "Listas p\xFAblicas indicadas pela equipe do Saimo. J\xE1 v\xEAm ativas; se voc\xEA remover alguma, toque para adicionar de novo."), ...SUGERIDAS.map(([nm, u]) => h("div", { class: "ct-r f", onclick: async () => {
        st.textContent = "Conferindo " + nm + "...";
        const r = await adicionaLista(u);
        st.textContent = r.msg;
        if (r.ok) desenha();
      } }, h("div", { class: "ct-rt" }, nm), h("div", { class: "ct-rm" }, "Adicionar")))),
      h("div", { class: "ct-c" }, h("div", { class: "ct-ct" }, "Suas listas"), ls),
      h("div", { class: "ct-tx ct-leg" }, "O Drekz n\xE3o fornece nem hospeda canais: voc\xEA \xE9 respons\xE1vel pelo conte\xFAdo das listas que adicionar."),
      h("div", { class: "ct-r f", onclick: () => window.__drekz.go("ajustes") }, h("div", { class: "ct-rt" }, "Voltar"), h("div", { class: "ct-ch" }, "\u2039"))
    ));
    desenha();
    focusFirst(m);
  }
  var CAT_URL = "https://raw.githubusercontent.com/JogadorUm/minha-lista/refs/heads/main/catalogo.txt";
  var API_OK = (u) => /^https:\/\/(mgeb\.space\/|raw\.githubusercontent\.com\/JogadorUm\/)[^\s]+$/i.test(String(u || ""));
  var PONTE_OK = (u) => /^https:\/\/jogadorum\.github\.io\/[^\s]+$/i.test(String(u || ""));
  function parseCat(t) {
    const out = [];
    let ponte = "", tm = false, apiF = "", apiS = "";
    for (let l of String(t).split(/\r?\n/)) {
      l = l.trim();
      if (!l || l[0] === "#") continue;
      let m = /^ponte\s*[:=]\s*(https?:\/\/\S+)/i.exec(l);
      if (m) {
        if (PONTE_OK(m[1])) ponte = m[1];
        continue;
      }
      m = /^(filmes|series|séries)\s*[:=]\s*(https?:\/\/\S+)/i.exec(l);
      if (m) {
        if (API_OK(m[2])) {
          if (/^f/i.test(m[1])) apiF = m[2];
          else apiS = m[2];
        }
        continue;
      }
      if (/^tmdb\s*[:=]\s*(sim|on|true|1)\s*$/i.test(l)) {
        tm = true;
        continue;
      }
      const o = (l.includes("	") ? l.split("	") : l.split("|")).map((x) => x.trim());
      if (o.length < 3 || !/^[sf]$/i.test(o[0]) || !o[1]) continue;
      const serie = o[0].toLowerCase() === "s", title = o[1], L = title[0].toUpperCase(), ex = o[5] || "", p = o[3] || "";
      const it = {
        id: (serie ? "s_" : "f_") + title,
        title,
        serie,
        tmdb: parseInt(o[2]) || 0,
        poster: !p ? "" : /^https?:/.test(p) ? p : "https://image.tmdb.org/t/p/w342" + (p[0] === "/" ? p : "/" + p),
        genres: (o[4] || "").split(",").map((x) => x.trim()).filter(Boolean),
        letra: /[A-Z]/.test(L) ? L : "#",
        n: norm(title),
        ext: 1
      };
      if (serie) it.eps = ex.split(/[,; ]+/).map((x) => parseInt(x)).filter((x) => x > 0);
      else if (/^https?:\/\//i.test(ex)) it.src = ex;
      out.push(it);
    }
    out.forEach((x) => x.ponte = ponte);
    return { ponte, tmdb: tm, apiF, apiS, itens: out };
  }
  async function catalogoExterno() {
    let t = "";
    const c = cache.get("catx", null);
    try {
      t = await get(CAT_URL, { timeout: 2e4 });
      if (/^\s*(#|ponte|tmdb|[sf]\s*[|\t])/im.test(t)) cache.set("catx", { u: CAT_URL, t });
      else t = "";
    } catch (e) {
      t = "";
    }
    if (!t && c && c.u === CAT_URL) t = c.t;
    return parseCat(t);
  }

  // src/data.js
  var TMDB = "https://api.themoviedb.org/3";
  var KEY2 = "15d2ea6d0dc1d476efbca3eba2b9bbfb";
  var IMG0 = "https://image.tmdb.org/t/p/";
  var IMGFB = "https://wsrv.nl/?url=image.tmdb.org/t/p/";
  var imgT = cache.get("imgfb", 0);
  var IMG = imgT && Date.now() - imgT < 216e5 ? IMGFB : IMG0;
  function imgFix(u) {
    return u && IMG !== IMG0 && String(u).indexOf(IMG0) === 0 ? IMGFB + String(u).slice(IMG0.length) : u;
  }
  var imgSondado = false;
  function imgSonda(u) {
    if (imgSondado || IMG !== IMG0 || !u || String(u).indexOf(IMG0) !== 0) return;
    imgSondado = true;
    let fim = false;
    const im = new Image();
    const mau = () => {
      if (fim) return;
      fim = true;
      IMG = IMGFB;
      cache.set("imgfb", Date.now());
      try { errLog("imagens do TMDB nao carregam; usando rota alternativa"); } catch (e) {}
      document.querySelectorAll(".pi,.po,.dt-po,.bg,.dt-bg").forEach((e) => {
        const m = /url\(["']?([^"')]+)/.exec(e.style.backgroundImage || "");
        if (m) e.style.backgroundImage = "url('" + imgFix(m[1]) + "')";
      });
    };
    im.onload = () => { fim = true; };
    im.onerror = mau;
    setTimeout(() => { if (!fim && !im.complete) mau(); }, 8000);
    im.src = u;
  }
  var base = (k) => {
    const p = prefs.get(), v = k === "c" ? p.urlCanais : p.urlFilmes;
    if (!v || /^https:\/\/mix-(canais|filmes)\.pages\.dev\/?$/.test(v)) return k === "c" ? "https://canais-saimo.pages.dev/" : "https://filmes-saimo.pages.dev/";
    return v;
  };
  var CATS = ["TV Aberta", "Filmes e S\xE9ries", "Esportes", "Not\xEDcias", "Infantil", "Document\xE1rios", "Pluto TV", "24 Horas", "Variedades", "Mais canais"];
  var mem = {};
  var tx = {};
  var ESPELHOS = [["https://canais-saimo.pages.dev/", "https://mix-canais.pages.dev/"], ["https://filmes-saimo.pages.dev/", "https://mix-filmes.pages.dev/"]];
  var espelho = (u) => {
    for (const [a, b] of ESPELHOS) if (String(u).indexOf(a) === 0) return b + String(u).slice(a.length);
    return "";
  };
  function txt(u) {
    const e = tx[u];
    if (e && Date.now() - e.t < 18e5) return e.p;
    const ok = (t) => {
      if (typeof t !== "string" || !t.trim() || /^\s*</.test(t)) throw new Error("resposta vazia");
      return t;
    };
    const p = get(u, { timeout: 2e4 }).then(ok).catch((err) => {
      const alt = espelho(u);
      if (!alt) throw err;
      return get(alt, { timeout: 2e4 }).then(ok);
    });
    tx[u] = { t: Date.now(), p };
    p.catch(() => {
      delete tx[u];
    });
    return p;
  }
  function parseCanais(txt2) {
    const out = [];
    let c = null, v = null, n = 1;
    for (let l of txt2.split(/\r?\n/)) {
      l = l.trim();
      if (!l || l[0] === "#") continue;
      const i = l.indexOf(":");
      if (i < 0) continue;
      const k = l.slice(0, i).trim().toLowerCase(), val = l.slice(i + 1).trim();
      if (k === "canal") {
        if (c && c.variants.length) out.push(c);
        c = { id: "ch_" + n, name: val, cat: "Variedades", logo: "", variants: [] };
        n++;
        v = null;
      } else if (c) {
        if (k === "categoria") c.cat = val;
        else if (k === "logo") c.logo = val;
        else if (k === "fonte") {
          v = { url: val };
          c.variants.push(v);
        } else if (v) {
          if (k === "qualidade") v.quality = val;
          else if (k === "referer") v.referer = val;
          else if (k === "agente") v.userAgent = val;
          else if (k === "chave") v.clearKey = val;
        }
      }
    }
    if (c && c.variants.length) out.push(c);
    const o = (x) => {
      const i = CATS.indexOf(x.cat);
      return i < 0 ? CATS.length : i;
    };
    out.forEach((x, i) => x._i = i);
    out.sort((a, b) => o(a) - o(b) || a._i - b._i);
    out.forEach((x, i) => x.num = i + 1);
    return out;
  }
  function vivos(L) {
    let ch = false;
    const o = [];
    for (const c of L) {
      const v = c.variants.filter((x) => peneira([x.url]).length);
      if (!v.length) {
        ch = true;
        continue;
      }
      if (v.length === c.variants.length) o.push(c);
      else {
        ch = true;
        o.push(__spreadProps(__spreadValues({}, c), { variants: v }));
      }
    }
    return filtraCanais(ch ? o : L);
  }
  var chave = (n) => norm(n).replace(/ /g, "").replace(/(hd|fhd|sd)$/, "");
  function comExtras(L) {
    if (mem.listas && mem.listas.length) L = L.concat(mem.listas.map((c, i) => __spreadProps(__spreadValues({}, c), { num: L.length + i + 1 })));
    if (prefs.get().extras === false || !mem.extras || !mem.extras.length) return L;
    const idx = {};
    const o = L.map((c) => {
      const n2 = __spreadProps(__spreadValues({}, c), { variants: c.variants.slice() });
      idx[chave(c.name)] = n2;
      return n2;
    });
    const vis = /* @__PURE__ */ new Set();
    o.forEach((c) => c.variants.forEach((v) => vis.add(v.url)));
    let n = o.length;
    for (const e of mem.extras) {
      const v = e.variants.filter((x) => !vis.has(x.url));
      if (!v.length) continue;
      v.forEach((x) => vis.add(x.url));
      const t = idx[chave(e.name)];
      if (t) t.variants.push(...v);
      else {
        n++;
        const c = __spreadProps(__spreadValues({}, e), { id: "ex_" + chave(e.name), cat: "Mais canais", variants: v, num: n });
        idx[chave(e.name)] = c;
        o.push(c);
      }
    }
    return o;
  }
  var baseOta = () => window.__DREKZ && window.__DREKZ.base || "https://jogadorum.github.io/drekz-updates/";
  async function carregaExtras() {
    if (mem.extras) return;
    try {
      const t = await get(baseOta() + "v2/extras.txt", { timeout: 7e3 });
      const r = parseCanais(t);
      if (r.length) {
        mem.extras = r;
        cache.set("extras", r);
        return;
      }
    } catch (e) {
    }
    mem.extras = cache.get("extras", []);
  }
  async function canais(force) {
    if (mem.canais && !force) return vivos(comExtras(mem.canais));
    if (force) mem.extras = null;
    const ex = Promise.all([carregaExtras(), lista().length ? carregaListas().then((r) => {
      mem.listas = r;
    }).catch(() => {
    }) : mem.listas = []]);
    try {
      const t = await txt(base("c") + "catalogo.txt");
      const r = parseCanais(t);
      if (r.length) {
        cache.set("canais", r);
        mem.canais = r;
        await ex;
        return vivos(comExtras(r));
      }
    } catch (e) {
    }
    mem.canais = cache.get("canais", []);
    await ex;
    return vivos(comExtras(mem.canais));
  }
  function categorias(list) {
    const s = [];
    list.forEach((c) => s.includes(c.cat) || s.push(c.cat));
    return s.sort((a, b) => {
      const i = CATS.indexOf(a), j = CATS.indexOf(b);
      return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
    });
  }
  var poster = (p, w) => !p ? "" : /^https?:/.test(p) ? p : IMG + w + p;
  async function catx() {
    if (mem.catx) return mem.catx;
    return mem.catx = await catalogoExterno();
  }
  var NV_NOMES = { "14": ["terror"], "12": ["terror", "crime", "suspense", "guerra"], K: ["terror", "crime", "suspense", "guerra"] };
  var NV_IDS = { "14": [27], "12": [27, 80, 53, 10752], K: [27, 80, 53, 10752] };
  var NV_KIDS = [16, 10751, 10762];
  var NV_CERT = { K: "10", "12": "12", "14": "14", "16": "16" };
  var nvRestrito = () => nivelPerfil() !== "L";
  function liberaNomes(genres, nv) {
    if (nv === "L" || nv === "16") return true;
    const g = (genres || []).map(norm);
    if (NV_NOMES[nv].some((b) => g.some((x) => x.includes(b)))) return false;
    if (nv === "K") return g.some((x) => ["animacao", "familia", "infantil", "kids"].some((k) => x.includes(k)));
    return true;
  }
  function liberaIds(ids, ad, nv) {
    if (nv === "L") return true;
    if (ad) return false;
    if (nv === "16") return true;
    if (!ids) return nv !== "K";
    if (NV_IDS[nv].some((b) => ids.includes(b))) return false;
    if (nv === "K") return NV_KIDS.some((k) => ids.includes(k));
    return true;
  }
  var RX_ADULTO = /adulto|xxx|sexy|playboy|erot|\+ ?18|18\+|hustler|brazzers|sextreme|venus|private/i;
  var RX_KIDS = /infantil|kids|desenho|cartoon|disney|nick|gloob|baby|zoo ?moo|cartoonito|tooncast|boomerang|cultura|tv escola|discovery k|paramount k|junior|pocoyo|peppa|mundo bita|turma da/i;
  function filtraCanais(L) {
    const nv = nivelPerfil();
    if (nv === "L") return L;
    return L.filter((c) => {
      const t = (c.name || "") + " " + (c.cat || "");
      if (RX_ADULTO.test(t)) return false;
      if (nv === "K") return RX_KIDS.test(t);
      if (nv === "12") return !/terror|horror|crime|investiga/i.test(t);
      return true;
    });
  }
  var RX_PESADO = /simpsons|family guy|south park|american dad|rick and morty|rick e morty|futurama|bob.s burgers|archer|big mouth|bojack|attack on titan|shingeki|bleach|kaiju|chainsaw|jujutsu|demon slayer|kimetsu|death note|berserk|tokyo ghoul|hellsing|one punch|the chosen|os escolhidos|elfen lied|akame|gantz|devilman|dorohedoro|vinland|goblin slayer|overlord|high school of the dead|made in abyss|hunter x hunter|fullmetal|my hero|boku no hero|tokyo revengers|black clover|fire force|solo leveling|dr\.? stone|sword art|haikyu|naruto|dragon ball z|cavaleiros do zodiaco|saint seiya|mob psycho|blue lock|spy x family|cowboy bebop|neon genesis|evangelion|invincible|castlevania|arcane|harley quinn|titans|hazbin|helluva|solar opposites|paradise pd|disenchantment|the boys|love death|primal|kipo|final space|mouse guard/;
  var US_IDADE = { "TV-Y": 0, "TV-G": 0, G: 0, "TV-Y7": 7, "TV-Y7-FV": 7, PG: 10, "TV-PG": 12, "PG-13": 13, "TV-14": 14, R: 17, "TV-MA": 18, "NC-17": 18 };
  var certMem = null, certV = 0, certTimer = null;
  function certLer() {
    if (!certMem) {
      try {
        certMem = JSON.parse(localStorage.getItem(P + "cert") || "{}") || {};
      } catch (e) {
        certMem = {};
      }
    }
    return certMem;
  }
  function certSalva() {
    clearTimeout(certTimer);
    certTimer = setTimeout(() => {
      try {
        localStorage.setItem(P + "cert", JSON.stringify(certLer()));
      } catch (e) {
      }
    }, 1500);
  }
  var certChave = (id, serie) => (serie ? "s" : "m") + id;
  var certSabe = (id, serie) => certLer()[certChave(id, serie)];
  function idadeBR(c) {
    if (!c) return null;
    if (c === "L") return 0;
    const n = parseInt(c, 10);
    return isNaN(n) ? null : n;
  }
  async function certBusca(id, serie) {
    const k = certChave(id, serie), m = certLer();
    if (k in m) return m[k];
    let idade = -1;
    try {
      if (serie) {
        const j = await get("".concat(TMDB, "/tv/").concat(id, "/content_ratings?api_key=").concat(KEY2), { text: false, timeout: 8e3 });
        const r = j.results || [], br = r.find((x) => x.iso_3166_1 === "BR"), us = r.find((x) => x.iso_3166_1 === "US");
        if (br && idadeBR(br.rating) != null) idade = idadeBR(br.rating);
        else if (us && US_IDADE[us.rating] != null) idade = US_IDADE[us.rating];
      } else {
        const j = await get("".concat(TMDB, "/movie/").concat(id, "/release_dates?api_key=").concat(KEY2), { text: false, timeout: 8e3 });
        const pega = (pais) => {
          const r = (j.results || []).find((x) => x.iso_3166_1 === pais);
          const c = r && (r.release_dates || []).map((d) => d.certification).find((c2) => c2);
          return c || "";
        };
        const br = idadeBR(pega("BR")), us = US_IDADE[pega("US")];
        if (br != null) idade = br;
        else if (us != null) idade = us;
      }
    } catch (e) {
      return void 0;
    }
    m[k] = idade;
    certSalva();
    return idade;
  }
  async function certLote(lista, conc, ate) {
    const fila = lista.filter((x) => x.tmdb && certSabe(x.tmdb, x.serie) === void 0);
    if (!fila.length) return;
    let i = 0;
    const fim = Date.now() + ate;
    const trab = async () => {
      while (i < fila.length) {
        const x = fila[i++];
        await certBusca(x.tmdb, x.serie);
      }
    };
    const todos = Promise.all(Array.from({ length: conc }, trab)).then(() => {
      certV++;
    });
    await Promise.race([todos, new Promise((r) => setTimeout(r, ate))]);
  }
  var certMax = (nv) => nv === "K" ? 10 : nv === "12" ? 12 : 99;
  function certOk(x, nv) {
    if (nv !== "K" && nv !== "12") return true;
    if (RX_PESADO.test(norm(x.title || ""))) return false;
    if (!x.tmdb) return nv !== "K";
    const i = certSabe(x.tmdb, x.serie);
    if (i === void 0 || i === -1) return nv !== "K" || (x.genres || []).some((g) => /familia|infantil|kids/.test(norm(g)));
    return i <= certMax(nv);
  }
  async function certFiltra(lista) {
    const nv = nivelPerfil();
    if (nv !== "K" && nv !== "12") return lista;
    await certLote(lista, 12, 5e3);
    return lista.filter((x) => certOk(x, nv));
  }
  async function fichas() {
    const f = await fichasBruto(), nv = nivelPerfil(), bk = bloq.chave();
    if (nv === "L" || nv === "16") return bk ? f.filter((x) => !bloq.has(x.id)) : f;
    if (mem.fxsrc === f && mem.fxnv === nv && mem.fxv === certV && mem.fxb === bk) return mem.fx;
    mem.fxb = bk;
    const base0 = f.filter((x) => !bloq.has(x.id) && liberaNomes(x.genres, nv) && !(nv !== "16" && nv !== "14" && RX_PESADO.test(x.n || "")));
    if (nv === "K") await certLote(base0, 12, 4500);
    else if (nv === "12") certLote(base0.filter((x) => (x.genres || []).some((g) => norm(g).includes("animacao"))), 4, 6e4);
    mem.fxsrc = f;
    mem.fxnv = nv;
    mem.fxv = certV;
    mem.fx = base0.filter((x) => certOk(x, nv));
    mem.fxids = new Set(mem.fx.map((x) => x.id));
    return mem.fx;
  }
  async function fichasBruto() {
    if (mem.fichas) return mem.fichas;
    const out = [];
    try {
      const t = await txt(base("f") + "fichas.txt");
      for (const l of t.split(/\r?\n/)) {
        const o = l.split("	");
        if (o.length < 5) continue;
        const serie = o[0] === "s", title = o[1].trim(), L = title[0].toUpperCase();
        out.push({
          id: (serie ? "s_" : "f_") + title,
          title,
          serie,
          tmdb: parseInt(o[2]) || 0,
          poster: poster(o[3].trim(), "w342"),
          genres: o[4].split(",").map((x) => x.trim()).filter(Boolean),
          letra: /[A-Z]/.test(L) ? L : "#",
          n: norm(title)
        });
      }
    } catch (e) {
    }
    try {
      const ids = new Set(out.map((x) => x.id));
      for (const x of (await catx()).itens) if (!ids.has(x.id) && x.src) {
        ids.add(x.id);
        out.push(x);
      }
    } catch (e) {
    }
    try {
      const ids = new Set(out.map((x) => x.id));
      const add = (L) => L.forEach((x) => {
        if (!ids.has(x.id)) {
          ids.add(x.id);
          out.push(x);
        }
      });
      if (!window.__DREKZ_VOD) throw 0;
      const vp = vodListas();
      const r = await Promise.race([vp, new Promise((ok) => setTimeout(() => ok(null), 8e3))]);
      if (r) add(r);
      else vp.then((L) => {
        if (mem.fichas && mem.fichas === out) {
          add(L);
        }
      }).catch(() => {
      });
    } catch (e) {
    }
    if (out.length) {
      mem.fichas = out;
      return out;
    }
    return [];
  }
  async function destaques() {
    const r = await destaques2();
    if (!bloq.chave()) return r;
    return r.map((x) => __spreadProps(__spreadValues({}, x), { itens: x.itens.filter((i) => !bloq.has(i.id)) })).filter((x) => x.itens.length);
  }
  async function destaques2() {
    const d = await destaquesBruto(), nv = nivelPerfil();
    if (nv === "L" || nv === "16") return d;
    await fichas();
    const ids = mem.fxids || /* @__PURE__ */ new Set();
    const ok = d.map((r) => __spreadProps(__spreadValues({}, r), { itens: r.itens.filter((i) => ids.has(i.id)) })).filter((r) => r.itens.length);
    if (ok.reduce((n, r) => n + r.itens.length, 0) >= 8) return ok;
    const fx = (mem.fx || []).filter((x) => x.poster);
    const gen = (x, k) => (x.genres || []).some((g) => norm(g).includes(k));
    const por = (t, fn) => {
      const itens = fx.filter(fn).slice(0, 24);
      return itens.length >= 3 ? { titulo: t, itens } : null;
    };
    return ok.concat([
      por("Fam\u00edlia", (x) => gen(x, "familia") || gen(x, "infantil")),
      por("Filmes de anima\u00e7\u00e3o", (x) => !x.serie && gen(x, "animacao")),
      por("S\u00e9ries de anima\u00e7\u00e3o", (x) => x.serie && gen(x, "animacao")),
      por("Mais para ver", () => true)
    ].filter(Boolean));
  }
  async function destaquesBruto() {
    if (mem.dest) return mem.dest;
    try {
      const t = await txt(base("f") + "destaques.txt");
      const rails = [];
      let r = null, capa = IMG + "w342";
      for (let l of t.split(/\r?\n/)) {
        l = l.trim();
        if (!l || l[0] === "#") continue;
        if (l.startsWith("capa:")) capa = l.slice(5).trim();
        else if (l.startsWith("fila	")) {
          r = { titulo: l.slice(5).trim(), itens: [] };
          rails.push(r);
        } else if (r) {
          const f = l.split("	");
          if (f.length < 3) continue;
          const serie = f[0].trim() !== "f", title = f[1].trim(), p = (f[4] || "").trim();
          r.itens.push({
            id: (serie ? "s_" : "f_") + title,
            title,
            serie,
            letra: f[2].trim(),
            year: (f[3] || "").trim(),
            poster: p ? /^https?:/.test(p) ? p : capa + p : "",
            genres: []
          });
        }
      }
      if (rails.length) {
        cache.set("dest", rails);
        return mem.dest = rails;
      }
    } catch (e) {
    }
    return mem.dest = cache.get("dest", []);
  }
  async function bases() {
    if (mem.bases) return mem.bases;
    const b = [];
    const ts = await Promise.all(["bases.txt", "indice.txt"].map((f) => txt(base("f") + f).catch(() => "")));
    for (const t of ts) for (const l of t.split(/\r?\n/)) {
      const m = /^\s*(?:base\s*:)?\s*(\d+)\s*[\s:=]\s*(https?:\/\/\S+)/i.exec(l);
      if (m && !b[+m[1]]) b[+m[1]] = m[2].trim();
    }
    if (b.length) mem.bases = b;
    return b;
  }
  function url(s, B) {
    s = s.trim();
    if (/^https?:\/\//.test(s)) return s;
    const i = s.indexOf(":");
    if (i <= 0 || i === s.length - 1) return "";
    const n = parseInt(s.slice(0, i), 10), r = B[n];
    if (isNaN(n) || !r) return "";
    const o = s.slice(i + 1);
    return o.includes(".") ? r + o : r + o + ".mp4";
  }
  var letra = (it) => {
    const L = (it.letra || it.title[0]).toUpperCase();
    return /[A-Z]/.test(L) ? L : "#";
  };
  async function marcas2() {
    if (mem.marcas) return mem.marcas;
    const m = {};
    try {
      const t = await txt(base("f") + "marcas.txt");
      for (const l of t.split(/\r?\n/)) {
        const c = l.split("	");
        if (c.length >= 2 && c[0][0] !== "#") m[c[0].trim()] = c[1].trim().toLowerCase();
      }
    } catch (e) {
    }
    return mem.marcas = m;
  }
  var frente4k = (a, M2) => M2 ? [...a.filter((x) => M2[x.trim()] === "4k"), ...a.filter((x) => M2[x.trim()] !== "4k")] : a;
  var embedUrl = (it, s, e) => it.ponte + (it.ponte.includes("?") ? "&" : "?") + "tipo=" + (it.serie ? "serie" : "filme") + "&id=" + it.tmdb + (it.serie ? "&t=" + s + "&e=" + e : "");
  async function extDe(it) {
    if (it.ext) return it;
    const f = (await fichas()).find((x) => x.id === it.id);
    if (f && f.ext) Object.assign(it, { ext: 1, ponte: f.ponte, src: f.src, eps: f.eps, tmdb: it.tmdb || f.tmdb });
    else if (!f && it.tmdb) {
      const X = await catx();
      if (X.tmdb && X.ponte) Object.assign(it, { ext: 1, ponte: X.ponte });
    }
    return it;
  }
  async function origem(it) {
    await extDe(it);
    return it.ext ? it.src ? "Link direto (seu cat\xE1logo)" : "Drekz \xB7 sua ponte (jogadorum.github.io)" : "Saimo";
  }
  async function fontesFilme(it) {
    if (it.sources && it.sources.length) return it.sources;
    await extDe(it);
    if (it.ext) return it.sources = it.src ? [it.src] : [];
    const [B, t, M2] = await Promise.all([bases(), txt(base("f") + "filmes-" + letra(it).replace("#", "%23") + ".txt"), marcas2()]);
    for (const l of t.split(/\r?\n/)) {
      const c = l.split("	");
      if (c.length < 2) continue;
      const nm = c[0].trim();
      if (nm === it.title || nm.startsWith(it.title)) {
        const s = [];
        for (let i = 1; i < c.length; i++) {
          const f = c[i].trim(), e = f.indexOf("=");
          if (e > 0) for (const m of frente4k(f.slice(e + 1).split(","), M2)) {
            const u = url(m, B);
            u && s.push(u);
          }
        }
        return it.sources = s;
      }
    }
    return [];
  }
  async function temporadas(it) {
    if (it.seasons) return it.seasons;
    await extDe(it);
    if (it.ext) {
      let eps = it.eps || [];
      if (!eps.length && it.tmdb) {
        try {
          const j = await get("".concat(TMDB, "/tv/").concat(it.tmdb, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false });
          const ss = (j.seasons || []).filter((x) => x.season_number > 0 && x.episode_count > 0);
          ss.forEach((x) => {
            eps[x.season_number - 1] = x.episode_count;
          });
          eps = Array.from(eps, (x) => x || 0);
        } catch (e) {
        }
      }
      return it.seasons = eps.map((c, i) => ({ n: i + 1, eps: Array.from({ length: c }, (_, k2) => ({ n: k2 + 1, title: "Epis\xF3dio " + (k2 + 1), sources: it.ponte && it.tmdb ? ["embed:" + embedUrl(it, i + 1, k2 + 1)] : [] })) })).filter((s) => s.eps.length);
    }
    const L = letra(it), bp = bases();
    const idx = await txt(base("f") + "series-" + L.replace("#", "%23") + ".txt");
    let k = 0;
    for (const l of idx.split(/\r?\n/)) {
      const c = l.split("	");
      if (c.length >= 3 && c[0].trim() === it.title) {
        k = parseInt(c[2].trim(), 10) || 0;
        break;
      }
    }
    const [B, t, M2] = await Promise.all([bp, txt(base("f") + "series-" + L.replace("#", "%23") + "-" + k + ".txt"), marcas2()]);
    const map = /* @__PURE__ */ new Map();
    let on = false;
    for (const l of t.split(/\r?\n/)) {
      if (l[0] === "@") {
        if (on) break;
        on = l.slice(1).split("	")[0].trim() === it.title;
        continue;
      }
      if (!on) continue;
      const c = l.split("	");
      if (c.length < 4) continue;
      const s = parseInt(c[0]) || 1, e = parseInt(c[1]) || 1, src = frente4k(c[3].split(","), M2).map((x) => url(x, B)).filter(Boolean);
      if (!map.has(s)) map.set(s, /* @__PURE__ */ new Map());
      const m = map.get(s);
      m.has(e) ? m.get(e).sources.push(...src) : m.set(e, { n: e, title: "Epis\xF3dio " + e, sources: src });
    }
    const out = [...map].map(([s, m]) => ({ n: s, eps: [...m.values()].sort((a, b) => a.n - b.n) })).sort((a, b) => a.n - b.n);
    return it.seasons = out;
  }
  async function detalhes(it) {
    if (it._det) return it;
    it._det = 1;
    const f = (await fichas()).find((x) => x.id === it.id);
    if (f) {
      it.tmdb = f.tmdb;
      it.genres = f.genres;
      it.poster = it.poster || f.poster;
    }
    if (!it.tmdb) return it;
    try {
      const j = await get("".concat(TMDB, "/").concat(it.serie ? "tv" : "movie", "/").concat(it.tmdb, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false });
      it.sinopse = j.overview || "";
      it.nota = j.vote_average || 0;
      it.ano = (j.release_date || j.first_air_date || "").slice(0, 4);
      it.min = j.runtime || (j.episode_run_time || [])[0] || 0;
      it.nt = j.number_of_seasons || 0;
      if (j.backdrop_path) it.fundo = IMG + "w1280" + j.backdrop_path;
      if (j.poster_path && !it.poster) it.poster = IMG + "w342" + j.poster_path;
      if (j.genres && j.genres.length) it.genres = j.genres.map((g) => g.name);
    } catch (e) {
    }
    return it;
  }
  async function tmdbBusca(q) {
    try {
      const j = await get("".concat(TMDB, "/search/multi?api_key=").concat(KEY2, "&language=pt-BR&query=").concat(encodeURIComponent(q)), { text: false, timeout: 8e3 });
      return (j.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv").map((r) => ({ tmdb: r.id, tv: r.media_type === "tv" }));
    } catch (e) {
      return [];
    }
  }
  var epgFor = () => null;
  var canaisSync = () => vivos(mem.canais || []);
  var destaquesSync = () => {
    const d = mem.dest || [], nv = nivelPerfil();
    if (nv === "L" || nv === "16") return d;
    const ids = mem.fxids;
    if (!ids) return [];
    return d.map((r) => __spreadProps(__spreadValues({}, r), { itens: r.itens.filter((i) => ids.has(i.id)) })).filter((r) => r.itens.length);
  };
  function recarregar() {
    for (const k in mem) delete mem[k];
  }
  var PROV = [
    { n: "Netflix", id: "8", c: "#e50914" },
    { n: "Prime Video", id: "119|9", c: "#00a8e1" },
    { n: "Disney+", id: "337", c: "#2b59ff" },
    { n: "Max", id: "1899|384", c: "#FF6B4A" },
    { n: "Paramount+", id: "531", c: "#1e7bff" },
    { n: "Apple TV+", id: "350|2", c: "#9aa3b8" },
    { n: "Globoplay", id: "307", c: "#ff5a1f" },
    { n: "Crunchyroll", id: "283", c: "#f47521" }
  ];
  async function porTipo(chave2, serie) {
    const [ds, f] = await Promise.all([destaques(), fichas()]), by = new Map(f.map((x) => [x.id, x])), seen = /* @__PURE__ */ new Set(), out = [];
    ds.filter((r) => norm(r.titulo).includes(chave2)).forEach((r) => r.itens.forEach((it) => {
      if (it.serie !== serie || seen.has(it.id)) return;
      seen.add(it.id);
      out.push(by.get(it.id) || it);
    }));
    f.forEach((x) => {
      if (x.serie === serie && !seen.has(x.id) && x.genres.some((g) => norm(g).includes(chave2))) {
        seen.add(x.id);
        out.push(x);
      }
    });
    return out;
  }
  async function porProvedor(p, serie) {
    const K4 = "prov_" + p.id + (serie ? "t" : "m"), c = cache.get(K4, null);
    let ids;
    if (c && Date.now() - c.t < 432e5) ids = c.ids;
    else {
      const ty = serie ? "tv" : "movie", get1 = async (pg) => {
        try {
          const j = await get("".concat(TMDB, "/discover/").concat(ty, "?api_key=").concat(KEY2, "&language=pt-BR&watch_region=BR&with_watch_providers=").concat(encodeURIComponent(p.id), "&with_watch_monetization_types=flatrate&sort_by=popularity.desc&page=").concat(pg), { text: false, timeout: 1e4 });
          return (j.results || []).map((x) => x.id);
        } catch (e) {
          return [];
        }
      };
      ids = (await Promise.all([1, 2, 3, 4, 5, 6].map(get1))).flat();
      if (ids.length) cache.set(K4, { t: Date.now(), ids });
    }
    const pos = new Map(ids.map((id, i) => [id, i])), f = await fichas();
    return f.filter((x) => x.serie === serie && x.tmdb && pos.has(x.tmdb)).sort((a, b) => pos.get(a.tmdb) - pos.get(b.tmdb));
  }
  async function elenco(it) {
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
  function temporadaInfo(it, n) {
    if (!it || !it.tmdb) return Promise.resolve({});
    const k = it.tmdb + ":" + n;
    return tpm[k] || (tpm[k] = get("".concat(TMDB, "/tv/").concat(it.tmdb, "/season/").concat(n, "?api_key=").concat(KEY2, "&language=pt-BR"), { text: false, timeout: 12e3 }).then((j) => {
      const o = {};
      (j.episodes || []).forEach((e) => {
        o[e.episode_number] = { name: e.name || "", still: e.still_path ? IMG + "w300" + e.still_path : "", min: e.runtime || 0 };
      });
      return o;
    }).catch(() => {
      delete tpm[k];
      return {};
    }));
  }
  var GM = {
    m: { "A\xE7\xE3o": 28, "Aventura": 12, "Anima\xE7\xE3o": 16, "Com\xE9dia": 35, "Crime": 80, "Document\xE1rio": 99, "Drama": 18, "Fam\xEDlia": 10751, "Fantasia": 14, "Terror": 27, "Romance": 10749, "Fic\xE7\xE3o cient\xEDfica": 878, "Suspense": 53 },
    t: { "A\xE7\xE3o e Aventura": 10759, "Anima\xE7\xE3o": 16, "Com\xE9dia": 35, "Crime": 80, "Document\xE1rio": 99, "Drama": 18, "Fam\xEDlia": 10751, "Mist\xE9rio": 9648, "Sci-Fi e Fantasia": 10765, "Reality": 10764 }
  };
  var GAN = {
    m: { "A\xE7\xE3o": 28, "Aventura": 12, "Com\xE9dia": 35, "Drama": 18, "Fantasia": 14, "Fic\xE7\xE3o cient\xEDfica": 878, "Romance": 10749, "Terror": 27 },
    t: { "A\xE7\xE3o e Aventura": 10759, "Com\xE9dia": 35, "Drama": 18, "Sci-Fi e Fantasia": 10765, "Mist\xE9rio": 9648, "Crime": 80 }
  };
  var GDO = { m: { "Com\xE9dia": 35, "Romance": 10749, "Mist\xE9rio": 9648, "A\xE7\xE3o": 28 }, t: { "Com\xE9dia": 35, "Crime": 80, "Mist\xE9rio": 9648, "Sci-Fi e Fantasia": 10765, "A\xE7\xE3o e Aventura": 10759, "Fam\xEDlia": 10751 } };
  var gmapa = (tm, serie) => (tm === "anime" ? GAN : tm === "dorama" ? GDO : GM)[serie ? "t" : "m"];
  var TMGEN = (serie, tm) => Object.keys(gmapa(tm, serie));
  async function tmdbAtivo() {
    const X = await catx();
    return !!(X.tmdb && X.ponte);
  }
  function idsDe(j) {
    const a = Array.isArray(j) ? j : j && (j.data || j.results || j.ids || j.items) || [];
    return a.map((x) => x && typeof x === "object" ? x.tmdb_id || x.tmdb || x.id : x).map(Number).filter((n) => n > 0);
  }
  async function disponiveis() {
    if (mem.disp) return mem.disp;
    const X = await catx(), o = { f: null, s: null, ef: "", es: "" };
    await Promise.all([["f", X.apiF], ["s", X.apiS]].map(async ([k, u]) => {
      if (!u) return;
      const K4 = "disp_" + k, c = cache.get(K4, null);
      let a = null;
      if (c && Date.now() - c.t < 432e5) a = c.s.split(",").map(Number);
      else {
        try {
          a = idsDe(await get(u, { text: false, timeout: 25e3 }));
          if (a.length) cache.set(K4, { t: Date.now(), s: a.join(",") });
        } catch (e) {
          a = c ? c.s.split(",").map(Number) : null;
          o["e" + k] = c ? "" : "n\xE3o carregou";
        }
      }
      if (a && a.length) o[k] = new Set(a);
    }));
    return mem.disp = o;
  }
  async function tmItens(l) {
    const X = await catx(), f = await fichas(), DP = await disponiveis(), by = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Set(), out = [];
    f.forEach((x) => {
      if (!x.ext && x.tmdb) by.set((x.serie ? "s" : "f") + x.tmdb, x);
    });
    for (const r of l) {
      const k = (r.serie ? "s" : "f") + r.tmdb;
      if (seen.has(k) || !r.title || bloq.has((r.serie ? "s_" : "f_") + r.title)) continue;
      if (!by.has(k) && !liberaIds(r.g, r.ad, nivelPerfil())) continue;
      const SS = r.serie ? DP.s : DP.f;
      if (!by.has(k) && SS && !SS.has(r.tmdb)) continue;
      seen.add(k);
      out.push(by.get(k) || {
        id: (r.serie ? "s_" : "f_") + r.title,
        title: r.title,
        serie: !!r.serie,
        tmdb: r.tmdb,
        poster: r.poster ? IMG + "w342" + r.poster : "",
        genres: [],
        letra: /[A-Z]/.test(r.title[0].toUpperCase()) ? r.title[0].toUpperCase() : "#",
        n: norm(r.title),
        ext: 1,
        ponte: X.ponte
      });
    }
    return out;
  }
  var tmCache = async (K4, mk) => {
    K4 = K4 + "_" + nivelPerfil();
    const c = cache.get(K4, null);
    if (c && Date.now() - c.t < 432e5) return c.l;
    const l = await mk();
    if (l && l.length) cache.set(K4, { t: Date.now(), l });
    return l || [];
  };
  var tmPaginas = async (ep, serie, n) => {
    const sep = ep.includes("?") ? "&" : "?";
    const nv = nivelPerfil();
    let xr = "&include_adult=false";
    if (nv !== "L") {
      if (/^discover\/movie/.test(ep) && !/certification/.test(ep)) xr += "&certification_country=BR&certification.lte=" + NV_CERT[nv];
      const bl = NV_IDS[nv];
      if (bl && /^discover\//.test(ep) && !/without_genres/.test(ep)) xr += "&without_genres=" + bl.join(",");
    }
    const g1 = async (pg) => {
      try {
        const j = await get("".concat(TMDB, "/").concat(ep).concat(sep, "api_key=").concat(KEY2, "&language=pt-BR&page=").concat(pg).concat(xr), { text: false, timeout: 1e4 });
        return certFiltra((j.results || []).filter((r) => r.poster_path).map((r) => ({ tmdb: r.id, title: r.title || r.name, poster: r.poster_path, serie, g: r.genre_ids, ad: r.adult })));
      } catch (e) {
        return [];
      }
    };
    return (await Promise.all(Array.from({ length: n }, (_, i) => i + 1).map(g1))).flat();
  };
  async function tmdbLista(tm, serie, gen) {
    if (!await tmdbAtivo()) return [];
    const ty = serie ? "tv" : "movie", gid = gen && gen !== "Todos" ? gmapa(tm, serie)[gen] : 0, DP = await disponiveis(), NP = ((serie ? DP.s : DP.f) ? 6 : 3) + (tm === "anime" || tm === "dorama" ? 2 : 0);
    const K4 = "tm_" + tm + "_" + ty + "_" + (gid || 0) + "_" + NP;
    const l = await tmCache(K4, async () => {
      if (tm === "anime") {
        const g = [16, gid].filter(Boolean).join(",");
        const [a, b] = await Promise.all([
          tmPaginas("discover/".concat(ty, "?with_genres=").concat(g, "&with_origin_country=").concat(encodeURIComponent("JP|CN|KR|TW|HK|TH"), "&sort_by=popularity.desc"), serie, NP),
          gid ? [] : tmPaginas("discover/".concat(ty, "?watch_region=BR&with_watch_providers=283&with_watch_monetization_types=flatrate&sort_by=popularity.desc"), serie, 3)
        ]);
        return [...a, ...b];
      }
      if (tm === "kids") {
        const q = serie ? "with_genres=" + (gid || "10762|10751") : "with_genres=" + (gid || "16|10751") + "&certification_country=BR&certification.lte=12";
        return tmPaginas("discover/".concat(ty, "?").concat(q, "&without_genres=").concat(gid === 27 ? "0" : "27,53,80", "&sort_by=popularity.desc"), serie, NP);
      }
      if (tm === "dorama") return tmPaginas("discover/".concat(ty, "?with_origin_country=").concat(encodeURIComponent("KR|JP|CN|TW|TH"), "&with_genres=").concat(gid || 18, "&without_genres=16&sort_by=popularity.desc"), serie, NP);
      const ep = gid ? "discover/".concat(ty, "?with_genres=").concat(gid, "&sort_by=").concat(tm === "top" ? "vote_average.desc&vote_count.gte=500" : "popularity.desc") : { popular: ty + "/popular", top: ty + "/top_rated", now: serie ? "tv/on_the_air" : "movie/now_playing" }[tm];
      return tmPaginas(ep, serie, NP);
    });
    return tmItens(l);
  }
  async function tmdbProv(p, serie) {
    if (!await tmdbAtivo()) return [];
    const ty = serie ? "tv" : "movie", DP = await disponiveis(), NP = (serie ? DP.s : DP.f) ? 6 : 3;
    const l = await tmCache("tp_" + p.id + "_" + ty + "_" + NP, () => tmPaginas("discover/".concat(ty, "?watch_region=BR&with_watch_providers=").concat(encodeURIComponent(p.id), "&with_watch_monetization_types=flatrate&sort_by=popularity.desc"), serie, NP));
    return tmItens(l);
  }
  async function tipoTM(chave2, serie, gen) {
    const [a, b] = await Promise.all([porTipo(chave2, serie), tmdbLista(chave2, serie, gen)]), seen = new Set(b.map((x) => x.tmdb).filter(Boolean));
    const extra = a.filter((x) => !x.tmdb || !seen.has(x.tmdb)).filter((x) => !gen || gen === "Todos" || (x.genres || []).some((g) => norm(g).includes(norm(gen))));
    return [...b, ...extra];
  }
  async function tmdbBuscaItens(q) {
    if (!await tmdbAtivo()) return [];
    try {
      const j = await get("".concat(TMDB, "/search/multi?api_key=").concat(KEY2, "&language=pt-BR&query=").concat(encodeURIComponent(q)), { text: false, timeout: 8e3 });
      return tmItens(await certFiltra((j.results || []).filter((r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path).map((r) => ({ tmdb: r.id, title: r.title || r.name, poster: r.poster_path, serie: r.media_type === "tv", g: r.genre_ids, ad: r.adult }))));
    } catch (e) {
      return [];
    }
  }

  // src/ui.js
  var toast = (m, ms = 3500) => {
    const t = $("#toast");
    t.textContent = m;
    t.style.display = "block";
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.style.display = "none", ms);
  };
  function modal(titulo, linhas, { onClose } = {}) {
    const m = $("#modal"), box = h("div", { class: "box" }, h("h3", null, titulo)), prev = $(".f.on");
    linhas.forEach((l) => box.append(h(
      "div",
      { class: "row f" + (l.sel ? " sel" : ""), onclick: () => {
        fecha();
        l.fn && l.fn();
      } },
      h("div", null, l.t, l.s && h("small", null, l.s)),
      l.sel ? h("b", null, "\u25CF") : null
    )));
    if (document.documentElement.classList.contains("touch")) box.append(h("div", { class: "row f vbtn", onclick: () => fecha() }, h("div", null, "\u2039 Voltar")));
    m.innerHTML = "";
    m.append(box);
    m.style.display = "flex";
    setScope(() => m);
    const off2 = onBack(() => fecha());
    function fecha() {
      m.style.display = "none";
      off2();
      setScope(() => $("#ui"));
      onClose && onClose();
      if (prev && prev.isConnected) focus(prev);
    }
    const s = box.querySelector(".sel") || box.querySelector(".f");
    focus(s);
    return fecha;
  }
  var aquece = 0;
  var animOn = () => !!window.DrekzMob && document.documentElement.classList.contains("anim") && innerHeight > innerWidth;
  function abreAnim(c, it, fn) {
    if (!animOn()) return fn();
    const pi = c.querySelector(".pi"), r = pi.getBoundingClientRect();
    const g = h("div", { style: "position:fixed;z-index:60;pointer-events:none;background-color:#171922;background-size:cover;background-position:center;border-radius:10px;transition:all .32s cubic-bezier(.2,.8,.2,1);left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;" + (it.poster ? "background-image:url('" + it.poster + "');" : "") });
    document.body.append(g);
    fn();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      g.style.left = "0";
      g.style.top = "0";
      g.style.width = innerWidth + "px";
      g.style.height = "230px";
      g.style.borderRadius = "0";
    }));
    setTimeout(() => {
      g.style.transition = "opacity .25s";
      g.style.opacity = "0";
      setTimeout(() => g.remove(), 280);
    }, 420);
  }
  var card = (it, fn, pct) => {
    const c = h(
      "div",
      { class: "card f", onclick: () => abreAnim(c, it, fn) },
      h("div", { class: "pi", style: it.poster ? (imgSonda(it.poster), "background-image:url('" + imgFix(it.poster) + "')") : "" }),
      pct != null ? h("div", { class: "bar" }, h("i", { style: "width:" + Math.round(pct * 100) + "%" })) : null,
      h("div", { class: "ti" }, it.title)
    );
    c.addEventListener("drekzfoco", () => {
      clearTimeout(aquece);
      aquece = setTimeout(() => {
        if (!c.classList.contains("on") || !it.title) return;
        try {
          (it.serie ? temporadas(it) : fontesFilme(it)).catch(() => {
          });
        } catch (e) {
        }
      }, 500);
    });
    return c;
  };
  var SVG = {
    lib: "M17,3H7C5.9,3 5,3.9 5,5v16l7,-3 7,3V5c0,-1.1 -.9,-2 -2,-2z",
    user: "M12,12a4,4 0 1,0 0,-8 4,4 0 0,0 0,8zm0,2c-3.3,0 -8,1.7 -8,5v1h16v-1c0,-3.3 -4.7,-5 -8,-5z",
    home: "M10,20v-6h4v6h5v-8h3L12,3 2,12h3v8z",
    remote: "M7,2h10a2,2 0 0 1 2,2v16a2,2 0 0 1-2,2H7a2,2 0 0 1-2-2V4a2,2 0 0 1 2-2zm5,5a2,2 0 1 0 0,4 2,2 0 0 0 0-4zm-2.5,9v2h5v-2z",
    tv: "M21,6h-7.59l3.29-3.29L16,2l-4,4-4-4-.71.71L10.59,6H3c-1.1,0-2,.89-2,2v12c0,1.1.9,2 2,2h18c1.1,0 2-.9 2-2V8c0-1.11-.9-2-2-2zM21,20H3V8h18v12zM9,10v8l7-4z",
    movie: "M18,4l2,4h-3l-2-4h-2l2,4h-3l-2-4H8l2,4H7L5,4H4c-1.1,0-1.99.9-1.99,2L2,18c0,1.1.9,2 2,2h16c1.1,0 2-.9 2-2V4h-4z",
    serie: "M21,3H3c-1.1,0-2,.9-2,2v12c0,1.1.9,2 2,2h5v2h8v-2h5c1.1,0 1.99-.9 1.99-2L23,5c0-1.1-.9-2-2-2zm0,14H3V5h18v12z",
    search: "M15.5,14h-.79l-.28-.27C15.41,12.59 16,11.11 16,9.5 16,5.91 13.09,3 9.5,3S3,5.91 3,9.5 5.91,16 9.5,16c1.61,0 3.09-.59 4.23-1.57l.27.28v.79l5,4.99L20.49,19l-4.99-5zM9.5,14C7.01,14 5,11.99 5,9.5S7.01,5 9.5,5 14,7.01 14,9.5 11.99,14 9.5,14z",
    cfg: "M19.14,12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24,0-.43.17-.47.41l-.36,2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47,0-.59.22L2.74,8.87c-.12.21-.08.47.12.61l2.03,1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03,1.58c-.18.14-.23.41-.12.61l1.92,3.32c.12.22.37.29.59.22l2.39-.96c.5.38,1.03.7,1.62.94l.36,2.54c.05.24.24.41.48.41h3.84c.24,0,.44-.17.47-.41l.36-2.54c.59-.24,1.13-.56,1.62-.94l2.39.96c.22.08.47,0,.59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12,15.6c-1.98,0-3.6-1.62-3.6-3.6s1.62-3.6,3.6-3.6 3.6,1.62 3.6,3.6-1.62,3.6-3.6,3.6z"
  };

  // src/player.js
  var plat = {
    get avplay() {
      return window.webapis && window.webapis.avplay;
    },
    get exo() {
      return window.DrekzExo && window.DrekzExo.exoPlay ? window.DrekzExo : null;
    },
    get ponte() {
      return window.__ponte || null;
    }
  };
  var CANCEL = "cancelado";
  var host = (u) => String(u).split("/")[2] || "?";
  var BUF = { normal: [4, 8], grande: [8, 14], maximo: [15, 25] };
  var AvEngine = class {
    constructor(ev2) {
      this.ev = ev2;
      this.tk = 0;
      this.ok = false;
      if (!document.getElementById("av-player")) {
        const o = document.createElement("object");
        o.id = "av-player";
        o.type = "application/avplayer";
        o.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:0";
        document.body.insertBefore(o, document.body.firstChild);
      }
      this.r = [0, 0, 1920, 1080];
    }
    get ap() {
      return plat.avplay;
    }
    async open(s) {
      const ap = this.ap;
      if (!ap) throw new Error("AVPlay indispon\xEDvel");
      this.stop();
      const tk = ++this.tk;
      let url3 = s.url;
      document.documentElement.classList.add("nat");
      if (/\.txt(\?|$)/i.test(url3) && !/\|COMPONENT=/.test(url3)) url3 += "|COMPONENT=HLS";
      try {
        ap.open(url3);
        ap.setDisplayRect(...this.r);
        ap.setDisplayMethod("PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO");
        const b = s.live ? BUF[prefs.get().buffer] || BUF.normal : [3, 8];
        ap.setBufferingParam("PLAYER_BUFFER_FOR_PLAY", "PLAYER_BUFFER_SIZE_IN_SECOND", b[0]);
        ap.setBufferingParam("PLAYER_BUFFER_FOR_RESUME", "PLAYER_BUFFER_SIZE_IN_SECOND", b[1]);
        if (s.ref || s.ua) {
          let m = "";
          if (s.ref) m += "Referer: " + s.ref + "\r\n";
          if (s.ua) m += "User-Agent: " + s.ua + "\r\n";
          ap.setStreamingProperty("CUSTOM_MESSAGE", m);
        }
        if (s.clearKey) {
          const [i, k] = s.clearKey.split(":");
          if (i && k) ap.setDrm("CLEARKEY", "SetProperties", JSON.stringify({ drm_type: "CLEARKEY", keys: [{ key_id: i, key: k }] }));
        }
        ap.setListener({
          onbufferingstart: () => this.ev.buf && this.ev.buf(true),
          onbufferingcomplete: () => this.ev.buf && this.ev.buf(false),
          oncurrentplaytime: (t) => {
            this.pos = t / 1e3;
            this.ev.time && this.ev.time(this.pos, this.dur);
          },
          onstreamcompleted: () => tk === this.tk && this.ev.end && this.ev.end(),
          onerror: (e) => tk === this.tk && this.ok && this.ev.err && this.ev.err("Erro AVPlay: " + e)
        });
        await new Promise((res, rej) => {
          const t0 = Date.now(), lim = s.live ? s.manual ? 3e4 : 12e3 : s.manual ? 6e4 : 25e3, iv = setInterval(() => {
            if (tk !== this.tk) {
              clearInterval(iv);
              rej(new Error(CANCEL));
            } else if (Date.now() - t0 > lim) {
              clearInterval(iv);
              rej(new Error("Tempo esgotado (" + host(s.url) + ")"));
            }
          }, 500);
          ap.prepareAsync(
            () => {
              clearInterval(iv);
              if (tk !== this.tk) return rej(new Error(CANCEL));
              this.ok = true;
              ap.play();
              try {
                this.dur = ap.getDuration() / 1e3;
              } catch (e) {
              }
              try {
                if (!s.audio) {
                  const ti = ap.getTotalTrackInfo() || [];
                  if (ti.length && !ti.some((x) => x.type === "VIDEO")) {
                    this.ok = false;
                    return rej(new Error("Sem faixa de v\xEDdeo (" + host(s.url) + ")"));
                  }
                }
              } catch (e) {
              }
              res();
            },
            (e) => {
              clearInterval(iv);
              rej(new Error("Falha ao preparar (" + host(s.url) + "): " + (e && (e.name || e.message) || e)));
            }
          );
        });
        if (s.start > 5) try {
          ap.seekTo(s.start * 1e3);
        } catch (e) {
        }
      } catch (e) {
        this.stop(true);
        throw e;
      }
    }
    rect(x, y, w, h2) {
      this.r = [x, y, w, h2];
      try {
        this.ok && this.ap.setDisplayRect(x, y, w, h2);
      } catch (e) {
      }
    }
    pause() {
      try {
        this.ap.pause();
      } catch (e) {
      }
    }
    resume() {
      try {
        this.ap.play();
      } catch (e) {
      }
    }
    seek(t) {
      try {
        this.ap.seekTo(Math.max(0, t) * 1e3);
      } catch (e) {
      }
    }
    stop(go2) {
      this.tk++;
      this.ok = false;
      document.documentElement.classList.remove("nat");
      try {
        const ap = this.ap;
        if (ap) {
          ap.stop();
          ap.close();
        }
      } catch (e) {
      }
    }
  };
  var ExoEngine = class {
    constructor(ev2) {
      this.ev = ev2;
      this.tk = 0;
      this.cb = null;
      this.r = [0, 0, 1920, 1080];
      if (!document.getElementById("d2-exo")) {
        const st = document.createElement("style");
        st.id = "d2-exo";
        st.textContent = "html.exo,html.exo body,html.exo #app,html.exo #video-layer{background:transparent!important}";
        document.head.append(st);
      }
      window.__exoEv = (t, a, b, c) => this.nat(t, a, b, c);
    }
    nat(t, a, b, c) {
      const ev2 = this.ev;
      if (t === "ready") this.cb && this.cb.ready();
      else if (t === "err") {
        this.cb ? this.cb.err(String(a)) : this.live && ev2.err && ev2.err("Erro nativo: " + a);
      } else if (t === "time") {
        this.pos = +a || 0;
        this.dur = +b || 0;
        ev2.time && ev2.time(this.pos, this.dur, +c || 0);
      } else if (t === "buf") ev2.buf && ev2.buf(!!+a);
      else if (t === "end") ev2.end && ev2.end();
    }
    async open(s) {
      const E = plat.exo;
      if (!E) throw new Error("Player nativo indispon\xEDvel");
      this.stop();
      const tk = ++this.tk;
      this.live = !!s.live;
      await new Promise((res, rej) => {
        let fin = false;
        const done = (f, x) => {
          if (fin) return;
          fin = true;
          clearTimeout(tm);
          this.cb = null;
          f(x);
        }, tm = setTimeout(() => done(rej, new Error("Tempo esgotado (" + host(s.url) + ")")), s.live ? s.manual ? 3e4 : 15e3 : s.manual ? 6e4 : 25e3);
        this.cb = {
          ready: () => tk !== this.tk ? done(rej, new Error(CANCEL)) : (document.documentElement.classList.add("exo"), this.rect(...this.r), done(res)),
          err: (m) => done(rej, new Error("Falha no player nativo (" + host(s.url) + "): " + m))
        };
        try {
          E.exoPlay(JSON.stringify({ url: s.url, ua: s.ua || "", ref: s.ref || "", live: !!s.live, clearKey: s.clearKey || "" }));
          this.rect(...this.r);
        } catch (e) {
          done(rej, e);
        }
      });
      if (s.start > 5) this.seek(s.start);
    }
    rect(x, y, w, h2) {
      this.r = [x, y, w, h2];
      try {
        const E = plat.exo;
        if (!E) return;
        if (w >= 1900 && h2 >= 1060) return E.exoRectFull();
        const d = document.documentElement, b = d.getBoundingClientRect(), k = b.width / (d.offsetWidth || 1920), dp = window.devicePixelRatio || 1;
        E.exoRect(Math.round((b.left + x * k) * dp), Math.round((b.top + y * k) * dp), Math.round(w * k * dp), Math.round(h2 * k * dp));
      } catch (e) {
      }
    }
    pause() {
      try {
        plat.exo.exoPause();
      } catch (e) {
      }
    }
    resume() {
      try {
        plat.exo.exoResume();
      } catch (e) {
      }
    }
    seek(t) {
      try {
        plat.exo.exoSeek(t);
      } catch (e) {
      }
    }
    speed(r) {
      try {
        plat.exo.exoSpeed(r);
      } catch (e) {
      }
    }
    tracks() {
      try {
        return JSON.parse(plat.exo.exoTracks());
      } catch (e) {
        return [];
      }
    }
    addSub(vtt, label) {
      try {
        const E = plat.exo;
        if (E && typeof E.exoAddSub === "function") {
          E.exoAddSub(vtt, label);
          return true;
        }
      } catch (e) {
      }
      return false;
    }
    sel(g, i) {
      try {
        plat.exo.exoSelect(g, i);
      } catch (e) {
      }
    }
    subStyle(sc, bg) {
      try {
        plat.exo.exoSubStyle(sc, bg);
      } catch (e) {
      }
    }
    stop() {
      this.tk++;
      this.cb = null;
      document.documentElement.classList.remove("exo");
      try {
        plat.exo && plat.exo.exoStop();
      } catch (e) {
      }
    }
  };
  var hlsP = null;
  function carregaHls() {
    if (window.Hls) return Promise.resolve();
    return hlsP || (hlsP = new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
      s.onload = ok;
      s.onerror = () => {
        hlsP = null;
        no(new Error("hls.js indispon\xEDvel"));
      };
      document.head.append(s);
    }));
  }
  var HtmlEngine = class {
    constructor(v, ev2) {
      this.v = v;
      this.ev = ev2;
      this.tk = 0;
      this.hls = null;
      this.ok = false;
      v.addEventListener("timeupdate", () => {
        let b = 0;
        try {
          const r = v.buffered;
          for (let i = 0; i < r.length; i++) if (r.start(i) <= v.currentTime + 0.5 && r.end(i) > b) b = r.end(i);
        } catch (e) {
        }
        this.ev.time && this.ev.time(v.currentTime, v.duration || 0, b);
      });
      v.addEventListener("waiting", () => this.ev.buf && this.ev.buf(true));
      v.addEventListener("playing", () => this.ev.buf && this.ev.buf(false));
      v.addEventListener("ended", () => this.ev.end && this.ev.end());
      v.addEventListener("error", () => {
        this.ok && this.ev.err && this.ev.err("Erro de v\xEDdeo");
      });
    }
    async open(s) {
      const v = this.v;
      this.stop();
      const tk = ++this.tk;
      if (!s || !s.url) throw new Error("Fonte sem endere\xE7o de v\xEDdeo");
      if (location.protocol === "https:" && /^http:/i.test(s.url)) s = __spreadProps(__spreadValues({}, s), { url: s.url.replace(/^http:/i, "https:") });
      try {
        v.muted = false;
        if (!(v.volume > 0)) v.volume = 1;
      } catch (e) {
      }
      const m3u = /\.m3u8|\.txt(\?|$)/i.test(s.url) || s.hls;
      if (m3u && !v.canPlayType("application/vnd.apple.mpegurl")) {
        await carregaHls();
        if (tk !== this.tk) throw new Error(CANCEL);
        if (!window.Hls || !window.Hls.isSupported()) throw new Error("HLS n\xE3o suportado");
        this.hls = new window.Hls({ maxBufferLength: 30, liveSyncDurationCount: 4, manifestLoadingMaxRetry: 2, fragLoadingMaxRetry: 3 });
        this.hls.on(window.Hls.Events.ERROR, (e, d) => {
          if (d.fatal && this.ok && this.ev.err) this.ev.err("Erro HLS: " + d.details);
        });
        this.hls.loadSource(s.url);
        this.hls.attachMedia(v);
      } else v.src = s.url;
      await new Promise((res, rej) => {
        const fim = () => {
          clearTimeout(tm);
          v.removeEventListener("playing", on);
          v.removeEventListener("resize", on);
          v.removeEventListener("error", er);
        }, on = () => {
          if (!v.videoWidth && !s.audio) return;
          fim();
          this.ok = true;
          res();
        }, er = () => {
          fim();
          rej(new Error("Erro de v\xEDdeo (" + host(s.url) + ")"));
        }, tm = setTimeout(() => {
          fim();
          rej(new Error("Sem imagem (" + host(s.url) + ")"));
        }, s.webT || (s.live ? s.manual ? 3e4 : 15e3 : s.manual ? 6e4 : 25e3));
        v.addEventListener("playing", on);
        v.addEventListener("resize", on);
        v.addEventListener("error", er);
        const p = v.play();
        p && p.catch && p.catch(() => {
        });
      });
      if (tk !== this.tk) throw new Error(CANCEL);
      if (s.start > 5) try {
        v.currentTime = s.start;
      } catch (e) {
      }
    }
    rect() {
    }
    pause() {
      this.v.pause();
    }
    resume() {
      try {
        const p = this.v.play();
        p && p.catch && p.catch(() => {
        });
      } catch (e) {
      }
    }
    seek(t) {
      try {
        this.v.currentTime = Math.max(0, t);
      } catch (e) {
      }
    }
    speed(r) {
      try {
        this.v.playbackRate = r;
      } catch (e) {
      }
    }
    tracks() {
      const o = [];
      try {
        [...this.v.textTracks].forEach((t, i) => {
          if (t.kind === "subtitles" || t.kind === "captions") o.push({ k: "t", g: i, i: 0, l: t.label || t.language || "Legenda " + (i + 1), s: t.mode === "showing" });
        });
      } catch (e) {
      }
      return o;
    }
    addSub(vtt, label) {
      try {
        const v = this.v;
        v.querySelectorAll("track[data-drekz]").forEach((t) => t.remove());
        const t = document.createElement("track");
        t.kind = "subtitles";
        t.label = label;
        t.srclang = "pt";
        t.src = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
        t.setAttribute("data-drekz", "1");
        v.append(t);
        const mostra = () => [...v.textTracks].forEach((x) => {
          x.mode = x.label === label ? "showing" : "disabled";
        });
        t.addEventListener("load", mostra);
        setTimeout(mostra, 300);
        return true;
      } catch (e) {
        return false;
      }
    }
    sel(g, i) {
      try {
        [...this.v.textTracks].forEach((t, k) => {
          t.mode = k === g ? "showing" : "disabled";
        });
      } catch (e) {
      }
    }
    subStyle() {
    }
    stop() {
      this.tk++;
      this.ok = false;
      if (this.hls) {
        try {
          this.hls.destroy();
        } catch (e) {
        }
        this.hls = null;
      }
      try {
        this.v.pause();
        this.v.removeAttribute("src");
        this.v.load();
      } catch (e) {
      }
    }
  };
  var Player = class {
    constructor(video, ev2) {
      this.ev = ev2 || {};
      this.v = video;
      this.nat = plat.exo ? new ExoEngine(this.proxy()) : plat.avplay ? new AvEngine(this.proxy()) : null;
      this.web = new HtmlEngine(video, this.proxy());
      this.act = null;
      this.pos = 0;
      this.dur = 0;
    }
    proxy() {
      const self = this;
      return {
        time: (t, d, b) => {
          self.pos = t;
          self.dur = d;
          self.bufEnd = b || 0;
          self.ev.time && self.ev.time(t, d, b);
        },
        buf: (b) => self.ev.buf && self.ev.buf(b),
        end: () => self.ev.end && self.ev.end(),
        err: (m) => self.ev.err && self.ev.err(m)
      };
    }
    ponteUrl(s) {
      const P3 = plat.ponte;
      let u = "http://" + P3.ip + ":" + P3.porta + "/p?u=" + b64u(s.url);
      if (s.ua) u += "&a=" + b64u(s.ua);
      if (s.ref) u += "&r=" + b64u(s.ref);
      if (/\.m3u8|\.txt(\?|$)/i.test(s.url)) u += "&e=.m3u8";
      return __spreadProps(__spreadValues({}, s), { url: u, _p: 1 });
    }
    async open(s) {
      const P3 = plat.ponte, privada = /^https?:\/\/(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s.url), usaPonte = !!P3 && !s.audio && !s._p && /^https?:/i.test(s.url) && !privada, sempre = usaPonte && prefs.get().ponteSempre;
      const msg2 = this.ev.msg || (() => {
      });
      if (sempre) try {
        await this.try1(this.ponteUrl(s));
        return;
      } catch (e) {
        if (e.message === CANCEL) throw e;
        msg2("Pela ponte falhou, tentando direto...");
      }
      try {
        await this.try1(s);
      } catch (e) {
        if (e.message === CANCEL) throw e;
        if (!usaPonte || sempre) throw e;
        msg2("Tentando pela ponte do celular...");
        await this.try1(this.ponteUrl(s));
      }
    }
    async try1(s) {
      this.web.stop();
      if (this.nat) {
        try {
          await this.nat.open(s);
          this.act = this.nat;
          return;
        } catch (e) {
          if (e.message === CANCEL) throw e;
          this.nat.stop();
          if (/^https:/i.test(s.url) && !/esgotado/i.test(e.message) && plat.avplay) try {
            await this.nat.open(__spreadProps(__spreadValues({}, s), { url: s.url.replace(/^https:/i, "http:") }));
            this.act = this.nat;
            return;
          } catch (e2) {
            if (e2.message === CANCEL) throw e2;
            this.nat.stop();
          }
          if (!s.live && /esgotado/i.test(e.message)) throw e;
        }
      }
      this.act = this.web;
      await this.web.open(plat.avplay ? __spreadProps(__spreadValues({}, s), { webT: 6e3 }) : s);
    }
    rect(x, y, w, h2) {
      this.nat && this.nat.rect(x, y, w, h2);
    }
    pause() {
      this.act && this.act.pause();
    }
    resume() {
      this.act && this.act.resume();
    }
    seek(t) {
      this.act && this.act.seek(t);
    }
    speed(r) {
      this.act && this.act.speed && this.act.speed(r);
    }
    tracks() {
      return this.act && this.act.tracks ? this.act.tracks() : [];
    }
    sel(g, i) {
      this.act && this.act.sel && this.act.sel(g, i);
    }
    addSub(vtt, label) {
      return !!(this.act && this.act.addSub && this.act.addSub(vtt, label));
    }
    subStyle(a, b) {
      this.act && this.act.subStyle && this.act.subStyle(a, b);
    }
    stop() {
      this.nat && this.nat.stop();
      this.web.stop();
      this.act = null;
    }
  };

  // src/upd.js
  var VER = "2.3.36";
  var D = () => window.__DREKZ || null;
  var nova = null;
  var mostrando = false;
  var snooze = () => {
    try {
      return +localStorage.getItem("drekz2_snooze") || 0;
    } catch (e) {
      return 0;
    }
  };
  async function verificar(manual) {
    const d = D();
    if (!d) {
      manual && toast("Atualiza\xE7\xE3o autom\xE1tica s\xF3 no app instalado.");
      return;
    }
    setTimeout(() => verificarApk(manual), 1500);
    if (EXO()) {
      return;
    }
    try {
      const j = JSON.parse(await get(d.base + "v2/versao.json?t=" + Date.now(), { cache: "no-store", timeout: 1e4 }));
      if (j.build > d.build) {
        nova = j;
        if (manual || Date.now() > snooze() && !assistindo() && !mostrando) pergunta();
        else if (manual) toast("Nova vers\xE3o " + j.versao + " dispon\xEDvel");
      } else {
        nova = null;
        manual && toast("Voc\xEA j\xE1 est\xE1 na vers\xE3o mais recente (" + VER + ")");
      }
    } catch (e) {
      manual && toast("Sem conex\xE3o com o servidor de atualiza\xE7\xF5es");
    }
  }
  function pergunta() {
    if (!nova || mostrando) return;
    mostrando = true;
    modal(
      "Nova vers\xE3o " + (nova.versao || ""),
      [
        { t: "Atualizar agora", s: nova.notas || "Melhorias e corre\xE7\xF5es", fn: aplicar },
        { t: "Depois", s: "Pergunto de novo em 30 minutos", fn: () => {
          try {
            localStorage.setItem("drekz2_snooze", String(Date.now() + 18e5));
          } catch (e) {
          }
        } }
      ],
      { onClose: () => {
        mostrando = false;
      } }
    );
  }
  async function aplicar() {
    const j = nova, d = D();
    if (!j || !d) return;
    toast("Baixando atualiza\xE7\xE3o...", 2e4);
    try {
      const r = await fetch(d.base + "v2/" + (j.arquivo || "drekz2.js") + "?b=" + j.build, { cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const js = await r.text();
      if (j.tamanho && js.length !== j.tamanho) throw new Error("download incompleto");
      await gravaCore({ build: j.build, versao: j.versao, js });
      try {
        localStorage.removeItem("drekz_boot");
        localStorage.removeItem("drekz2_snooze");
      } catch (e) {
      }
      toast("Atualizado! Reiniciando...", 3e3);
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      toast("Falha ao atualizar: " + (e && e.message || e));
    }
  }
  function idb(fn) {
    return new Promise((ok, no) => {
      const q = indexedDB.open("drekz-core", 1);
      q.onupgradeneeded = () => q.result.createObjectStore("core");
      q.onerror = () => no(q.error);
      q.onsuccess = () => {
        const t = q.result.transaction("core", "readwrite");
        fn(t.objectStore("core"));
        t.oncomplete = () => ok();
        t.onerror = () => no(t.error);
      };
    });
  }
  var gravaCore = (o) => idb((s) => s.put(o, "cur"));
  function iniciarUpd() {
    if (!D()) return;
    setTimeout(() => verificar(false), 8e3);
    setInterval(() => verificar(false), 18e5);
  }
  var CEL = () => !!(window.DrekzMob && window.Native && window.Native.baixarApk && window.Native.versaoCode);
  var EXO = () => window.DrekzExo && window.DrekzExo.versaoCode && window.DrekzExo.baixarApk ? window.DrekzExo : CEL() ? window.Native : null;
  var apkNovo = null;
  var apkEst = "idle";
  var apkMostrando = false;
  var snoozeApk = () => {
    try {
      return +localStorage.getItem("drekz2_snooze_apk") || 0;
    } catch (e) {
      return 0;
    }
  };
  async function verificarApk(manual) {
    const x = EXO(), d = D();
    if (!x || !d || apkEst === "baixando") return;
    try {
      const j = JSON.parse(await get(d.base + "apk/" + (CEL() ? "connect" : "box") + ".json?t=" + Date.now(), { cache: "no-store", timeout: 1e4 }));
      if (j.codigo > x.versaoCode()) {
        apkNovo = j;
        if (apkEst === "idle") apkEst = "novo";
        if (!mostrando && (manual || Date.now() > snoozeApk() && !assistindo())) perguntaApk();
      } else {
        apkNovo = null;
        apkEst = "idle";
      }
    } catch (e) {
    }
  }
  function perguntaApk() {
    if (!apkNovo || apkMostrando) return;
    apkMostrando = true;
    const pronto = apkEst === "pronto";
    modal(
      "Nova vers\xE3o do app " + (apkNovo.versao || ""),
      [
        { t: pronto ? "Instalar agora" : "Baixar e instalar", s: (apkNovo.notas || "Melhorias e corre\xE7\xF5es") + " \xB7 o Android vai pedir para confirmar", fn: () => {
          const x = EXO();
          if (!x) return;
          if (pronto) {
            x.instalarApk();
            return;
          }
          apkEst = "baixando";
          toast("Baixando atualiza\xE7\xE3o...", 3e4);
          x.baixarApk(new URL(apkNovo.arquivo, D().base).href);
        } },
        { t: "Depois", s: "Pergunto de novo em 30 minutos", fn: () => {
          try {
            localStorage.setItem("drekz2_snooze_apk", String(Date.now() + 18e5));
          } catch (e) {
          }
        } }
      ],
      { onClose: () => {
        apkMostrando = false;
      } }
    );
  }
  window.__apkEv = function(ev2, d) {
    if (ev2 === "prog") toast("Baixando atualiza\xE7\xE3o... " + d + "%", 4e3);
    else if (ev2 === "ok") {
      apkEst = "pronto";
      toast("Baixada. Confirme a instala\xE7\xE3o no Android.", 6e3);
    } else if (ev2 === "perm") {
      apkEst = "pronto";
      toast('Ative "Permitir desta fonte", volte ao app e escolha Instalar agora.', 9e3);
    } else if (ev2 === "erro") {
      apkEst = apkNovo ? "novo" : "idle";
      toast("Falha ao baixar: " + d, 6e3);
    }
  };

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

  // src/embed.js
  var el = null;
  var off = null;
  var root = () => document.documentElement;
  function limpa() {
    if (el) {
      el.remove();
      el = null;
    }
    if (off) {
      off();
      off = null;
    }
  }
  function fechaEmbed() {
    if (!el) return;
    limpa();
    root().classList.remove("embed");
    setScope(() => $("#ui"));
    window.dispatchEvent(new Event("drekz-voltou"));
  }
  function abrirEmbed(it, ctx) {
    limpa();
    const url3 = String(ctx.srcs[0]).replace(/^embed:/, ""), todos = [];
    if (!/^https:\/\/(jogadorum\.github\.io)\//i.test(url3)) {
      toast("Fonte n\xE3o permitida.");
      return;
    }
    (ctx.seasons || []).forEach((se) => se.eps.forEach((ep) => todos.push({ s: se.n, ep })));
    const i = todos.findIndex((x) => x.s === ctx.s && x.ep.n === ctx.e);
    const vai = (d) => {
      const n = todos[i + d];
      if (!n) {
        toast(d > 0 ? "Esse \xE9 o \xFAltimo epis\xF3dio." : "Esse \xE9 o primeiro epis\xF3dio.");
        return;
      }
    };
    if (it.serie && ctx.s) {
      progress.set(it.id, { t: 0, d: 0, title: it.title, poster: it.poster, serie: true, s: ctx.s, e: ctx.e, season: ctx.s, episode: ctx.e, letra: it.letra, tmdb: it.tmdb });
    }
    const fr2 = h("iframe", { src: url3, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true, sandbox: "allow-scripts allow-same-origin allow-forms allow-presentation", referrerpolicy: "no-referrer", title: ctx.titulo || it.title });
    fr2.addEventListener("load", () => {
      try {
        fr2.focus();
      } catch (e) {
      }
    });
    const bt = (t, fn, lb) => h("div", { class: "f emb-btn", role: "button", "aria-label": lb || t, onclick: fn }, t);
    el = h("div", { class: "emb" }, h(
      "div",
      { class: "emb-b" },
      bt("\u2039 Voltar", () => fechaEmbed(), "Voltar"),
      h("span", null, ctx.titulo || it.title),
      null
    ), fr2);
    document.body.append(el);
    root().classList.add("embed");
    setScope(() => el);
    off = onBack(() => fechaEmbed());
    setTimeout(() => {
      try {
        fr2.focus();
      } catch (e) {
      }
    }, 300);
  }

  // src/guia.js
  var M = /* @__PURE__ */ new Map();
  var carregando = 0;
  var aviso2 = 0;
  try {
    const c = cache.get("guia", null);
    if (c && Date.now() - c.t < 6 * 36e5) for (const k in c.d) M.set(k, c.d[k]);
  } catch (e) {
  }
  var TA = null;
  var dec = (x) => {
    if (x.indexOf("&") < 0) return x.trim();
    TA = TA || document.createElement("textarea");
    TA.innerHTML = x;
    return TA.value.trim();
  };
  function lerMeuGuia(html) {
    const br = new Date(Date.now() - 108e5);
    let y = br.getUTCFullYear(), mo = br.getUTCMonth() + 1, d = br.getUTCDate();
    const r = [];
    for (const l of html.split("<li")) {
      if (l.includes("subheader")) {
        const u = /,\s*(\d+)\/(\d+)/.exec(l);
        if (u) {
          d = +u[1];
          mo = +u[2];
        }
        continue;
      }
      const c = /lileft time['"]>\s*(\d+):(\d+)/.exec(l), t = /<h2>([^<]*)<\/h2>/.exec(l);
      if (!c || !t) continue;
      r.push({ t: dec(t[1]), i: Date.UTC(y, mo - 1, d, +c[1] + 3, +c[2]) });
    }
    const n = Date.now();
    return r.map((x, k) => ({ t: x.t, i: x.i, f: k + 1 < r.length ? r[k + 1].i : x.i + 36e5 })).filter((x) => x.f > n).slice(0, 10);
  }
  function avisa2() {
    if (aviso2) return;
    aviso2 = setTimeout(() => {
      aviso2 = 0;
      dispatchEvent(new Event("drekz-guia"));
    }, 4e3);
  }
  var espera = (ms) => new Promise((r) => setTimeout(r, ms));
  var ocupado = () => document.documentElement.classList.contains("assistindo");
  async function carregaGuia() {
    if (carregando) return;
    carregando = 1;
    try {
      const base2 = base("c");
      const q = (await get(base2 + "guia.txt", { timeout: 15e3 })).split(/\r?\n/).map((l) => l.trim().split("	")).filter((a) => a[0] === "meuguia" && a.length >= 3);
      const w = async () => {
        for (let a = q.shift(); a; a = q.shift()) {
          while (ocupado()) await espera(5e3);
          await espera(350);
          try {
            const l = lerMeuGuia(await get("https://meuguia.tv/programacao/canal/" + a[2], { timeout: 12e3 }));
            if (l.length) {
              M.set(norm(a[1]), l);
              avisa2();
            }
          } catch (e) {
          }
        }
      };
      await Promise.all([w(), w()]);
      const d = {};
      M.forEach((v, k) => {
        d[k] = v.slice(0, 6);
      });
      cache.set("guia", { t: Date.now(), d });
      avisa2();
    } catch (e) {
    } finally {
      carregando = 0;
    }
  }
  function agora(nome) {
    const L = M.get(norm(nome));
    if (!L) return null;
    const n = Date.now(), k = L.findIndex((x) => n >= x.i && n < x.f);
    if (k < 0) return null;
    const c = L[k];
    return { cur: c, next: L[k + 1] || null, rest: Math.max(0, Math.round((c.f - n) / 6e4)), pct: Math.max(0, Math.min(100, Math.round((n - c.i) / (c.f - c.i) * 100))) };
  }
  function proximos(nome, qtd) {
    const L = M.get(norm(nome)) || [], n = Date.now();
    return L.filter((x) => x.f > n).slice(0, qtd || 8);
  }
  var hhmm = (ms) => {
    const d = new Date(ms), p = (x) => String(x).padStart(2, "0");
    return p(d.getHours()) + ":" + p(d.getMinutes());
  };
  function corCanal(n) {
    let x = 0;
    for (const ch of String(n)) x = (x * 31 + ch.charCodeAt(0)) % 360;
    return "hsl(" + x + ",52%,36%)";
  }
  function siglaCanal(n) {
    const w = String(n).replace(/\b(tv|hd|fhd|sd|canal)\b/ig, "").trim().split(/\s+/).filter(Boolean);
    return ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || String(n)).slice(0, 2)) || "?").toUpperCase();
  }
  function logoCanal(c, cls) {
    return h("div", { class: "lg " + (cls || ""), style: "background:" + corCanal(c.name) }, siglaCanal(c.name), c.logo ? h("img", { src: c.logo, loading: "lazy", onerror: (e) => e.target.style.display = "none" }) : null);
  }
  function pintaTile(el2) {
    const a = agora(el2.getAttribute("data-ch")), g = el2.querySelector(".ag"), b = el2.querySelector(".pg");
    if (g) g.textContent = a ? "\u25B6 " + a.cur.t : "";
    if (b) {
      b.style.width = a ? a.pct + "%" : "0";
      b.style.display = a ? "" : "none";
    }
  }
  var pintaGuia = (r) => $$(".ch[data-ch],.avr[data-ch]", r || document).forEach(pintaTile);
  function iniciaGuia() {
    addEventListener("drekz-guia", () => pintaGuia());
    setTimeout(carregaGuia, 15e3);
    setInterval(carregaGuia, 36e5);
    setInterval(() => dispatchEvent(new Event("drekz-guia")), 6e4);
  }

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
    if (ctx.srcs && /^embed:/.test(ctx.srcs[0])) return abrirEmbed(it, ctx);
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

  // src/search.js
  function score(q, qt, it) {
    const t = it.n;
    if (!t) return 0;
    if (t === q) return 100;
    if (t.startsWith(q)) return 90;
    if (t.includes(q)) return 75;
    const w = t.split(" ");
    let s = 0, ok = 0;
    for (const x of qt) {
      let best = 0;
      for (const y of w) {
        if (y === x) best = Math.max(best, 1);
        else if (y.startsWith(x)) best = Math.max(best, 0.85);
        else if (x.length >= 4 || y.length >= 4) {
          const d = lev(x, y), m = Math.max(x.length, y.length);
          if (d <= (m >= 8 ? 2 : 1) && d / m <= 0.34) best = Math.max(best, 0.6);
        }
      }
      if (best) {
        ok++;
        s += best;
      }
    }
    if (ok < qt.length) return 0;
    return 40 + 30 * s / qt.length;
  }
  async function buscar(texto2) {
    const q = norm(texto2);
    if (q.length < 2) return [];
    const lista2 = await fichas(), qt = q.split(" ");
    let r = lista2.map((it) => ({ it, s: score(q, qt, it) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.it);
    if (r.length < 6) {
      const ids = await tmdbBusca(texto2);
      const seen2 = new Set(r.map((x) => x.id));
      for (const x of ids) {
        const f = lista2.find((y) => y.tmdb === x.tmdb && y.serie === x.tv);
        if (f && !seen2.has(f.id)) {
          seen2.add(f.id);
          r.push(f);
        }
      }
    }
    const seen = new Set(r.map((x) => (x.serie ? "s" : "f") + x.tmdb));
    for (const it of await tmdbBuscaItens(texto2)) {
      const k = (it.serie ? "s" : "f") + it.tmdb;
      if (!seen.has(k)) {
        seen.add(k);
        r.push(it);
      }
    }
    return r.slice(0, 120);
  }

  // src/connect.js
  var sha256 = function(s) {
    const u = new TextEncoder().encode(s), n = u.length, l = n + 9 + 63 >> 6 << 6, b = new Uint8Array(l);
    b.set(u), b[n] = 128;
    const dv = new DataView(b.buffer);
    dv.setUint32(l - 4, n * 8 >>> 0), dv.setUint32(l - 8, Math.floor(n * 8 / 4294967296));
    const K22 = [], H = [];
    let p = 2, c = 0;
    const fr2 = (x) => (x - Math.floor(x)) * 4294967296 | 0;
    for (; c < 64; p++) {
      let pr = true;
      for (let d = 2; d * d <= p; d++) if (p % d == 0) {
        pr = false;
        break;
      }
      pr && (c < 8 && (H[c] = fr2(Math.sqrt(p))), K22[c] = fr2(Math.cbrt(p)), c++);
    }
    const W = new Int32Array(64), R = (x, k) => x >>> k | x << 32 - k;
    for (let o = 0; o < l; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getInt32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a2 = W[i - 15], d = W[i - 2];
        W[i] = W[i - 16] + (R(a2, 7) ^ R(a2, 18) ^ a2 >>> 3) + W[i - 7] + (R(d, 17) ^ R(d, 19) ^ d >>> 10) | 0;
      }
      let [a, b2, c2, d2, e, f, g, h2] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = h2 + (R(e, 6) ^ R(e, 11) ^ R(e, 25)) + (e & f ^ ~e & g) + K22[i] + W[i] | 0, t2 = (R(a, 2) ^ R(a, 13) ^ R(a, 22)) + (a & b2 ^ a & c2 ^ b2 & c2) | 0;
        h2 = g, g = f, f = e, e = d2 + t1 | 0, d2 = c2, c2 = b2, b2 = a, a = t1 + t2 | 0;
      }
      H[0] = H[0] + a | 0, H[1] = H[1] + b2 | 0, H[2] = H[2] + c2 | 0, H[3] = H[3] + d2 | 0, H[4] = H[4] + e | 0, H[5] = H[5] + f | 0, H[6] = H[6] + g | 0, H[7] = H[7] + h2 | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  };
  var PORTA = 8765;
  var KEYS = { up: 38, down: 40, left: 37, right: 39, ok: 13, back: 27, red: 403, green: 404, yellow: 405, blue: 406, play: 415, pause: 19, stop: 413, ff: 417, rw: 412, info: 457 };
  var S2 = { ws: null, par: null, ligado: false, cod: "", achados: [], varrendo: false, falhas: 0, pr: "", nomeTela: null, iv: 0, rv: null, ui: null };
  var cfg = () => {
    try {
      return JSON.parse(localStorage.getItem("drekz_connect") || "{}");
    } catch (e) {
      return {};
    }
  };
  var salva = (c) => {
    try {
      localStorage.setItem("drekz_connect", JSON.stringify(c));
    } catch (e) {
    }
  };
  var meuId = () => {
    const c = cfg();
    if (!c.id) {
      c.id = "tv" + Math.random().toString(36).slice(2, 10);
      salva(c);
    }
    return c.id;
  };
  var nomeTv = () => cfg().nome || "TV Drekz";
  var codigoTv = () => {
    const c = cfg();
    if (!/^\d{8}$/.test(c.rv || "")) {
      c.rv = String(Math.floor(1e7 + Math.random() * 9e7));
      salva(c);
    }
    return c.rv;
  };
  var ocupado2 = () => !!estadoWatch();
  var estado = () => S2.ligado && S2.par ? "Conectado: " + (S2.par.nome || S2.par.ip) : Object.keys(cfg().par || {}).length ? "Pareado (abra o app no celular)" : "Nenhum celular";
  var msg = (t) => {
    S2.msgT = t;
    S2.ui && S2.ui.msg && S2.ui.msg(t);
  };
  var redesenha = () => S2.ui && S2.ui.desenha && S2.ui.desenha();
  function meuIp() {
    try {
      const n = window.webapis && window.webapis.network;
      if (n && n.getIp) {
        const ip = n.getIp();
        if (/^\d+\.\d+\.\d+\.\d+$/.test(ip) && ip !== "0.0.0.0") return ip;
      }
    } catch (e) {
    }
    try {
      if (window.DrekzNative && window.DrekzNative.getIp) {
        const ip = window.DrekzNative.getIp();
        if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip;
      }
    } catch (e) {
    }
    return "";
  }
  function ipRtc() {
    return new Promise((res) => {
      let pc, fin = false;
      const ok = (x) => {
        if (fin) return;
        fin = true;
        try {
          pc && pc.close();
        } catch (e) {
        }
        res(x);
      };
      try {
        pc = new RTCPeerConnection({ iceServers: [] });
        pc.createDataChannel("");
        pc.onicecandidate = (e) => {
          if (!e.candidate) {
            ok("");
            return;
          }
          const m = /(\d+\.\d+\.\d+\.\d+)/.exec(e.candidate.candidate);
          m && !/^(0\.|127\.|169\.254)/.test(m[1]) && ok(m[1]);
        };
        pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(() => ok(""));
        setTimeout(() => ok(""), 1500);
      } catch (e) {
        ok("");
      }
    });
  }
  function sonda(ip, ms) {
    ms = ms || 1800;
    return new Promise((res) => {
      let w, ok = false;
      const fim = (r) => {
        if (ok) return;
        ok = true;
        clearTimeout(tm);
        try {
          w && w.close();
        } catch (e) {
        }
        res(r);
      }, tm = setTimeout(() => fim(null), ms);
      try {
        w = new WebSocket("ws://" + ip + ":" + PORTA + "/");
      } catch (e) {
        fim(null);
        return;
      }
      w.onopen = () => {
        try {
          w.send(JSON.stringify({ t: "hello", id: meuId(), nome: nomeTv(), kind: "tv", sonda: 1 }));
        } catch (e) {
          fim(null);
        }
      };
      w.onmessage = (m) => {
        try {
          const d = JSON.parse(m.data);
          d.t === "hello" && fim({ ip, id: d.id, nome: d.nome, rec: d.rec });
        } catch (e) {
        }
      };
      w.onerror = () => fim(null);
      w.onclose = () => fim(null);
    });
  }
  async function bases2() {
    const out = [], add = (ip) => {
      const m = /^(\d+\.\d+\.\d+)\.\d+$/.exec(ip || "");
      m && !out.some((o) => o.b === m[1]) && out.push({ b: m[1], me: ip });
    };
    add(meuIp());
    add(cfg().ult);
    add(await ipRtc());
    return out;
  }
  async function varrer(silencio) {
    if (S2.varrendo) return;
    S2.varrendo = true;
    S2.achados = [];
    redesenha();
    const known = await bases2(), eu = meuIp(), ult = cfg().ult, comuns = silencio ? [] : ["192.168.0", "192.168.1", "192.168.15", "192.168.100", "192.168.2", "10.0.0", "192.168.18", "192.168.3"].filter((b) => !known.some((o) => o.b === b)), grupos = [];
    known.length && grupos.push({ bs: known.map((o) => o.b), ms: 1800 });
    comuns.length && grupos.push({ bs: comuns, ms: 900, extra: true });
    for (const g of grupos) {
      if (!S2.varrendo) break;
      g.extra && !silencio && msg("Procurando em outras redes comuns...");
      let hs = [];
      g.bs.forEach((b) => {
        for (let i = 1; i < 255; i++) {
          const x = b + "." + i;
          x !== eu && hs.push(x);
        }
      });
      ult && (hs = hs.filter((x) => x !== ult), hs.unshift(ult));
      let k = 0, f = 0;
      const w = async () => {
        for (; k < hs.length && S2.varrendo; ) {
          const x = hs[k++], r = await sonda(x, g.ms);
          f++;
          r && !S2.achados.some((a) => a.id === r.id) && (S2.achados.push(r), redesenha());
          silencio || f % 8 || msg("Procurando celulares... " + f + "/" + hs.length);
        }
      };
      await Promise.all(Array.from({ length: silencio ? 12 : 48 }, w));
      if (S2.achados.length) break;
    }
    S2.varrendo = false;
    silencio || msg(S2.achados.length ? "Escolha o celular:" : "Nenhum celular encontrado. Confira se o celular e a TV est\xE3o no mesmo Wi-Fi e se o app Drekz est\xE1 aberto na tela Connect (ou digite o IP).");
    redesenha();
    return S2.achados;
  }
  async function autoPar(dica) {
    for (let i = 0; i < 5 && !S2.ligado; i++) {
      if (dica) {
        const r = await sonda(dica, 2500);
        if (r) {
          conectar(r);
          return;
        }
      }
      if (!S2.varrendo) {
        const L = await varrer(true), a = (L || []).find((x) => x.rec);
        if (a) {
          conectar(a);
          return;
        }
      }
      await new Promise((r) => setTimeout(r, 3e3));
    }
  }
  addEventListener("drekz-conta-vinc", (e) => {
    try {
      autoPar(e && e.ip);
    } catch (x) {
    }
  });
  function conectar(a) {
    desconectar(true);
    const c = cfg(), tok = (c.par || {})[a.id] && c.par[a.id].tok || "";
    msg("Conectando a " + (a.nome || a.ip) + "...");
    let w;
    try {
      w = new WebSocket("ws://" + a.ip + ":" + PORTA + "/");
    } catch (e) {
      msg("Falha ao conectar.");
      return;
    }
    S2.ws = w;
    S2.par = a;
    S2.ligado = false;
    w.onopen = () => w.send(JSON.stringify({ t: "hello", id: meuId(), nome: nomeTv(), kind: "tv", tok }));
    w.onmessage = (m) => recebe(m, a, w);
    w.onclose = () => {
      if (S2.ws === w) {
        S2.ws = null;
        S2.ligado = false;
        S2.cod = "";
        clearInterval(S2.iv);
        msg("Celular desconectado.");
        redesenha();
      }
    };
  }
  function desconectar(silencio) {
    window.__ponte = null;
    clearInterval(S2.iv);
    const w = S2.ws;
    S2.ws = null;
    S2.ligado = false;
    S2.cod = "";
    try {
      w && w.close();
    } catch (e) {
    }
    silencio || (msg("Desconectado."), redesenha());
  }
  function esquecer(id) {
    const c = cfg();
    c.par && delete c.par[id];
    salva(c);
    S2.par && S2.par.id === id && desconectar(true);
    redesenha();
  }
  var env = (o) => {
    try {
      S2.ws && S2.ws.readyState === 1 && S2.ws.send(JSON.stringify(o));
    } catch (e) {
    }
  };
  function recebe(m, a, w) {
    let d;
    try {
      d = JSON.parse(m.data);
    } catch (e) {
      return;
    }
    if (d.t === "hello" && d.id && a.id !== d.id) a.id = d.id;
    if (d.t === "hello") {
      if (d.auth) ligou(a);
      else {
        S2.cod = String(Math.floor(1e3 + Math.random() * 9e3));
        msg("C\xF3digo " + S2.cod + "  \u2014  confirme no celular");
        w.send(JSON.stringify({ t: "pair", code: S2.cod }));
        redesenha();
      }
    } else if (d.t === "paired") {
      const c = cfg();
      c.par = c.par || {};
      c.par[a.id] = { nome: a.nome, tok: d.tok, ip: a.ip };
      c.ult = a.ip;
      salva(c);
      S2.cod = "";
      ligou(a);
    } else if (d.t === "denied") {
      S2.cod = "";
      msg("O celular recusou a conex\xE3o.");
      desconectar(true);
    } else if (d.t === "key") tecla(d.k);
    else if (d.t === "vol") volume(d.v);
    else if (d.t === "chan") canal(d.id);
    else if (d.t === "text") texto(d.v);
    else if (d.t === "open") abrir(d.id);
    else if (d.t === "lista") adicionaLista(d.url).then((r) => {
      toast(r.ok ? "Lista recebida do celular: " + r.n + " canais" : "Lista do celular: " + r.msg, 4500);
      r.ok && window.dispatchEvent(new Event("drekz-prog"));
    });
    else if (d.t === "getstate") enviarTudo();
    else if (d.t === "ponte") {
      window.__ponte = { ip: a.ip, porta: d.porta || 8766 };
      prefs.set({ ponteSempre: !!d.sempre });
    }
  }
  function ligou(a) {
    S2.ligado = true;
    S2.falhas = 0;
    const c = cfg();
    c.ult = a.ip;
    salva(c);
    msg("Conectado a " + (a.nome || a.ip) + ". Use o celular como controle.");
    toast("Celular conectado: " + (a.nome || a.ip), 3e3);
    enviarTudo();
    clearInterval(S2.iv);
    S2.iv = setInterval(enviarEstado, 3e3);
    redesenha();
  }
  function volume(v) {
    let n = null;
    try {
      const tz = window.tizen && window.tizen.tvaudiocontrol;
      if (tz) {
        if (v === "up") tz.setVolumeUp();
        else if (v === "down") tz.setVolumeDown();
        else if (v === "mute") tz.setMute(!tz.isMute());
        n = tz.isMute() ? 0 : tz.getVolume();
      } else if (window.DrekzNative && window.DrekzNative.vol) {
        n = +window.DrekzNative.vol(v);
      }
    } catch (e) {
    }
    if (n === 0) toast("Mudo", 1200);
    else if (n !== null && n > 0) toast("Volume " + n, 1200);
  }
  function tecla(k) {
    if (k === "chup" || k === "chdn") {
      fake(k === "chup" ? 427 : 428);
      return;
    }
    let n = KEYS[k];
    if (n === void 0 && /^[0-9]$/.test(k)) n = 48 + +k;
    if (n === void 0) return;
    fake(n);
  }
  function fake(n) {
    const ev2 = new KeyboardEvent("keydown", { bubbles: true, cancelable: true });
    try {
      Object.defineProperty(ev2, "keyCode", { get: () => n });
      Object.defineProperty(ev2, "which", { get: () => n });
    } catch (e) {
    }
    (document.activeElement || document.body).dispatchEvent(ev2);
  }
  async function canal(id) {
    const L = await canais(), c = L.find((x) => String(x.id) === String(id));
    if (c) {
      irParaCanal(c, L);
      setTimeout(enviarEstado, 600);
    }
  }
  function texto(v) {
    const go2 = window.__drekz && window.__drekz.go;
    const poe = () => {
      const el2 = document.querySelector(".sb input, input.cx-txt");
      if (el2) {
        el2.value = v;
        el2.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };
    if (document.querySelector(".sb input, input.cx-txt")) poe();
    else if (!ocupado2() && go2) {
      go2("busca", null);
      setTimeout(poe, 400);
    }
  }
  async function abrir(id) {
    const ds = await destaques(), f = await fichas();
    let it = null;
    for (const r of ds) for (const x of r.itens) if (x.id === id) it = x;
    it = it || f.find((x) => x.id === id);
    if (it && !ocupado2() && window.__drekz) window.__drekz.go("detalhe", it);
  }
  addEventListener("drekz-guia", () => {
    try {
      S2.ligado && enviarEstado();
    } catch (e) {
    }
  });
  function enviarTudo() {
    S2.cn = -1;
    S2.dn = -1;
    enviarEstado();
  }
  async function enviarEstado() {
    const L = await canais();
    const lista2 = L.map((x) => {
      const a = agora(x.name);
      return { id: x.id, n: x.name, num: x.num, a: a ? a.cur.t : "" };
    }), sg = lista2.map((x) => x.a).join("|");
    if (L.length !== S2.cn || sg !== S2.cs) {
      S2.cn = L.length;
      S2.cs = sg;
      env({ t: "canais", lista: lista2 });
    }
    try {
      const F = await destaques(), n = F.reduce((a, f) => a + f.itens.length, 0);
      if (n !== S2.dn) {
        S2.dn = n;
        env({ t: "destaques", filas: F.slice(0, 8).map((f) => ({ t: f.titulo, i: f.itens.slice(0, 24).map((x) => ({ id: x.id, n: x.title, p: x.poster, s: x.serie ? 1 : 0, y: x.year })) })) });
      }
    } catch (e) {
    }
    const w = estadoWatch(), tela = w ? w.kind === "live" ? "live" : "player" : { inicio: "home", tv: "live", filmes: "ondemand", series: "ondemand", busca: "search", ajustes: "settings", conectar: "connect", detalhe: "ficha" }[window.__drekz && window.__drekz.tela && window.__drekz.tela() || "inicio"] || "home";
    env({ t: "state", tela, canal: w && w.kind === "live" ? { id: w.ch.id, n: w.ch.name } : null });
  }
  function auto2() {
    const c = cfg();
    if (S2.autoOn || !Object.keys(c.par || {}).length) return;
    S2.autoOn = true;
    const tenta = async () => {
      if (!S2.ligado && !S2.varrendo && !ocupado2()) {
        const par = cfg().par || {}, u = cfg().ult;
        let r = u ? await sonda(u, 1500) : null;
        if (r && !par[r.id]) r = null;
        if (!r && ++S2.falhas >= 2 && Date.now() - (S2._ls || 0) > 3e5) {
          S2._ls = Date.now();
          const l = await varrer(true);
          r = (l || []).find((a) => par[a.id]) || null;
          S2.falhas = 0;
        }
        r && conectar(r);
      }
      setTimeout(tenta, 15e3);
    };
    setTimeout(tenta, 4e3);
  }
  var topico = (c) => "drekz-" + sha256(c + "drekz-connect-v1").slice(0, 32);
  var rvBase = () => {
    let b = "https://ntfy.sh/";
    try {
      b = localStorage.getItem("drekz_rv_base") || b;
    } catch (e) {
    }
    return b.replace(/\/?$/, "/");
  };
  function rvIniciar() {
    if (S2.rv || typeof EventSource === "undefined") return;
    const t = topico(codigoTv()), vistos = S2.rvv || (S2.rvv = /* @__PURE__ */ new Set());
    const abre2 = () => {
      let es;
      try {
        es = new EventSource(rvBase() + t + "/sse?since=15s");
      } catch (e) {
        setTimeout(abre2, 6e4);
        return;
      }
      S2.rv = es;
      es.onmessage = (ev2) => {
        try {
          const m = JSON.parse(ev2.data);
          if (m.event !== "message" || vistos.has(m.id)) return;
          vistos.add(m.id);
          rvMsg(JSON.parse(m.message));
        } catch (e) {
        }
      };
      es.onerror = () => {
        try {
          es.close();
        } catch (e) {
        }
        S2.rv = null;
        setTimeout(() => {
          S2.rv || abre2();
        }, 15e3);
      };
    };
    abre2();
  }
  function rvMsg(d) {
    if (!d || d.t !== "ola" || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(String(d.ip)) || Math.abs(Date.now() - (d.ts || 0)) > 12e4 || S2.ligado) return;
    toast("O celular " + (d.nome || "") + " chamou esta TV. Conectando...", 3e3);
    conectar({ ip: d.ip, id: d.id || d.ip, nome: d.nome || "Celular" });
  }
  function iniciarConnect() {
    if (/[?&]fill=1/.test(location.search)) return;
    auto2();
    rvIniciar();
  }
  function telaConectar(m) {
    const cd = codigoTv(), par = () => cfg().par || {};
    const st = h("div", { class: "vazio", style: "padding:6px 8px 14px" }, S2.msgT || estado()), ls = h("div"), pr = h("div");
    const ip = h("input", { class: "f", placeholder: "IP do celular (ex.: 192.168.1.23)", style: "width:520px;font-size:26px;padding:14px 20px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin:10px 0" });
    const btn2 = (t, fn, x) => h("div", { class: "btn f" + (x ? " pri" : ""), onclick: fn }, t);
    const desenha = () => {
      ls.innerHTML = "";
      pr.innerHTML = "";
      if (S2.ligado && S2.par) ls.append(btn2("Desconectar de " + (S2.par.nome || S2.par.ip), () => desconectar()));
      S2.achados.forEach((a) => {
        (!S2.ligado || !S2.par || S2.par.id !== a.id) && ls.append(btn2((a.nome || "Celular") + "  \xB7  " + a.ip + (par()[a.id] ? "  \xB7  pareado" : ""), () => conectar(a), 1));
      });
      Object.keys(par()).forEach((id) => pr.append(btn2("Esquecer " + (par()[id].nome || id), () => esquecer(id))));
    };
    S2.ui = { msg: (t) => {
      if (st.isConnected) st.textContent = t;
    }, desenha: () => {
      if (ls.isConnected) desenha();
    } };
    m.append(
      h("h1", null, "Conectar celular"),
      h("div", { class: "vazio", style: "padding:0 8px 10px" }, "Abra o app Drekz Connect no celular (mesmo Wi-Fi) e escolha a TV, ou use o c\xF3digo abaixo."),
      h("div", { class: "row", style: "cursor:default" }, h("div", null, "C\xF3digo desta TV", h("small", null, "No celular: aba TVs, digite o c\xF3digo e toque em Chamar TV")), h("b", { style: "font-size:34px;letter-spacing:4px" }, cd.slice(0, 4) + " " + cd.slice(4))),
      st,
      ls,
      btn2("Procurar de novo", () => {
        msg("Procurando celulares...");
        varrer();
      }, 1),
      ip,
      btn2("Conectar pelo IP", async () => {
        const v = ip.value.trim();
        if (!/^\d+\.\d+\.\d+\.\d+$/.test(v)) return msg("Digite o IP assim: 192.168.1.23");
        const r = await sonda(v, 2500);
        r ? conectar(r) : msg("N\xE3o achei o app nesse IP. Ele est\xE1 aberto na tela Connect?");
      }),
      pr
    );
    desenha();
    focusFirst(m);
    if (!S2.ligado) {
      msg("Procurando celulares...");
      varrer();
    }
  }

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
  

  // src/qr.js
  var TAB = [null, [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4]];
  var ALIN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 285;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  var mul = (a, b) => a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  function rs(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const ng = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        ng[j] ^= g[j];
        ng[j + 1] ^= mul(g[j], EXP[i]);
      }
      g = ng;
    }
    const r = new Array(n).fill(0);
    for (const d of data) {
      const f = d ^ r[0];
      r.shift();
      r.push(0);
      for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f);
    }
    return r;
  }
  function codewords(bytes, v) {
    const [tot, ec, nb] = TAB[v], dcw = tot - ec * nb, bits = [];
    const put = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push(val >>> i & 1);
    };
    put(4, 4);
    put(bytes.length, 8);
    bytes.forEach((b) => put(b, 8));
    for (let i = 0; i < 4 && bits.length < dcw * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const d = [];
    for (let i = 0; i < bits.length; i += 8) {
      let x = 0;
      for (let j = 0; j < 8; j++) x = x << 1 | bits[i + j];
      d.push(x);
    }
    for (let p = 0; d.length < dcw; p ^= 1) d.push(p ? 17 : 236);
    const per = dcw / nb, blocks = [], ecs = [];
    for (let i = 0; i < nb; i++) {
      const b = d.slice(i * per, (i + 1) * per);
      blocks.push(b);
      ecs.push(rs(b, ec));
    }
    const out = [];
    for (let i = 0; i < per; i++) for (let b = 0; b < nb; b++) out.push(blocks[b][i]);
    for (let i = 0; i < ec; i++) for (let b = 0; b < nb; b++) out.push(ecs[b][i]);
    return out;
  }
  function utf8(s) {
    return Array.from(unescape(encodeURIComponent(s)), (c) => c.charCodeAt(0));
  }
  function qrMatrix(text) {
    const bytes = utf8(text), cap = [0, 14, 26, 42, 62, 84, 106];
    let v = 1;
    while (v <= 6 && bytes.length > cap[v]) v++;
    if (v > 6) throw new Error("QR: texto longo demais");
    const size = 17 + 4 * v, cw = codewords(bytes, v);
    const M2 = [], F = [];
    for (let i = 0; i < size; i++) {
      M2.push(new Array(size).fill(false));
      F.push(new Array(size).fill(false));
    }
    const setF = (x, y, d) => {
      if (x >= 0 && y >= 0 && x < size && y < size) {
        M2[y][x] = d;
        F[y][x] = true;
      }
    };
    for (let i = 0; i < size; i++) {
      setF(6, i, i % 2 === 0);
      setF(i, 6, i % 2 === 0);
    }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        setF(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
    };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    const al = ALIN[v];
    for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) {
      if (i === 0 && j === 0 || i === 0 && j === al.length - 1 || i === al.length - 1 && j === 0) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const formato = (mask) => {
      const data = mask;
      let rem = data;
      for (let i = 0; i < 10; i++) rem = rem << 1 ^ (rem >>> 9) * 1335;
      const bits = (data << 10 | rem) ^ 21522, bit = (i) => (bits >>> i & 1) !== 0;
      for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
      setF(8, 7, bit(6));
      setF(8, 8, bit(7));
      setF(7, 8, bit(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
      setF(8, size - 8, true);
    };
    formato(0);
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = (right + 1 & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x] && k < cw.length * 8) {
          M2[y][x] = (cw[k >>> 3] >>> 7 - (k & 7) & 1) !== 0;
          k++;
        }
      }
    }
    const cond = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
      (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
    ];
    const aplica = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && cond[m](x, y)) M2[y][x] = !M2[y][x];
    };
    const penal = () => {
      let p = 0, claros = 0;
      const linha2 = (get2) => {
        for (let a = 0; a < size; a++) {
          let run = 1, s = "";
          for (let b = 0; b < size; b++) {
            const c = get2(a, b);
            s += c ? "1" : "0";
            if (b > 0) {
              if (c === get2(a, b - 1)) {
                run++;
                if (run === 5) p += 3;
                else if (run > 5) p++;
              } else run = 1;
            }
          }
          for (let i = 0; i + 11 <= size; i++) {
            const w = s.substr(i, 11);
            if (w === "10111010000" || w === "00001011101") p += 40;
          }
        }
      };
      linha2((a, b) => M2[a][b]);
      linha2((a, b) => M2[b][a]);
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
        const c = M2[y][x];
        if (c === M2[y][x + 1] && c === M2[y + 1][x] && c === M2[y + 1][x + 1]) p += 3;
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (M2[y][x]) claros++;
      p += Math.floor(Math.abs(claros * 20 - size * size * 10) / (size * size)) * 10;
      return p;
    };
    let melhor = 0, pm = 1e9;
    for (let m = 0; m < 8; m++) {
      aplica(m);
      formato(m);
      const p = penal();
      if (p < pm) {
        pm = p;
        melhor = m;
      }
      aplica(m);
    }
    aplica(melhor);
    formato(melhor);
    return M2;
  }
  function qrCanvas(text, px) {
    const m = qrMatrix(text), n = m.length + 8, s = Math.max(2, Math.floor((px || 320) / n)), c = document.createElement("canvas");
    c.width = c.height = n * s;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#000";
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) if (m[y][x]) g.fillRect((x + 4) * s, (y + 4) * s, s, s);
    return c;
  }

  // src/avatar.js
  var AVATARES = [
    ["Rob\u00f4", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag1)\"/><rect x=\"46\" y=\"14\" width=\"8\" height=\"14\" fill=\"#9aa3b8\"/><circle cx=\"50\" cy=\"13\" r=\"6\" fill=\"#2ee6a6\"/><rect x=\"22\" y=\"40\" width=\"8\" height=\"20\" rx=\"3\" fill=\"#9aa3b8\"/><rect x=\"70\" y=\"40\" width=\"8\" height=\"20\" rx=\"3\" fill=\"#9aa3b8\"/><rect x=\"28\" y=\"26\" width=\"44\" height=\"46\" rx=\"14\" fill=\"#cdd3ea\"/><rect x=\"34\" y=\"38\" width=\"32\" height=\"18\" rx=\"8\" fill=\"#0D0E12\"/><circle cx=\"43\" cy=\"47\" r=\"4.5\" fill=\"#2ee6a6\"/><circle cx=\"57\" cy=\"47\" r=\"4.5\" fill=\"#2ee6a6\"/><rect x=\"40\" y=\"62\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#FF6B4A\"/><rect x=\"30\" y=\"76\" width=\"40\" height=\"30\" rx=\"10\" fill=\"#9aa3b8\"/></svg>"],
    ["Gato", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag2)\"/><path d=\"M24 44 L28 16 L46 32Z M76 44 L72 16 L54 32Z\" fill=\"#f2a65a\"/><path d=\"M29 36 L31 24 L40 32Z M71 36 L69 24 L60 32Z\" fill=\"#ffb3c1\"/><ellipse cx=\"50\" cy=\"56\" rx=\"28\" ry=\"25\" fill=\"#f2a65a\"/><circle cx=\"40\" cy=\"52\" r=\"4\" fill=\"#0D0E12\"/><circle cx=\"60\" cy=\"52\" r=\"4\" fill=\"#0D0E12\"/><circle cx=\"41.5\" cy=\"50.5\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"61.5\" cy=\"50.5\" r=\"1.3\" fill=\"#fff\"/><path d=\"M46 60 L54 60 L50 65Z\" fill=\"#ff7a8a\"/><path d=\"M50 65 Q46 70 42 67 M50 65 Q54 70 58 67\" stroke=\"#0D0E12\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M20 58 L34 60 M20 66 L34 64 M80 58 L66 60 M80 66 L66 64\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M36 38 L40 44 M50 36 L50 43 M64 38 L60 44\" stroke=\"#c97a30\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>"],
    ["Raposa", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag3\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb454\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag3)\"/><path d=\"M20 50 L22 16 L44 34Z M80 50 L78 16 L56 34Z\" fill=\"#e8662c\"/><path d=\"M26 38 L26 24 L38 33Z M74 38 L74 24 L62 33Z\" fill=\"#2a1a2e\"/><path d=\"M18 52 Q50 20 82 52 Q70 86 50 90 Q30 86 18 52Z\" fill=\"#e8662c\"/><path d=\"M30 66 Q50 52 70 66 Q62 88 50 90 Q38 88 30 66Z\" fill=\"#fff4e6\"/><circle cx=\"38\" cy=\"54\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"62\" cy=\"54\" r=\"3.6\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"71\" rx=\"5\" ry=\"3.5\" fill=\"#0D0E12\"/></svg>"],
    ["Panda", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag4\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag4)\"/><circle cx=\"26\" cy=\"30\" r=\"12\" fill=\"#0D0E12\"/><circle cx=\"74\" cy=\"30\" r=\"12\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"56\" rx=\"29\" ry=\"26\" fill=\"#fff\"/><ellipse cx=\"38\" cy=\"52\" rx=\"8\" ry=\"10\" fill=\"#0D0E12\" transform=\"rotate(20 38 52)\"/><ellipse cx=\"62\" cy=\"52\" rx=\"8\" ry=\"10\" fill=\"#0D0E12\" transform=\"rotate(-20 62 52)\"/><circle cx=\"39\" cy=\"52\" r=\"2.6\" fill=\"#fff\"/><circle cx=\"61\" cy=\"52\" r=\"2.6\" fill=\"#fff\"/><ellipse cx=\"50\" cy=\"64\" rx=\"5\" ry=\"3.5\" fill=\"#0D0E12\"/><path d=\"M44 70 Q50 75 56 70\" stroke=\"#0D0E12\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Coruja", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag5\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF8A70\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag5)\"/><path d=\"M24 38 L22 14 L42 26Z M76 38 L78 14 L58 26Z\" fill=\"#7a5230\"/><ellipse cx=\"50\" cy=\"56\" rx=\"30\" ry=\"32\" fill=\"#9a6a3c\"/><ellipse cx=\"50\" cy=\"66\" rx=\"18\" ry=\"20\" fill=\"#e6c9a0\"/><circle cx=\"37\" cy=\"46\" r=\"12\" fill=\"#fff\"/><circle cx=\"63\" cy=\"46\" r=\"12\" fill=\"#fff\"/><circle cx=\"37\" cy=\"47\" r=\"6\" fill=\"#0D0E12\"/><circle cx=\"63\" cy=\"47\" r=\"6\" fill=\"#0D0E12\"/><circle cx=\"39\" cy=\"45\" r=\"2\" fill=\"#fff\"/><circle cx=\"65\" cy=\"45\" r=\"2\" fill=\"#fff\"/><path d=\"M45 56 L55 56 L50 64Z\" fill=\"#ffb454\"/></svg>"],
    ["Astronauta", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag6\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag6)\"/><circle cx=\"20\" cy=\"22\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"82\" cy=\"30\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"14\" cy=\"62\" r=\"1.2\" fill=\"#fff\"/><circle cx=\"88\" cy=\"70\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"50\" cy=\"52\" r=\"32\" fill=\"#eef1f8\"/><rect x=\"26\" y=\"36\" width=\"48\" height=\"34\" rx=\"16\" fill=\"#171922\"/><path d=\"M34 44 Q42 38 52 40\" stroke=\"#2ee6a6\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"62\" cy=\"60\" r=\"3\" fill=\"#2ee6a6\"/><rect x=\"42\" y=\"82\" width=\"16\" height=\"14\" rx=\"4\" fill=\"#cdd3ea\"/></svg>"],
    ["Fantasma", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag7\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#22263A\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag7)\"/><path d=\"M24 86 L24 46 Q24 18 50 18 Q76 18 76 46 L76 86 L66 78 L58 88 L50 78 L42 88 L34 78Z\" fill=\"#eef1f8\"/><circle cx=\"40\" cy=\"46\" r=\"5\" fill=\"#0D0E12\"/><circle cx=\"60\" cy=\"46\" r=\"5\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"60\" rx=\"5\" ry=\"6\" fill=\"#0D0E12\"/><circle cx=\"32\" cy=\"56\" r=\"4\" fill=\"#ffb3c1\" opacity=\".7\"/><circle cx=\"68\" cy=\"56\" r=\"4\" fill=\"#ffb3c1\" opacity=\".7\"/></svg>"],
    ["Drag\u00e3ozinho", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag8\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag8)\"/><path d=\"M30 34 L24 12 L42 26Z M70 34 L76 12 L58 26Z\" fill=\"#ffcf5c\"/><ellipse cx=\"50\" cy=\"56\" rx=\"28\" ry=\"26\" fill=\"#4ad66d\"/><ellipse cx=\"50\" cy=\"68\" rx=\"18\" ry=\"13\" fill=\"#b6f5b0\"/><circle cx=\"39\" cy=\"50\" r=\"5\" fill=\"#fff\"/><circle cx=\"61\" cy=\"50\" r=\"5\" fill=\"#fff\"/><circle cx=\"40\" cy=\"51\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"60\" cy=\"51\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"45\" cy=\"68\" r=\"2\" fill=\"#2a8a45\"/><circle cx=\"55\" cy=\"68\" r=\"2\" fill=\"#2a8a45\"/><path d=\"M36 34 L40 30 L44 34 M56 34 L60 30 L64 34\" stroke=\"#2a8a45\" stroke-width=\"2.5\" fill=\"none\" stroke-linejoin=\"round\"/></svg>"],
    ["Alien", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag9\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag9)\"/><path d=\"M50 14 Q82 16 80 54 Q78 86 50 88 Q22 86 20 54 Q18 16 50 14Z\" fill=\"#7be08a\"/><path d=\"M26 44 Q38 40 46 54 Q36 64 28 56Z\" fill=\"#0D0E12\"/><path d=\"M74 44 Q62 40 54 54 Q64 64 72 56Z\" fill=\"#0D0E12\"/><circle cx=\"36\" cy=\"50\" r=\"2\" fill=\"#fff\"/><circle cx=\"64\" cy=\"50\" r=\"2\" fill=\"#fff\"/><path d=\"M44 72 Q50 76 56 72\" stroke=\"#0D0E12\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Coelho", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag10\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb3c1\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag10)\"/><ellipse cx=\"36\" cy=\"26\" rx=\"8\" ry=\"22\" fill=\"#fff\"/><ellipse cx=\"64\" cy=\"26\" rx=\"8\" ry=\"22\" fill=\"#fff\"/><ellipse cx=\"36\" cy=\"28\" rx=\"3.6\" ry=\"15\" fill=\"#ffb3c1\"/><ellipse cx=\"64\" cy=\"28\" rx=\"3.6\" ry=\"15\" fill=\"#ffb3c1\"/><ellipse cx=\"50\" cy=\"62\" rx=\"27\" ry=\"24\" fill=\"#fff\"/><circle cx=\"40\" cy=\"58\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"60\" cy=\"58\" r=\"3.6\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"66\" rx=\"3.5\" ry=\"2.6\" fill=\"#ff7a8a\"/><path d=\"M50 69 L50 73 M44 74 Q50 77 56 74\" stroke=\"#0D0E12\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"68\" r=\"4\" fill=\"#ffb3c1\" opacity=\".6\"/><circle cx=\"68\" cy=\"68\" r=\"4\" fill=\"#ffb3c1\" opacity=\".6\"/></svg>"],
    ["Urso", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag11\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb454\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag11)\"/><circle cx=\"26\" cy=\"32\" r=\"11\" fill=\"#8a5a34\"/><circle cx=\"74\" cy=\"32\" r=\"11\" fill=\"#8a5a34\"/><circle cx=\"26\" cy=\"32\" r=\"5.5\" fill=\"#d9a87a\"/><circle cx=\"74\" cy=\"32\" r=\"5.5\" fill=\"#d9a87a\"/><ellipse cx=\"50\" cy=\"56\" rx=\"29\" ry=\"27\" fill=\"#8a5a34\"/><ellipse cx=\"50\" cy=\"66\" rx=\"14\" ry=\"11\" fill=\"#d9a87a\"/><circle cx=\"39\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"61\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"62\" rx=\"5\" ry=\"3.6\" fill=\"#0D0E12\"/><path d=\"M50 66 L50 70 M44 71 Q50 75 56 71\" stroke=\"#0D0E12\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Sapo", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag12\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag12)\"/><circle cx=\"33\" cy=\"32\" r=\"13\" fill=\"#5fcf6a\"/><circle cx=\"67\" cy=\"32\" r=\"13\" fill=\"#5fcf6a\"/><circle cx=\"33\" cy=\"32\" r=\"8\" fill=\"#fff\"/><circle cx=\"67\" cy=\"32\" r=\"8\" fill=\"#fff\"/><circle cx=\"34\" cy=\"33\" r=\"4\" fill=\"#0D0E12\"/><circle cx=\"66\" cy=\"33\" r=\"4\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"60\" rx=\"32\" ry=\"26\" fill=\"#5fcf6a\"/><path d=\"M30 64 Q50 80 70 64\" stroke=\"#2a7a3a\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"44\" cy=\"52\" r=\"1.6\" fill=\"#2a7a3a\"/><circle cx=\"56\" cy=\"52\" r=\"1.6\" fill=\"#2a7a3a\"/><circle cx=\"26\" cy=\"64\" r=\"4\" fill=\"#ffb3c1\" opacity=\".6\"/><circle cx=\"74\" cy=\"64\" r=\"4\" fill=\"#ffb3c1\" opacity=\".6\"/></svg>"],
    ["Monstrinho", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag13\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF8A70\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag13)\"/><path d=\"M28 34 L34 14 L42 30Z M72 34 L66 14 L58 30Z\" fill=\"#FF6B4A\"/><path d=\"M22 56 Q20 24 50 22 Q80 24 78 56 Q78 86 50 88 Q22 86 22 56Z\" fill=\"#FF6B4A\"/><circle cx=\"50\" cy=\"48\" r=\"14\" fill=\"#fff\"/><circle cx=\"52\" cy=\"49\" r=\"7\" fill=\"#0D0E12\"/><circle cx=\"54\" cy=\"46\" r=\"2.4\" fill=\"#fff\"/><path d=\"M34 70 Q50 82 66 70 L62 70 L58 75 L54 70 L50 76 L46 70 L42 75 L38 70Z\" fill=\"#fff\" stroke=\"#0D0E12\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>"],
    ["Pinguim", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag14\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag14)\"/><ellipse cx=\"50\" cy=\"58\" rx=\"28\" ry=\"32\" fill=\"#1c2540\"/><ellipse cx=\"50\" cy=\"66\" rx=\"19\" ry=\"23\" fill=\"#fff\"/><circle cx=\"41\" cy=\"46\" r=\"4.6\" fill=\"#fff\"/><circle cx=\"59\" cy=\"46\" r=\"4.6\" fill=\"#fff\"/><circle cx=\"41.5\" cy=\"46.5\" r=\"2.4\" fill=\"#0D0E12\"/><circle cx=\"58.5\" cy=\"46.5\" r=\"2.4\" fill=\"#0D0E12\"/><path d=\"M44 54 L56 54 L50 62Z\" fill=\"#ffb454\"/><ellipse cx=\"38\" cy=\"92\" rx=\"9\" ry=\"4\" fill=\"#ffb454\"/><ellipse cx=\"62\" cy=\"92\" rx=\"9\" ry=\"4\" fill=\"#ffb454\"/></svg>"],
    ["Ninja", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag15\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3A2420\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag15)\"/><circle cx=\"50\" cy=\"52\" r=\"30\" fill=\"#1c2540\"/><rect x=\"22\" y=\"42\" width=\"56\" height=\"16\" rx=\"6\" fill=\"#ffd9b0\"/><circle cx=\"39\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"61\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"40\" cy=\"49\" r=\"1.2\" fill=\"#fff\"/><circle cx=\"62\" cy=\"49\" r=\"1.2\" fill=\"#fff\"/><rect x=\"20\" y=\"34\" width=\"60\" height=\"7\" fill=\"#ff7a8a\"/><path d=\"M78 36 L92 30 L90 44Z\" fill=\"#ff7a8a\"/></svg>"],
    ["Le\u00e3o", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag16\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf5c\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag16)\"/><circle cx=\"50\" cy=\"54\" r=\"36\" fill=\"#c9792a\"/><circle cx=\"50\" cy=\"54\" r=\"26\" fill=\"#f2b45a\"/><circle cx=\"33\" cy=\"34\" r=\"6\" fill=\"#f2b45a\"/><circle cx=\"67\" cy=\"34\" r=\"6\" fill=\"#f2b45a\"/><circle cx=\"41\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"50\" r=\"3.6\" fill=\"#0D0E12\"/><path d=\"M45 58 L55 58 L50 64Z\" fill=\"#8a4a1a\"/><path d=\"M50 64 Q45 70 41 67 M50 64 Q55 70 59 67\" stroke=\"#0D0E12\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Estrela", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag17\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf5c\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag17)\"/><path d=\"M50 12 L60 38 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 38Z\" fill=\"#eef1f8\"/><circle cx=\"43\" cy=\"52\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"57\" cy=\"52\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M44 60 Q50 65 56 60\" stroke=\"#0D0E12\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Samurai", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag17\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3A2420\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag17)\"/><path d=\"M30 78 L34 100 L66 100 L70 78Z\" fill=\"#171922\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M24 46 Q50 14 76 46 L70 44 Q50 28 30 44Z\" fill=\"#0D0E12\"/><circle cx=\"50\" cy=\"26\" r=\"7\" fill=\"#0D0E12\"/><rect x=\"26\" y=\"40\" width=\"48\" height=\"6\" fill=\"#e0405a\"/><path d=\"M43 64 Q50 69 57 64\" stroke=\"#0D0E12\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Vampiro", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag18\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#e0405a\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag18)\"/><path d=\"M14 100 L24 66 L76 66 L86 100Z\" fill=\"#171922\"/><path d=\"M22 100 L30 66 L50 80 L70 66 L78 100Z\" fill=\"#e0405a\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#e9e4f2\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M28 46 Q32 24 50 28 Q68 24 72 46 Q60 36 50 40 Q40 36 28 46Z\" fill=\"#0D0E12\"/><path d=\"M43 64 Q50 69 57 64\" stroke=\"#0D0E12\" stroke-width=\"2\" fill=\"none\"/><path d=\"M45 65 L47 71 L49 66Z M51 66 L53 71 L55 65Z\" fill=\"#fff\"/></svg>"],
    ["Detetive", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag19\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb454\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag19)\"/><path d=\"M26 100 L32 76 L68 76 L74 100Z\" fill=\"#6b4a2f\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><ellipse cx=\"50\" cy=\"38\" rx=\"32\" ry=\"6\" fill=\"#6b4a2f\"/><path d=\"M32 38 Q34 16 50 16 Q66 16 68 38Z\" fill=\"#8a5a34\"/><rect x=\"32\" y=\"33\" width=\"36\" height=\"5\" fill=\"#2b1d12\"/><circle cx=\"59\" cy=\"54\" r=\"7\" fill=\"none\" stroke=\"#2ee6a6\" stroke-width=\"2.4\"/><path d=\"M64 59 L72 68\" stroke=\"#2ee6a6\" stroke-width=\"2.4\"/><path d=\"M43 64 Q50 69 57 64\" stroke=\"#0D0E12\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Cowboy", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag20\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf5c\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag20)\"/><path d=\"M26 100 L32 76 L68 76 L74 100Z\" fill=\"#2ee6a6\"/><path d=\"M42 76 L50 86 L58 76Z\" fill=\"#e0405a\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M14 40 Q30 48 50 44 Q70 48 86 40 Q76 36 70 36 Q68 14 50 14 Q32 14 30 36 Q24 36 14 40Z\" fill=\"#8a5a34\"/><rect x=\"31\" y=\"31\" width=\"38\" height=\"5\" fill=\"#2b1d12\"/><path d=\"M43 64 Q50 69 57 64\" stroke=\"#0D0E12\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"],
    ["Caveira", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag21\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag21)\"/><path d=\"M26 20 Q50 4 74 20 Q80 50 70 64 L70 76 L30 76 L30 64 Q20 50 26 20Z\" fill=\"#f2efff\"/><ellipse cx=\"38\" cy=\"46\" rx=\"9\" ry=\"10\" fill=\"#0D0E12\"/><ellipse cx=\"62\" cy=\"46\" rx=\"9\" ry=\"10\" fill=\"#0D0E12\"/><circle cx=\"38\" cy=\"46\" r=\"3\" fill=\"#2ee6a6\"/><circle cx=\"62\" cy=\"46\" r=\"3\" fill=\"#2ee6a6\"/><path d=\"M50 56 L46 64 L54 64Z\" fill=\"#0D0E12\"/><path d=\"M36 70 L36 76 M43 70 L43 76 M50 70 L50 76 M57 70 L57 76 M64 70 L64 76\" stroke=\"#0D0E12\" stroke-width=\"2\"/></svg>"],
    ["Hacker", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag22\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag22)\"/><path d=\"M16 100 Q20 62 50 58 Q80 62 84 100Z\" fill=\"#171922\"/><path d=\"M26 56 Q26 18 50 18 Q74 18 74 56 Q74 76 50 78 Q26 76 26 56Z\" fill=\"#1c2540\"/><ellipse cx=\"50\" cy=\"52\" rx=\"19\" ry=\"15\" fill=\"#0D0E12\"/><rect x=\"34\" y=\"46\" width=\"12\" height=\"5\" rx=\"2.5\" fill=\"#2ee6a6\"/><rect x=\"54\" y=\"46\" width=\"12\" height=\"5\" rx=\"2.5\" fill=\"#2ee6a6\"/><path d=\"M40 60 H60\" stroke=\"#2ee6a6\" stroke-width=\"2\" stroke-dasharray=\"3 3\"/></svg>"],
    ["Mago", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag23\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag23)\"/><path d=\"M26 100 L32 76 L68 76 L74 100Z\" fill=\"#22263A\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M50 4 L74 42 L26 42Z\" fill=\"#FF6B4A\"/><ellipse cx=\"50\" cy=\"42\" rx=\"32\" ry=\"5\" fill=\"#FF8A70\"/><circle cx=\"50\" cy=\"24\" r=\"3\" fill=\"#ffcf5c\"/><path d=\"M34 62 Q50 92 66 62 Q50 72 34 62Z\" fill=\"#eef1f8\"/></svg>"],
    ["Pirata", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag24\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#e0405a\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag24)\"/><path d=\"M26 100 L32 76 L68 76 L74 100Z\" fill=\"#171922\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M22 40 Q50 8 78 40Q50 34 22 40Z\" fill=\"#0D0E12\"/><circle cx=\"50\" cy=\"28\" r=\"4\" fill=\"#f2efff\"/><rect x=\"34\" y=\"47\" width=\"14\" height=\"12\" rx=\"5\" fill=\"#0D0E12\"/><path d=\"M26 44 L74 60\" stroke=\"#0D0E12\" stroke-width=\"2\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M43 66 Q50 71 57 66\" stroke=\"#0D0E12\" stroke-width=\"2.4\" fill=\"none\"/></svg>"],
    ["Viking", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag25\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag25)\"/><path d=\"M24 100 L30 76 L70 76 L76 100Z\" fill=\"#8a5a34\"/><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"#f1c9a0\"/><circle cx=\"41\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><circle cx=\"59\" cy=\"54\" r=\"2.6\" fill=\"#0D0E12\"/><path d=\"M24 46 Q24 14 50 14 Q76 14 76 46Z\" fill=\"#9aa3b8\"/><path d=\"M24 34 Q10 30 8 14 Q22 18 28 30Z M76 34 Q90 30 92 14 Q78 18 72 30Z\" fill=\"#f2efff\"/><path d=\"M32 62 Q50 92 68 62 Q50 70 32 62Z\" fill=\"#c9792a\"/></svg>"],
    ["Cavaleiro", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag26\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF8A70\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag26)\"/><path d=\"M22 100 L28 76 L72 76 L78 100Z\" fill=\"#9aa3b8\"/><path d=\"M26 50 Q26 16 50 16 Q74 16 74 50 L74 74 Q50 82 26 74Z\" fill=\"#cfd5e6\"/><rect x=\"32\" y=\"42\" width=\"36\" height=\"8\" rx=\"3\" fill=\"#0D0E12\"/><path d=\"M50 16 V42\" stroke=\"#FF6B4A\" stroke-width=\"4\"/><path d=\"M50 4 Q60 12 50 18 Q40 12 50 4Z\" fill=\"#e0405a\"/></svg>"],
    ["Lobo", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag27\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9aa3b8\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag27)\"/><path d=\"M20 52 L18 14 L42 30Z M80 52 L82 14 L58 30Z\" fill=\"#6f7a92\"/><path d=\"M20 50 Q20 22 50 22 Q80 22 80 50 Q80 80 56 86 L50 92 L44 86 Q20 80 20 50Z\" fill=\"#9aa3b8\"/><path d=\"M34 62 Q50 50 66 62 Q60 86 50 90 Q40 86 34 62Z\" fill=\"#eef1f8\"/><ellipse cx=\"50\" cy=\"72\" rx=\"6\" ry=\"4\" fill=\"#0D0E12\"/><path d=\"M33 46 L45 50 M67 46 L55 50\" stroke=\"#0D0E12\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"50\" r=\"2.4\" fill=\"#ffcf5c\"/><circle cx=\"60\" cy=\"50\" r=\"2.4\" fill=\"#ffcf5c\"/></svg>"],
    ["Rob\u00f4 visor", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag28\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#2ee6a6\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag28)\"/><rect x=\"22\" y=\"24\" width=\"56\" height=\"52\" rx=\"14\" fill=\"#1c2540\"/><rect x=\"28\" y=\"40\" width=\"44\" height=\"14\" rx=\"7\" fill=\"#0D0E12\"/><rect x=\"32\" y=\"45\" width=\"36\" height=\"4\" rx=\"2\" fill=\"#2ee6a6\"/><rect x=\"40\" y=\"62\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#FF6B4A\"/><rect x=\"12\" y=\"40\" width=\"8\" height=\"18\" rx=\"3\" fill=\"#9aa3b8\"/><rect x=\"80\" y=\"40\" width=\"8\" height=\"18\" rx=\"3\" fill=\"#9aa3b8\"/></svg>"],
    ["Claquete", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag29\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf5c\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag29)\"/><rect x=\"20\" y=\"42\" width=\"60\" height=\"40\" rx=\"4\" fill=\"#171922\"/><path d=\"M18 22 L82 12 L84 32 L20 42Z\" fill=\"#eef1f8\"/><path d=\"M30 20 L38 30 M46 18 L54 28 M62 16 L70 26\" stroke=\"#0D0E12\" stroke-width=\"6\"/><path d=\"M30 56 H70 M30 66 H58\" stroke=\"#FF6B4A\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>"],
    ["Pipoca", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag30\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#e0405a\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag30)\"/><circle cx=\"34\" cy=\"34\" r=\"12\" fill=\"#fff6d6\"/><circle cx=\"52\" cy=\"28\" r=\"13\" fill=\"#fff0b8\"/><circle cx=\"68\" cy=\"36\" r=\"11\" fill=\"#fff6d6\"/><circle cx=\"46\" cy=\"42\" r=\"11\" fill=\"#fff0b8\"/><path d=\"M26 46 L74 46 L68 88 L32 88Z\" fill=\"#eef1f8\"/><path d=\"M38 46 L40 88 M50 46 V88 M62 46 L60 88\" stroke=\"#e0405a\" stroke-width=\"7\"/></svg>"],
    ["\u00d3culos 3D", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag31\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag31)\"/><rect x=\"12\" y=\"38\" width=\"76\" height=\"26\" rx=\"10\" fill=\"#eef1f8\"/><rect x=\"18\" y=\"43\" width=\"29\" height=\"16\" rx=\"6\" fill=\"#ff4d6d\"/><rect x=\"53\" y=\"43\" width=\"29\" height=\"16\" rx=\"6\" fill=\"#2ee6ff\"/><path d=\"M12 48 L4 44 M88 48 L96 44\" stroke=\"#eef1f8\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg>"],
    ["Headphone", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag32\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag32)\"/><path d=\"M22 60 Q20 20 50 20 Q80 20 78 60\" fill=\"none\" stroke=\"#eef1f8\" stroke-width=\"7\" stroke-linecap=\"round\"/><rect x=\"14\" y=\"54\" width=\"18\" height=\"28\" rx=\"8\" fill=\"#2ee6a6\"/><rect x=\"68\" y=\"54\" width=\"18\" height=\"28\" rx=\"8\" fill=\"#2ee6a6\"/><path d=\"M42 60 V74 M50 52 V82 M58 62 V72\" stroke=\"#FF8A70\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg>"],
    ["Controle", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag33\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag33)\"/><path d=\"M18 46 Q18 32 34 32 H66 Q82 32 82 46 Q86 70 74 74 Q66 76 62 66 H38 Q34 76 26 74 Q14 70 18 46Z\" fill=\"#1c2540\"/><path d=\"M30 44 V58 M23 51 H37\" stroke=\"#eef1f8\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"64\" cy=\"46\" r=\"4\" fill=\"#e0405a\"/><circle cx=\"73\" cy=\"53\" r=\"4\" fill=\"#ffcf5c\"/><circle cx=\"64\" cy=\"58\" r=\"4\" fill=\"#2ee6a6\"/><circle cx=\"55\" cy=\"51\" r=\"4\" fill=\"#FF6B4A\"/></svg>"],
    ["C\u00e2mera", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag34\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3A2420\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag34)\"/><rect x=\"16\" y=\"34\" width=\"68\" height=\"42\" rx=\"8\" fill=\"#1c2540\"/><path d=\"M34 34 L40 24 H60 L66 34Z\" fill=\"#1c2540\"/><circle cx=\"50\" cy=\"55\" r=\"15\" fill=\"#0D0E12\"/><circle cx=\"50\" cy=\"55\" r=\"9\" fill=\"#FF6B4A\"/><circle cx=\"46\" cy=\"51\" r=\"3\" fill=\"#eef1f8\"/><circle cx=\"74\" cy=\"42\" r=\"3\" fill=\"#2ee6a6\"/></svg>"],
    ["Lua", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag35\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#22263A\"/><stop offset=\"1\" stop-color=\"#0D0E12\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag35)\"/><circle cx=\"20\" cy=\"24\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"82\" cy=\"20\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"76\" cy=\"78\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"24\" cy=\"76\" r=\"1.6\" fill=\"#fff\"/><path d=\"M62 16 A36 36 0 1 0 84 62 A30 30 0 1 1 62 16Z\" fill=\"#ffe9a8\"/></svg>"],
    ["Raio", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag36\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffcf5c\"/><stop offset=\"1\" stop-color=\"#e0405a\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag36)\"/><path d=\"M56 8 L24 54 H46 L38 92 L78 40 H54Z\" fill=\"#171922\"/></svg>"],
    ["Coroa", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag37\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B4A\"/><stop offset=\"1\" stop-color=\"#171922\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag37)\"/><path d=\"M18 36 L34 54 L50 28 L66 54 L82 36 L76 74 H24Z\" fill=\"#ffcf5c\"/><rect x=\"24\" y=\"74\" width=\"52\" height=\"8\" rx=\"2\" fill=\"#e0a73c\"/><circle cx=\"50\" cy=\"26\" r=\"4\" fill=\"#e0405a\"/><circle cx=\"18\" cy=\"34\" r=\"4\" fill=\"#2ee6a6\"/><circle cx=\"82\" cy=\"34\" r=\"4\" fill=\"#2ee6a6\"/></svg>"],
    ["Chama", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag38\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#e0405a\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag38)\"/><path d=\"M50 8 Q54 30 70 44 Q84 58 76 74 Q68 90 50 90 Q32 90 24 74 Q18 58 34 44 Q40 54 46 52 Q44 30 50 8Z\" fill=\"#ff8a3d\"/><path d=\"M50 40 Q54 54 62 62 Q68 72 60 80 Q54 86 50 86 Q40 84 38 74 Q36 62 50 40Z\" fill=\"#ffcf5c\"/></svg>"],
    ["Diamante", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag39\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2ee6a6\"/><stop offset=\"1\" stop-color=\"#22263A\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag39)\"/><path d=\"M26 36 L38 20 H62 L74 36 L50 82Z\" fill=\"#cfeeff\"/><path d=\"M26 36 H74 M38 20 L44 36 L50 82 L56 36 L62 20\" stroke=\"#FF6B4A\" stroke-width=\"2.4\" fill=\"none\"/></svg>"],
    ["F\u00eanix", "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"ag40\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb454\"/><stop offset=\"1\" stop-color=\"#3A2420\"/></linearGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#ag40)\"/><path d=\"M50 14 L58 36 L78 24 L68 48 L90 52 L66 62 L74 88 L50 74 L26 88 L34 62 L10 52 L32 48 L22 24 L42 36Z\" fill=\"#ff8a3d\"/><circle cx=\"50\" cy=\"52\" r=\"12\" fill=\"#ffcf5c\"/><circle cx=\"46\" cy=\"50\" r=\"2.4\" fill=\"#0D0E12\"/><circle cx=\"54\" cy=\"50\" r=\"2.4\" fill=\"#0D0E12\"/></svg>"]
  ];
  function avatarAtual() {
    try {
      return localStorage.getItem("drekz2_av") || "";
    } catch (e) {
      return "";
    }
  }
  function avatarHtml(av) {
    av = av || "";
    const m = /^p(\d{1,2})$/.exec(av);
    if (m && AVATARES[+m[1] - 1]) return AVATARES[+m[1] - 1][1];
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(av)) return '<img alt="" src="' + av + '" style="width:100%;height:100%;object-fit:cover">';
    return "";
  }
  function avatarFill(el, av, letra) {
    const s = avatarHtml(av);
    el.classList.toggle("tem-av", !!s);
    if (s) el.innerHTML = s;
    else el.textContent = (letra || "?")[0].toUpperCase();
  }

  // src/perfis.js
  var PF_MAX = 5;
  var NIVEIS = [["L", "Livre"], ["16", "At\u00e9 16 anos"], ["14", "At\u00e9 14 anos"], ["12", "At\u00e9 12 anos"], ["K", "Infantil"]];
  var NIVEL_DICA = {
    L: "Mostra tudo.",
    "16": "Esconde conte\u00fado adulto.",
    "14": "Esconde adulto e terror.",
    "12": "Esconde adulto, terror, crime, suspense e guerra. Sem canais adultos.",
    K: "S\u00f3 desenhos, fam\u00edlia e infantil. Ao vivo s\u00f3 com canais infantis."
  };
  var nivelNome = (r) => (NIVEIS.find((x) => x[0] === r) || NIVEIS[0])[1];
  var pfLer = () => {
    try {
      const o = JSON.parse(localStorage.getItem(P + "perfis") || "null");
      if (o && Array.isArray(o.lista) && o.lista.length) return o;
    } catch (e) {
    }
    return { lista: [{ id: "1", n: "", av: "", r: "L", l: 0 }], pin: "", t: 0 };
  };
  var pfPendente = null;
  function pfEnvia() {
    if (!conta().token) return;
    clearTimeout(pfPendente);
    pfPendente = setTimeout(() => {
      api("/perfis", { token: conta().token, pf: pfLer() }).catch(() => {
      });
    }, 700);
  }
  function pfSalvar(o) {
    o.t = Date.now();
    setTimeout(() => window.__pfbRefresh && window.__pfbRefresh(), 0);
    try {
      localStorage.setItem(P + "perfis", JSON.stringify(o));
    } catch (e) {
    }
    pfEnvia();
  }
  function pfMescla(pf) {
    if (!pf || !Array.isArray(pf.lista) || !pf.lista.length) return false;
    const l = pfLer();
    if ((pf.t || 0) <= (l.t || 0)) return false;
    try {
      localStorage.setItem(P + "perfis", JSON.stringify(pf));
      if (!pf.lista.some((x) => x.id === perfilId())) localStorage.setItem(P + "pid", "1");
    } catch (e) {
    }
    if (window.__pkRefresh) window.__pkRefresh();
    return true;
  }
  var perfilAtual = () => {
    const o = pfLer();
    return o.lista.find((x) => x.id === perfilId()) || o.lista[0];
  };
  var perfilNomeDe = (p) => p.n || (p.id === "1" ? conta().u || "Perfil 1" : "Perfil " + p.id);
  var perfilNome = () => perfilNomeDe(perfilAtual());
  var avatarDe = (p) => p.id === "1" ? avatarAtual() : p.av || "";
  var avatarPerfil = () => avatarDe(perfilAtual());
  function pinHash(s) {
    let a = 5381, b = 52711;
    const t = "drekz|" + s;
    for (let i = 0; i < t.length; i++) {
      const c = t.charCodeAt(i);
      a = (a << 5) + a + c >>> 0;
      b = (b << 5 ^ b ^ c) >>> 0;
    }
    return a.toString(16) + b.toString(16);
  }
  var temPin = () => !!pfLer().pin;
  var pinOk = (s) => pfLer().pin === pinHash(s);
  var pkMarca = () => {
    try {
      sessionStorage.setItem(P + "pk", "1");
    } catch (e) {
    }
  };
  var pkJa = () => {
    try {
      return sessionStorage.getItem(P + "pk") === "1";
    } catch (e) {
      return false;
    }
  };
  function trocaPerfil(id) {
    pkMarca();
    if (id === perfilId()) return false;
    try {
      localStorage.setItem(P + "pid", id);
    } catch (e) {
    }
    setTimeout(() => location.reload(), 80);
    return true;
  }
  function apagaDadosPerfil(id) {
    try {
      ["prog", "favs", "favt", "marc", "ap", "blq"].forEach((k) => localStorage.removeItem(P + "p" + id + "_" + k));
    } catch (e) {
    }
  }
  function pfTeclaTexto(inp) {
    let up = true;
    const kb = h("div", { class: "kb pk-kb" });
    const teclas = "1234567890qwertyuiopasdfghjklzxcvbnm".split("").concat(["Aa", "-", "\u2423", "\u232b"]);
    const desenha = () => {
      kb.innerHTML = "";
      teclas.forEach((t) => kb.append(h("div", { class: "k f", onclick: () => {
        if (t === "\u232b") inp.value = inp.value.slice(0, -1);
        else if (t === "Aa") {
          up = !up;
          desenha();
          return;
        } else if (inp.value.length < 16) {
          inp.value += t === "\u2423" ? " " : up ? t.toUpperCase() : t;
          if (up) {
            up = false;
            desenha();
          }
        }
      } }, t === "Aa" || t === "\u232b" || t === "\u2423" ? t : up ? t.toUpperCase() : t)));
    };
    desenha();
    return kb;
  }
  function abrePerfis(opt) {
    opt = opt || {};
    if (document.getElementById("pk")) return;
    const raiz2 = document.getElementById("app") || document.body;
    const el2 = h("div", { id: "pk", class: "pk" });
    raiz2.append(el2);
    const escopoAntes = scopeFn;
    setScope(() => el2);
    let modo = "lista", ger = false;
    const off2 = onBack(() => {
      if (modo !== "lista" || ger) {
        ger = false;
        lista();
        return;
      }
      if (opt.fechavel !== false) fecha();
    });
    function fecha() {
      off2();
      el2.remove();
      window.__pkRefresh = null;
      setScope(escopoAntes);
    }
    const msg = h("div", { class: "pk-msg" });
    const focoGarante = (m) => {
      [30, 250, 900, 2200].forEach((ms) => setTimeout(() => {
        if (!m.isConnected) return;
        const c = document.querySelector(".f.on");
        if (!c || !m.contains(c)) focusFirst(m);
      }, ms));
    };
    const foco2 = () => focoGarante(el2);
    function avatarEl(p, cls, edita) {
      const a = h("div", { class: "pk-av " + (cls || "") });
      avatarFill(a, avatarDe(p), perfilNomeDe(p));
      if (edita) a.append(h("i", { class: "ct-ed" }, "\u270e"));
      return a;
    }
    function entra(p) {
      const ir = () => {
        pkMarca();
        if (p.id === perfilId()) {
          fecha();
          if (opt.aoEscolher) opt.aoEscolher();
          return;
        }
        trocaPerfil(p.id);
      };
      const atual = perfilAtual();
      if (temPin() && p.id !== perfilId() && (atual.r === "K" || atual.r === "12")) pinPede("PIN para sair de " + perfilNomeDe(atual), ir);
      else if (p.l && temPin()) pinPede("PIN para entrar em " + perfilNomeDe(p), ir);
      else ir();
    }
    function pinPede(titulo, ok, cancela) {
      modo = "pin";
      let d = "";
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" });
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      const tecla = (t) => {
        if (t === "\u232b") d = d.slice(0, -1);
        else if (t === "\u2039") {
          (cancela || lista)();
          return;
        } else if (d.length < 4) d += t;
        pinta();
        if (d.length === 4) {
          if (pinOk(d)) ok();
          else {
            info.textContent = "PIN incorreto.";
            d = "";
            setTimeout(pinta, 250);
          }
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((t) => h("div", { class: "k f", onclick: () => tecla(t) }, t)));
      const esq = conta().token ? h("div", { class: "pk-link f", onclick: () => esqueciPin(() => pinPede(titulo, ok, cancela)) }, "Esqueci o PIN") : null;
      el2.append(h("div", { class: "pk-w pk-sm" }, h("div", { class: "pk-t" }, titulo), pts, info, grade, esq));
      pinta();
      foco2();
    }
    function esqueciPin(volta) {
      modo = "pin";
      let d = "", enviado = false;
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" }, "Enviando c\u00f3digo para o e-mail da conta...");
      const t = h("div", { class: "pk-t" }, "C\u00f3digo do e-mail");
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 6; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      api("/pin/pedir", { token: conta().token }).then(() => {
        enviado = true;
        info.textContent = "Digite o c\u00f3digo de 6 d\u00edgitos enviado ao seu e-mail.";
      }).catch((e) => {
        info.textContent = (e && e.message) || "N\u00e3o consegui enviar o c\u00f3digo.";
      });
      const tecla = (k) => {
        if (k === "\u232b") d = d.slice(0, -1);
        else if (k === "\u2039") {
          volta();
          return;
        } else if (enviado && d.length < 6) d += k;
        pinta();
        if (d.length === 6) {
          api("/pin/validar", { token: conta().token, c: d }).then(() => {
            const o = pfLer();
            o.pin = "";
            pfSalvar(o);
            pfEnvia();
            toast("PIN removido. Crie um novo quando quiser.");
            lista();
          }).catch((e) => {
            info.textContent = (e && e.message) || "C\u00f3digo incorreto.";
            d = "";
            pinta();
          });
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((k) => h("div", { class: "k f", onclick: () => tecla(k) }, k === "\u2039" ? "\u2190" : k)));
      el2.append(h("div", { class: "pk-w pk-sm" }, t, pts, info, grade));
      pinta();
      foco2();
    }
    function pinNovo(depois) {
      modo = "pinnovo";
      let d = "", p1 = "";
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" });
      const t = h("div", { class: "pk-t" }, "Crie um PIN de 4 d\u00edgitos");
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      const tecla = (k) => {
        if (k === "\u232b") d = d.slice(0, -1);
        else if (k === "\u2039") {
          depois(false);
          return;
        } else if (d.length < 4) d += k;
        pinta();
        if (d.length === 4) {
          if (!p1) {
            p1 = d;
            d = "";
            t.textContent = "Repita o PIN";
            setTimeout(pinta, 200);
          } else if (p1 === d) {
            const o = pfLer();
            o.pin = pinHash(d);
            pfSalvar(o);
            toast("PIN salvo.");
            depois(true);
          } else {
            info.textContent = "Os PINs n\u00e3o s\u00e3o iguais. Comece de novo.";
            p1 = "";
            d = "";
            t.textContent = "Crie um PIN de 4 d\u00edgitos";
            setTimeout(pinta, 200);
          }
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((k) => h("div", { class: "k f", onclick: () => tecla(k) }, k)));
      el2.append(h("div", { class: "pk-w pk-sm" }, t, h("div", { class: "pk-s" }, "Pede o PIN para editar perfis e entrar nos que voc\u00ea trancar."), pts, info, grade));
      pinta();
      foco2();
    }
    function editar(p, est0) {
      modo = "editar";
      const novo = !p;
      const est = est0 || (p ? { id: p.id, n: p.n, av: p.id === "1" ? avatarAtual() : p.av, r: p.r, l: p.l ? 1 : 0 } : { id: "", n: "", av: "p" + (1 + Math.floor(Math.random() * 41)), r: "L", l: 0 });
      el2.innerHTML = "";
      const prev = h("div", { class: "pk-av pk-big f", onclick: () => escolheAv() });
      const pinta = () => {
        avatarFill(prev, est.av, est.n || (est.id === "1" ? conta().u : "?"));
        prev.append(h("i", { class: "ct-ed" }, "\u270e"));
      };
      const inp = h("input", { class: "f pk-in", type: "text", maxlength: "16", placeholder: "Nome do perfil", autocomplete: "off", value: "" });
      inp.value = est.n || "";
      inp.addEventListener("input", () => {
        est.n = inp.value;
        pinta();
      });
      const chips = h("div", { class: "pk-ch" });
      const dica = h("div", { class: "pk-s" });
      const trava = h("div", { class: "pk-ln f", onclick: () => {
        est.l = est.l ? 0 : 1;
        pintaCh();
      } });
      const pintaCh = () => {
        chips.innerHTML = "";
        NIVEIS.forEach(([k, nm]) => chips.append(h("div", { class: "pk-c1 f" + (est.r === k ? " on2" : ""), onclick: () => {
          est.r = k;
          pintaCh();
        } }, nm)));
        dica.textContent = NIVEL_DICA[est.r] || "";
        trava.innerHTML = "";
        trava.append(h("span", null, "Pedir PIN para entrar neste perfil"), h("i", { class: "pk-sw" + (est.l ? " on" : "") }));
      };
      pintaCh();
      pinta();
      const salvar = () => {
        const nome = inp.value.trim().slice(0, 16);
        if (!nome && est.id !== "1") {
          msg.textContent = "Escolha um nome para o perfil.";
          return;
        }
        const o = pfLer();
        const e = { id: est.id, n: nome, av: est.id === "1" ? "" : est.av, r: est.r, l: est.l ? 1 : 0 };
        if (novo) {
          const livre = ["2", "3", "4", "5"].find((i) => !o.lista.some((x) => x.id === i));
          if (!livre) return;
          e.id = livre;
          o.lista.push(e);
        } else {
          o.lista = o.lista.map((x) => x.id === e.id ? e : x);
        }
        pfSalvar(o);
        if (e.id === "1" && est.av !== avatarAtual()) {
          try {
            localStorage.setItem("drekz2_av", est.av);
            localStorage.setItem("drekz2_avh", "");
          } catch (x) {
          }
          if (conta().token) api("/avatar", { token: conta().token, a: est.av }).catch(() => {
          });
        }
        const fim = () => {
          ger = true;
          lista();
        };
        if (e.r !== "L" && !temPin()) pinNovo(() => fim());
        else fim();
      };
      const exclui = () => {
        modo = "excluir";
        el2.innerHTML = "";
        el2.append(h(
          "div",
          { class: "pk-w pk-sm" },
          h("div", { class: "pk-t" }, "Excluir " + perfilNomeDe(p) + "?"),
          h("div", { class: "pk-s" }, "O hist\u00f3rico e os favoritos deste perfil ser\u00e3o apagados."),
          h("div", { class: "pk-ac" }, h("div", { class: "btn f ct-red", onclick: () => {
            const o = pfLer();
            o.lista = o.lista.filter((x) => x.id !== p.id);
            pfSalvar(o);
            apagaDadosPerfil(p.id);
            if (p.id === perfilId()) {
              trocaPerfil("1");
              return;
            }
            ger = true;
            lista();
          } }, "Excluir"), h("div", { class: "btn f", onclick: () => editar(p) }, "Cancelar"))
        ));
        foco2();
      };
      const escolheAv = () => {
        modo = "av";
        el2.innerHTML = "";
        const gr = h("div", { class: "av-g pk-avg" });
        const pintaGr = () => {
          gr.innerHTML = "";
          AVATARES.forEach((a, i) => {
            const id = "p" + (i + 1);
            const e = h("div", { class: "av-o f" + (est.av === id ? " cur" : ""), title: a[0], onclick: () => {
              est.av = id;
              editar2();
            } });
            e.innerHTML = a[1];
            gr.append(e);
          });
        };
        pintaGr();
        el2.append(h("div", { class: "pk-w" }, h("div", { class: "pk-t" }, "Escolha o avatar"), gr, h("div", { class: "pk-ac" }, h("div", { class: "btn f", onclick: () => {
          est.av = "";
          editar2();
        } }, "Usar a inicial"), h("div", { class: "btn f", onclick: () => editar2() }, "Voltar"))));
        foco2();
        setTimeout(() => {
          const c = el2.querySelector(".av-o.cur");
          c && focus(c);
        }, 60);
      };
      const editar2 = () => {
        est.n = inp.value;
        editar(p, est);
      };
      const TVk = !window.DrekzMob;
      el2.append(h(
        "div",
        { class: "pk-w" },
        h("div", { class: "pk-t" }, novo ? "Novo perfil" : "Editar perfil"),
        h("div", { class: "pk-ed" }, prev, h("div", { class: "pk-fl" }, inp, TVk ? pfTeclaTexto(inp) : null)),
        h("div", { class: "pk-s pk-l" }, "Classifica\u00e7\u00e3o et\u00e1ria"),
        chips,
        dica,
        trava,
        msg,
        h("div", { class: "pk-ac" }, h("div", { class: "btn f pri", onclick: salvar }, "Salvar"), h("div", { class: "btn f", onclick: () => {
          ger = true;
          lista();
        } }, "Cancelar"), !novo && est.id !== "1" ? h("div", { class: "btn f ct-red", onclick: exclui }, "Excluir perfil") : null)
      ));
      foco2();
      if (!window.DrekzMob) setTimeout(() => {
        const e = el2.querySelector(".pk-c1.on2") || el2.querySelector(".f");
        e && focus(e);
      }, 60);
    }
    function pinGer() {
      modo = "pinger";
      el2.innerHTML = "";
      const tem = temPin();
      el2.append(h(
        "div",
        { class: "pk-w pk-sm" },
        h("div", { class: "pk-t" }, "PIN dos perfis"),
        h("div", { class: "pk-s" }, tem ? "O PIN est\u00e1 ligado. Ele protege a edi\u00e7\u00e3o dos perfis, Conta e Minhas listas nos perfis restritos." : "Sem PIN, qualquer pessoa pode editar os perfis."),
        h(
          "div",
          { class: "pk-ac" },
          h("div", { class: "btn f pri", onclick: () => pinNovo(() => {
            ger = true;
            lista();
          }) }, tem ? "Alterar PIN" : "Criar PIN"),
          tem ? h("div", { class: "btn f ct-red", onclick: () => {
            const o = pfLer();
            if (o.lista.some((x) => x.r !== "L")) {
              msg.textContent = "Perfis restritos precisam do PIN. Deixe todos como Livre para remov\u00ea-lo.";
              pinGer();
              return;
            }
            o.pin = "";
            o.lista.forEach((x) => x.l = 0);
            pfSalvar(o);
            toast("PIN removido.");
            ger = true;
            lista();
          } }, "Remover PIN") : null,
          h("div", { class: "btn f", onclick: () => {
            ger = true;
            lista();
          } }, "Voltar")
        ),
        msg
      ));
      foco2();
    }
    function lista() {
      modo = "lista";
      msg.textContent = "";
      el2.innerHTML = "";
      const o = pfLer();
      const grid = h("div", { class: "pk-g" });
      o.lista.forEach((p) => {
        const sub = p.r === "L" ? "" : nivelNome(p.r);
        grid.append(h("div", { class: "pk-cd f" + (p.id === perfilId() ? " at" : ""), onclick: () => ger ? editar(p) : entra(p) }, avatarEl(p, "", ger), h("div", { class: "pk-n" }, perfilNomeDe(p)), h("div", { class: "pk-r" }, (p.l ? "\uD83D\uDD12 " : "") + sub)));
      });
      if (o.lista.length < PF_MAX) {
        const add = () => {
          const ir = () => editar(null);
          if (temPin() && !ger) pinPede("PIN para criar perfil", ir);
          else ir();
        };
        grid.append(h("div", { class: "pk-cd f", onclick: add }, h("div", { class: "pk-av pk-mais" }, "+"), h("div", { class: "pk-n" }, "Adicionar perfil"), h("div", { class: "pk-r" })));
      }
      const ac = h("div", { class: "pk-ac" });
      if (!ger) {
        ac.append(h("div", { class: "btn f", onclick: () => {
          const ir = () => {
            ger = true;
            lista();
          };
          if (temPin()) pinPede("PIN para gerenciar perfis", ir);
          else ir();
        } }, "Gerenciar perfis"));
        if (opt.fechavel !== false) ac.append(h("div", { class: "btn f", onclick: fecha }, "Voltar"));
      } else {
        ac.append(h("div", { class: "btn f", onclick: pinGer }, temPin() ? "PIN: ligado" : "Criar PIN"), h("div", { class: "btn f pri", onclick: () => {
          ger = false;
          lista();
        } }, "Conclu\u00eddo"));
      }
      el2.append(h("div", { class: "pk-w" }, h("div", { class: "pk-t" }, ger ? "Gerenciar perfis" : "Quem est\u00e1 assistindo?"), grid, ac));
      foco2();
      if (!ger) setTimeout(() => {
        const c = el2.querySelector(".pk-cd.at");
        c && focus(c);
      }, 60);
    }
    window.__pkRefresh = () => {
      if (modo === "lista") lista();
    };
    if (opt.soPin) {
      pinPede("PIN do respons\u00e1vel", () => {
        fecha();
        opt.soPin();
      }, fecha);
      return;
    }
    if (opt.direto) {
      const pd = pfLer().lista.find((x) => x.id === opt.direto);
      if (pd) entra(pd);
      else lista();
    } else if (opt.gerenciar) {
      const ir = () => {
        ger = true;
        lista();
      };
      if (temPin()) pinPede("PIN para gerenciar perfis", ir, fecha);
      else ir();
    } else lista();
  }
  function menuPerfil() {
    if (document.getElementById("pkm")) return;
    const raiz2 = document.getElementById("app") || document.body;
    const o = pfLer(), escopoAntes = scopeFn;
    const el2 = h("div", { id: "pkm", class: "pkm" });
    const fecha = () => {
      off2();
      el2.remove();
      setScope(escopoAntes);
    };
    const off2 = onBack(fecha);
    const painel = h("div", { class: "pkm-p" });
    o.lista.forEach((p) => {
      const a = h("div", { class: "pkm-a" });
      avatarFill(a, avatarDe(p), perfilNomeDe(p));
      const atual = p.id === perfilId();
      painel.append(h("div", { class: "pkm-r f" + (atual ? " at" : ""), onclick: () => {
        fecha();
        if (atual) return;
        if (p.l && temPin()) abrePerfis({ fechavel: true, direto: p.id });
        else trocaPerfil(p.id);
      } }, a, h("div", { class: "pkm-t" }, h("b", null, perfilNomeDe(p)), h("small", null, (p.l ? "PIN \u00B7 " : "") + (p.r === "L" ? "Livre" : nivelNome(p.r)))), atual ? h("i", { class: "pkm-ok" }, "\u2713") : null));
    });
    painel.append(h("div", { class: "pkm-s" }));
    const lk = (t, fn) => painel.append(h("div", { class: "pkm-l f", onclick: () => {
      fecha();
      fn();
    } }, t));
    lk("Gerenciar perfis", () => abrePerfis({ fechavel: true, gerenciar: true }));
    lk("Conta", () => go("conta"));
    lk("Ajustes", () => go("ajustes"));
    el2.append(h("div", { class: "pkm-bg", onclick: fecha }), painel);
    raiz2.append(el2);
    setScope(() => painel);
    setTimeout(() => {
      const c = painel.querySelector(".pkm-r.at") || painel.querySelector(".f");
      c && focus(c);
    }, 40);
  }
  function pfbCria() {
    const av = h("span", { class: "pfb-av" });
    const nm = h("span", { class: "pfb-n" });
    const b = h("div", { class: "pfb f", title: "Perfis", onclick: menuPerfil }, av, nm);
    avatarFill(av, avatarPerfil(), perfilNome());
    nm.textContent = perfilNome();
    return b;
  }
  window.__pfbRefresh = () => {
    document.querySelectorAll(".nb-av").forEach((e) => avatarFill(e, avatarPerfil(), perfilNome()));
    document.querySelectorAll(".pfb").forEach((b) => {
      const av = b.querySelector(".pfb-av"), nm = b.querySelector(".pfb-n");
      avatarFill(av, avatarPerfil(), perfilNome());
      nm.textContent = perfilNome();
    });
  };
  function perfilMob(m) {
    const o = pfLer(), atual = perfilId();
    const quem = h("div", { class: "pm-quem" });
    o.lista.forEach((p) => {
      const av = h("span", { class: "pm-av" });
      avatarFill(av, avatarDe(p), p.n);
      quem.append(h("div", { class: "pm-p" + (String(p.id) === String(atual) ? " on" : ""), onclick: () => abrePerfis({ fechavel: true }) }, av, h("small", null, p.n)));
    });
    if (o.lista.length < 5) quem.append(h("div", { class: "pm-p", onclick: () => abrePerfis({ fechavel: true, gerenciar: true }) }, h("span", { class: "pm-av pm-novo", html: sv2('<path d="M12 5v14M5 12h14"/>', 24, 2, "#9aa3b8") }), h("small", null, "Novo")));
    const av0 = h("span", { class: "pm-big" });
    avatarFill(av0, avatarPerfil(), perfilNome());
    const X = XA();
    m.append(
      h("h1", null, "Perfil"),
      h("div", { class: "pm-card" }, av0, h("div", { class: "pm-t" }, h("b", null, perfilNome()), h("small", null, nivelNome(perfilAtual().r))), h("div", { class: "pm-troca", onclick: () => abrePerfis({ fechavel: true }) }, "Trocar")),
      h("div", { class: "as-sec" }, "Quem est\u00e1 assistindo"),
      quem,
      h("div", { style: "height:14px" }),
      h("div", { class: "as-sec" }, "CONTROLE DOS PAIS"),
      cartao(
        linha({ ic: "gente", t: "Perfis e faixa et\u00e1ria", s: "Criar, editar e PIN", nav: 1, fn: () => abrePerfis({ fechavel: true, gerenciar: true }) }),
        linha({ ic: "gente", t: "T\u00edtulos bloqueados", s: Object.keys(bloq.all()).length ? Object.keys(bloq.all()).length + " neste perfil" : "Esconder filmes e s\u00e9ries deste perfil", nav: 1, fn: () => X.go("bloqueados") })
      ),
      h("div", { class: "as-sec" }, "CONTA"),
      cartao(
        linha({ ic: "conta", t: "Conta", s: X.contaEstado ? X.contaEstado() : "", nav: 1, fn: () => X.go("conta") })
      ),
      h("div", { style: "height:10px" }),
      cartao(
        linha({ ic: "engr", t: "Ajustes", s: "Reprodu\u00e7\u00e3o, apar\u00eancia e suporte", nav: 1, fn: () => X.go("ajustes") })
      )
    );
  }
  function montaPerfilBtn() {
    if (window.DrekzMob || document.getElementById("pfb")) return;
    const b = pfbCria();
    b.id = "pfb";
    b.classList.add("pfb-tv");
    const rail2 = document.getElementById("rail");
    if (rail2) rail2.insertBefore(b, rail2.firstChild);
  }
  function pfbNoH1(m, nome) {
    if (!window.DrekzMob || !/^(inicio|tv|filmes|series|ajustes)$/.test(nome)) return;
    let n = 0;
    const t = () => {
      if (document.documentElement.getAttribute("data-tela") !== nome) return;
      const h1 = m.querySelector("h1");
      if (h1) {
        if (!h1.querySelector(".pfb")) {
          h1.classList.add("pf-h1");
          h1.append(pfbCria());
        }
      } else if (n++ < 8) setTimeout(t, 250);
    };
    t();
  }
  function pedePinAcao(fn) {
    if (temPin() && nivelPerfil() !== "L") abrePerfis({ soPin: fn });
    else fn();
  }
  function bloqueadosMob(m) {
    m.append(h("h1", null, "T\u00edtulos bloqueados"));
    const col = h("div", { class: "hist" });
    const pinta = () => {
      col.innerHTML = "";
      const a = bloq.all(), ids = Object.keys(a);
      if (!ids.length) col.append(h("div", { class: "vazio" }, "Nenhum t\u00edtulo bloqueado neste perfil. Para bloquear, abra o filme ou a s\u00e9rie e escolha Bloquear."));
      ids.forEach((id) => col.append(h("div", { class: "hist-r" }, h("div", { class: "hist-i" }, h("div", { class: "hist-t" }, h("b", null, a[id]), h("small", null, id[0] === "s" ? "S\u00e9rie" : "Filme"))), h("div", { class: "btn f", onclick: () => {
        bloq.del(id);
        pinta();
      } }, "Liberar"))));
    };
    pinta();
    m.append(col);
    focusFirst(m);
  }
  function pinNaTela(m, ok) {
    const o = pfLer();
    if (!o.pin || nivelPerfil() === "L") {
      ok();
      return;
    }
    let d = "";
    m.innerHTML = "";
    const pts = h("div", { class: "pk-pts" });
    const info = h("div", { class: "pk-msg" });
    const pinta = () => {
      pts.innerHTML = "";
      for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
    };
    const tecla = (t) => {
      if (t === "\u232b") d = d.slice(0, -1);
      else if (t === "\u2039") {
        voltar();
        return;
      } else if (d.length < 4) d += t;
      pinta();
      if (d.length === 4) {
        if (pinOk(d)) {
          m.innerHTML = "";
          ok();
        } else {
          info.textContent = "PIN incorreto.";
          d = "";
          setTimeout(pinta, 250);
        }
      }
    };
    m.append(h("div", { class: "pk-w pk-sm pk-in2" }, h("div", { class: "pk-t" }, "Digite o PIN"), h("div", { class: "pk-s" }, "Esta \u00e1rea \u00e9 protegida neste perfil."), pts, info, h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((t) => h("div", { class: "k f", onclick: () => tecla(t) }, t)))));
    pinta();
    [30, 250, 900, 2200].forEach((ms) => setTimeout(() => {
      if (!m.isConnected) return;
      const c = document.querySelector(".f.on");
      if (!c || !m.contains(c)) focusFirst(m);
    }, ms));
  }
  function iniciaPerfis() {
    const o = pfLer();
    if (pkJa()) return;
    const tenta = (n) => {
      if (document.getElementById("gate") && n < 300) return setTimeout(() => tenta(n + 1), 1e3);
      abrePerfis({ fechavel: false });
    };
    setTimeout(() => tenta(0), 900);
  }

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

  // src/splash.js
  var D2 = "M123 87H255C350 87 420 150 420 256C420 362 350 425 255 425H123Z M215 185L337 256L215 327Z";
  var CSS = "#d2sp{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:#0D0E12;display:flex;align-items:center;justify-content:center;opacity:1;transition:opacity .45s ease}#d2sp.out{opacity:0}#d2sp .in{position:relative;display:flex;flex-direction:column;align-items:center}#d2sp .rg{position:absolute;left:50%;top:13vmin;width:30vmin;height:30vmin;margin:-15vmin 0 0 -15vmin;border-radius:50%;border:.5vmin solid #FF6B4A;opacity:0;animation:d2r 1.6s ease-out .35s forwards}#d2sp svg{position:relative;width:24vmin;height:24vmin;overflow:visible}#d2sp .ln{fill:none;stroke:#FF6B4A;stroke-width:5;stroke-linejoin:round;stroke-dasharray:2000;stroke-dashoffset:2000;animation:d2d 1s cubic-bezier(.6,0,.2,1) .1s forwards}#d2sp .fl{fill:#FF6B4A;fill-rule:evenodd;opacity:0;animation:d2f .5s ease-out .95s forwards}#d2sp .wd{display:flex;align-items:baseline;gap:2vmin;margin-top:4vmin;font-family:Inter,'Segoe UI',Roboto,Arial,sans-serif;font-weight:800;font-size:7.5vmin;color:#F3F4F7;letter-spacing:-.02em;overflow:hidden;padding-bottom:1vmin}#d2sp .wd b{display:inline-block;transform:translateY(110%);animation:d2u .6s cubic-bezier(.2,.8,.2,1) 1.15s forwards}#d2sp .wd b.tv{color:#FF6B4A;animation-delay:1.3s}#d2sp .tg{margin-top:1vmin;font-family:Inter,'Segoe UI',Roboto,Arial,sans-serif;font-size:2.4vmin;letter-spacing:.5vmin;color:#A4A9B8;opacity:0;animation:d2t .6s ease-out 1.7s forwards}#d2sp .br{position:absolute;left:50%;top:calc(100% + 7vmin);width:30vmin;height:.5vmin;margin-left:-15vmin;border-radius:1vmin;background:#2A2E3B;overflow:hidden}#d2sp .br i{display:block;height:100%;width:100%;background:#FF6B4A;transform:translateX(-100%);animation:d2b 2.1s cubic-bezier(.4,0,.2,1) .2s forwards}@keyframes d2d{to{stroke-dashoffset:0}}@keyframes d2f{to{opacity:1}}@keyframes d2u{to{transform:translateY(0)}}@keyframes d2t{to{opacity:1}}@keyframes d2r{0%{opacity:.8;transform:scale(.4)}100%{opacity:0;transform:scale(1.6)}}@keyframes d2b{to{transform:translateX(0)}}@media (prefers-reduced-motion:reduce){#d2sp .ln,#d2sp .fl,#d2sp .wd b,#d2sp .tg,#d2sp .rg,#d2sp .br i{animation-duration:.01s;animation-delay:0s}}";
  function splash() {
    if (prefs.get().splash === false || document.getElementById("d2sp")) return;
    const st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    const el2 = document.createElement("div");
    el2.id = "d2sp";
    el2.innerHTML = '<div class="in"><div class="rg"></div><svg viewBox="0 0 512 512" aria-hidden="true"><path class="ln" d="' + D2 + '"/><path class="fl" d="' + D2 + '"/></svg><div class="wd"><b>Drekz</b><b class="tv">TV</b></div><div class="tg">TV \u00b7 FILMES \u00b7 S\u00c9RIES</div><div class="br"><i></i></div></div>';
    document.body.appendChild(el2);
    let fim = false;
    const sai = () => {
      if (fim) return;
      fim = true;
      document.removeEventListener("keydown", tecla2, true);
      el2.removeEventListener("click", sai);
      el2.removeEventListener("touchstart", sai);
      el2.classList.add("out");
      setTimeout(() => {
        el2.remove();
        st.remove();
      }, 450);
    };
    const tecla2 = (e) => {
      e.stopPropagation();
      e.preventDefault();
      sai();
    };
    document.addEventListener("keydown", tecla2, true);
    el2.addEventListener("click", sai);
    el2.addEventListener("touchstart", sai);
    setTimeout(sai, 3000);
  }

  // src/style.css
  var style_default = ':root{--bg:#0D0E12;--bg2:#171922;--card:#171922;--tx:#eef1f8;--mu:#A4A9B8;--ac:#FF6B4A;--ac2:#F3F4F7;--rd:#ff7a8a}\n*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;overflow:hidden;background:#0D0E12;color:var(--tx);font-family:"Segoe UI",Roboto,Arial,sans-serif}\n#app{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden;background:var(--bg)}\nhtml.exo #app,html.exo body{background:transparent}\n#vl{position:absolute;inset:0;background:#000;display:none}#vl video{width:100%;height:100%;object-fit:contain;background:#000}\nhtml.assistindo #vl{display:block}html.assistindo #ui{display:none}html.exo.assistindo #vl{background:transparent}html.exo.assistindo #vl video{visibility:hidden}\n#ui{position:absolute;inset:0;display:flex}\n#rail{width:110px;background:var(--bg2);display:flex;flex-direction:column;align-items:center;padding:36px 0;gap:10px;flex:none}\n#rail .logo{font-weight:800;font-size:22px;color:var(--ac);margin-bottom:24px;letter-spacing:1px}\n.nb{width:86px;height:86px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:var(--mu);font-size:15px;cursor:pointer;border:3px solid transparent}\n.nb svg{width:34px;height:34px;fill:currentColor}.nb.sel{color:#1A0A06;background:#FF6B4A}\n#main{flex:1;min-width:0;height:100%;overflow-y:auto;overflow-x:hidden;padding:40px 56px 80px;scrollbar-width:none}\n#main::-webkit-scrollbar{display:none}\nh1{font-size:44px;font-weight:700;margin-bottom:26px}h2{font-size:30px;font-weight:600;margin:30px 0 16px}\n.f{outline:none;border:3px solid transparent;transition:transform .12s,border-color .12s,background .12s}\n.f.on{border-color:var(--ac2);transform:scale(1.05)}\n.rail{display:flex;gap:22px;overflow-x:auto;padding:10px 8px 14px;margin:0 -8px;scrollbar-width:none}.rail::-webkit-scrollbar{display:none}\n.card{flex:none;width:210px;cursor:pointer;border-radius:14px;background:var(--card);overflow:hidden}\n.card .pi{width:100%;height:315px;background:#171922 center/cover no-repeat}\n.card .ti{font-size:17px;padding:10px 10px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.card .bar{height:6px;background:#2A2E3B}.card .bar i{display:block;height:100%;background:var(--ac2)}\n.grid{display:grid;grid-template-columns:repeat(auto-fill,210px);gap:26px 22px;padding:8px}\n.chips{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px}\n.chip{padding:10px 22px;border-radius:30px;background:var(--card);font-size:19px;cursor:pointer;color:var(--mu)}\n.chip.sel{background:var(--ac);color:#1A0A06;font-weight:600}\n.chs{display:grid;grid-template-columns:repeat(auto-fill,300px);gap:20px;padding:8px}\n.ch{height:112px;background:var(--card);border-radius:16px;display:flex;align-items:center;gap:16px;padding:0 18px;cursor:pointer;overflow:hidden}\n.ch{position:relative}.ch .n{min-width:0;flex:1}.ch small.ag{color:#FF8A70;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ch small.ag:empty{display:none}.ch .pg{position:absolute;left:0;bottom:0;height:5px;background:var(--ac2);border-radius:0 3px 3px 0;width:0}\n.ch img{width:76px;height:76px;object-fit:contain;flex:none}.ch .n{font-size:20px;line-height:1.2}.ch small{color:var(--mu);font-size:15px;display:block;margin-top:4px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:16px 34px;border-radius:14px;background:var(--card);font-size:22px;cursor:pointer;margin-right:14px;min-width:70px}\n.btn.pri{background:var(--ac);color:#1A0A06;font-weight:700}\n.det{position:relative;min-height:880px}.det .bg{position:absolute;inset:-40px -56px;background:center/cover;opacity:.25}\n.det .in{position:relative;display:flex;gap:44px}.det .po{width:340px;height:510px;border-radius:16px;background:#171922 center/cover;flex:none}\n.det .tx{flex:1;min-width:0}.det h1{margin-bottom:10px}.det .meta{color:var(--mu);font-size:22px;margin-bottom:18px}.det p{font-size:22px;line-height:1.45;max-width:1000px;margin-bottom:26px;color:#cdd3ea}\n.eps{display:grid;grid-template-columns:repeat(auto-fill,150px);gap:14px;margin-top:10px}.ep{padding:16px 0;text-align:center;background:var(--card);border-radius:12px;font-size:21px;cursor:pointer;position:relative;overflow:hidden}\n.ep.vis{color:var(--ac2)}.ep .bar{position:absolute;left:0;bottom:0;height:5px;background:var(--ac2)}\n.kb{display:grid;grid-template-columns:repeat(7,62px);gap:8px;margin-right:36px}.kb .k{height:62px;background:var(--card);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer}\n.sb{display:flex;gap:30px;align-items:flex-start}.sb input{width:100%;font-size:30px;padding:14px 20px;border-radius:14px;border:3px solid transparent;background:var(--card);color:var(--tx);margin-bottom:20px}\n.row{display:flex;justify-content:space-between;align-items:center;padding:22px 26px;margin-bottom:12px;background:var(--card);border-radius:14px;font-size:24px;cursor:pointer;max-width:900px}.row small{color:var(--mu);font-size:18px;display:block;margin-top:4px}.row b{color:var(--ac2)}\n#pl{position:absolute;inset:0;display:none;z-index:20}html.assistindo #pl{display:block}\n#pl .top{position:absolute;left:0;right:0;top:0;padding:34px 50px 90px;background:linear-gradient(#000c,#0000);font-size:34px;font-weight:600;opacity:0;transition:opacity .2s}\n#pl .bot{position:absolute;left:0;right:0;bottom:0;padding:90px 60px 40px;background:linear-gradient(#0000,#000d);opacity:0;transition:opacity .2s}\n#pl.osd .top,#pl.osd .bot{opacity:1}\n#pl .ag2 .a1{font-size:26px;font-weight:600;margin-top:8px;color:#fff}#pl .ag2 .a2{font-size:21px;font-weight:400;color:#cdd3ea;margin-top:2px}\n#pl .pb{height:8px;background:#fff3;border-radius:4px;margin-bottom:10px}#pl .pb i{display:block;height:100%;background:var(--ac2);border-radius:4px;width:0}\n#pl .tm{display:flex;justify-content:space-between;font-size:22px;color:#cdd3ea;margin-bottom:18px}\n#pl .ctl{display:flex;gap:12px;flex-wrap:wrap}#pl .ctl .btn{background:#ffffff22;padding:14px 26px;font-size:22px}\n#pl .sp{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px;border:6px solid #fff4;border-top-color:#fff;border-radius:50%;animation:sp 1s linear infinite;display:none}\n#pl.buf .sp{display:block}@keyframes sp{to{transform:rotate(360deg)}}\n#gv{position:absolute;left:0;top:0;bottom:0;width:560px;background:#0D0E12ee;padding:26px;overflow-y:auto;display:none;scrollbar-width:none}#gv.on2{display:block}\n#gv .ch{width:100%;margin-bottom:12px;height:90px}#gv .ch img{width:56px;height:56px}\n#toast{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:#000c;border:2px solid #fff3;padding:16px 34px;border-radius:30px;font-size:24px;z-index:99;display:none}\n#modal{position:absolute;inset:0;background:#000b;z-index:50;display:none;align-items:center;justify-content:center}\n#modal .box{background:var(--bg2);border-radius:22px;padding:34px 40px;min-width:620px;max-width:1100px;max-height:900px;overflow-y:auto}\n#modal h3{font-size:32px;margin-bottom:20px}#modal .row{max-width:none}\n.vazio{color:var(--mu);font-size:24px;padding:30px 8px}\n\nhtml.nat.assistindo,html.nat.assistindo body,html.nat.assistindo #app,html.nat.assistindo #vl{background:transparent!important}\nhtml.nat.assistindo #vl video{visibility:hidden}\n\n.vbtn{display:inline-flex;align-items:center;align-self:flex-start;font-size:30px;font-weight:600;padding:12px 26px;border-radius:14px;background:#ffffff22;margin-bottom:14px}\n#modal .vbtn{display:flex;margin:18px 0 0;justify-content:center}\n#pl .top .vbtn{margin-bottom:10px;pointer-events:auto}\n#pl .prox{position:absolute;right:60px;bottom:230px;padding:18px 30px;border-radius:16px;background:#000d;border:2px solid #ffffff33;font-size:30px;font-weight:600;z-index:5}\n\n#gate{position:absolute;left:0;top:0;right:0;bottom:0;z-index:900;background:#0D0E12;padding:60px 90px;overflow-y:auto}\n\n/* ===== Celular em p\xE9 (retrato): navega\xE7\xE3o pr\xF3pria; deitado s\xF3 ao reproduzir ===== */\nhtml.mob #ui{flex-direction:column-reverse}\nhtml.mob #rail{width:100%;height:60px;flex-direction:row;padding:0 4px;gap:0;justify-content:space-around;border-top:1px solid #2A2E3B}\nhtml.mob #rail .logo{display:none}\nhtml.mob .nb{flex:1;width:auto;height:56px;border-radius:12px;font-size:11px;gap:3px;border-width:0}\nhtml.mob .nb svg{width:23px;height:23px}\nhtml.mob .nb.sel{background:transparent;color:#FF6B4A}\nhtml.mob #main{padding:max(env(safe-area-inset-top),22px) 14px 24px}\nhtml.mob h1{font-size:24px;margin-bottom:14px}html.mob h2{font-size:17px;margin:18px 0 8px}\nhtml.mob .f.on{transform:none}\nhtml.mob .rail{gap:10px;padding:4px 14px 8px;margin:0 -14px}\nhtml.mob .card{width:112px;border-radius:10px}html.mob .card .pi{height:168px}html.mob .card .ti{font-size:12px;padding:6px 6px 8px}\nhtml.mob .grid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px 10px;padding:2px 0}\nhtml.mob .grid .card{width:auto}html.mob .grid .card .pi{height:auto;aspect-ratio:2/3}\nhtml.mob .chips{flex-wrap:nowrap;overflow-x:auto;gap:8px;margin:0 -14px 12px;padding:0 14px;scrollbar-width:none}html.mob .chips::-webkit-scrollbar{display:none}\nhtml.mob .chip{flex:none;font-size:14px;padding:9px 16px}\nhtml.mob .chs{grid-template-columns:1fr;gap:10px;padding:2px 0}\nhtml.mob .ch{height:68px;border-radius:12px;gap:12px;padding:0 14px}html.mob .ch img{width:46px;height:46px}html.mob .ch .n{font-size:15px}html.mob .ch small{font-size:12px}\nhtml.mob .btn{font-size:16px;padding:13px 22px;border-radius:24px;margin-right:8px;min-height:46px}\nhtml.mob .det{min-height:0}\nhtml.mob .det .bg{inset:-22px -14px auto -14px;height:230px;opacity:.8;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}\nhtml.mob .det .in{flex-direction:column;gap:0;padding-top:150px}html.mob .det .po{display:none}\nhtml.mob .det h1{font-size:26px}html.mob .det .meta{font-size:13px;margin-bottom:12px}html.mob .det p{font-size:14px;line-height:1.5;margin-bottom:16px}\nhtml.mob .eps{grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px}html.mob .ep{padding:12px 0;font-size:14px;border-radius:10px}\nhtml.mob .sb{flex-direction:column;gap:0}html.mob .sb>div:first-child{display:none}html.mob .sb input{font-size:16px;padding:12px 14px;margin-bottom:12px}\nhtml.mob .row{padding:15px 16px;font-size:16px;margin-bottom:8px;max-width:none}html.mob .row small{font-size:12px}\nhtml.mob .vazio{font-size:15px;padding:18px 2px}\nhtml.mob #modal .box{min-width:0;width:92%;max-width:none;padding:20px 18px;max-height:85%}html.mob #modal h3{font-size:20px;margin-bottom:12px}\nhtml.mob #toast{font-size:14px;padding:11px 20px;bottom:80px;max-width:90%;text-align:center}\nhtml.mob #gate{padding:max(env(safe-area-inset-top),28px) 18px 24px}\nhtml.mob .f.on{border-color:transparent}html.mob .chip.f.on{border-color:transparent}html.mob .sb input.f.on{border-color:var(--ac2)}\n\n/* ===== anima\xE7\xF5es da interface (celular; deslig\xE1veis em Ajustes) ===== */\nhtml.mob .nb{position:relative}\nhtml.mob .nb.sel::after{content:\"\";position:absolute;bottom:1px;left:50%;width:22px;margin-left:-11px;height:3px;border-radius:2px;background:#FF6B4A}\nhtml.mob .sk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\nhtml.mob .sk{width:auto;height:auto;aspect-ratio:2/3;border-radius:10px;background:linear-gradient(100deg,#171922 30%,#2A2E3B 50%,#171922 70%);background-size:300% 100%}\nhtml.anim #main.ent{animation:d2fade .22s ease-out}\nhtml.anim .rail .card,html.anim .grid .card,html.anim .chs .ch{animation:d2up .35s ease-out both}\nhtml.anim .rail .card:nth-child(2),html.anim .grid .card:nth-child(2),html.anim .chs .ch:nth-child(2){animation-delay:.05s}\nhtml.anim .rail .card:nth-child(3),html.anim .grid .card:nth-child(3),html.anim .chs .ch:nth-child(3){animation-delay:.1s}\nhtml.anim .rail .card:nth-child(4),html.anim .grid .card:nth-child(4),html.anim .chs .ch:nth-child(4){animation-delay:.15s}\nhtml.anim .rail .card:nth-child(5),html.anim .grid .card:nth-child(5),html.anim .chs .ch:nth-child(5){animation-delay:.2s}\nhtml.anim .rail .card:nth-child(n+6),html.anim .grid .card:nth-child(n+6),html.anim .chs .ch:nth-child(n+6){animation-delay:.25s}\nhtml.anim .det .tx>*{animation:d2up .4s ease-out both}\nhtml.anim .det .tx>:nth-child(2){animation-delay:.08s}html.anim .det .tx>:nth-child(3){animation-delay:.14s}html.anim .det .tx>:nth-child(4){animation-delay:.2s}html.anim .det .tx>:nth-child(n+5){animation-delay:.26s}\nhtml.anim .nb.sel::after{animation:d2ind .25s ease-out}\nhtml.anim .nb.sel svg{animation:d2lift .3s ease-out}\nhtml.anim .sk{animation:d2op 1.2s ease-in-out infinite}\nhtml.mob.anim .sk{animation:d2shi 1.4s linear infinite}\nhtml.mob.anim .btn.pri{animation:d2pulse 2.6s ease-out infinite}\nhtml.mob.anim .f:active{transform:scale(.95)}\n@keyframes d2fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@keyframes d2up{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}\n@keyframes d2ind{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n@keyframes d2lift{0%{transform:translateY(0)}40%{transform:translateY(-4px)}100%{transform:translateY(0)}}\n@keyframes d2shi{0%{background-position:100% 0}100%{background-position:-100% 0}}\n@keyframes d2pulse{0%{box-shadow:0 0 0 0 rgba(255,107,74,.55)}70%,100%{box-shadow:0 0 0 14px rgba(255,107,74,0)}}\n@media (prefers-reduced-motion:reduce){html.anim *{animation:none!important;transition:none!important}}\n\n/* TV (Samsung/Box): s\xF3 opacidade e transform, curtas, e s\xF3 nos primeiros itens, para n\xE3o pesar em TV fraca */\n.sk-grid{display:flex;gap:22px;overflow:hidden;padding:8px}\n.sk{flex:none;width:210px;height:315px;border-radius:14px;background:#171922}\n.nb{position:relative}\nhtml:not(.mob) .nb.sel::after{content:\"\";position:absolute;left:-14px;top:24px;bottom:24px;width:5px;border-radius:3px;background:var(--ac2)}\nhtml.anim:not(.mob) .nb.sel::after{animation:d2indv .25s ease-out}\nhtml.anim:not(.mob) #main.ent{animation:d2fadeo .18s ease-out}\nhtml.anim .rail .card:nth-child(n+9),html.anim .grid .card:nth-child(n+13),html.anim .chs .ch:nth-child(n+13){animation:none}\nhtml.anim #modal .box{animation:d2up .2s ease-out both}\n@keyframes d2fadeo{from{opacity:0}to{opacity:1}}\n@keyframes d2indv{from{transform:scaleY(0)}to{transform:scaleY(1)}}\n@keyframes d2op{0%,100%{opacity:.45}50%{opacity:1}}\n\n/* ===== controle da TV (mobile.html embutido): fica ativo o tempo todo e s\xF3 aparece na aba Controle ===== */\n#cx{display:none;position:absolute;left:0;top:0;width:100%;height:calc(100% - 60px);border:0;background:#0D0E12;z-index:6}\nhtml.mob #cx.on{display:block}\nhtml.assistindo #cx{display:none!important}\n\n/* ===== player do celular (deitado): igual aos esbo\xE7os P1-P5. 1em = 16 px reais do celular ===== */\n#pl.tc{font-size:calc(16*var(--u,1px));font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}\n#pl.tc .top{display:flex;align-items:center;gap:.5em;padding:.875em 1.25em 0;height:7.5em;box-sizing:border-box;background:linear-gradient(180deg,#000000b3,#0000);font-size:1em;font-weight:400}\n#pl.tc .top .vbtn{width:3em;height:3em;min-width:3em;padding:0;margin:0;align-self:flex-start;display:flex;align-items:center;justify-content:center;background:transparent;border-radius:50%;color:#fff}\n#pl.tc .top .vbtn svg{width:1.75em;height:1.75em}\n#pl.tc .tt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;padding-right:3em;overflow:hidden;align-self:flex-start;padding-top:.3em}\n#pl.tc .tt b{font-size:1em;font-weight:700;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}\n#pl.tc .tt small{font-size:.75em;color:#cdd3ea;font-weight:400;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}\n#pl.tc .mid{position:absolute;left:0;right:0;top:8.125em;display:flex;justify-content:center;align-items:center;gap:4.5em;opacity:0;transition:opacity .2s}\n#pl.tc.osd .mid{opacity:1}\n#pl.tc:not(.osd) .mid,#pl.tc:not(.osd) .bot,#pl.tc:not(.osd) .top .vbtn{pointer-events:none}\n#pl.tc .mb{width:4em;height:4em;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:transparent}\n#pl.tc .mb svg{width:2.75em;height:2.75em}\n#pl.tc .mb.pp{width:5em;height:5em;background:#fffffff2;color:#0D0E12}#pl.tc .mb.pp svg{width:2.25em;height:2.25em}\n#pl.tc .bot{padding:0 1.75em .875em;height:11.875em;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;gap:.25em;background:linear-gradient(180deg,#0000,#000000d9)}\n#pl.tc .pbrow{display:flex;align-items:center;gap:.875em}\n#pl.tc .pbw{position:relative;flex:1;height:1.75em;display:flex;align-items:center;touch-action:none}\n#pl.tc .pb{position:relative;flex:1;height:.25em;margin:0;border-radius:.125em;background:#ffffff4d;transition:height .12s}#pl.tc .pbw.drag .pb{height:.5em}\n#pl.tc .pb .bf{position:absolute;left:0;top:0;height:100%;width:0;border-radius:inherit;background:#ffffff80}\n#pl.tc .pb i{position:absolute;left:0;top:0;height:100%;border-radius:inherit;background:#FF6B4A}\n#pl.tc .th{position:absolute;left:0;top:50%;width:1em;height:1em;margin:-.5em 0 0 -.5em;border-radius:50%;background:#fff;pointer-events:none;transition:transform .12s}\n#pl.tc .pbw.drag .th{transform:scale(1.4)}\n#pl.tc .bub{display:none;position:absolute;bottom:2.1em;left:0;transform:translateX(-50%);padding:.35em .8em;border-radius:.6em;background:#0e1118f2;border:1px solid #2A2E3B;font-size:.85em;font-weight:600;white-space:nowrap;pointer-events:none}\n#pl.tc .pbw.drag .bub{display:block}\n#pl.tc .t1{display:none}#pl.tc .t2{min-width:3.375em;text-align:right;font-size:.8125em;font-weight:600;color:#fff}\n#pl.tc .ctl{display:flex;justify-content:space-between;align-items:center;gap:0;flex-wrap:nowrap;margin:0}\n#pl.tc .ctl .g{display:flex;gap:.25em}\n#pl.tc .ctl .btn{background:transparent;border:0;padding:0 .875em;height:2.75em;display:flex;align-items:center;gap:.5em;font-size:.8125em;font-weight:600;border-radius:.6em;white-space:nowrap;margin:0;color:#fff}\n#pl.tc .ctl .btn svg{width:1.69em;height:1.69em;flex:none}\n#pl.tc .sp{width:3em;height:3em;margin:-1.5em;border-width:.25em}\n#pl.tc.pn .top,#pl.tc.pn .mid,#pl.tc.pn .bot{opacity:0;pointer-events:none}\n#pl.tc .dim{position:absolute;inset:0;background:#00000073;z-index:7}#pl.tc .dim.a{background:#0009}\n#pl.tc .pnl{position:absolute;z-index:8;color:#fff;background:#0e1118f5;border:1px solid #2A2E3B;display:flex;flex-direction:column;animation:d2fade .18s ease-out both}\n#pl.tc .pnl .xb{width:2.75em;height:2.75em;border:0;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}\n#pl.tc .pnl .xb svg{width:1.375em;height:1.375em}\n#pl.tc .eps{right:0;top:0;bottom:0;width:22.5em;border-width:0 0 0 1px;border-radius:0}\n#pl.tc .eps .hd{display:flex;align-items:center;justify-content:space-between;padding:.875em .75em .375em 1.125em;position:relative}\n#pl.tc .eps .sb{height:2.5em;padding:0 .875em;border-radius:.625em;border:1px solid #2A2E3B;background:#171922;color:#fff;font-size:.875em;font-weight:600;display:flex;align-items:center;gap:.5em}\n#pl.tc .eps .sb svg{width:.875em;height:.875em}\n#pl.tc .eps .sm{position:absolute;left:1.125em;top:3.6em;min-width:10em;background:#171922;border:1px solid #2A2E3B;border-radius:.625em;padding:.3em;z-index:3;max-height:12em;overflow:auto}\n#pl.tc .eps .sm div{padding:.6em .8em;font-size:.875em;border-radius:.4em;font-weight:600}#pl.tc .eps .sm div.sl{color:#8ff3cf}\n#pl.tc .eps .ls{flex:1;overflow:auto;padding:.25em .75em .5em;display:flex;flex-direction:column;gap:.375em;-webkit-overflow-scrolling:touch}\n#pl.tc .er{display:flex;gap:.75em;align-items:center;padding:.5em;border-radius:.75em;border:1px solid transparent;flex:none}\n#pl.tc .er.w{opacity:.8}#pl.tc .er.c{background:#20232E;border-color:#2A2E3B}\n#pl.tc .er .th2{width:7em;height:3.9375em;flex:none;border-radius:.5em;position:relative;overflow:hidden;background-size:cover;background-position:center 22%}\n#pl.tc .er .th2 .pg{position:absolute;left:0;right:0;bottom:0;height:.1875em;background:#ffffff40}#pl.tc .er .th2 .pg i{display:block;height:100%;background:#FF6B4A}\n#pl.tc .er .th2 .ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0000002e}#pl.tc .er .th2 .ic svg{width:1.375em;height:1.375em}\n#pl.tc .er .tx{display:flex;flex-direction:column;gap:.125em;min-width:0}\n#pl.tc .er .tx b{font-size:.8125em;font-weight:600}#pl.tc .er .tx span{font-size:.6875em;color:#A4A9B8}#pl.tc .er.c .tx span{color:#8ff3cf}\n#pl.tc .aud{left:7em;right:7em;top:2.25em;bottom:2.25em;border-radius:1.25em;padding:0}\n#pl.tc .aud .hd{display:flex;align-items:center;justify-content:space-between;padding:.75em .75em 0 1.5em;flex:none}\n#pl.tc .aud .hd span{font-size:1.125em;font-weight:800}\n#pl.tc .aud .cols{flex:1;display:flex;padding:.25em 1.5em 1.125em;gap:2em;min-height:0}\n#pl.tc .aud .col{flex:1;display:flex;flex-direction:column;gap:.125em;overflow:auto;min-width:0}\n#pl.tc .aud .vl{width:1px;background:#2A2E3B;flex:none}\n#pl.tc .aud .lb{font-size:.75em;font-weight:600;color:#8ff3cf;letter-spacing:.6px;padding-bottom:.5em}\n#pl.tc .aud .op{min-height:2.75em;display:flex;align-items:center;gap:.625em;font-size:.9375em;color:#cdd3ea;flex:none}\n#pl.tc .aud .op.sl{color:#fff;font-weight:600}\n#pl.tc .aud .op svg{width:1.25em;height:1.25em;flex:none}#pl.tc .aud .op i{width:1.25em;flex:none}\n#pl.tc .aud .vz{font-size:.8125em;color:#A4A9B8;padding:.5em 0}\n#pl.tc .aud .tam{margin-top:.625em;display:flex;align-items:center;gap:.625em;font-size:.8125em;color:#A4A9B8;flex-wrap:wrap}\n#pl.tc .aud .ex{padding:.25em .625em;border-radius:.375em;background:#000000b3;color:#fff;font-size:.875em/1}\n#pl.tc .aud .tam u{text-decoration:none;color:#8ff3cf;padding:.4em 0}\n#pl.tc .aud .tp{display:flex;gap:.3em;flex-wrap:nowrap;width:100%;margin-top:.2em}#pl.tc .aud .tp em{font-style:normal;font-size:.85em;padding:.4em .55em;white-space:nowrap;border:1px solid #2A2E3B;border-radius:1em;background:#171922;color:#cdd3ea}#pl.tc .aud .tp em.sl{border-color:#F3F4F7;color:#fff}\n#pl.tc .spd{position:absolute;z-index:8;left:1.75em;bottom:5.8em;display:flex;gap:.3em;padding:.4em;border-radius:.9em;background:#0e1118f5;border:1px solid #2A2E3B;animation:d2fade .15s both}\n#pl.tc .spd div{padding:.55em .8em;border-radius:.6em;font-size:.875em;font-weight:600;color:#cdd3ea}#pl.tc .spd div.sl{background:#fff;color:#0D0E12}\n#pl.tc .dt{position:absolute;top:0;bottom:0;width:17.5em;pointer-events:none;z-index:4;animation:d2dt .7s ease-out both}\n@keyframes d2dt{0%{opacity:0}20%{opacity:1}100%{opacity:0}}\n#pl.tc .dt.l{left:0;background:radial-gradient(ellipse at 0% 50%,#ffffff24,#fff0 70%)}\n#pl.tc .dt.r{right:0;background:radial-gradient(ellipse at 100% 50%,#ffffff24,#fff0 70%)}\n#pl.tc .dt div{position:absolute;top:9.375em;display:flex;flex-direction:column;align-items:center;gap:.25em;font-size:.9375em;font-weight:700}\n#pl.tc .dt.l div{left:4.667em}#pl.tc .dt.r div{right:4.667em}#pl.tc .dt svg{width:2.933em;height:2.933em}\n#pl.tc .gp{position:absolute;top:5.625em;width:2.75em;height:11.875em;border-radius:1.375em;background:#0e1118b3;border:1px solid #ffffff26;display:none;flex-direction:column;align-items:center;justify-content:flex-end;padding:.625em 0;box-sizing:border-box;z-index:4;pointer-events:none}\n#pl.tc .gp.on{display:flex}#pl.tc .gp.v{right:1.75em}#pl.tc .gp.b{left:1.75em}\n#pl.tc .gp .tr{width:.375em;height:7em;border-radius:.1875em;background:#ffffff40;display:flex;align-items:flex-end}#pl.tc .gp .tr i{display:block;width:100%;border-radius:.1875em;background:#FF6B4A}\n#pl.tc .gp svg{margin-top:.625em;width:1.375em;height:1.375em}\n#pl.tc .skipc{position:absolute;right:1.75em;bottom:1.75em;z-index:5;height:3em;padding:0 1.375em;border-radius:.5em;border:1px solid #ffffffb3;background:#0e1118c7;color:#fff;font-size:.9375em;font-weight:700;display:flex;align-items:center;gap:.625em;transition:bottom .2s;animation:d2up .25s both}\n#pl.tc .skipc svg{width:1.2em;height:1.2em}\n#pl.tc.osd .skipc,#pl.tc.osd .nx{bottom:8em}\n#pl.tc .nx{position:absolute;right:1.5em;bottom:2.75em;width:18.75em;z-index:5;border-radius:.875em;background:#0e1118f0;border:1px solid #2A2E3B;padding:.75em;box-sizing:border-box;display:flex;flex-direction:column;gap:.625em;transition:bottom .2s;animation:d2up .25s both;color:#fff}\n#pl.tc .nx .r1{display:flex;gap:.75em;align-items:center}\n#pl.tc .nx .th2{width:7em;height:3.9375em;flex:none;border-radius:.5em;background-size:cover;background-position:center 22%}\n#pl.tc .nx .tx{display:flex;flex-direction:column;gap:.125em;min-width:0}\n#pl.tc .nx .tx span{font-size:.6875em;color:#8ff3cf;font-weight:600;letter-spacing:.4px}#pl.tc .nx .tx b{font-size:.875em;font-weight:700}\n#pl.tc .nx .r2{display:flex;gap:.5em}\n#pl.tc .nx button{flex:1;height:2.75em;border-radius:1.375em;font-size:.875em;font-weight:600;display:flex;align-items:center;justify-content:center;gap:.5em;border:1px solid #2A2E3B;background:#171922;color:#fff}\n#pl.tc .nx button.go{background:#fff;color:#0D0E12;font-weight:700;border:0}\n#pl.tc .nx button svg{width:1.625em;height:1.625em}#pl.tc .nx button.go svg.pl{width:1.2em;height:1.2em}\n#pl.tc .nx circle.rg{transition:stroke-dashoffset 1s linear}\n#pl.tc #gv{width:19em;padding:.8em}#pl.tc #gv .ch{height:3.6em;margin-bottom:.4em;font-size:.85em;border-radius:.7em;gap:.7em}#pl.tc #gv .ch img{width:2.4em;height:2.4em}#pl.tc #gv .ch .n{font-size:1em}\n.bdim{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3}\nhtml.mobd.assistindo #modal{font-size:calc(16*var(--u,1px))}\nhtml.mobd.assistindo #modal .box{min-width:0;width:24em;max-width:90%;padding:1.1em 1.3em;max-height:86%;border-radius:1em}\nhtml.mobd.assistindo #modal h3{font-size:1.2em;margin-bottom:.6em}\nhtml.mobd.assistindo #modal .row{font-size:.95em;padding:.8em 1em;margin-bottom:.4em;border-radius:.7em;max-width:none}\nhtml.mobd.assistindo #modal .row small{font-size:.75em}\nhtml.mobd.assistindo #modal .vbtn{font-size:1em;padding:.7em 1.4em;border-radius:.7em}\nhtml.mobd.assistindo #toast{font-size:calc(14*var(--u,1px));padding:.6em 1.4em;bottom:5.5em;border:1px solid #fff3}\n\n.sec{font-size:15px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#FF8A70;margin:22px 0 8px}\nhtml.mob .sec{font-size:12px;margin:18px 0 6px}\n\n/* ===== Ajustes do celular (conceito C1/C3) ===== */\n.as-h{font-size:1.625em;font-weight:800;margin:0.25em 0 0.75em}\n.as-busca{display:flex;align-items:center;gap:0.625em;height:2.75em;padding:0 0.875em;border-radius:0.875em;background:#171922;border:1px solid #2A2E3B;color:#A4A9B8}\n.as-busca input{flex:1;min-width:0;height:100%;border:0;background:transparent;color:#fff;font:inherit;font-size:0.875em;outline:none;padding:0}\n.as-prof{display:flex;align-items:center;gap:0.75em;padding:0.875em;border-radius:1em;background:linear-gradient(135deg,#171922,#171922);border:1px solid #2A2E3B;margin-top:0.75em}\n.as-av{width:2.875em;height:2.875em;border-radius:50%;background:#F3F4F7;color:#0D0E12;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.125em;flex:none}\n.as-prof .as-tx b{font-size:1em;font-weight:700}.as-prof small{color:#cdd3ea;display:flex;align-items:center;gap:0.375em}\n.as-dot{width:0.4375em;height:0.4375em;border-radius:50%;background:#4ADE80;display:inline-block}\n.as-sec{font-size:0.75em;font-weight:600;color:#FF8A70;letter-spacing:.7px;padding:1em 0.25em 0.375em}\n.as-card{border-radius:1em;background:#171922;border:1px solid #2A2E3B;overflow:hidden}\n.as-row{display:flex;align-items:center;gap:0.75em;padding:0.6875em 0.875em;min-height:3.5em;box-sizing:border-box;border-bottom:1px solid #2A2E3B}\n.as-card>.as-row:last-of-type{border-bottom:0}\n.as-row.tap:active,.as-prof.tap:active{background:#20232E}\n.as-ch{width:2.125em;height:2.125em;border-radius:0.625em;background:#20232E;color:#8ff3cf;display:flex;align-items:center;justify-content:center;flex:none}\n.as-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:0.125em}\n.as-tx b{font-size:0.9375em;font-weight:600}.as-tx small{font-size:0.75em;color:#A4A9B8;line-height:1.3}\n.as-val{display:flex;align-items:center;gap:0.25em;font-size:0.8125em;color:#A4A9B8;flex:none}\n.as-sw{position:relative;width:3.125em;height:1.875em;border-radius:0.9375em;border:0;background:#2A2E3B;flex:none;padding:0;pointer-events:none}\n.as-sw::after{content:\"\";position:absolute;top:0.1875em;left:0.1875em;width:1.5em;height:1.5em;border-radius:50%;background:#A4A9B8;transition:left .15s,background .15s}\n.as-sw.on{background:#FF6B4A}.as-sw.on::after{left:1.438em;background:#0D0E12}\n.as-vazio{text-align:center;color:#A4A9B8;padding:1.875em 0}\n.as-rod{font-size:0.75em;color:#A4A9B8;padding:1.125em 0.25em 0.5em}\n.as-hd{display:flex;align-items:center;gap:0.25em;margin:0 0 0.125em -0.625em;font-weight:800;font-size:1.25em}\n.as-bk{width:2.75em;height:2.75em;border:0;background:transparent;color:#8ff3cf;display:flex;align-items:center;justify-content:center;padding:0}\n.as-pad{padding:0.875em;display:flex;flex-direction:column;gap:0.625em}.as-row0{display:flex;align-items:center;gap:0.75em}\n.as-bar{height:0.375em;border-radius:0.1875em;background:#2A2E3B}.as-bar i{display:block;height:0.375em;border-radius:0.1875em;background:#FF6B4A;width:0}\n.as-btn{height:2.5em;padding:0 0.875em;border-radius:0.75em;border:0;background:#fff;color:#0D0E12;font-size:0.8125em;font-weight:700;flex:none}.as-btn:disabled{opacity:.5}\n.as-nv{padding:0.75em 0.875em;border-top:1px solid #2A2E3B;display:flex;flex-direction:column;gap:0.375em}.as-nv b{font-size:0.8125em}.as-nv small{font-size:0.75em;color:#A4A9B8;line-height:1.5}\n.as-nota{font-size:0.75em;color:#A4A9B8;padding:0.5em 0.25em}\n\n.as-w{font-size:16px}\nhtml:not(.mob) .as-w{font-size:26px;max-width:1040px}\nhtml:not(.mob) .as-h{margin-bottom:.6em}\n.as-row.f,.as-prof.f,.as-btn.f{border:0;border-bottom:1px solid #2A2E3B;transition:background .12s,box-shadow .12s;transform:none!important}\n.as-card>.as-row.f:last-of-type{border-bottom:0}\n.as-prof.f{border:1px solid #2A2E3B}\n.as-row.f.on,.as-prof.f.on{background:#20232E;box-shadow:inset 0 0 0 .12em #F3F4F7}\n.as-btn.f.on{box-shadow:0 0 0 .14em #F3F4F7}\nhtml:not(.mob) .as-sw{pointer-events:none}\n\nhtml:not(.mob) .as-hd{margin:0 0 .3em;font-size:1.5em}\n.as-bar.hide{display:none}\n.as-w .hide{display:none!important}\n\nhtml.embed #ui,html.embed #cx{display:none!important}html.embed,html.embed body{background:#000}\n.emb{position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column}\n.emb-b{display:flex;align-items:center;gap:10px;padding:6px 10px;background:#0D0E12;color:#fff;font:600 16px/1.2 system-ui,sans-serif;flex:none}\n.emb-b span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.emb-btn{padding:8px 14px;border-radius:8px;background:#20232E;cursor:pointer}\n.emb-btn.on{box-shadow:inset 0 0 0 2px #F3F4F7}\n.emb iframe{flex:1;min-height:0;width:100%;border:0;background:#000}\n';

  style_default += "\n/* ===== Grade com categorias na lateral (TV) ===== */\n.gl{display:flex;gap:44px;align-items:flex-start}\n.gl-cat{flex:none;width:310px;position:sticky;top:-40px;max-height:1040px;margin-top:-40px;padding:40px 0 20px;overflow-y:auto;scrollbar-width:none}.gl-cat::-webkit-scrollbar{display:none}\n.gl-h1{font-size:34px;font-weight:700;margin:0 12px 22px}\n.gl-g{margin-bottom:16px}.gl-t{font-size:16px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#7c869c;margin:4px 14px 8px}\n.gl-i{display:flex;align-items:center;gap:16px;height:58px;padding:0 16px;border-radius:16px;font-size:23px;font-weight:600;color:var(--mu);cursor:pointer}\n.gl-i.sel{background:#20232E;color:var(--tx)}.gl-d{width:14px;height:14px;border-radius:50%;flex:none}\n.gl-body{flex:1;min-width:0}.gl-h{display:flex;align-items:baseline;gap:20px;font-size:42px;font-weight:700;letter-spacing:-.5px;margin-bottom:20px}.gl-h small{font-size:22px;font-weight:500;color:var(--mu)}\n\n\n/* ===== Ao vivo A (TV): lista + prévia ===== */\n.lg{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex:none;width:64px;height:64px;border-radius:14px;font-size:24px;letter-spacing:.5px}\n.lg img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#171922;padding:6px}\n.lg.big{width:96px;height:96px;border-radius:22px;font-size:36px}\n.av{display:flex;gap:40px;align-items:flex-start}.av-l{flex:1;min-width:0}\n.av-h{display:flex;align-items:baseline;gap:20px;font-size:44px;font-weight:700;margin-bottom:22px}.av-h small{font-size:22px;color:var(--mu);font-weight:500}\n.av-list{display:flex;flex-direction:column;gap:10px;padding:6px 8px}\n.avr{position:relative;display:flex;align-items:center;gap:20px;height:92px;padding:0 22px;border-radius:18px;background:#171922;overflow:hidden;cursor:pointer}\n.avr.on{background:#20232E}\n.avn{width:52px;text-align:right;font-size:24px;font-weight:700;color:#7c869c}\n.avr .lg{width:60px;height:60px;border-radius:14px;font-size:22px}\n.avt{flex:1;min-width:0}.avt b{display:block;font-size:26px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.avt small{display:block;font-size:19px;color:#FF8A70;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.avt small:empty{display:none}\n.avf{color:#FF8A70;font-size:26px}.avr .pg{position:absolute;left:0;bottom:0;height:4px;background:var(--ac2)}\n.av-p{flex:none;width:720px;height:820px;position:sticky;top:0;border-radius:30px;padding:36px 40px;display:flex;flex-direction:column;border:1px solid #2A2E3B;overflow:hidden}\n.av-dyn{flex:1;display:flex;flex-direction:column;gap:22px;min-height:0}\n.av-top{display:flex;align-items:center;gap:16px;font-size:21px;color:#cdd3ea;font-weight:500}\n.av-live{display:inline-flex;align-items:center;gap:8px;background:#ff7a8a;color:#fff;font-weight:700;font-size:18px;letter-spacing:1px;padding:6px 16px;border-radius:999px}\n.av-live:before{content:\"\";width:9px;height:9px;border-radius:50%;background:#fff}\n.av-id{display:flex;align-items:center;gap:22px;margin-top:6px}.av-nm{font-size:46px;font-weight:800;letter-spacing:-1px}\n.av-pt{font-size:32px;font-weight:700;line-height:1.2}.av-ps{font-size:21px;color:#cdd3ea;margin-top:6px}\n.av-bar{height:7px;border-radius:4px;background:#ffffff33;margin-top:16px;overflow:hidden}.av-bar i{display:block;height:100%;background:var(--ac2)}\n.av-nx{margin-top:10px;background:#0D0E1299;border-radius:18px;padding:18px 22px;font-size:22px;display:flex;flex-direction:column;gap:10px}\n.av-nx small{font-size:15px;letter-spacing:1.6px;font-weight:700;color:#A4A9B8}.av-nx b{display:inline-block;min-width:76px;color:#FF8A70}\n.av-bt{display:flex;gap:14px;margin-top:20px}.av-bt .btn{margin:0}\n\n\n/* ===== Tela cheia ao vivo (TV) ===== */\n#pl.lv .lvi{position:absolute;left:60px;right:60px;bottom:50px;display:flex;gap:30px;align-items:center;padding:28px 36px;border-radius:28px;background:rgba(10,13,22,.93);border:1px solid #2A2E3B;opacity:0;transform:translateY(22px);transition:opacity .25s,transform .25s;pointer-events:none}\n#pl.lv.inf .lvi{opacity:1;transform:none}\n.lvi-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}\n.lvi-n{display:flex;align-items:center;gap:16px;font-size:24px;color:#cdd3ea;font-weight:600}\n.lvi-p{font-size:38px;font-weight:700;letter-spacing:-.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvi-p.mu{color:#A4A9B8;font-size:28px;font-weight:500}\n.lvi-s{font-size:23px;color:#cdd3ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#pl.lv #gv{width:660px;background:linear-gradient(90deg,#0D0E12f7 0%,#0D0E12eb 78%,#0D0E1200 100%);padding:40px 60px 40px 36px}\n#pl.lv #gv .ch{width:100%;height:88px;margin-bottom:10px;border-radius:18px;background:#171922;gap:20px;padding:0 20px}\n#pl.lv #gv .ch.on{background:#20232E}\n#pl.lv #gv .ch .n{font-size:25px;font-weight:600}#pl.lv #gv .ch small.ag{color:#FF8A70;font-size:18px}\n#pl.lv #gv .lg{width:56px;height:56px;border-radius:13px;font-size:20px}\n#lvo{position:absolute;right:56px;top:44px;bottom:44px;width:620px;border-radius:28px;background:#10141ff5;border:1px solid #2A2E3B;padding:32px 28px;display:none;flex-direction:column;gap:10px}#lvo.on2{display:flex}\n.lvo-h{font-size:38px;font-weight:700;letter-spacing:-.5px;margin-bottom:10px}\n.lvo-r{display:flex;align-items:center;gap:20px;height:88px;padding:0 24px;border-radius:20px;background:#171922;cursor:pointer}.lvo-r.on{background:#20232E}\n.lvo-i{width:34px;height:34px;flex:none}.lvo-i svg{width:34px;height:34px;fill:none;stroke:#A4A9B8;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n.lvo-x{flex:1;min-width:0}.lvo-x b{display:block;font-size:26px;font-weight:600}.lvo-x small{display:block;font-size:20px;color:#A4A9B8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.lvo-a{font-size:34px;color:#7c869c}\n.lvo-d{display:flex;align-items:center;gap:12px;font-size:20px;color:#A4A9B8}.lvo-d em{font-style:normal;background:#2A2E3B;color:#eef1f8;border-radius:17px;padding:5px 14px;font-size:18px;font-weight:700}\n\n\n/* ===== Login (L1/L2 TV, L3 celular) ===== */\n#gate.lgn{padding:0;display:flex;overflow:hidden;background:#0D0E12}\n.lgn .lg-b{width:900px;flex:none;position:relative;overflow:hidden;background:linear-gradient(150deg,#171922 0%,#22263A 55%,#3A2420 100%);padding:80px 90px;display:flex;flex-direction:column;justify-content:space-between;transition:width .25s}\n.lgn .lg-b:before{content:\"\";position:absolute;inset:0;background:radial-gradient(ellipse at 20% 85%,rgba(255,107,74,.35),rgba(255,107,74,0) 60%)}\n.lgn .lg-b>*{position:relative}\n.lg-logo{font-weight:800;font-size:40px;letter-spacing:3px;color:#fff}\n.lg-h{font-size:74px;font-weight:800;letter-spacing:-2px;line-height:1.02}.lg-h2{display:none;font-size:56px;letter-spacing:-1.5px}\n.lg-ben{display:flex;flex-direction:column;gap:18px;margin-top:34px;font-size:26px;color:#cdd3ea;font-weight:500}\n.lg-ben div{display:flex;align-items:center;gap:18px}.lg-ben span{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;flex:none}\n.lg-alt{display:none;margin-top:20px;font-size:23px;color:#cdd3ea;line-height:1.5}.lg-v{font-size:21px;color:#cdd3ea}\n.lgn.f2 .lg-b{width:620px;padding:80px 70px}.lgn.f2 .lg-h1,.lgn.f2 .lg-ben{display:none}.lgn.f2 .lg-h2,.lgn.f2 .lg-alt{display:block}\n.lgn .lg-r{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:28px;padding:0 90px;overflow:hidden}\n.lgn .lg-r>div:first-child{display:flex;flex-direction:column;gap:28px}.lgn .lg-r .vazio{padding:0;min-height:0;font-size:22px;color:#FF8A70}\n.lg-t1{font-size:54px;font-weight:700;letter-spacing:-1px}.lg-t1.f2t{font-size:48px}.lg-t2{font-size:25px;color:#A4A9B8;line-height:1.45;margin-top:10px}\n.lg-qc{display:flex;align-items:center;gap:40px;padding:30px;border-radius:30px;background:#171922;border:1px solid #2A2E3B}\n.lg-st{display:flex;flex-direction:column;gap:18px;font-size:24px;line-height:1.35}\n.lg-p{display:flex;gap:16px;align-items:flex-start}.lg-p>span{width:40px;height:40px;border-radius:20px;background:#FF6B4A;color:#0D0E12;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;font-size:22px}\n.lg-cd{font-size:19px;color:#A4A9B8;margin-top:4px}.lg-cd b{color:#eef1f8}\n.lg-bt{display:flex;flex-direction:column;gap:14px}.lg-b2{display:flex;gap:14px}\n.lgb{display:flex;align-items:center;justify-content:center;height:76px;padding:0 40px;border-radius:22px;background:#171922;font-size:25px;font-weight:600;color:#cdd3ea;cursor:pointer;flex:1}\n.lgb.pri{height:84px;background:#20232E;color:#fff;font-size:27px;font-weight:700;flex:none}.lgb.on{background:#20232E;color:#fff}\n.lg-ft{font-size:21px;color:#7c869c;line-height:1.5}\n.lg-dica{font-size:21px;color:#A4A9B8;margin-top:-14px}.lg-fs+.lgk{margin-top:-6px}\n.lg-fs{display:flex;gap:24px}.lg-f{flex:1;display:flex;flex-direction:column;gap:10px;font-size:22px;color:#A4A9B8;font-weight:500}\n.lgi{height:84px;border-radius:20px;background:#171922;border:3px solid #2A2E3B;padding:0 26px;font-size:32px;font-weight:500;color:var(--tx);width:100%;outline:none}.lgi.on{border-color:var(--ac2)}\n.lgk{display:grid;grid-template-columns:repeat(10,1fr);gap:10px;margin:0}\n.lgk .k{height:76px;border-radius:18px;background:#171922;font-size:30px;font-weight:600;border:3px solid transparent}.lgk .k.on{background:#20232E}\n.lg-ac{display:flex;align-items:center;gap:18px}.lg-ac .lgb{flex:none;height:80px}.lg-ac .lgb.pri{background:#FF6B4A;color:#0D0E12;padding:0 60px;font-size:28px}.lg-ac .lgb.pri.on{background:#FF8A70;color:#0D0E12}\n.lg-esq{margin-left:auto;font-size:23px;color:#FF6B4A;font-weight:600;padding:14px 18px;border-radius:14px;border:3px solid transparent;cursor:pointer}.lg-esq.on{background:#20232E}\n/* celular */\n.l3h{margin:-22px -14px 0;height:300px;position:relative;overflow:hidden;background:linear-gradient(150deg,#171922 0%,#22263A 55%,#3A2420 100%);padding:max(env(safe-area-inset-top),44px) 28px 0}\n#gate .l3h{margin:-28px -18px 0}\n.l3h:before{content:\"\";position:absolute;inset:0;background:radial-gradient(ellipse at 20% 100%,rgba(255,107,74,.4),rgba(255,107,74,0) 60%)}.l3h>*{position:relative}\n.l3b{font-weight:800;font-size:20px;letter-spacing:2.5px;color:#fff}.l3t{margin-top:56px;font-size:34px;font-weight:800;letter-spacing:-1px;line-height:1.08;color:#fff}.l3s{margin-top:12px;font-size:15px;color:#cdd3ea}\n.l3c{margin:-26px -14px 0;border-radius:28px 28px 0 0;background:#0f1320;padding:30px 24px 24px;display:flex;flex-direction:column;gap:16px;position:relative;min-height:520px}\n#gate .l3c{margin:-26px -18px 0}\n.l3c .vazio{padding:0;min-height:0;font-size:14px;color:#ff7a8a;text-align:center}.l3c .vazio:empty{display:none}.l3c .lg-f{display:flex;flex-direction:column;gap:8px;font-size:14px;color:#A4A9B8;font-weight:500}\n.l3c .lgi{height:54px;border-radius:14px;border:2px solid #2A2E3B;padding:0 16px;font-size:18px;background:#171922}.l3c .lgi:focus{border-color:#FF6B4A}\n.l3e{text-align:right;font-size:14px;color:#FF8A70;font-weight:600}\n.l3btn{height:54px;border-radius:16px;background:#171922;border:2px solid #2A2E3B;color:#eef1f8;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center}.l3btn.pri{height:56px;background:#FF6B4A;border-color:#FF6B4A;color:#0D0E12;font-size:18px;font-weight:700}\n.l3ou{display:flex;align-items:center;gap:12px;color:#7c869c;font-size:13px}.l3ou i{flex:1;height:1px;background:#2A2E3B}\n.l3dica{font-size:13px;color:#7c869c;text-align:center;line-height:1.5;margin-top:4px}\n\n\n/* ===== Início (hero) ===== */\n.hr{position:relative;height:470px;border-radius:30px;overflow:hidden;background:#171922;margin-bottom:6px}\n.hr-bg{position:absolute;inset:0;background:linear-gradient(135deg,#171922,#22263A 55%,#3A2420) center/cover}\n.hr-sh{position:absolute;inset:0;background:linear-gradient(90deg,#0D0E12f2 0%,#0D0E12bf 38%,#0D0E1200 78%),linear-gradient(0deg,#0D0E12cc 0%,#0D0E1200 45%)}\n.hr-c{position:absolute;left:56px;bottom:46px;max-width:860px;display:flex;flex-direction:column;gap:12px}\n.hr-k{font-size:19px;font-weight:700;letter-spacing:2px;color:#FF8A70}\n.hr-t{font-size:62px;font-weight:800;letter-spacing:-1.5px;line-height:1.05}\n.hr-m{font-size:24px;color:#cdd3ea;font-weight:500}.hr-s{font-size:22px;color:#cdd3ea;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.hr-s:empty{display:none}\n.hr-pg{height:7px;border-radius:4px;background:#ffffff33;width:520px;overflow:hidden}.hr-pg i{display:block;height:100%;background:var(--ac2)}\n.hr-b{display:flex;gap:6px;margin-top:10px}\n/* ===== Detalhe (D1/D2) ===== */\n.dt{margin:-40px -56px -80px}\n.dt-hero{position:relative;height:640px;overflow:hidden}\n.dt-bg{position:absolute;inset:0;background:#171922 center 20%/cover}\n.dt-sh{position:absolute;inset:0;background:linear-gradient(90deg,#0D0E12 0%,#0D0E12f2 32%,#0D0E1299 62%,#0D0E1233 100%),linear-gradient(0deg,#0D0E12 0%,#0D0E1200 38%)}\n.dt-x{position:absolute;left:56px;top:64px;width:1000px;display:flex;flex-direction:column;gap:16px}\n.dt-g{display:flex;gap:10px;flex-wrap:wrap}.dt-g span{padding:7px 18px;border-radius:20px;background:#ffffff1f;font-size:19px;font-weight:600;color:#cdd3ea}\n.dt-x h1{font-size:62px;line-height:1.05;letter-spacing:-1.5px;margin:0}\n.dt-m{font-size:25px;color:#cdd3ea;font-weight:500}\n.dt-s{font-size:22px;line-height:1.5;color:#cdd3ea;max-width:900px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}\n.dt-b{display:flex;gap:6px;margin-top:6px}.dt-o{font-size:19px;color:#A4A9B8}\n.dt-po{position:absolute;right:110px;top:64px;width:340px;height:510px;border-radius:22px;background:#171922 center/cover;box-shadow:0 24px 60px #000a}\n.dt-sec{padding:0 56px}.dt-sec:empty{display:none}\n.dt-sec .rail{margin:0 -8px}.dt-sec .chips{margin-bottom:22px}\n.dt-eps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:6px 8px 20px}\n.epc{display:flex;gap:18px;align-items:center;padding:12px;border-radius:18px;background:#171922;cursor:pointer;min-width:0}.epc.on{background:#20232E}\n.ept{position:relative;width:220px;height:124px;flex:none;border-radius:12px;background:#2A2E3B center/cover;overflow:hidden}\n.epb{position:absolute;left:0;bottom:0;height:5px;background:var(--ac2)}\n.epx{min-width:0;display:flex;flex-direction:column;gap:5px}.epx small{font-size:16px;font-weight:700;letter-spacing:1.2px;color:#A4A9B8}.epx small.epm{letter-spacing:0;font-weight:500;color:#A4A9B8;font-size:18px}.epx small.epm:empty{display:none}\n.epx b{font-size:23px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.epc.vis .epx small:first-child{color:var(--ac2)}\n.dt-cast{display:flex;gap:26px;overflow:hidden;padding:4px 0 24px}\n.cs{width:150px;flex:none;display:flex;flex-direction:column;gap:6px}\n.cf{width:150px;height:150px;border-radius:50%;background:#2A2E3B center/cover;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:700;color:#7c869c}\n.cs b{font-size:19px;font-weight:600;text-align:center;line-height:1.2}.cs small{font-size:16px;color:#A4A9B8;text-align:center;line-height:1.2}\nhtml.anim .det .tx>*{animation:none}\n/* ===== Player novo na TV e no PC (modelo do celular) ===== */\nhtml:not(.mob) #pl.tc.nm{--u:1.8px}\nhtml:not(.mob) #pl.tc.nm .top{height:6em}\nhtml:not(.mob) #pl.tc.nm .mid{top:50%;transform:translateY(-50%);gap:5em}\nhtml:not(.mob) #pl.tc.nm .ctl .btn.on,html:not(.mob) #pl.tc.nm .vbtn.on,html:not(.mob) #pl.tc.nm .eps .sb.on,html:not(.mob) #pl.tc.nm .eps .xb.on,html:not(.mob) #pl.tc.nm .aud .xb.on{background:#ffffff26;border:0;box-shadow:0 0 0 .18em var(--ac2);transform:none}\nhtml:not(.mob) #pl.tc.nm .er{border:.1em solid transparent}\nhtml:not(.mob) #pl.tc.nm .er.on{border-color:var(--ac2);background:#2A2E3B;transform:none}\nhtml:not(.mob) #pl.tc.nm .aud .op.on,html:not(.mob) #pl.tc.nm .aud .tam u.on,html:not(.mob) #pl.tc.nm .aud .tp em.on,html:not(.mob) #pl.tc.nm .eps .sm div.on,html:not(.mob) #pl.tc.nm .spd div.on{box-shadow:0 0 0 .14em var(--ac2);border-radius:.5em;transform:none;background:#ffffff1a;border:0}\nhtml:not(.mob) #pl.tc.nm .aud{left:10em;right:10em}\nhtml:not(.mob) #pl.tc.nm .spd{bottom:9em}\nhtml:not(.mob) #pl.tc.nm .skipc{font-size:1em}\nhtml:not(.mob) #pl.tc.nm .mb{position:relative;width:3.4em;height:3.4em;background:rgba(14,18,31,.38);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:.05em solid rgba(255,255,255,.35);color:#fff;transform:none}\nhtml:not(.mob) #pl.tc.nm .mb svg{width:2em;height:2em}\nhtml:not(.mob) #pl.tc.nm .mb.pp{width:6.1em;height:6.1em;background:rgba(14,18,31,.42);border-color:rgba(255,255,255,.5);color:#fff}\nhtml:not(.mob) #pl.tc.nm .mb.pp svg{width:2.7em;height:2.7em}\nhtml:not(.mob) #pl.tc.nm .mb.pp::after{content:\"\";position:absolute;left:-.6em;right:-.6em;top:-.6em;bottom:-.6em;border-radius:50%;border:.07em solid rgba(255,255,255,.28)}\nhtml:not(.mob) #pl.tc.nm .mb.on{border-color:#fff;box-shadow:none;transform:none;background:rgba(14,18,31,.5)}\nhtml:not(.mob) #pl.tc.nm .mb.pp.on::after{border-color:#F3F4F7;border-width:.1em}\nhtml:not(.mob) #pl.tc.nm .mb.on:not(.pp)::after{content:\"\";position:absolute;left:-.4em;right:-.4em;top:-.4em;bottom:-.4em;border-radius:50%;border:.08em solid #F3F4F7}\n\n/* ===== Login do celular v2: cabecalho compacto, cabe em qualquer tela, sem cortes ===== */\nhtml.mob .l3h{height:clamp(150px,27vh,250px);margin:-28px -18px 0;padding:max(env(safe-area-inset-top),30px) 24px 0;display:flex;flex-direction:column}\nhtml.mob .l3b{font-size:18px}\nhtml.mob .l3t{margin-top:auto;margin-bottom:34px;font-size:clamp(26px,4.4vh,34px)}\nhtml.mob .l3s{display:none}\nhtml.mob .l3c{margin:-22px -18px 0;border-radius:26px 26px 0 0;padding:26px 22px calc(120px + env(safe-area-inset-bottom));min-height:calc(100vh - clamp(150px,27vh,250px));gap:14px}\nhtml.mob .l3c .lg-f small{display:block;font-size:12px;color:#7c869c;font-weight:400;margin-top:-2px}\nhtml.mob .l3c .lg-f{gap:6px;flex:none}\nhtml.mob .l3c .lgi{height:50px;font-size:17px}\nhtml.mob .l3btn{height:50px;font-size:16px}\nhtml.mob .l3btn.pri{background:#FF6B4A;color:#0D0E12;font-weight:700;border-color:#FF6B4A}\nhtml.mob .l3dica{font-size:12px}\n\n/* ===== Conta e Minhas listas: cartoes, paleta unica (fundo #0f1320, cartao #171922, roxo #FF6B4A, menta #F3F4F7) ===== */\n.ct{max-width:980px;display:flex;flex-direction:column;gap:22px;padding-bottom:30px}\n.ct-h{display:flex;align-items:center;flex-wrap:wrap;gap:26px;padding:30px 34px;border-radius:28px;background:linear-gradient(150deg,#171922 0%,#22263A 55%,#3A2420 100%)}\n.ct-av{flex:none;min-width:96px;height:96px;padding:0 6px;box-sizing:border-box;border-radius:48px;background:#FF6B4A;color:#0D0E12;font-size:44px;font-weight:800;display:flex;align-items:center;justify-content:center}\n.ct-hi{flex:1;min-width:0}\n.ct-n{font-size:44px;font-weight:800;color:#fff;letter-spacing:-1px;overflow:hidden;text-overflow:ellipsis}\n.ct-s{font-size:24px;color:#cdd3ea;display:flex;align-items:center;gap:10px;margin-top:6px}\n.ct-d{width:12px;height:12px;border-radius:50%;background:#4ADE80;display:inline-block}\n.ct-e{width:100%;box-sizing:border-box;font-size:24px;color:#cdd3ea;background:rgba(255,255,255,.12);padding:12px 20px;border-radius:16px}\n.ct-c{background:#171922;border:2px solid #2A2E3B;border-radius:24px;padding:26px 28px;display:flex;flex-direction:column;gap:16px}\n.ct-ct{font-size:21px;letter-spacing:1.6px;text-transform:uppercase;color:#FF8A70;font-weight:700}\n.ct-tx{font-size:25px;color:#A4A9B8;line-height:1.45}\n.ct-leg{font-size:20px;color:#7c869c;padding:0 8px}\n.ct-r{display:flex;align-items:center;gap:16px;min-height:78px;padding:10px 24px;box-sizing:border-box;border-radius:18px;background:#0f1320;border:2px solid #2A2E3B;font-size:28px;color:#eef1f8}\n.ct-r.on{border-color:#F3F4F7;background:#20232E}\n.ct-rt{flex:1;min-width:0}\n.ct-rv{color:#A4A9B8;font-size:24px;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ct-ch{color:#FF6B4A;font-size:40px;line-height:1}\n.ct-sm{display:block;font-size:20px;color:#7c869c;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ct-rm{color:#ff7a8a;font-size:22px;font-weight:700}\n.ct-red{color:#ff7a8a;border-color:#4a2530}\n.ct-red.on{border-color:#ff7a8a}\n.ct-ls{display:flex;flex-direction:column;gap:12px}\n.ct-in{width:100%;box-sizing:border-box;height:72px;border-radius:18px;background:#0f1320;border:2px solid #2A2E3B;padding:0 22px;font-size:26px;color:#eef1f8;outline:none}\n.ct-in:focus,.ct-in.on{border-color:#FF6B4A}\n.ct .btn.pri{background:#FF6B4A;color:#0D0E12;font-weight:700;align-self:flex-start}\nhtml.mob .ct{gap:14px;max-width:none;padding-bottom:110px}\nhtml.mob .ct-h{padding:22px;gap:14px;border-radius:22px}\nhtml.mob .ct-av{min-width:60px;height:60px;border-radius:30px;font-size:26px}\nhtml.mob .ct-n{font-size:26px}\nhtml.mob .ct-s{font-size:14px}\nhtml.mob .ct-e{font-size:14px;padding:9px 14px;border-radius:12px}\nhtml.mob .ct-c{padding:18px;border-radius:20px;gap:12px}\nhtml.mob .ct-ct{font-size:12px}\nhtml.mob .ct-tx{font-size:15px}\nhtml.mob .ct-leg{font-size:12px}\nhtml.mob .ct-r{min-height:52px;padding:8px 16px;font-size:16px;border-radius:14px}\nhtml.mob .ct-rv{font-size:14px}\nhtml.mob .ct-ch{font-size:26px}\nhtml.mob .ct-sm{font-size:12px}\nhtml.mob .ct-rm{font-size:13px}\nhtml.mob .ct-in{height:50px;font-size:16px;border-radius:14px;padding:0 16px}\nhtml.mob .ct .btn.pri{align-self:stretch;text-align:center;justify-content:center;height:50px;font-size:16px}\n\n/* celular: sem rolagem lateral nem deslocamento da pagina (foco em itens nao pode empurrar a tela) */\nhtml.mob,html.mob body{overflow:clip;width:100%;max-width:100vw;background:#0D0E12}\nhtml.mob #app{position:absolute;left:0;top:0;overflow:clip;background:#0D0E12}\n\n.tem-av{padding:0!important;overflow:hidden;background:none!important}\n.tem-av svg,.tem-av img{width:100%;height:100%;display:block}\n.ct-av{position:relative}\n.ct-ed{position:absolute;right:-4px;bottom:-4px;width:34px;height:34px;border-radius:50%;background:#F3F4F7;color:#0D0E12;font-size:20px;font-style:normal;display:flex;align-items:center;justify-content:center;border:3px solid #171922}\n.ct-big{min-width:120px;height:120px;border-radius:60px;font-size:54px}\n.av-g{display:grid;grid-template-columns:repeat(8,1fr);gap:14px}\n.av-o{aspect-ratio:1;border-radius:50%;overflow:hidden;border:4px solid transparent;cursor:pointer;box-sizing:border-box}\n.av-o svg{width:100%;height:100%;display:block}\n.av-o.cur{border-color:#FF6B4A}\n.av-o.on{border-color:#F3F4F7;transform:scale(1.06)}\nhtml.mob .av-g{grid-template-columns:repeat(5,1fr);gap:8px}\nhtml.mob .ct-big{min-width:84px;height:84px;border-radius:42px}\nhtml.mob .ct-ed{width:26px;height:26px;font-size:15px;border-width:2px}\n\n.as-prof{background:linear-gradient(135deg,#171922,#22263A 60%,#3A2420)!important;border-color:#2A2E3B}\n.as-av{background:#FF6B4A!important;color:#fff!important}\n.as-av.tem-av{background:none!important}\n.as-sw.on{background:#FF6B4A!important}\n.as-sw.on::after{background:#fff!important}\n.as-ch{color:#FF8A70!important}\n\n.pk{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:#0D0E12;overflow:auto;display:flex;align-items:center;justify-content:center}\n.pk-w{width:100%;max-width:1100px;padding:40px 48px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:22px}\n.pk-sm{max-width:560px}\n.pk-t{font-size:42px;font-weight:800;color:#eef1f8;text-align:center}\n.pk-s{font-size:20px;color:#A4A9B8;text-align:center;max-width:760px}\n.pk-l{align-self:flex-start;margin-top:6px}\n.pk-msg{min-height:26px;color:#ff7a8a;font-size:20px;text-align:center}\n.pk-g{display:flex;flex-wrap:wrap;gap:28px;justify-content:center}\n.pk-cd{width:170px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 8px;border-radius:20px;border:3px solid transparent;cursor:pointer}\n.pk-cd.on,.pk-cd:focus{border-color:#F3F4F7;background:#171922}\n.pk-cd.at .pk-av{box-shadow:0 0 0 4px #FF6B4A}\n.pk-av{position:relative;width:130px;height:130px;border-radius:50%;background:#FF6B4A;color:#fff;font-size:56px;font-weight:800;display:flex;align-items:center;justify-content:center;overflow:hidden}\n.pk-av.tem-av{background:none}\n.pk-av .ct-ed{overflow:visible}\n.pk-cd .pk-av{overflow:hidden}\n.pk-mais{background:#171922;color:#FF8A70;border:3px dashed #2A2E3B;font-size:64px;font-weight:400}\n.pk-n{font-size:24px;font-weight:700;color:#eef1f8;text-align:center;word-break:break-word}\n.pk-r{font-size:17px;color:#A4A9B8;min-height:22px;text-align:center}\n.pk-ac{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;margin-top:8px}\n.pk-ac .btn{min-width:200px;text-align:center}\n.pk-big{width:150px;height:150px;flex:none;cursor:pointer;overflow:visible}\n.pk-big.on,.pk-big:focus{box-shadow:0 0 0 4px #F3F4F7}\n.pk-ed{display:flex;gap:32px;align-items:flex-start;width:100%;justify-content:center}\n.pk-fl{display:flex;flex-direction:column;gap:16px;align-items:flex-start}\n.pk-in{height:64px;width:520px;max-width:100%;box-sizing:border-box;border-radius:14px;border:2px solid #2A2E3B;background:#171922;color:#eef1f8;font-size:28px;padding:0 18px}\n.pk-in.on,.pk-in:focus{border-color:#F3F4F7;outline:0}\n.pk-kb{grid-template-columns:repeat(10,56px);gap:8px;margin:0}\n.pk-kb .k{height:56px;font-size:22px}\n.pk-ch{display:flex;gap:12px;flex-wrap:wrap}\n.pk-c1{padding:12px 22px;border-radius:99px;background:#171922;border:2px solid #2A2E3B;color:#eef1f8;font-size:22px;cursor:pointer}\n.pk-c1.on2{background:#FF6B4A;border-color:#FF6B4A;color:#fff;font-weight:700}\n.pk-c1.on,.pk-c1:focus{border-color:#F3F4F7}\n.pk-ln{display:flex;align-items:center;justify-content:space-between;gap:20px;width:100%;max-width:640px;padding:14px 20px;border-radius:14px;background:#171922;border:2px solid #2A2E3B;color:#eef1f8;font-size:22px;cursor:pointer;box-sizing:border-box}\n.pk-ln.on,.pk-ln:focus{border-color:#F3F4F7}\n.pk-sw{width:54px;height:30px;border-radius:99px;background:#2A2E3B;position:relative;flex:none}\n.pk-sw::after{content:\"\";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}\n.pk-sw.on{background:#FF6B4A}.pk-sw.on::after{left:27px}\n.pk-pts{display:flex;gap:18px;margin:6px 0}\n.pk-pts i{width:22px;height:22px;border-radius:50%;border:3px solid #FF8A70;display:block}\n.pk-pts i.on{background:#FF8A70}\n.pk-pad{display:grid;grid-template-columns:repeat(3,92px);gap:12px}\n.pk-pad .k{height:80px;background:#171922;border-radius:16px;border:2px solid #2A2E3B;display:flex;align-items:center;justify-content:center;font-size:32px;color:#eef1f8;cursor:pointer}\n.pk-pad .k.on,.pk-pad .k:focus{border-color:#F3F4F7}\n.pk-avg{grid-template-columns:repeat(8,1fr);max-width:880px}\n.pk-in2{margin:40px auto}\nhtml.mob .pk{align-items:flex-start}\nhtml.mob .pk-w{padding:max(env(safe-area-inset-top),28px) 16px 36px;gap:16px}\nhtml.mob .pk-t{font-size:28px}\nhtml.mob .pk-s{font-size:15px}\nhtml.mob .pk-g{gap:10px}\nhtml.mob .pk-cd{width:30%;min-width:96px;padding:10px 4px}\nhtml.mob .pk-av{width:84px;height:84px;font-size:36px}\nhtml.mob .pk-n{font-size:16px}html.mob .pk-r{font-size:13px}\nhtml.mob .pk-ed{flex-direction:column;align-items:center;gap:16px}\nhtml.mob .pk-big{width:104px;height:104px}\nhtml.mob .pk-fl{align-items:stretch;width:100%}\nhtml.mob .pk-in{width:100%;height:52px;font-size:20px}\nhtml.mob .pk-c1{font-size:16px;padding:10px 16px}\nhtml.mob .pk-ln{font-size:16px}\nhtml.mob .pk-ac .btn{min-width:0;flex:1 1 40%}\nhtml.mob .pk-pad{grid-template-columns:repeat(3,76px)}html.mob .pk-pad .k{height:64px}\nhtml.mob .pk-avg{grid-template-columns:repeat(5,1fr)}\n.pk-big svg,.pk-big img,.pk-av svg,.pk-av img{border-radius:50%}.pk-big{align-items:center;justify-content:center}\n#pfb{display:flex;align-items:center;gap:10px;cursor:pointer;border-radius:99px;border:3px solid transparent;box-sizing:border-box}\n#pfb.on,#pfb:focus{border-color:#F3F4F7}\n.pfb-av{width:44px;height:44px;border-radius:50%;background:#FF6B4A;color:#fff;font-weight:800;font-size:20px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}\n.pfb-av svg{width:100%;height:100%;display:block}\n.pfb-n{font-size:20px;font-weight:600;color:#eef1f8;white-space:nowrap}\n#pfb.pfb-tv{margin:0 0 14px 0;padding:4px;flex-direction:column;gap:4px;align-self:center;width:calc(100% - 16px)}\n#pfb.pfb-tv .pfb-av{width:46px;height:46px}\n#pfb.pfb-tv .pfb-n{font-size:14px;max-width:100%;overflow:hidden;text-overflow:ellipsis}\nhtml.mob #pfb{display:none;position:fixed;right:16px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:30;border-width:2px}\nhtml.mob #pfb .pfb-n{display:none}\nhtml.mob #pfb .pfb-av{width:40px;height:40px;font-size:18px}\nhtml.mob[data-tela=\"inicio\"] #pfb,html.mob[data-tela=\"tv\"] #pfb,html.mob[data-tela=\"filmes\"] #pfb,html.mob[data-tela=\"series\"] #pfb,html.mob[data-tela=\"ajustes\"] #pfb{display:flex}\n.pkm{position:fixed;left:0;top:0;right:0;bottom:0;z-index:55}\n.pkm-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(5,7,12,.6)}\n.pkm-p{position:absolute;left:150px;top:90px;width:340px;box-sizing:border-box;padding:12px;background:#171922;border:1px solid #2A2E3B;border-radius:22px;box-shadow:0 20px 50px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:2px}\n.pkm-r{display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:14px;cursor:pointer;border:2px solid transparent}\n.pkm-r.at{background:#20232E}\n.pkm-r.on,.pkm-r:focus{border-color:#F3F4F7}\n.pkm-a{width:48px;height:48px;border-radius:50%;background:#FF6B4A;color:#fff;font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}\n.pkm-a svg{width:100%;height:100%;display:block}\n.pkm-t{flex:1;min-width:0}.pkm-t b{display:block;font-size:20px;color:#eef1f8}.pkm-t small{font-size:15px;color:#A4A9B8}\n.pkm-ok{color:#4ADE80;font-style:normal;font-size:22px;font-weight:800}\n.pkm-s{height:1px;background:#2A2E3B;margin:6px 4px}\n.pkm-l{padding:14px 14px;font-size:19px;color:#eef1f8;border-radius:12px;cursor:pointer;border:2px solid transparent}\n.pkm-l.on,.pkm-l:focus{border-color:#F3F4F7}\nhtml.mob .pkm-p{left:auto;right:16px;top:calc(env(safe-area-inset-top,0px) + 64px);width:290px}\nhtml.mob .pkm-t b{font-size:16px}html.mob .pkm-t small{font-size:13px}html.mob .pkm-a{width:40px;height:40px}html.mob .pkm-l{font-size:15px;padding:12px}\n\n.pfb{display:flex;align-items:center;gap:10px;cursor:pointer;border-radius:99px;border:2px solid transparent;box-sizing:border-box;flex:none}\n.pfb.on,.pfb:focus{border-color:#F3F4F7}\nhtml.mob h1.pf-h1{display:flex;align-items:center;justify-content:space-between;gap:12px}\nhtml.mob .pfb .pfb-n{display:none}\nhtml.mob .pfb .pfb-av{width:38px;height:38px;font-size:17px}\n\n/* Controle (iframe): repete o recuo da barra de status das outras telas */\nhtml.mob #cx{padding-top:calc(max(env(safe-area-inset-top),22px) - 22px);background:#0D0E12}\n\n/* ===== aba Perfil (celular) ===== */\nhtml.mob .nb-av{width:25px;height:25px;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#FF6B4A;color:#0D0E12;font-weight:800;font-size:13px}\nhtml.mob .nb-av svg{width:100%!important;height:100%!important}\nhtml.mob .nb.sel .nb-av{box-shadow:0 0 0 2px #171922,0 0 0 4px #F3F4F7}\n.pm-card{display:flex;align-items:center;gap:16px;padding:18px;border-radius:20px;background:linear-gradient(135deg,#171922,#22263A);margin-bottom:6px}\n.pm-big{width:72px;height:72px;border-radius:50%;overflow:hidden;flex:none;background:#FF6B4A;color:#0D0E12;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center}\n.pm-big svg,.pm-av svg{width:100%;height:100%}\n.pm-t{flex:1;min-width:0}.pm-t b{display:block;font-size:22px;font-weight:800}.pm-t small{font-size:13px;color:#c9d0e2}\n.pm-troca{padding:9px 14px;border-radius:99px;background:#FF6B4A;color:#0D0E12;font-size:13px;font-weight:700}\n.pm-quem{display:flex;gap:16px;padding:8px 8px;margin:0 -8px;overflow-x:auto}\n.pm-p{width:64px;flex:none;text-align:center}.pm-p small{display:block;font-size:12px;margin-top:8px;color:#b4bccf}\n.pm-av{width:64px;height:64px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#FF6B4A;color:#0D0E12;font-size:26px;font-weight:800}\n.pm-p.on .pm-av{box-shadow:0 0 0 3px #0D0E12,0 0 0 5px #F3F4F7}.pm-p.on small{color:#fff}\n.pm-novo{background:none;border:2px dashed #3a4566}\n\n.hist{display:flex;flex-direction:column;gap:10px}\n.hist-r{display:flex;align-items:center;gap:10px}\n.hist-i{flex:1;min-width:0;display:flex;align-items:center;gap:14px;padding:8px;border-radius:14px;background:#171922}\n.hist-i img{width:54px;height:80px;object-fit:cover;border-radius:8px;background:#2A2E3B;flex:none}\n.hist-t b{display:block;font-size:16px;font-weight:700}.hist-t small{color:#A4A9B8;font-size:13px}\n.hist-x{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#A4A9B8;background:#171922}\n.pk-link{margin-top:14px;text-align:center;color:#FF8A70;font-size:15px;padding:8px}\n\n.esq{display:flex;flex-direction:column;gap:22px;padding-top:6px}\n.esq-h{display:block;width:150px;height:18px;border-radius:9px;background:#171922;margin-bottom:12px}\n.esq-c{display:flex;gap:12px;overflow:hidden}\n.esq-c .sk{flex:none;width:104px;height:156px}\nhtml:not(.mob) .esq-c{gap:18px}\nhtml:not(.mob) .esq-c .sk{width:210px;height:315px}\nhtml:not(.mob) .esq-h{width:240px;height:24px}\n";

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
