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
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        add();
      }
    });
    st.className = "ct-tx";
    st.style.cssText = "min-height:0";
    inp.style.cssText = "";
    inp.classList.add("ct-in");
    m.append(h(
      "div",
      { class: "ct" },
      h("div", { class: "ct-h" }, h("div", { class: "ct-av" }, "M3U"), h("div", { class: "ct-hi" }, h("div", { class: "ct-n" }, "Minhas listas"), cnt)),
      h("div", { class: "ct-c" },
        h("div", { class: "ct-ct" }, "Adicionar lista M3U"),
        h("div", { class: "ct-tx" }, "Cole o endereço direto de uma lista M3U ou M3U8. Também funciona com links Raw do GitHub."),
        inp,
        btn2("Adicionar lista", add, true),
        st
      ),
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
