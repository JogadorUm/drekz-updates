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
