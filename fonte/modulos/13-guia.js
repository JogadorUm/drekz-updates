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
      const base2 = prefs.get().urlCanais || "https://canais-saimo.pages.dev/";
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
