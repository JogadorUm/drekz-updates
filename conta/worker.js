// Drekz Conta — Cloudflare Worker (contas + sincronização de favoritos e "continuar assistindo")
// Precisa de UM KV namespace ligado a este Worker com o nome de variável:  DREKZ_SYNC
// Para e-mail (código de redefinição de senha / confirmar e-mail): MAIL_FROM (remetente verificado) + ou BREVO_KEY (Brevo) ou MJ_KEY e MJ_SECRET (Mailjet). Sem eles, as rotas de e-mail respondem "e-mail não configurado".
// Guarda só: usuário, e-mail de recuperação (opcional), nome de usuário, hash da senha, favoritos, progresso, horas assistidas e os endereços das listas M3U que o próprio usuário adicionou.
const ITER = 100000;               // PBKDF2 (máximo permitido no Workers)
const TOKEN_DIAS = 90;
const MAX_CORPO = 600000;
const MAX_PROG = 400, MAX_FAV = 800, MAX_LST = 20, MAX_HRS = 30;
const enc = new TextEncoder();

const H = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

// ---------- Legendas (OpenSubtitles) ----------
// Secrets no Cloudflare (Settings > Variables and Secrets > Add > tipo Secret): OS_KEY (chave da API), OS_USER, OS_PASS (login do opensubtitles.com)
const OS = "https://api.opensubtitles.com/api/v1";
const osH = (env, tok) => ({ "Api-Key": env.OS_KEY, "User-Agent": "DrekzTV v1", "Content-Type": "application/json", Accept: "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) });
async function osToken(env, nova) {
  if (!nova) { const t = await env.DREKZ_SYNC.get("os:tok"); if (t) return t; }
  if (!env.OS_USER || !env.OS_PASS) return "";
  const r = await fetch(OS + "/login", { method: "POST", headers: osH(env), body: JSON.stringify({ username: env.OS_USER, password: env.OS_PASS }) });
  if (!r.ok) return "";
  const j = await r.json();
  if (j.token) await env.DREKZ_SYNC.put("os:tok", j.token, { expirationTtl: 72000 });
  return j.token || "";
}
function srt2vtt(txt) {
  txt = txt.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  return "WEBVTT\n\n" + txt.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
}
function decodificaTexto(buf) {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch (e) { return new TextDecoder("windows-1252").decode(buf); }
}

const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: H });
const ERR = (msg, st = 400) => R({ ok: false, erro: msg }, st);

const b64 = (buf) => { let s = ""; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const aleat = (n) => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[+/=]/g, "").slice(0, n * 4 / 3 | 0);
async function sha(s) { return b64(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
async function pbkdf2(senha, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITER }, k, 256));
}
function igual(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
async function hashar(senha) { const salt = crypto.getRandomValues(new Uint8Array(16)); return { s: b64(salt), h: await pbkdf2(senha, salt) }; }
async function confere(senha, rec) { return igual(await pbkdf2(senha, unb64(rec.s)), rec.h); }

const nomeOk = (u) => typeof u === "string" && /^[a-z0-9._-]{3,20}$/.test(u);
const senhaOk = (p) => typeof p === "string" && p.length >= 6 && p.length <= 100;
const mailOk = (env) => !!(env.MAIL_FROM && (env.BREVO_KEY || (env.MJ_KEY && env.MJ_SECRET)));
async function enviaEmail(env, para, assunto, texto) {
  if (!mailOk(env)) return false;
  try {
    let r;
    if (env.MJ_KEY && env.MJ_SECRET) { // Mailjet
      r = await fetch("https://api.mailjet.com/v3.1/send", { method: "POST", headers: { authorization: "Basic " + btoa(env.MJ_KEY + ":" + env.MJ_SECRET), "content-type": "application/json" },
        body: JSON.stringify({ Messages: [{ From: { Email: env.MAIL_FROM, Name: "Drekz TV" }, To: [{ Email: para }], Subject: assunto, TextPart: texto }] }) });
    } else { // Brevo
      r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_KEY, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "Drekz TV", email: env.MAIL_FROM }, to: [{ email: para }], subject: assunto, textContent: texto }) });
    }
    return r.ok;
  } catch (e) { return false; }
}
const cod6 = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
const emailOk = (e) => typeof e === "string" && e.length <= 80 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const lim = (u) => String(u || "").trim().toLowerCase();

// limite de tentativas (aproximado: KV não é atômico, mas segura força bruta simples)
async function limite(env, chave, max, seg) {
  const k = "rl:" + chave; const n = +(await env.DREKZ_SYNC.get(k)) || 0;
  if (n >= max) return false;
  await env.DREKZ_SYNC.put(k, String(n + 1), { expirationTtl: Math.max(60, seg) });
  return true;
}

