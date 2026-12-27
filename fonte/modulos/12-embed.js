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
    if (!/^https:\/\/(jogadorum\.github\.io|streambetter\.homes)\//i.test(url3)) {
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
      abrirEmbed(it, __spreadProps(__spreadValues({}, ctx), { srcs: ["embed:https://streambetter.homes/serie/" + it.tmdb + "/" + n.s + "/" + n.ep.n + "/"], titulo: it.title + " \xB7 T" + n.s + " E" + n.ep.n, s: n.s, e: n.ep.n }));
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
      it.serie && todos.length > 1 ? [bt("\u23EE", () => vai(-1), "Epis\xF3dio anterior"), bt("\u23ED", () => vai(1), "Pr\xF3ximo epis\xF3dio")] : null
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
