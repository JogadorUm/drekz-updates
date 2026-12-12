  // src/perfis.js
  var PF_MAX = 5;
  var NIVEIS = [["L", "Livre"], ["16", "At\u00e9 16 anos"], ["14", "At\u00e9 14 anos"], ["12", "At\u00e9 12 anos"], ["K", "Infantil"]];
  var NIVEL_DICA = {
    L: "Mostra tudo.",
    "16": "Esconde conte\u00fado adulto.",
    "14": "Esconde adulto e terror.",
    "12": "Esconde adulto, terror, crime, suspense e guerra. Sem canais adultos.",
    K: "S\u00f3 desenhos, fam\u00edlia e infantil. Ao vivo s\u00f3 com canais infantis."
  };
  var nivelNome = (r) => (NIVEIS.find((x) => x[0] === r) || NIVEIS[0])[1];
  var pfLer = () => {
    try {
      const o = JSON.parse(localStorage.getItem(P + "perfis") || "null");
      if (o && Array.isArray(o.lista) && o.lista.length) return o;
    } catch (e) {
    }
    return { lista: [{ id: "1", n: "", av: "", r: "L", l: 0 }], pin: "", t: 0 };
  };
  var pfPendente = null;
  function pfEnvia() {
    if (!conta().token) return;
    clearTimeout(pfPendente);
    pfPendente = setTimeout(() => {
      api("/perfis", { token: conta().token, pf: pfLer() }).catch(() => {
      });
    }, 700);
  }
  function pfSalvar(o) {
    o.t = Date.now();
    setTimeout(() => window.__pfbRefresh && window.__pfbRefresh(), 0);
    try {
      localStorage.setItem(P + "perfis", JSON.stringify(o));
    } catch (e) {
    }
    pfEnvia();
  }
  function pfMescla(pf) {
    if (!pf || !Array.isArray(pf.lista) || !pf.lista.length) return false;
    const l = pfLer();
    if ((pf.t || 0) <= (l.t || 0)) return false;
    try {
      localStorage.setItem(P + "perfis", JSON.stringify(pf));
      if (!pf.lista.some((x) => x.id === perfilId())) localStorage.setItem(P + "pid", "1");
    } catch (e) {
    }
    if (window.__pkRefresh) window.__pkRefresh();
    return true;
  }
  var perfilAtual = () => {
    const o = pfLer();
    return o.lista.find((x) => x.id === perfilId()) || o.lista[0];
  };
  var perfilNomeDe = (p) => p.n || (p.id === "1" ? conta().u || "Perfil 1" : "Perfil " + p.id);
  var perfilNome = () => perfilNomeDe(perfilAtual());
  var avatarDe = (p) => p.id === "1" ? avatarAtual() : p.av || "";
  var avatarPerfil = () => avatarDe(perfilAtual());
  function pinHash(s) {
    let a = 5381, b = 52711;
    const t = "drekz|" + s;
    for (let i = 0; i < t.length; i++) {
      const c = t.charCodeAt(i);
      a = (a << 5) + a + c >>> 0;
      b = (b << 5 ^ b ^ c) >>> 0;
    }
    return a.toString(16) + b.toString(16);
  }
  var temPin = () => !!pfLer().pin;
  var pinOk = (s) => pfLer().pin === pinHash(s);
  var pkMarca = () => {
    try {
      sessionStorage.setItem(P + "pk", "1");
    } catch (e) {
    }
  };
  var pkJa = () => {
    try {
      return sessionStorage.getItem(P + "pk") === "1";
    } catch (e) {
      return false;
    }
  };
  function trocaPerfil(id) {
    pkMarca();
    if (id === perfilId()) return false;
    try {
      localStorage.setItem(P + "pid", id);
    } catch (e) {
    }
    setTimeout(() => location.reload(), 80);
    return true;
  }
  function apagaDadosPerfil(id) {
    try {
      ["prog", "favs", "favt", "marc", "ap", "blq"].forEach((k) => localStorage.removeItem(P + "p" + id + "_" + k));
    } catch (e) {
    }
  }
  function pfTeclaTexto(inp) {
    let up = true;
    const kb = h("div", { class: "kb pk-kb" });
    const teclas = "1234567890qwertyuiopasdfghjklzxcvbnm".split("").concat(["Aa", "-", "\u2423", "\u232b"]);
    const desenha = () => {
      kb.innerHTML = "";
      teclas.forEach((t) => kb.append(h("div", { class: "k f", onclick: () => {
        if (t === "\u232b") inp.value = inp.value.slice(0, -1);
        else if (t === "Aa") {
          up = !up;
          desenha();
          return;
        } else if (inp.value.length < 16) {
          inp.value += t === "\u2423" ? " " : up ? t.toUpperCase() : t;
          if (up) {
            up = false;
            desenha();
          }
        }
      } }, t === "Aa" || t === "\u232b" || t === "\u2423" ? t : up ? t.toUpperCase() : t)));
    };
    desenha();
    return kb;
  }
  function abrePerfis(opt) {
    opt = opt || {};
    if (document.getElementById("pk")) return;
    const raiz2 = document.getElementById("app") || document.body;
    const el2 = h("div", { id: "pk", class: "pk" });
    raiz2.append(el2);
    const escopoAntes = scopeFn;
    setScope(() => el2);
    let modo = "lista", ger = false;
    const off2 = onBack(() => {
      if (modo !== "lista" || ger) {
        ger = false;
        lista();
        return;
      }
      if (opt.fechavel !== false) fecha();
    });
    function fecha() {
      off2();
      el2.remove();
      window.__pkRefresh = null;
      setScope(escopoAntes);
    }
    const msg = h("div", { class: "pk-msg" });
    const foco2 = () => setTimeout(() => focusFirst(el2), 30);
    function avatarEl(p, cls, edita) {
      const a = h("div", { class: "pk-av " + (cls || "") });
      avatarFill(a, avatarDe(p), perfilNomeDe(p));
      if (edita) a.append(h("i", { class: "ct-ed" }, "\u270e"));
      return a;
    }
    function entra(p) {
      const ir = () => {
        pkMarca();
        if (p.id === perfilId()) {
          fecha();
          if (opt.aoEscolher) opt.aoEscolher();
          return;
        }
        trocaPerfil(p.id);
      };
      const atual = perfilAtual();
      if (temPin() && p.id !== perfilId() && (atual.r === "K" || atual.r === "12")) pinPede("PIN para sair de " + perfilNomeDe(atual), ir);
      else if (p.l && temPin()) pinPede("PIN para entrar em " + perfilNomeDe(p), ir);
      else ir();
    }
    function pinPede(titulo, ok, cancela) {
      modo = "pin";
      let d = "";
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" });
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      const tecla = (t) => {
        if (t === "\u232b") d = d.slice(0, -1);
        else if (t === "\u2039") {
          (cancela || lista)();
          return;
        } else if (d.length < 4) d += t;
        pinta();
        if (d.length === 4) {
          if (pinOk(d)) ok();
          else {
            info.textContent = "PIN incorreto.";
            d = "";
            setTimeout(pinta, 250);
          }
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((t) => h("div", { class: "k f", onclick: () => tecla(t) }, t)));
      const esq = conta().token ? h("div", { class: "pk-link f", onclick: () => esqueciPin(() => pinPede(titulo, ok, cancela)) }, "Esqueci o PIN") : null;
      el2.append(h("div", { class: "pk-w pk-sm" }, h("div", { class: "pk-t" }, titulo), pts, info, grade, esq));
      pinta();
      foco2();
    }
    function esqueciPin(volta) {
      modo = "pin";
      let d = "", enviado = false;
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" }, "Enviando c\u00f3digo para o e-mail da conta...");
      const t = h("div", { class: "pk-t" }, "C\u00f3digo do e-mail");
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 6; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      api("/pin/pedir", { token: conta().token }).then(() => {
        enviado = true;
        info.textContent = "Digite o c\u00f3digo de 6 d\u00edgitos enviado ao seu e-mail.";
      }).catch((e) => {
        info.textContent = (e && e.message) || "N\u00e3o consegui enviar o c\u00f3digo.";
      });
      const tecla = (k) => {
        if (k === "\u232b") d = d.slice(0, -1);
        else if (k === "\u2039") {
          volta();
          return;
        } else if (enviado && d.length < 6) d += k;
        pinta();
        if (d.length === 6) {
          api("/pin/validar", { token: conta().token, c: d }).then(() => {
            const o = pfLer();
            o.pin = "";
            pfSalvar(o);
            pfEnvia();
            toast("PIN removido. Crie um novo quando quiser.");
            lista();
          }).catch((e) => {
            info.textContent = (e && e.message) || "C\u00f3digo incorreto.";
            d = "";
            pinta();
          });
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((k) => h("div", { class: "k f", onclick: () => tecla(k) }, k === "\u2039" ? "\u2190" : k)));
      el2.append(h("div", { class: "pk-w pk-sm" }, t, pts, info, grade));
      pinta();
      foco2();
    }
    function pinNovo(depois) {
      modo = "pinnovo";
      let d = "", p1 = "";
      el2.innerHTML = "";
      const pts = h("div", { class: "pk-pts" });
      const info = h("div", { class: "pk-msg" });
      const t = h("div", { class: "pk-t" }, "Crie um PIN de 4 d\u00edgitos");
      const pinta = () => {
        pts.innerHTML = "";
        for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
      };
      const tecla = (k) => {
        if (k === "\u232b") d = d.slice(0, -1);
        else if (k === "\u2039") {
          depois(false);
          return;
        } else if (d.length < 4) d += k;
        pinta();
        if (d.length === 4) {
          if (!p1) {
            p1 = d;
            d = "";
            t.textContent = "Repita o PIN";
            setTimeout(pinta, 200);
          } else if (p1 === d) {
            const o = pfLer();
            o.pin = pinHash(d);
            pfSalvar(o);
            toast("PIN salvo.");
            depois(true);
          } else {
            info.textContent = "Os PINs n\u00e3o s\u00e3o iguais. Comece de novo.";
            p1 = "";
            d = "";
            t.textContent = "Crie um PIN de 4 d\u00edgitos";
            setTimeout(pinta, 200);
          }
        }
      };
      const grade = h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((k) => h("div", { class: "k f", onclick: () => tecla(k) }, k)));
      el2.append(h("div", { class: "pk-w pk-sm" }, t, h("div", { class: "pk-s" }, "Pede o PIN para editar perfis e entrar nos que voc\u00ea trancar."), pts, info, grade));
      pinta();
      foco2();
    }
    function editar(p, est0) {
      modo = "editar";
      const novo = !p;
      const est = est0 || (p ? { id: p.id, n: p.n, av: p.id === "1" ? avatarAtual() : p.av, r: p.r, l: p.l ? 1 : 0 } : { id: "", n: "", av: "p" + (1 + Math.floor(Math.random() * 41)), r: "L", l: 0 });
      el2.innerHTML = "";
      const prev = h("div", { class: "pk-av pk-big f", onclick: () => escolheAv() });
      const pinta = () => {
        avatarFill(prev, est.av, est.n || (est.id === "1" ? conta().u : "?"));
        prev.append(h("i", { class: "ct-ed" }, "\u270e"));
      };
      const inp = h("input", { class: "f pk-in", type: "text", maxlength: "16", placeholder: "Nome do perfil", autocomplete: "off", value: "" });
      inp.value = est.n || "";
      inp.addEventListener("input", () => {
        est.n = inp.value;
        pinta();
      });
      const chips = h("div", { class: "pk-ch" });
      const dica = h("div", { class: "pk-s" });
      const trava = h("div", { class: "pk-ln f", onclick: () => {
        est.l = est.l ? 0 : 1;
        pintaCh();
      } });
      const pintaCh = () => {
        chips.innerHTML = "";
        NIVEIS.forEach(([k, nm]) => chips.append(h("div", { class: "pk-c1 f" + (est.r === k ? " on2" : ""), onclick: () => {
          est.r = k;
          pintaCh();
        } }, nm)));
        dica.textContent = NIVEL_DICA[est.r] || "";
        trava.innerHTML = "";
        trava.append(h("span", null, "Pedir PIN para entrar neste perfil"), h("i", { class: "pk-sw" + (est.l ? " on" : "") }));
      };
      pintaCh();
      pinta();
      const salvar = () => {
        const nome = inp.value.trim().slice(0, 16);
        if (!nome && est.id !== "1") {
          msg.textContent = "Escolha um nome para o perfil.";
          return;
        }
        const o = pfLer();
        const e = { id: est.id, n: nome, av: est.id === "1" ? "" : est.av, r: est.r, l: est.l ? 1 : 0 };
        if (novo) {
          const livre = ["2", "3", "4", "5"].find((i) => !o.lista.some((x) => x.id === i));
          if (!livre) return;
          e.id = livre;
          o.lista.push(e);
        } else {
          o.lista = o.lista.map((x) => x.id === e.id ? e : x);
        }
        pfSalvar(o);
        if (e.id === "1" && est.av !== avatarAtual()) {
          try {
            localStorage.setItem("drekz2_av", est.av);
            localStorage.setItem("drekz2_avh", "");
          } catch (x) {
          }
          if (conta().token) api("/avatar", { token: conta().token, a: est.av }).catch(() => {
          });
        }
        const fim = () => {
          ger = true;
          lista();
        };
        if (e.r !== "L" && !temPin()) pinNovo(() => fim());
        else fim();
      };
      const exclui = () => {
        modo = "excluir";
        el2.innerHTML = "";
        el2.append(h(
          "div",
          { class: "pk-w pk-sm" },
          h("div", { class: "pk-t" }, "Excluir " + perfilNomeDe(p) + "?"),
          h("div", { class: "pk-s" }, "O hist\u00f3rico e os favoritos deste perfil ser\u00e3o apagados."),
          h("div", { class: "pk-ac" }, h("div", { class: "btn f ct-red", onclick: () => {
            const o = pfLer();
            o.lista = o.lista.filter((x) => x.id !== p.id);
            pfSalvar(o);
            apagaDadosPerfil(p.id);
            if (p.id === perfilId()) {
              trocaPerfil("1");
              return;
            }
            ger = true;
            lista();
          } }, "Excluir"), h("div", { class: "btn f", onclick: () => editar(p) }, "Cancelar"))
        ));
        foco2();
      };
      const escolheAv = () => {
        modo = "av";
        el2.innerHTML = "";
        const gr = h("div", { class: "av-g pk-avg" });
        const pintaGr = () => {
          gr.innerHTML = "";
          AVATARES.forEach((a, i) => {
            const id = "p" + (i + 1);
            const e = h("div", { class: "av-o f" + (est.av === id ? " cur" : ""), title: a[0], onclick: () => {
              est.av = id;
              editar2();
            } });
            e.innerHTML = a[1];
            gr.append(e);
          });
        };
        pintaGr();
        el2.append(h("div", { class: "pk-w" }, h("div", { class: "pk-t" }, "Escolha o avatar"), gr, h("div", { class: "pk-ac" }, h("div", { class: "btn f", onclick: () => {
          est.av = "";
          editar2();
        } }, "Usar a inicial"), h("div", { class: "btn f", onclick: () => editar2() }, "Voltar"))));
        foco2();
        setTimeout(() => {
          const c = el2.querySelector(".av-o.cur");
          c && focus(c);
        }, 60);
      };
      const editar2 = () => {
        est.n = inp.value;
        editar(p, est);
      };
      const TVk = !window.DrekzMob;
      el2.append(h(
        "div",
        { class: "pk-w" },
        h("div", { class: "pk-t" }, novo ? "Novo perfil" : "Editar perfil"),
        h("div", { class: "pk-ed" }, prev, h("div", { class: "pk-fl" }, inp, TVk ? pfTeclaTexto(inp) : null)),
        h("div", { class: "pk-s pk-l" }, "Classifica\u00e7\u00e3o et\u00e1ria"),
        chips,
        dica,
        trava,
        msg,
        h("div", { class: "pk-ac" }, h("div", { class: "btn f pri", onclick: salvar }, "Salvar"), h("div", { class: "btn f", onclick: () => {
          ger = true;
          lista();
        } }, "Cancelar"), !novo && est.id !== "1" ? h("div", { class: "btn f ct-red", onclick: exclui }, "Excluir perfil") : null)
      ));
      foco2();
      if (!window.DrekzMob) setTimeout(() => {
        const e = el2.querySelector(".pk-c1.on2") || el2.querySelector(".f");
        e && focus(e);
      }, 60);
    }
    function pinGer() {
      modo = "pinger";
      el2.innerHTML = "";
      const tem = temPin();
      el2.append(h(
        "div",
        { class: "pk-w pk-sm" },
        h("div", { class: "pk-t" }, "PIN dos perfis"),
        h("div", { class: "pk-s" }, tem ? "O PIN est\u00e1 ligado. Ele protege a edi\u00e7\u00e3o dos perfis, Conta e Minhas listas nos perfis restritos." : "Sem PIN, qualquer pessoa pode editar os perfis."),
        h(
          "div",
          { class: "pk-ac" },
          h("div", { class: "btn f pri", onclick: () => pinNovo(() => {
            ger = true;
            lista();
          }) }, tem ? "Alterar PIN" : "Criar PIN"),
          tem ? h("div", { class: "btn f ct-red", onclick: () => {
            const o = pfLer();
            if (o.lista.some((x) => x.r !== "L")) {
              msg.textContent = "Perfis restritos precisam do PIN. Deixe todos como Livre para remov\u00ea-lo.";
              pinGer();
              return;
            }
            o.pin = "";
            o.lista.forEach((x) => x.l = 0);
            pfSalvar(o);
            toast("PIN removido.");
            ger = true;
            lista();
          } }, "Remover PIN") : null,
          h("div", { class: "btn f", onclick: () => {
            ger = true;
            lista();
          } }, "Voltar")
        ),
        msg
      ));
      foco2();
    }
    function lista() {
      modo = "lista";
      msg.textContent = "";
      el2.innerHTML = "";
      const o = pfLer();
      const grid = h("div", { class: "pk-g" });
      o.lista.forEach((p) => {
        const sub = p.r === "L" ? "" : nivelNome(p.r);
        grid.append(h("div", { class: "pk-cd f" + (p.id === perfilId() ? " at" : ""), onclick: () => ger ? editar(p) : entra(p) }, avatarEl(p, "", ger), h("div", { class: "pk-n" }, perfilNomeDe(p)), h("div", { class: "pk-r" }, (p.l ? "\uD83D\uDD12 " : "") + sub)));
      });
      if (o.lista.length < PF_MAX) {
        const add = () => {
          const ir = () => editar(null);
          if (temPin() && !ger) pinPede("PIN para criar perfil", ir);
          else ir();
        };
        grid.append(h("div", { class: "pk-cd f", onclick: add }, h("div", { class: "pk-av pk-mais" }, "+"), h("div", { class: "pk-n" }, "Adicionar perfil"), h("div", { class: "pk-r" })));
      }
      const ac = h("div", { class: "pk-ac" });
      if (!ger) {
        ac.append(h("div", { class: "btn f", onclick: () => {
          const ir = () => {
            ger = true;
            lista();
          };
          if (temPin()) pinPede("PIN para gerenciar perfis", ir);
          else ir();
        } }, "Gerenciar perfis"));
        if (opt.fechavel !== false) ac.append(h("div", { class: "btn f", onclick: fecha }, "Voltar"));
      } else {
        ac.append(h("div", { class: "btn f", onclick: pinGer }, temPin() ? "PIN: ligado" : "Criar PIN"), h("div", { class: "btn f pri", onclick: () => {
          ger = false;
          lista();
        } }, "Conclu\u00eddo"));
      }
      el2.append(h("div", { class: "pk-w" }, h("div", { class: "pk-t" }, ger ? "Gerenciar perfis" : "Quem est\u00e1 assistindo?"), grid, ac));
      foco2();
      if (!ger) setTimeout(() => {
        const c = el2.querySelector(".pk-cd.at");
        c && focus(c);
      }, 60);
    }
    window.__pkRefresh = () => {
      if (modo === "lista") lista();
    };
    if (opt.soPin) {
      pinPede("PIN do respons\u00e1vel", () => {
        fecha();
        opt.soPin();
      }, fecha);
      return;
    }
    if (opt.direto) {
      const pd = pfLer().lista.find((x) => x.id === opt.direto);
      if (pd) entra(pd);
      else lista();
    } else if (opt.gerenciar) {
      const ir = () => {
        ger = true;
        lista();
      };
      if (temPin()) pinPede("PIN para gerenciar perfis", ir, fecha);
      else ir();
    } else lista();
  }
  function menuPerfil() {
    if (document.getElementById("pkm")) return;
    const raiz2 = document.getElementById("app") || document.body;
    const o = pfLer(), escopoAntes = scopeFn;
    const el2 = h("div", { id: "pkm", class: "pkm" });
    const fecha = () => {
      off2();
      el2.remove();
      setScope(escopoAntes);
    };
    const off2 = onBack(fecha);
    const painel = h("div", { class: "pkm-p" });
    o.lista.forEach((p) => {
      const a = h("div", { class: "pkm-a" });
      avatarFill(a, avatarDe(p), perfilNomeDe(p));
      const atual = p.id === perfilId();
      painel.append(h("div", { class: "pkm-r f" + (atual ? " at" : ""), onclick: () => {
        fecha();
        if (atual) return;
        if (p.l && temPin()) abrePerfis({ fechavel: true, direto: p.id });
        else trocaPerfil(p.id);
      } }, a, h("div", { class: "pkm-t" }, h("b", null, perfilNomeDe(p)), h("small", null, (p.l ? "PIN \u00B7 " : "") + (p.r === "L" ? "Livre" : nivelNome(p.r)))), atual ? h("i", { class: "pkm-ok" }, "\u2713") : null));
    });
    painel.append(h("div", { class: "pkm-s" }));
    const lk = (t, fn) => painel.append(h("div", { class: "pkm-l f", onclick: () => {
      fecha();
      fn();
    } }, t));
    lk("Gerenciar perfis", () => abrePerfis({ fechavel: true, gerenciar: true }));
    lk("Conta", () => go("conta"));
    lk("Ajustes", () => go("ajustes"));
    el2.append(h("div", { class: "pkm-bg", onclick: fecha }), painel);
    raiz2.append(el2);
    setScope(() => painel);
    setTimeout(() => {
      const c = painel.querySelector(".pkm-r.at") || painel.querySelector(".f");
      c && focus(c);
    }, 40);
  }
  function pfbCria() {
    const av = h("span", { class: "pfb-av" });
    const nm = h("span", { class: "pfb-n" });
    const b = h("div", { class: "pfb f", title: "Perfis", onclick: menuPerfil }, av, nm);
    avatarFill(av, avatarPerfil(), perfilNome());
    nm.textContent = perfilNome();
    return b;
  }
  window.__pfbRefresh = () => {
    document.querySelectorAll(".nb-av").forEach((e) => avatarFill(e, avatarPerfil(), perfilNome()));
    document.querySelectorAll(".pfb").forEach((b) => {
      const av = b.querySelector(".pfb-av"), nm = b.querySelector(".pfb-n");
      avatarFill(av, avatarPerfil(), perfilNome());
      nm.textContent = perfilNome();
    });
  };
  function perfilMob(m) {
    const o = pfLer(), atual = perfilId();
    const quem = h("div", { class: "pm-quem" });
    o.lista.forEach((p) => {
      const av = h("span", { class: "pm-av" });
      avatarFill(av, avatarDe(p), p.n);
      quem.append(h("div", { class: "pm-p" + (String(p.id) === String(atual) ? " on" : ""), onclick: () => abrePerfis({ fechavel: true }) }, av, h("small", null, p.n)));
    });
    if (o.lista.length < 5) quem.append(h("div", { class: "pm-p", onclick: () => abrePerfis({ fechavel: true, gerenciar: true }) }, h("span", { class: "pm-av pm-novo", html: sv2('<path d="M12 5v14M5 12h14"/>', 24, 2, "#9aa3b8") }), h("small", null, "Novo")));
    const av0 = h("span", { class: "pm-big" });
    avatarFill(av0, avatarPerfil(), perfilNome());
    const X = XA();
    m.append(
      h("h1", null, "Perfil"),
      h("div", { class: "pm-card" }, av0, h("div", { class: "pm-t" }, h("b", null, perfilNome()), h("small", null, nivelNome(perfilAtual().r))), h("div", { class: "pm-troca", onclick: () => abrePerfis({ fechavel: true }) }, "Trocar")),
      h("div", { class: "as-sec" }, "Quem est\u00e1 assistindo"),
      quem,
      h("div", { style: "height:14px" }),
      h("div", { class: "as-sec" }, "MINHA BIBLIOTECA"),
      cartao(
        linha({ ic: "list", t: "Minha lista", s: "Filmes e s\u00e9ries favoritos", nav: 1, fn: () => X.go("minhalista") }),
        linha({ ic: "hist", t: "Hist\u00f3rico", s: "O que voc\u00ea j\u00e1 assistiu", nav: 1, fn: () => X.go("historico") }),
        favs.all().some((id) => !/^[fs]_/.test(id)) ? linha({ ic: "ch", t: "Canais favoritos", nav: 1, fn: () => X.go("tv", { cat: "\u2605 Favoritos" }) }) : null,
        linha({ ic: "list", t: "Minhas listas (M3U)", s: "Listas e canais extras", nav: 1, fn: () => X.go("listas") })
      ),
      h("div", { class: "as-sec" }, "CONTROLE DOS PAIS"),
      cartao(
        linha({ ic: "gente", t: "Perfis e faixa et\u00e1ria", s: "Criar, editar e PIN", nav: 1, fn: () => abrePerfis({ fechavel: true, gerenciar: true }) }),
        linha({ ic: "gente", t: "T\u00edtulos bloqueados", s: Object.keys(bloq.all()).length ? Object.keys(bloq.all()).length + " neste perfil" : "Esconder filmes e s\u00e9ries deste perfil", nav: 1, fn: () => X.go("bloqueados") })
      ),
      h("div", { class: "as-sec" }, "CONTA"),
      cartao(
        linha({ ic: "conta", t: "Conta", s: X.contaEstado ? X.contaEstado() : "", nav: 1, fn: () => X.go("conta") })
      ),
      h("div", { style: "height:10px" }),
      cartao(
        linha({ ic: "engr", t: "Ajustes", s: "Reprodu\u00e7\u00e3o, apar\u00eancia e suporte", nav: 1, fn: () => X.go("ajustes") })
      )
    );
  }
  function montaPerfilBtn() {
    if (window.DrekzMob || document.getElementById("pfb")) return;
    const b = pfbCria();
    b.id = "pfb";
    b.classList.add("pfb-tv");
    const rail2 = document.getElementById("rail");
    if (rail2) rail2.insertBefore(b, rail2.firstChild);
  }
  function pfbNoH1(m, nome) {
    if (!window.DrekzMob || !/^(inicio|tv|filmes|series|ajustes)$/.test(nome)) return;
    let n = 0;
    const t = () => {
      if (document.documentElement.getAttribute("data-tela") !== nome) return;
      const h1 = m.querySelector("h1");
      if (h1) {
        if (!h1.querySelector(".pfb")) {
          h1.classList.add("pf-h1");
          h1.append(pfbCria());
        }
      } else if (n++ < 8) setTimeout(t, 250);
    };
    t();
  }
  function pedePinAcao(fn) {
    if (temPin() && nivelPerfil() !== "L") abrePerfis({ soPin: fn });
    else fn();
  }
  function bloqueadosMob(m) {
    m.append(h("h1", null, "T\u00edtulos bloqueados"));
    const col = h("div", { class: "hist" });
    const pinta = () => {
      col.innerHTML = "";
      const a = bloq.all(), ids = Object.keys(a);
      if (!ids.length) col.append(h("div", { class: "vazio" }, "Nenhum t\u00edtulo bloqueado neste perfil. Para bloquear, abra o filme ou a s\u00e9rie e escolha Bloquear."));
      ids.forEach((id) => col.append(h("div", { class: "hist-r" }, h("div", { class: "hist-i" }, h("div", { class: "hist-t" }, h("b", null, a[id]), h("small", null, id[0] === "s" ? "S\u00e9rie" : "Filme"))), h("div", { class: "btn f", onclick: () => {
        bloq.del(id);
        pinta();
      } }, "Liberar"))));
    };
    pinta();
    m.append(col);
    focusFirst(m);
  }
  function pinNaTela(m, ok) {
    const o = pfLer();
    if (!o.pin || nivelPerfil() === "L") {
      ok();
      return;
    }
    let d = "";
    m.innerHTML = "";
    const pts = h("div", { class: "pk-pts" });
    const info = h("div", { class: "pk-msg" });
    const pinta = () => {
      pts.innerHTML = "";
      for (let i = 0; i < 4; i++) pts.append(h("i", { class: i < d.length ? "on" : "" }));
    };
    const tecla = (t) => {
      if (t === "\u232b") d = d.slice(0, -1);
      else if (t === "\u2039") {
        voltar();
        return;
      } else if (d.length < 4) d += t;
      pinta();
      if (d.length === 4) {
        if (pinOk(d)) {
          m.innerHTML = "";
          ok();
        } else {
          info.textContent = "PIN incorreto.";
          d = "";
          setTimeout(pinta, 250);
        }
      }
    };
    m.append(h("div", { class: "pk-w pk-sm pk-in2" }, h("div", { class: "pk-t" }, "Digite o PIN"), h("div", { class: "pk-s" }, "Esta \u00e1rea \u00e9 protegida neste perfil."), pts, info, h("div", { class: "pk-pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "\u2039", "0", "\u232b"].map((t) => h("div", { class: "k f", onclick: () => tecla(t) }, t)))));
    pinta();
    setTimeout(() => focusFirst(m), 30);
  }
  function iniciaPerfis() {
    const o = pfLer();
    if (pkJa()) return;
    const tenta = (n) => {
      if (document.getElementById("gate") && n < 300) return setTimeout(() => tenta(n + 1), 1e3);
      abrePerfis({ fechavel: false });
    };
    setTimeout(() => tenta(0), 900);
  }