async function novoToken(env, u, v) {
  const t = aleat(24) + aleat(24);
  await env.DREKZ_SYNC.put("t:" + await sha(t), JSON.stringify({ u, v }), { expirationTtl: TOKEN_DIAS * 86400 });
  return t;
}
// "tk": quando cada aparelho entrou na conta (até 10, só os que ainda valem). Serve para saber se já existe algum aparelho logado.
const comTk = (c) => ({ ...c, tk: [...(c.tk || []).filter((x) => x > Date.now() - TOKEN_DIAS * 864e5), Date.now()].slice(-10) });
const MSG_ST = { pausada: "Esta conta está pausada.", bloqueada: "Esta conta foi bloqueada. Fale com o administrador." };
async function quem(env, t) {
  if (typeof t !== "string" || t.length < 20 || t.length > 200) return null;
  const r = await env.DREKZ_SYNC.get("t:" + await sha(t), "json"); if (!r) return null;
  let nome = r.u, c = await env.DREKZ_SYNC.get("u:" + nome, "json");
  for (let i = 0; !c && i < 4; i++) { const al = await env.DREKZ_SYNC.get("al:" + nome, "json"); if (!al || !al.n) return null; nome = al.n; c = await env.DREKZ_SYNC.get("u:" + nome, "json"); } // usuário foi renomeado (segue a cadeia de nomes)
  if (c.st) return { bloq: c.st };
  if ((c.v || 0) !== (r.v || 0)) return null;
  return { u: nome, conta: c };
}

// junta dois mapas {id:{t,...}}: vale o mais novo de cada item
function junta(a, b, max, rel = (x) => +x.t || 0) { // rel = o "relógio" de cada item (vence o mais novo)
  const o = {}; for (const k in a || {}) if (a[k] && typeof a[k] === "object") o[k] = a[k];
  for (const k in b || {}) { const y = b[k]; if (!y || typeof y !== "object") continue; const x = o[k]; if (!x || rel(y) > rel(x)) o[k] = y; }
  const ks = Object.keys(o);
  if (ks.length > max) ks.sort((x, y) => rel(o[y]) - rel(o[x])).slice(max).forEach((k) => delete o[k]);
  return o;
}
function limpaProg(p) { // só campos conhecidos, tamanhos limitados
  const o = {}; let n = 0;
  for (const k in p || {}) { if (n++ > 2000) break; if (!/^[fs]_.{1,150}$/s.test(k)) continue; const x = p[k]; if (!x || typeof x !== "object" || !x.title) continue;
    o[k] = { t: +x.t || 0, d: +x.d || 0, updatedAt: +x.updatedAt || +x.t || 0, title: String(x.title).slice(0, 120), poster: String(x.poster || "").slice(0, 200),
      serie: x.serie ? 1 : 0, s: +x.s || 0, e: +x.e || 0, letra: String(x.letra || "").slice(0, 8), tmdb: String(x.tmdb || "").slice(0, 20), done: x.done ? 1 : 0, ep: x.ep ? String(x.ep).slice(0, 60) : undefined };
  }
  return o;
}
function limpaFav(f) {
  const o = {}; let n = 0;
  for (const k in f || {}) { if (n++ > 3000) break; if (!/^(ch_\d{1,6}|[fs]_.{1,150})$/s.test(k)) continue; const x = f[k]; if (!x || typeof x !== "object") continue; o[k] = { t: +x.t || 0, on: x.on ? 1 : 0 }; }
  return o;
}
function limpaLst(f) { // listas M3U do próprio usuário (endereço + nome); {id:{t,on,url,nome}}
  const o = {}; let n = 0;
  for (const k in f || {}) { if (n++ > 40) break; if (!/^[a-z0-9]{1,12}$/.test(k)) continue; const x = f[k]; if (!x || typeof x !== "object") continue;
    const url = String(x.url || "").slice(0, 600); if (!/^https?:\/\/\S+$/i.test(url)) continue;
    o[k] = { t: +x.t || 0, on: x.on ? 1 : 0, url, nome: String(x.nome || "").slice(0, 60) }; }
  return o;
}
function juntaHrs(a, b) { // horas assistidas: {idAparelho: segundos}; só cresce. Só aceita aumento a partir de 5 min, para não gravar no KV a cada sync.
  const o = {}; for (const k in a || {}) if (/^[a-z0-9]{4,12}$/.test(k) && isFinite(+a[k])) o[k] = +a[k];
  let n = 0;
  for (const k in b || {}) { if (n++ > 60) break; if (!/^[a-z0-9]{4,12}$/.test(k)) continue; const v = +b[k]; if (!isFinite(v) || v < 0 || v > 1e8) continue;
    if (!(k in o) || v >= o[k] + 300) o[k] = Math.round(v); }
  const ks = Object.keys(o); if (ks.length > MAX_HRS) ks.sort((x, y) => o[y] - o[x]).slice(MAX_HRS).forEach((k) => delete o[k]);
  return o;
}
const juntaProg = (a, b) => junta(a, b, MAX_PROG, (x) => +x.updatedAt || 0); // no progresso, "t" é a posição do vídeo; o relógio é updatedAt

async function corpo(req) {
  const txt = await req.text(); if (txt.length > MAX_CORPO) throw new Error("grande");
  try { const j = JSON.parse(txt); return j && typeof j === "object" ? j : {}; } catch (e) { return {}; }
}

