#!/usr/bin/env python3
"""Uso: python3 fonte/tools/lancar.py VERSAO BUILD "notas"   (ex.: 2.2.47 164 "Correcoes")
Monta o nucleo, sobe a versao, publica a atualizacao (OTA), atualiza celular/Box, espera os APKs e publica os manifestos.
Tambem gera os instaladores de TV em baixar/tv/ (pacotes.py).
Espera as pastas drekz-connect e drekz-tv-box ao lado de drekz-updates (clones do GitHub)."""
import os, re, sys, json, subprocess, time
ver, build, notas = sys.argv[1], int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else ""
U = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
base = os.path.dirname(U)
TR = "\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_0154PZxiRVpr4gwDdF6xQeva"
def sh(c, cwd=None, ok=False):
    r = subprocess.run(c, shell=True, cwd=cwd, capture_output=True, text=True)
    if r.returncode and not ok: sys.exit("ERRO: %s\n%s%s" % (c, r.stdout, r.stderr))
    return r.stdout.strip()
sh("python3 fonte/tools/montar.py", U)
sh("node fonte/tools/verifica.js", U)
p = os.path.join(U, 'v2', 'drekz2.js'); s = open(p, encoding='utf-8').read()
s = re.sub(r'var VER = "[^"]+"', 'var VER = "%s"' % ver, s, 1); open(p, 'w', encoding='utf-8', newline='').write(s)
# o numero de versao fica tambem nos modulos (cabecalho/onde estiver)
for f in os.listdir(os.path.join(U, 'fonte', 'modulos')):
    fp = os.path.join(U, 'fonte', 'modulos', f)
    if f.endswith('.js'):
        t = open(fp, encoding='utf-8', newline='').read(); n = re.sub(r'var VER = "[^"]+"', 'var VER = "%s"' % ver, t, 1)
        if n != t: open(fp, 'w', encoding='utf-8', newline='').write(n)
sh('python3 publicar_v2.py %d %s "%s"' % (build, ver, notas), U)
runs = {}
for repo, dest in (("drekz-connect", "app/src/main/assets/tv/drekz-tv.js"), ("drekz-tv-box", "app/src/main/assets/drekz-tv.js")):
    R = os.path.join(base, repo); sh("git pull -q", R, True)
    sh('cp "%s" "%s"' % (p, os.path.join(R, dest)))
    g = os.path.join(R, 'app', 'build.gradle'); t = open(g).read()
    open(g, 'w').write(re.sub(r'versionName "[^"]+"', 'versionName "%s-pre-alpha"' % ver, t))
    for _ix in ('app/src/main/assets/tv/index.html', 'app/src/main/assets/index.html'):
        _fx = os.path.join(R, _ix)
        if os.path.exists(_fx):
            _t = open(_fx, encoding='utf-8', newline='').read(); _n = re.sub(r'var EMB=\d+', 'var EMB=%d' % build, _t, 1)
            if _n != _t: open(_fx, 'w', encoding='utf-8', newline='').write(_n)
    mh = os.path.join(R, 'app/src/main/assets/mobile.html')
    if os.path.exists(mh):
        _m = open(mh, encoding='utf-8').read()
        if _m: open(mh, 'w', encoding='utf-8').write(re.sub(r'Pre-Alpha \d+\.\d+\.\d+', 'Pre-Alpha ' + ver, _m))
    sh('git add -A && git commit -qm "Versao %s (core build %d): %s%s"' % (ver, build, notas.replace('"', "'"), TR), R)
    sh("git push -q", R)
    runs[repo] = None
sha = {r: sh("git rev-parse HEAD", os.path.join(base, r)) for r in runs}
time.sleep(25)
nums = {}
for repo in runs:
    for _ in range(40):
        j = json.loads(sh("gh api 'repos/JogadorUm/%s/actions/runs?per_page=5'" % repo))
        r = [x for x in j['workflow_runs'] if x['head_sha'] == sha[repo]]
        if r and r[0]['status'] == 'completed':
            if r[0]['conclusion'] != 'success': sys.exit('CI falhou em ' + repo)
            nums[repo] = r[0]['run_number']; break
        time.sleep(20)
    else: sys.exit('CI demorou demais em ' + repo)
for repo, arq, scr in (("drekz-connect", "apk/DrekzConnect.apk", "publicar_apk.py"), ("drekz-tv-box", "apk/DrekzTV-Box.apk", "publicar_box.py")):
    aid = sh("gh api repos/JogadorUm/%s/releases/tags/pre-alpha --jq '.assets[0].id'" % repo)
    sh('gh api -H "Accept: application/octet-stream" repos/JogadorUm/%s/releases/assets/%s > %s' % (repo, aid, arq), U)
    sh('python3 %s %d %s "%s"' % (scr, nums[repo] + 100, ver, notas), U)
sh('python3 fonte/tools/pacotes.py %s %d' % (ver, build), U)
sh('git add -A && git commit -qm "Release %s%s" && git push -q' % (ver, TR), U)
print("Lancado", ver, "build", build, "- APKs em", os.path.join(U, "apk"))
