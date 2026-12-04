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
