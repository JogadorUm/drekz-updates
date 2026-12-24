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