export async function trata(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  if (req.method !== "POST") return ERR("método", 405);
  if (!env.DREKZ_SYNC) return ERR("KV não configurado", 500);
  const rota = new URL(req.url).pathname.replace(/\/+$/, "");
  let b; try { b = await corpo(req); } catch (e) { return ERR("corpo muito grande", 413); }
  const ip = req.headers.get("cf-connecting-ip") || "x";

  if (rota === "/registrar") {
    const u = lim(b.u); if (!nomeOk(u)) return ERR("Usuário: 3 a 20 letras minúsculas, números, ponto, hífen ou _.");
    if (!senhaOk(b.p)) return ERR("A senha precisa ter de 6 a 100 caracteres.");
    if (!(await limite(env, "reg:" + ip, 6, 3600))) return ERR("Muitas contas criadas por aqui. Tente mais tarde.", 429);
    if (await env.DREKZ_SYNC.get("u:" + u) || await env.DREKZ_SYNC.get("al:" + u)) return ERR("Esse nome de usuário já existe.", 409);
    const em = b.e ? lim(b.e) : ""; if (b.e && !emailOk(em)) return ERR("E-mail inválido.");
    const rec = aleat(12).toUpperCase().replace(/[^A-Z0-9]/g, "X").slice(0, 12), r = await hashar(b.p), rr = await hashar(rec);
    await env.DREKZ_SYNC.put("u:" + u, JSON.stringify({ ...r, rs: rr.s, rh: rr.h, e: em, c: Date.now(), v: 0, tk: [Date.now()] }));
    if (em && !(await env.DREKZ_SYNC.get("em:" + em))) await env.DREKZ_SYNC.put("em:" + em, u);
    return R({ ok: true, u, token: await novoToken(env, u, 0), recuperacao: rec });
  }
  if (rota === "/entrar" || rota === "/recuperar") {
    const u = lim(b.u); if (!nomeOk(u) || typeof b.p !== "string") return ERR("Usuário ou senha incorretos.", 401);
    if (!(await limite(env, "ip:" + ip, 40, 600)) || !(await limite(env, "us:" + u, 10, 600))) return ERR("Muitas tentativas. Espere alguns minutos.", 429);
    const c = await env.DREKZ_SYNC.get("u:" + u, "json");
    if (rota === "/entrar") {
      if (!c || !(await confere(b.p, c))) return ERR("Usuário ou senha incorretos.", 401);
      let conta = c;
      if (c.st === "bloqueada") return R({ ok: false, erro: MSG_ST.bloqueada, st: "bloqueada" }, 403);
      if (c.st === "pausada") { // pausa temporária: o dono volta confirmando com a senha
        if (!b.reativar) return R({ ok: false, erro: MSG_ST.pausada, st: "pausada" }, 403);
        conta = { ...c }; delete conta.st;
      }
      // aparelho novo: se a conta já tem aparelho logado, precisa do código que aparece nele
      const ativos = (conta.tk || []).filter((x) => x > Date.now() - TOKEN_DIAS * 864e5);
      if (ativos.length && !conta.st) {
        const ap = await env.DREKZ_SYNC.get("ap:" + u, "json");
        if (!b.ap) {
          // já existe um código pendente enviado há pouco: não manda outro e-mail (evita receber vários códigos seguidos)
          if (ap && ap.t && Date.now() - ap.t < 120000 && !b.novo) {
            const m0 = ap.m || "";
            return R({ ok: true, st: "aprovar", em: m0 });
          }
          const cod = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
          const dev = String(b.dev || "Aparelho novo").slice(0, 30);
          const rec = { c: await sha(cod + u), n: dev, t: Date.now(), x: 0 };
          let enviado = false;
          if (conta.e && mailOk(env) && (await limite(env, "ae:" + u, 5, 3600))) {
            enviado = await enviaEmail(env, conta.e, "Código de acesso do Drekz TV", "Alguém está entrando na sua conta Drekz TV em: " + dev + ".\n\nCódigo de confirmação: " + cod + "\n\nEle vale por 5 minutos. Se não foi você, ignore este e-mail e troque sua senha.");
          }
          if (!enviado) rec.cod = cod; // sem e-mail (ou falhou): o código aparece no aparelho já logado, como antes
          const m = enviado ? conta.e.replace(/^(.{1,2})[^@]*(@.*)$/, "$1***$2") : "";
          rec.m = m;
          await env.DREKZ_SYNC.put("ap:" + u, JSON.stringify(rec), { expirationTtl: 300 });
          return R({ ok: true, st: "aprovar", em: m });
        }
        if (!ap) return ERR("O código expirou. Entre de novo para gerar outro.", 410);
        if (ap.x >= 5) { await env.DREKZ_SYNC.delete("ap:" + u); return ERR("Muitas tentativas erradas. Entre de novo para gerar outro código.", 429); }
        if (!igual(await sha(String(b.ap).replace(/\D/g, "") + u), ap.c)) { await env.DREKZ_SYNC.put("ap:" + u, JSON.stringify({ ...ap, x: ap.x + 1 }), { expirationTtl: 300 }); return ERR("Código incorreto.", 401); }
        await env.DREKZ_SYNC.delete("ap:" + u);
      }
      await env.DREKZ_SYNC.put("u:" + u, JSON.stringify(comTk(conta)));
      return R({ ok: true, u, token: await novoToken(env, u, conta.v || 0) });
    }
    // recuperar: usuário + código de recuperação + nova senha; invalida os logins antigos
    if (!senhaOk(b.n)) return ERR("A nova senha precisa ter de 6 a 100 caracteres.");
    if (!c || !(await confere(String(b.p).toUpperCase().replace(/\s|-/g, ""), { s: c.rs, h: c.rh }))) return ERR("Usuário ou código de recuperação incorretos.", 401);
    if (c.st === "bloqueada") return R({ ok: false, erro: MSG_ST.bloqueada, st: "bloqueada" }, 403);
    const r = await hashar(b.n), v = (c.v || 0) + 1; const c2 = { ...c }; delete c2.st; // o código de recuperação prova que é o dono: reativa uma pausa
    await env.DREKZ_SYNC.put("u:" + u, JSON.stringify({ ...c2, ...r, v, tk: [Date.now()] }));
    await env.DREKZ_SYNC.delete("ap:" + u);
    return R({ ok: true, u, token: await novoToken(env, u, v) });
  }

  // --- redefinir senha por e-mail: pede um código (6 dígitos, vale 15 min) e depois define a senha nova
  if (rota === "/senha/pedir") {
    if (!(await limite(env, "sp:" + ip, 10, 3600))) return ERR("Muitas tentativas. Tente mais tarde.", 429);
    const id = lim(b.u); let u = "";
    if (id.includes("@")) { if (emailOk(id)) u = (await env.DREKZ_SYNC.get("em:" + id)) || ""; } else if (nomeOk(id)) u = id;
    const c = u ? await env.DREKZ_SYNC.get("u:" + u, "json") : null;
    if (c && c.e && !c.st) {
      if (await limite(env, "sq:" + u, 3, 3600)) {
        const cod = cod6();
        await env.DREKZ_SYNC.put("rc:" + u, JSON.stringify({ h: await sha(cod + u), x: 0 }), { expirationTtl: 900 });
        const ok = await enviaEmail(env, c.e, "Seu código do Drekz TV", "Seu código para criar uma senha nova no Drekz TV: " + cod + "\n\nEle vale por 15 minutos. Se não foi você, ignore este e-mail.");
        if (!ok && !mailOk(env)) return ERR("E-mail ainda não configurado no servidor.", 503);
      }
    }
    return R({ ok: true }); // resposta igual exista a conta ou não (não revela quem tem conta)
  }
  if (rota === "/senha/redefinir") {
    if (!(await limite(env, "sr:" + ip, 20, 3600))) return ERR("Muitas tentativas. Tente mais tarde.", 429);
    const id = lim(b.u); let u = id;
    if (id.includes("@")) u = emailOk(id) ? ((await env.DREKZ_SYNC.get("em:" + id)) || "") : "";
    if (!nomeOk(u)) return ERR("Código incorreto ou expirado.", 401);
    if (!senhaOk(b.n)) return ERR("A nova senha precisa ter de 6 a 100 caracteres.");
    const rc = await env.DREKZ_SYNC.get("rc:" + u, "json"), c = await env.DREKZ_SYNC.get("u:" + u, "json");
    if (!rc || !c || c.st) return ERR("Código incorreto ou expirado.", 401);
    if (rc.x >= 5) { await env.DREKZ_SYNC.delete("rc:" + u); return ERR("Muitas tentativas erradas. Peça outro código.", 429); }
    if (!igual(await sha(String(b.c || "").replace(/\D/g, "") + u), rc.h)) { await env.DREKZ_SYNC.put("rc:" + u, JSON.stringify({ ...rc, x: rc.x + 1 }), { expirationTtl: 900 }); return ERR("Código incorreto ou expirado.", 401); }
    await env.DREKZ_SYNC.delete("rc:" + u); await env.DREKZ_SYNC.delete("ap:" + u);
    const r = await hashar(b.n), v = (c.v || 0) + 1;
    await env.DREKZ_SYNC.put("u:" + u, JSON.stringify({ ...c, ...r, v, tk: [Date.now()] }));
    return R({ ok: true, u, token: await novoToken(env, u, v) });
  }

  // --- área do dono (recuperação manual): só funciona se você criar o segredo ADMIN_KEY no Worker
  if (rota === "/admin/info" || rota === "/admin/reset" || rota === "/admin/estado" || rota === "/admin/listar") {
    if (!(await limite(env, "ad:" + ip, 40, 600))) return ERR("Muitas tentativas.", 429);
    if (!env.ADMIN_KEY || String(env.ADMIN_KEY).length < 16 || typeof b.k !== "string" || !igual(b.k, String(env.ADMIN_KEY))) return ERR("não autorizado", 401);
    if (rota === "/admin/listar") { // até 200 contas: nome, estado e data de criação
      const l = await env.DREKZ_SYNC.list({ prefix: "u:", limit: 200 }), out = [];
      for (const k of l.keys) { const c = await env.DREKZ_SYNC.get(k.name, "json"); if (c) out.push({ u: k.name.slice(2), st: c.st || "ativa", criada: c.c || 0 }); }
      return R({ ok: true, contas: out, mais: !l.list_complete });
    }
    const u = lim(b.u), c = nomeOk(u) ? await env.DREKZ_SYNC.get("u:" + u, "json") : null; if (!c) return ERR("Usuário não encontrado.", 404);
    if (rota === "/admin/info") return R({ ok: true, u, email: c.e || "", criada: c.c || 0, estado: c.st || "ativa" });
    if (rota === "/admin/estado") { // pausar / bloquear / reativar / apagar
      const a = String(b.acao || "");
      if (a === "apagar") { await env.DREKZ_SYNC.delete("u:" + u); await env.DREKZ_SYNC.delete("d:" + u); for (const i of [2, 3, 4, 5]) await env.DREKZ_SYNC.delete("d:" + u + "~" + i); await env.DREKZ_SYNC.delete("ap:" + u); return R({ ok: true, u, estado: "apagada" }); }
      if (a === "pausar" || a === "bloquear") await env.DREKZ_SYNC.put("u:" + u, JSON.stringify({ ...c, st: a === "pausar" ? "pausada" : "bloqueada", v: (c.v || 0) + 1, tk: [] }));
      else if (a === "reativar") { const c2 = { ...c }; delete c2.st; await env.DREKZ_SYNC.put("u:" + u, JSON.stringify(c2)); }
      else return ERR("ação inválida");
      return R({ ok: true, u, estado: a === "reativar" ? "ativa" : a === "pausar" ? "pausada" : "bloqueada" });
    }
    const temp = aleat(9).replace(/[^A-Za-z0-9]/g, "x").slice(0, 10), h = await hashar(temp);
    await env.DREKZ_SYNC.put("u:" + u, JSON.stringify({ ...c, ...h, v: (c.v || 0) + 1, tk: [] }));
    return R({ ok: true, u, senhaTemporaria: temp });
  }
  const q = await quem(env, b.token);
  if (!q) return ERR("Sessão expirada. Entre de novo.", 401);
  if (q.bloq) return R({ ok: false, erro: MSG_ST[q.bloq] || "Conta indisponível.", st: q.bloq }, 401);

  if (rota === "/email") { // salva ou troca o e-mail de recuperação: pede a senha e manda um código para confirmar que o e-mail é seu
    const em = lim(b.e); if (em && !emailOk(em)) return ERR("E-mail inválido.");
    if (!(await confere(String(b.p || ""), q.conta))) return ERR("Senha incorreta.", 401);
    if (!em) { if (q.conta.e) await env.DREKZ_SYNC.delete("em:" + q.conta.e); await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, e: "" })); return R({ ok: true, email: "" }); }
    if (!(await limite(env, "ev:" + q.u, 5, 3600))) return ERR("Muitos pedidos. Tente mais tarde.", 429);
    const cod = cod6();
    await env.DREKZ_SYNC.put("ev:" + q.u, JSON.stringify({ e: em, h: await sha(cod + q.u), x: 0 }), { expirationTtl: 900 });
    if (!(await enviaEmail(env, em, "Confirme seu e-mail no Drekz TV", "Seu código para confirmar este e-mail no Drekz TV: " + cod + "\n\nEle vale por 15 minutos."))) return ERR(mailOk(env) ? "Não consegui enviar o e-mail. Confira o endereço." : "E-mail ainda não configurado no servidor.", mailOk(env) ? 502 : 503);
    return R({ ok: true, pend: true });
  }
  if (rota === "/email/ok") {
    const ev = await env.DREKZ_SYNC.get("ev:" + q.u, "json"); if (!ev) return ERR("O código expirou. Peça outro.", 410);
    if (ev.x >= 5) { await env.DREKZ_SYNC.delete("ev:" + q.u); return ERR("Muitas tentativas erradas. Peça outro código.", 429); }
    if (!igual(await sha(String(b.c || "").replace(/\D/g, "") + q.u), ev.h)) { await env.DREKZ_SYNC.put("ev:" + q.u, JSON.stringify({ ...ev, x: ev.x + 1 }), { expirationTtl: 900 }); return ERR("Código incorreto.", 401); }
    await env.DREKZ_SYNC.delete("ev:" + q.u);
    if (q.conta.e && q.conta.e !== ev.e) await env.DREKZ_SYNC.delete("em:" + q.conta.e);
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, e: ev.e }));
    await env.DREKZ_SYNC.put("em:" + ev.e, q.u); // e-mail confirmado: passa a ser a chave de busca desta conta
    return R({ ok: true, email: ev.e });
  }
  if (rota === "/usuario") { // troca o nome de usuário mantendo senha e dados; no máximo 1 troca por dia
    const n = lim(b.n); if (!nomeOk(n)) return ERR("Usuário: 3 a 20 letras minúsculas, números, ponto, hífen ou _.");
    if (!(await confere(String(b.p || ""), q.conta))) return ERR("Senha incorreta.", 401);
    if (n === q.u) return ERR("Esse já é o seu usuário.");
    if (await env.DREKZ_SYNC.get("u:" + n) || await env.DREKZ_SYNC.get("al:" + n)) return ERR("Esse nome de usuário já existe.", 409);
    if (Date.now() - (q.conta.tu || 0) < 86400000) return ERR("Você já trocou o usuário hoje. Tente amanhã.", 429);
    await env.DREKZ_SYNC.put("u:" + n, JSON.stringify({ ...q.conta, tu: Date.now() }));
    const d = await env.DREKZ_SYNC.get("d:" + q.u, "text"); if (d) await env.DREKZ_SYNC.put("d:" + n, d); for (const i of [2, 3, 4, 5]) { const dd = await env.DREKZ_SYNC.get("d:" + q.u + "~" + i, "text"); if (dd) await env.DREKZ_SYNC.put("d:" + n + "~" + i, dd); await env.DREKZ_SYNC.delete("d:" + q.u + "~" + i); }
    if (q.conta.e) await env.DREKZ_SYNC.put("em:" + q.conta.e, n);
    await env.DREKZ_SYNC.put("al:" + q.u, JSON.stringify({ n }), { expirationTtl: TOKEN_DIAS * 86400 }); // nome antigo fica reservado e os outros aparelhos continuam logados
    await env.DREKZ_SYNC.delete("u:" + q.u); await env.DREKZ_SYNC.delete("d:" + q.u); await env.DREKZ_SYNC.delete("ap:" + q.u);
    return R({ ok: true, u: n });
  }
  if (rota === "/perfis") {
    const x = b.pf || {};
    if (!Array.isArray(x.lista) || x.lista.length < 1 || x.lista.length > 5) return ERR("Perfis inv\u00e1lidos.");
    const ids = new Set(), lista = [];
    for (const p of x.lista) {
      const id = String(p.id || "");
      if (!/^[1-5]$/.test(id) || ids.has(id)) return ERR("Perfis inv\u00e1lidos.");
      ids.add(id);
      const av = String(p.av || "");
      if (av && !/^p([1-9]|[1-3][0-9]|4[01])$/.test(av)) return ERR("Avatar inv\u00e1lido.");
      lista.push({ id, n: String(p.n || "").replace(/[<>&"]/g, "").slice(0, 16), av, r: ["L", "16", "14", "12", "K"].includes(p.r) ? p.r : "L", l: p.l ? 1 : 0 });
    }
    if (!ids.has("1")) return ERR("Perfis inv\u00e1lidos.");
    const pin = /^[0-9a-f]{0,24}$/.test(String(x.pin || "")) ? String(x.pin || "") : "";
    const antigos = (q.conta.pf && q.conta.pf.lista || []).map((p) => p.id).filter((i) => !ids.has(i) && i !== "1");
    for (const i of antigos) await env.DREKZ_SYNC.delete("d:" + q.u + "~" + i);
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, pf: { lista, pin, t: Math.min(+x.t || Date.now(), Date.now() + 6e4) } }));
    return R({ ok: true });
  }
  if (rota === "/pin/pedir") { // esqueci o PIN: manda um código de 6 dígitos para o e-mail da conta
    if (!q.conta.e) return ERR("Sua conta n\u00e3o tem e-mail cadastrado.");
    if (!(await limite(env, "pp:" + q.u, 3, 3600))) return ERR("Muitos pedidos. Tente mais tarde.", 429);
    const cod = cod6();
    await env.DREKZ_SYNC.put("pc:" + q.u, JSON.stringify({ h: await sha(cod + q.u + "pin"), x: 0 }), { expirationTtl: 900 });
    const ok = await enviaEmail(env, q.conta.e, "C\u00f3digo para redefinir o PIN do Drekz TV", "Seu c\u00f3digo para remover o PIN dos perfis: " + cod + "\n\nEle vale por 15 minutos. Se n\u00e3o foi voc\u00ea, ignore este e-mail.");
    if (!ok) return ERR(mailOk(env) ? "N\u00e3o consegui enviar o e-mail agora." : "E-mail ainda n\u00e3o configurado no servidor.", 503);
    return R({ ok: true });
  }
  if (rota === "/pin/validar") {
    const rc = await env.DREKZ_SYNC.get("pc:" + q.u, "json");
    if (!rc) return ERR("C\u00f3digo incorreto ou expirado.", 401);
    if (rc.x >= 5) { await env.DREKZ_SYNC.delete("pc:" + q.u); return ERR("Muitas tentativas erradas. Pe\u00e7a outro c\u00f3digo.", 429); }
    if (!igual(await sha(String(b.c || "").replace(/\D/g, "") + q.u + "pin"), rc.h)) { await env.DREKZ_SYNC.put("pc:" + q.u, JSON.stringify({ ...rc, x: rc.x + 1 }), { expirationTtl: 900 }); return ERR("C\u00f3digo incorreto ou expirado.", 401); }
    await env.DREKZ_SYNC.delete("pc:" + q.u);
    const pf = q.conta.pf || { lista: [{ id: "1", n: "", av: "", r: "L", l: 0 }], t: Date.now() };
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, pf: { ...pf, pin: "", t: Date.now() } }));
    return R({ ok: true });
  }
  if (rota === "/legenda/buscar") { // procura legendas pelo id do TMDB
    if (!env.OS_KEY) return ERR("Legendas ainda n\u00e3o configuradas no servidor.", 503);
    if (!(await limite(env, "lb:" + q.u, 60, 3600))) return ERR("Muitas buscas. Tente mais tarde.", 429);
    const tmdb = parseInt(b.tmdb, 10);
    if (!tmdb) return ERR("Faltou o t\u00edtulo.");
    const serie = !!b.serie, se = parseInt(b.s, 10) || 0, ep = parseInt(b.e, 10) || 0;
    if (serie && (!se || !ep)) return ERR("Faltou temporada e epis\u00f3dio.");
    const idioma = /^[a-z]{2}(-[a-z]{2})?$/i.test(b.l || "") ? String(b.l).toLowerCase() : "pt-br,pt-pt";
    const chave = "ls:" + (serie ? "s" + tmdb + "_" + se + "_" + ep : "f" + tmdb) + ":" + idioma;
    const c = await env.DREKZ_SYNC.get(chave, "json");
    if (c) return R({ ok: true, itens: c });
    const qs = new URLSearchParams(serie ? { parent_tmdb_id: String(tmdb), season_number: String(se), episode_number: String(ep), type: "episode", languages: idioma, order_by: "download_count", order_direction: "desc" } : { tmdb_id: String(tmdb), type: "movie", languages: idioma, order_by: "download_count", order_direction: "desc" });
    qs.sort();
    const r = await fetch(OS + "/subtitles?" + qs, { headers: osH(env) });
    if (!r.ok) return ERR("O servi\u00e7o de legendas n\u00e3o respondeu (" + r.status + ").", 502);
    const j = await r.json();
    const itens = (j.data || []).map((d) => { const a = d.attributes || {}, f = (a.files || [])[0] || {}; return { id: f.file_id, l: a.language, n: (a.release || f.file_name || "").slice(0, 80), d: a.download_count || 0, ai: !!(a.ai_translated || a.machine_translated) }; }).filter((x) => x.id).slice(0, 8);
    await env.DREKZ_SYNC.put(chave, JSON.stringify(itens), { expirationTtl: 86400 });
    return R({ ok: true, itens });
  }
  if (rota === "/legenda/baixar") { // baixa uma legenda (com cache) e devolve em WebVTT
    if (!env.OS_KEY) return ERR("Legendas ainda n\u00e3o configuradas no servidor.", 503);
    const fid = parseInt(b.id, 10);
    if (!fid) return ERR("Legenda inv\u00e1lida.");
    const ck = "lg:" + fid;
    const c = await env.DREKZ_SYNC.get(ck);
    if (c) return R({ ok: true, vtt: c, cache: true });
    if (!(await limite(env, "ld:" + q.u, 20, 3600))) return ERR("Muitos downloads. Tente mais tarde.", 429);
    let tok = await osToken(env, false);
    const baixa = (t) => fetch(OS + "/download", { method: "POST", headers: osH(env, t), body: JSON.stringify({ file_id: fid, sub_format: "srt" }) });
    let r = await baixa(tok);
    if (r.status === 401 && tok) { tok = await osToken(env, true); r = await baixa(tok); }
    if (r.status === 406) return ERR("O limite di\u00e1rio de downloads de legendas acabou. Tente amanh\u00e3.", 429);
    if (!r.ok) return ERR("N\u00e3o consegui baixar a legenda (" + r.status + ").", 502);
    const j = await r.json();
    if (!j.link || !/^https:\/\//.test(j.link)) return ERR("Resposta inesperada do servi\u00e7o de legendas.", 502);
    const f = await fetch(j.link);
    if (!f.ok) return ERR("N\u00e3o consegui baixar o arquivo da legenda.", 502);
    const buf = await f.arrayBuffer();
    if (buf.byteLength > 600000) return ERR("Legenda grande demais.");
    const vtt = srt2vtt(decodificaTexto(buf));
    await env.DREKZ_SYNC.put(ck, vtt, { expirationTtl: 31536000 });
    return R({ ok: true, vtt });
  }
  if (rota === "/avatar") {
    const v = String(b.a || "");
    if (v && !/^p([1-9]|[1-3][0-9]|4[01])$/.test(v) && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)) return ERR("Imagem inválida.");
    if (v.length > 42000) return ERR("Imagem muito grande.", 413);
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, av: v }));
    return R({ ok: true });
  }
  if (rota === "/eu") return R({ ok: true, u: q.u, email: q.conta.e || "" });

  if (rota === "/sync") {
    // sem limitador aqui (cada limitador custa 1 gravação no KV, e o plano grátis só tem 1.000/dia);
    // e só grava quando algo realmente mudou: sincronização "sem novidade" custa só leituras
    if (!q.conta.tk) await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify(comTk(q.conta))); // conta antiga: marca este aparelho como logado (uma vez)
    const pedido = await env.DREKZ_SYNC.get("ap:" + q.u, "json");
    const ap = pedido && pedido.cod ? { c: pedido.cod, n: pedido.n } : undefined;
    const pid = /^[2-5]$/.test(String(b.pid)) ? String(b.pid) : "", dk = "d:" + q.u + (pid ? "~" + pid : "");
    const atual = (await env.DREKZ_SYNC.get(dk, "json")) || { prog: {}, fav: {} };
    const prog = juntaProg(atual.prog, limpaProg(b.prog)), fav = junta(atual.fav, limpaFav(b.fav), MAX_FAV), lst = junta(atual.lst, limpaLst(b.lst), MAX_LST), hrs = juntaHrs(atual.hrs, b.hrs);
    const igual0 = JSON.stringify({ prog: atual.prog, fav: atual.fav, lst: atual.lst || {}, hrs: atual.hrs || {} }) === JSON.stringify({ prog, fav, lst, hrs });
    const t = igual0 && atual.t ? atual.t : Date.now();
    if (!igual0) await env.DREKZ_SYNC.put(dk, JSON.stringify({ prog, fav, lst, hrs, t }));
    const av = q.conta.av || "", avh = av ? (await sha(av)).slice(0, 8) : "";
    return R({ ok: true, prog, fav, lst, hrs, t, ap, u: q.u, email: q.conta.e || "", pft: (q.conta.pf && q.conta.pf.t) || 0, ...(q.conta.pf && (q.conta.pf.t || 0) > (+b.pft || 0) ? { pf: q.conta.pf } : {}), ...(String(b.avh || "") !== avh ? { av, avh } : {}) });
  }
  if (rota === "/sair-todos") { // desconecta todos os aparelhos
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, v: (q.conta.v || 0) + 1, tk: [] }));
    return R({ ok: true });
  }
  if (rota === "/senha") {
    if (!(await limite(env, "us:" + q.u, 10, 600))) return ERR("Muitas tentativas.", 429);
    if (!senhaOk(b.n) || !(await confere(String(b.p || ""), q.conta))) return ERR("Senha atual incorreta ou nova senha inválida.", 401);
    const r = await hashar(b.n), v = (q.conta.v || 0) + 1;
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify({ ...q.conta, ...r, v, tk: [Date.now()] }));
    return R({ ok: true, token: await novoToken(env, q.u, v) });
  }
  if (rota === "/apagar") { // apaga a conta e os dados (LGPD)
    if (!(await confere(String(b.p || ""), q.conta))) return ERR("Senha incorreta.", 401);
    await env.DREKZ_SYNC.delete("u:" + q.u); await env.DREKZ_SYNC.delete("d:" + q.u); for (const i of [2, 3, 4, 5]) await env.DREKZ_SYNC.delete("d:" + q.u + "~" + i); if (q.conta.e) await env.DREKZ_SYNC.delete("em:" + q.conta.e);
    return R({ ok: true });
  }
  // --- vincular TV por código: a TV pede um código, o celular (já logado) confirma, a TV recebe a sessão
  if (rota === "/vinc/ok") {
    if (!(await limite(env, "vk:" + ip, 30, 600))) return ERR("Muitas tentativas.", 429);
    const c = String(b.c || "").replace(/\D/g, ""); if (c.length !== 6) return ERR("Código inválido.");
    const x = await env.DREKZ_SYNC.get("vc:" + c, "json"); if (!x) return ERR("Código não encontrado ou expirado.", 404);
    // IP do celular na rede local (só aceita endereço privado): a TV conecta direto, mesmo com vários Wi-Fi/sub-redes
    const li = String(b.ip || ""), m4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(li);
    const priv = m4 && m4.slice(1).every((n) => +n <= 255) && (+m4[1] === 10 || (+m4[1] === 172 && +m4[2] >= 16 && +m4[2] <= 31) || (+m4[1] === 192 && +m4[2] === 168));
    await env.DREKZ_SYNC.put("u:" + q.u, JSON.stringify(comTk(q.conta)));
    await env.DREKZ_SYNC.put("vc:" + c, JSON.stringify({ ...x, tk: await novoToken(env, q.u, q.conta.v || 0), u: q.u, ...(priv ? { ip: li } : {}) }), { expirationTtl: 300 });
    return R({ ok: true });
  }
  return ERR("rota", 404);
}

