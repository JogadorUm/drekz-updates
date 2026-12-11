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
