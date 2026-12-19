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
