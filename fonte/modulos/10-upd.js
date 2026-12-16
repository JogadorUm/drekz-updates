  // src/upd.js
  var VER = "2.2.100";
  var D = () => window.__DREKZ || null;
  var nova = null;
  var mostrando = false;
  var snooze = () => {
    try {
      return +localStorage.getItem("drekz2_snooze") || 0;
    } catch (e) {
      return 0;
    }
  };
  async function verificar(manual) {
    const d = D();
    if (!d) {
      manual && toast("Atualiza\xE7\xE3o autom\xE1tica s\xF3 no app instalado.");
      return;
    }
    setTimeout(() => verificarApk(manual), 1500);
    if (EXO()) {
      return;
    }
    try {
      const j = JSON.parse(await get(d.base + "v2/versao.json?t=" + Date.now(), { cache: "no-store", timeout: 1e4 }));
      if (j.build > d.build) {
        nova = j;
        if (manual || Date.now() > snooze() && !assistindo() && !mostrando) pergunta();
        else if (manual) toast("Nova vers\xE3o " + j.versao + " dispon\xEDvel");
      } else {
        nova = null;
        manual && toast("Voc\xEA j\xE1 est\xE1 na vers\xE3o mais recente (" + VER + ")");
      }
    } catch (e) {
      manual && toast("Sem conex\xE3o com o servidor de atualiza\xE7\xF5es");
    }
  }
  function pergunta() {
    if (!nova || mostrando) return;
    mostrando = true;
    modal(
      "Nova vers\xE3o " + (nova.versao || ""),
      [
        { t: "Atualizar agora", s: nova.notas || "Melhorias e corre\xE7\xF5es", fn: aplicar },
        { t: "Depois", s: "Pergunto de novo em 30 minutos", fn: () => {
          try {
            localStorage.setItem("drekz2_snooze", String(Date.now() + 18e5));
          } catch (e) {
          }
        } }
      ],
      { onClose: () => {
        mostrando = false;
      } }
    );
  }
  async function aplicar() {
    const j = nova, d = D();
    if (!j || !d) return;
    toast("Baixando atualiza\xE7\xE3o...", 2e4);
    try {
      const r = await fetch(d.base + "v2/" + (j.arquivo || "drekz2.js") + "?b=" + j.build, { cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const js = await r.text();
      if (j.tamanho && js.length !== j.tamanho) throw new Error("download incompleto");
      await gravaCore({ build: j.build, versao: j.versao, js });
      try {
        localStorage.removeItem("drekz_boot");
        localStorage.removeItem("drekz2_snooze");
      } catch (e) {
      }
      toast("Atualizado! Reiniciando...", 3e3);
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      toast("Falha ao atualizar: " + (e && e.message || e));
    }
  }
  function idb(fn) {
    return new Promise((ok, no) => {
      const q = indexedDB.open("drekz-core", 1);
      q.onupgradeneeded = () => q.result.createObjectStore("core");
      q.onerror = () => no(q.error);
      q.onsuccess = () => {
        const t = q.result.transaction("core", "readwrite");
        fn(t.objectStore("core"));
        t.oncomplete = () => ok();
        t.onerror = () => no(t.error);
      };
    });
  }
  var gravaCore = (o) => idb((s) => s.put(o, "cur"));
  function iniciarUpd() {
    if (!D()) return;
    setTimeout(() => verificar(false), 8e3);
    setInterval(() => verificar(false), 18e5);
  }
  var CEL = () => !!(window.DrekzMob && window.Native && window.Native.baixarApk && window.Native.versaoCode);
  var EXO = () => window.DrekzExo && window.DrekzExo.versaoCode && window.DrekzExo.baixarApk ? window.DrekzExo : CEL() ? window.Native : null;
  var apkNovo = null;
  var apkEst = "idle";
  var apkMostrando = false;
  var snoozeApk = () => {
    try {
      return +localStorage.getItem("drekz2_snooze_apk") || 0;
    } catch (e) {
      return 0;
    }
  };
  async function verificarApk(manual) {
    const x = EXO(), d = D();
    if (!x || !d || apkEst === "baixando") return;
    try {
      const j = JSON.parse(await get(d.base + "apk/" + (CEL() ? "connect" : "box") + ".json?t=" + Date.now(), { cache: "no-store", timeout: 1e4 }));
      if (j.codigo > x.versaoCode()) {
        apkNovo = j;
        if (apkEst === "idle") apkEst = "novo";
        if (!mostrando && (manual || Date.now() > snoozeApk() && !assistindo())) perguntaApk();
      } else {
        apkNovo = null;
        apkEst = "idle";
      }
    } catch (e) {
    }
  }
  function perguntaApk() {
    if (!apkNovo || apkMostrando) return;
    apkMostrando = true;
    const pronto = apkEst === "pronto";
    modal(
      "Nova vers\xE3o do app " + (apkNovo.versao || ""),
      [
        { t: pronto ? "Instalar agora" : "Baixar e instalar", s: (apkNovo.notas || "Melhorias e corre\xE7\xF5es") + " \xB7 o Android vai pedir para confirmar", fn: () => {
          const x = EXO();
          if (!x) return;
          if (pronto) {
            x.instalarApk();
            return;
          }
          apkEst = "baixando";
          toast("Baixando atualiza\xE7\xE3o...", 3e4);
          x.baixarApk(new URL(apkNovo.arquivo, D().base).href);
        } },
        { t: "Depois", s: "Pergunto de novo em 30 minutos", fn: () => {
          try {
            localStorage.setItem("drekz2_snooze_apk", String(Date.now() + 18e5));
          } catch (e) {
          }
        } }
      ],
      { onClose: () => {
        apkMostrando = false;
      } }
    );
  }
  window.__apkEv = function(ev2, d) {
    if (ev2 === "prog") toast("Baixando atualiza\xE7\xE3o... " + d + "%", 4e3);
    else if (ev2 === "ok") {
      apkEst = "pronto";
      toast("Baixada. Confirme a instala\xE7\xE3o no Android.", 6e3);
    } else if (ev2 === "perm") {
      apkEst = "pronto";
      toast('Ative "Permitir desta fonte", volte ao app e escolha Instalar agora.', 9e3);
    } else if (ev2 === "erro") {
      apkEst = apkNovo ? "novo" : "idle";
      toast("Falha ao baixar: " + d, 6e3);
    }
  };
