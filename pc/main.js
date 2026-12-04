const { app, BrowserWindow, Menu, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");

// Sem restrição de autoplay e com decodificadores do sistema (melhor chance de ter som).
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
app.commandLine.appendSwitch("disable-features", "OutOfBlinkCors");

let win;
function abre() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 720, backgroundColor: "#0b0d12", title: "Drekz TV",
    autoHideMenuBar: true, icon: path.join(__dirname, "icon.png"),
    webPreferences: {
      contextIsolation: true, nodeIntegration: false,
      // O app só carrega o núcleo do Drekz TV; liberar CORS/http permite tocar canais que o navegador bloqueia.
      webSecurity: false, allowRunningInsecureContent: true, autoplayPolicy: "no-user-gesture-required"
    }
  });
  win.loadFile(path.join(__dirname, "app", "index.html"));
  win.webContents.setAudioMuted(false);
  win.webContents.on("before-input-event", (e, i) => {
    if (i.type === "keyDown" && (i.key === "F11" || (i.key === "f" && i.control))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.setBackgroundThrottling && win.webContents.setBackgroundThrottling(false);
}
// ---- Atualização do próprio .exe (igual ao APK do celular): consulta o GitHub, baixa e troca o arquivo ----
const REPO = "JogadorUm/drekz-updates", TAG = "pc-pre-alpha";
const maior = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) { if ((y[i] || 0) !== (x[i] || 0)) return (y[i] || 0) > (x[i] || 0); } return false; };
async function verificaExe() {
  const exe = process.env.PORTABLE_EXECUTABLE_FILE; // só existe na versão portátil
  if (!exe) return;
  try {
    const r = await fetch("https://api.github.com/repos/" + REPO + "/releases/tags/" + TAG, { headers: { "User-Agent": "DrekzTV-PC" } });
    if (!r.ok) return;
    const j = await r.json(), a = (j.assets || []).find((x) => /^DrekzTV-PC-\d+\.\d+\.\d+\.exe$/.test(x.name));
    if (!a) return;
    const v = a.name.match(/(\d+\.\d+\.\d+)\.exe$/)[1];
    if (!maior(app.getVersion(), v)) return;
    const o = await dialog.showMessageBox(win, { type: "question", buttons: ["Atualizar agora", "Depois"], defaultId: 0, cancelId: 1, title: "Drekz TV", message: "Nova versão " + v, detail: "O app baixa a atualização, fecha e abre de novo sozinho." });
    if (o.response !== 0) return;
    win.setTitle("Drekz TV — baixando atualização...");
    const novo = exe + ".novo";
    const d = await fetch(a.browser_download_url, { headers: { "User-Agent": "DrekzTV-PC" }, redirect: "follow" });
    if (!d.ok) throw new Error("HTTP " + d.status);
    await pipeline(Readable.fromWeb(d.body), fs.createWriteStream(novo));
    if (a.size && fs.statSync(novo).size !== a.size) throw new Error("download incompleto");
    // troca o arquivo depois que este processo fechar, e abre a versão nova
    const bat = path.join(app.getPath("temp"), "drekz-atualiza.cmd");
    fs.writeFileSync(bat, '@echo off\r\nping -n 4 127.0.0.1 >nul\r\nmove /y "' + novo + '" "' + exe + '" >nul\r\nstart "" "' + exe + '"\r\ndel "%~f0"\r\n');
    spawn("cmd.exe", ["/c", bat], { detached: true, stdio: "ignore", windowsHide: true }).unref();
    app.quit();
  } catch (e) {
    win && win.setTitle("Drekz TV");
    dialog.showMessageBox(win, { type: "warning", title: "Drekz TV", message: "Não consegui atualizar agora.", detail: String(e && e.message || e) });
  }
}
app.whenReady().then(() => { abre(); setTimeout(verificaExe, 6000); });
app.on("window-all-closed", () => app.quit());
