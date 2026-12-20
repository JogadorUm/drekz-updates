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