// a TV ainda não está logada: rotas sem token
export async function trataTV(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  if (req.method !== "POST") return ERR("método", 405);
  if (!env.DREKZ_SYNC) return ERR("KV não configurado", 500);
  const rota = new URL(req.url).pathname.replace(/\/+$/, "");
  let b; try { b = await corpo(req); } catch (e) { return ERR("corpo muito grande", 413); }
  const ip = req.headers.get("cf-connecting-ip") || "x";
  if (rota === "/vinc/novo") {
    if (!(await limite(env, "vn:" + ip, 20, 600))) return ERR("Muitas tentativas.", 429);
    const s = String(b.s || ""); if (s.length < 12 || s.length > 80) return ERR("pedido inválido");
    for (let i = 0; i < 5; i++) {
      const c = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
      if (!(await env.DREKZ_SYNC.get("vc:" + c))) { await env.DREKZ_SYNC.put("vc:" + c, JSON.stringify({ s: await sha(s) }), { expirationTtl: 300 }); return R({ ok: true, c }); }
    }
    return ERR("tente de novo", 503);
  }
  if (rota === "/vinc/ver") {
    if (!(await limite(env, "vv:" + ip, 400, 600))) return ERR("Muitas tentativas.", 429);
    const c = String(b.c || "").replace(/\D/g, ""), x = await env.DREKZ_SYNC.get("vc:" + c, "json");
    if (!x) return R({ ok: true, st: "expirou" });
    if (!x.tk) return R({ ok: true, st: "espera" });
    if (!igual(x.s, await sha(String(b.s || "")))) return ERR("não autorizado", 401);
    await env.DREKZ_SYNC.delete("vc:" + c);
    return R({ ok: true, st: "ok", u: x.u, token: x.tk, ip: x.ip || "" });
  }
  return ERR("rota", 404);
}

export default {
  async fetch(req, env) {
    try { const rota = new URL(req.url).pathname; return /^\/vinc\/(novo|ver)\/?$/.test(rota) ? await trataTV(req, env) : await trata(req, env); }
    catch (e) { return ERR("erro interno", 500); }
  },
};