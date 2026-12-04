const { app, BrowserWindow, Menu, globalShortcut } = require("electron");
const path = require("path");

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
app.whenReady().then(abre);
app.on("window-all-closed", () => app.quit());
