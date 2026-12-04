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
