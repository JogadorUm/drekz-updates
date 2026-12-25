#!/usr/bin/env python3
"""Banca Drekz: 5 papeis que vigiam o app e prestam contas.
Roda sozinha (GitHub Actions, de 6 em 6 horas) ou na hora: python3 banca/banca.py
Nao usa IA nem chaves: sao regras fixas e medicoes. Resultado em banca/relatorios/ULTIMO.md."""
import json, os, re, glob, subprocess, datetime, collections, sys, xml.dom.minidom as mx

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LOGS = os.environ.get('LOGS_DIR', os.path.abspath(os.path.join(RAIZ, '..', 'drekz-logs')))
ESTADO = os.path.join(RAIZ, 'banca', 'estado.json')
AGORA = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
PAPEIS = ['Vigia de Logs', 'Vigia de Interface e Versao', 'Supervisor', 'Gerente', 'Comunicador']


def lj(p, d=None):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception: return d


def sh(c):
    try: return subprocess.run(c, shell=True, cwd=RAIZ, capture_output=True, text=True, timeout=120)
    except Exception as e: return None


def vk(v):
    try: return tuple(int(x) for x in str(v).split('.'))
    except Exception: return (0,)

# ---------- 1. Vigia de Logs ----------
def vigia_logs(janela_dias=2):
    ach, ok = [], True
    atual = vk((lj(os.path.join(RAIZ, 'v2', 'versao.json'), {}) or {}).get('versao', '0'))
    if not os.path.isdir(os.path.join(LOGS, 'logs')):
        return [dict(id='logs-ausentes', sev=2, txt='Pasta de logs nao encontrada; nao foi possivel olhar os erros.', prova=LOGS)], False
    sh('git -C "%s" pull -q' % LOGS)
    corte = (AGORA - datetime.timedelta(days=janela_dias)).strftime('%Y-%m-%d')
    erros = collections.Counter(); hosts = collections.defaultdict(lambda: [0, 0]); trav = collections.Counter(); sess = 0
    for f in glob.glob(os.path.join(LOGS, 'logs', '*', '*', '*.json')):
        dia = f.split(os.sep)[-3]
        if dia < corte: continue
        d = lj(f, {}) or {}; dev = d.get('dev', {}); sess += 1
        for e in d.get('ev', []):
            k = e.get('k', '')
            if k == 'js_erro': erros[(str(e.get('msg', ''))[:110], dev.get('ver', '?'))] += 1
            if k in ('vod_ok', 'live_ok'): hosts[e.get('host', '?')][0] += 1
            if k in ('vod_falha', 'live_falha'): hosts[e.get('host', '?')][1] += 1
            if k == 'trava' and (e.get('ms') or 0) > 8000: trav[e.get('host', '?')] += 1
    for (m, v), n in erros.most_common(5):
        velho = vk(v) < atual
        ach.append(dict(id='js:' + m[:60], sev=1 if velho else 3, txt='Erro de codigo (%dx, v%s%s): %s' % (n, v, ', versao antiga: pode ja estar corrigido' if velho else '', m), prova='eventos js_erro'))
    for h, (g, b) in sorted(hosts.items(), key=lambda x: -x[1][1])[:3]:
        if b >= 3 and b / max(1, g + b) > 0.5:
            ach.append(dict(id='host:' + h, sev=1, txt='Fonte %s falha %d de %d vezes (so reordena, nao e bug do app).' % (h, b, g + b), prova='vod/live_falha'))
    for h, n in trav.most_common(2):
        if n >= 15: ach.append(dict(id='trava:' + h, sev=1, txt='%d travadas longas (>8 s) em %s.' % (n, h), prova='eventos trava'))
    return ach, True, sess

# ---------- 2. Vigia de Interface e Versao ----------
def vigia_interface():
    ach = []
    ver = lj(os.path.join(RAIZ, 'v2', 'versao.json'), {})
    b, v = ver.get('build', 0), ver.get('versao', '?')
    # arquivos de pacote x versao
    vt = open(os.path.join(RAIZ, 'baixar', 'tv', 'VERSAO.txt'), encoding='utf-8', errors='ignore').read() if os.path.exists(os.path.join(RAIZ, 'baixar', 'tv', 'VERSAO.txt')) else ''
    if v not in vt: ach.append(dict(id='pacote-velho', sev=2, txt='Pacotes de TV (baixar/tv) nao estao na versao %s publicada.' % v, prova='VERSAO.txt'))
    # config.xml da Samsung
    try:
        d = mx.parse(os.path.join(RAIZ, 'fonte', 'samsung', 'config.xml'))
        if not d.documentElement.getAttribute('version'): raise ValueError('sem versao')
    except Exception as e:
        ach.append(dict(id='config-xml', sev=3, txt='config.xml da Samsung invalido (a TV nao abriria o app): %s' % e, prova='fonte/samsung/config.xml'))
    # cores antigas (roxo/verde-agua) fora da paleta nova
    velhas = re.compile(r'#(8d73ff|a995ff|2ee6a6|0b0e16|33276f|7a2f66)\b', re.I)
    sujos = []
    for p in glob.glob(os.path.join(RAIZ, 'fonte', 'modulos', '*.js')) + glob.glob(os.path.join(RAIZ, 'fonte', 'modulos', '*.css')) + glob.glob(os.path.join(RAIZ, 'conta', '*.html')):
        if '18b-avatar' in p: continue
        n = len(velhas.findall(open(p, encoding='utf-8', errors='ignore').read()))
        if n: sujos.append('%s(%d)' % (os.path.basename(p), n))
    if sujos: ach.append(dict(id='cores-antigas', sev=1, txt='Cores antigas ainda em uso: ' + ', '.join(sujos[:6]), prova='paleta nova: #0D0E12/#FF6B4A'))
    # sintaxe do nucleo
    r = sh('node --check v2/drekz2.js')
    if r is not None and r.returncode != 0: ach.append(dict(id='sintaxe', sev=3, txt='v2/drekz2.js com erro de sintaxe.', prova=(r.stderr or '')[:120]))
    # desatualizados nos logs
    desat, tot = collections.Counter(), collections.Counter()
    if os.path.isdir(os.path.join(LOGS, 'logs')):
        corte = (AGORA - datetime.timedelta(days=3)).strftime('%Y-%m-%d')
        vistos = {}
        for f in glob.glob(os.path.join(LOGS, 'logs', '*', '*', '*.json')):
            if f.split(os.sep)[-3] < corte: continue
            d = lj(f, {}) or {}; dev = d.get('dev', {})
            vistos[d.get('id')] = (dev.get('plat', '?'), dev.get('ver', '0'))
        for pl, vv in vistos.values():
            tot[pl] += 1
            if vk(vv) < vk(v)[:2] + (max(0, vk(v)[2] - 3),) if len(vk(v)) >= 3 else False: desat[pl] += 1
        for pl in tot:
            if tot[pl] >= 3 and desat[pl] / tot[pl] > 0.4:
                ach.append(dict(id='desat:' + pl, sev=1, txt='%d de %d aparelhos %s estao 3+ versoes atras (atualizacao pode nao estar chegando).' % (desat[pl], tot[pl], pl), prova='ultimos 3 dias'))
    return ach, (v, b)

# ---------- estado, nota e presente ----------
def carrega():
    e = lj(ESTADO, None) or {}
    e.setdefault('ciclos', 0); e.setdefault('abertos', {}); e.setdefault('placar', {p: dict(estrelas=0, recentes=[], presentes=0) for p in PAPEIS})
    for p in PAPEIS: e['placar'].setdefault(p, dict(estrelas=0, recentes=[], presentes=0))
    return e


def main():
    est = carrega(); est['ciclos'] += 1
    erros_papel = {}
    r1 = None; r2 = None
    try: r1 = vigia_logs()
    except Exception as e: erros_papel[PAPEIS[0]] = str(e)
    try: r2 = vigia_interface()
    except Exception as e: erros_papel[PAPEIS[1]] = str(e)
    f1, logs_ok, sess = (r1 + (0,))[:3] if r1 else ([], False, 0)
    f2, versao = r2 if r2 else ([], ('?', 0))
    todos = [dict(x, de='logs') for x in f1] + [dict(x, de='interface') for x in f2]
    # --- Supervisor: confere o trabalho dos dois ---
    fb = []
    for x in todos:
        if not x.get('prova'): fb.append('Achado sem prova: ' + x['id'])
    if not logs_ok: fb.append('Vigia de Logs nao conseguiu ler os logs neste ciclo.')
    if r1 and sess == 0: fb.append('Vigia de Logs: nenhuma sessao recente nos logs (coleta parada ou semana calma?).')
    if len(todos) > 10: fb.append('Muitos achados de uma vez (%d): possivel falso alarme.' % len(todos))
    # --- Gerente: abre, repete ou fecha pendencias ---
    ids = {x['id'] for x in todos}
    for x in todos:
        a = est['abertos'].get(x['id'])
        if a: a['vezes'] += 1; a['ultimo'] = AGORA.isoformat()[:16]; a['txt'] = x['txt']; a['sev'] = x['sev']
        else: est['abertos'][x['id']] = dict(txt=x['txt'], sev=x['sev'], de=x['de'], desde=AGORA.isoformat()[:16], ultimo=AGORA.isoformat()[:16], vezes=1)
    resolvidos = [k for k in list(est['abertos']) if k not in ids and logs_ok and not erros_papel]
    for k in resolvidos: est['abertos'].pop(k)
    parados = [k for k, a in est['abertos'].items() if a['sev'] >= 3 and a['vezes'] >= 3]
    for k in parados: fb.append('Pendencia grave sem solucao ha %d ciclos: %s' % (est['abertos'][k]['vezes'], k))
    # --- notas do ciclo (criterios objetivos) ---
    notas = {}
    notas[PAPEIS[0]] = 0 if PAPEIS[0] in erros_papel or not logs_ok else 1 + (1 if all(x.get('prova') for x in f1) else 0)
    notas[PAPEIS[1]] = 0 if PAPEIS[1] in erros_papel else 1 + (1 if all(x.get('prova') for x in f2) else 0)
    notas[PAPEIS[2]] = 1 + (1 if fb or not todos else 0)  # achou algo a corrigir, ou confirmou que esta tudo limpo
    graves = [k for k, a in est['abertos'].items() if a['sev'] >= 3]
    notas[PAPEIS[3]] = (2 if not graves else (1 if not parados else 0))
    notas[PAPEIS[4]] = 2
    est['ultimo_ciclo'] = AGORA.isoformat()[:16]
    pres = []
    for p, n in notas.items():
        pl = est['placar'][p]; pl['estrelas'] += n; pl['recentes'] = (pl['recentes'] + [n])[-7:]
        novos = pl['estrelas'] // 10
        if novos > pl['presentes']: pres.append(p); pl['presentes'] = novos
    # --- Comunicador: relatorio em portugues simples ---
    L = ['# Relatorio da Banca Drekz', '', 'Ciclo %d, %s (UTC). App publicado: %s (build %s).' % (est['ciclos'], AGORA.strftime('%d/%m/%Y %H:%M'), versao[0], versao[1]), '']
    L.append('## Resumo')
    if not est['abertos']: L.append('Tudo certo: nenhum problema aberto.')
    else:
        L.append('%d problema(s) aberto(s), %d grave(s).' % (len(est['abertos']), len(graves)))
    if resolvidos: L.append('Resolvidos desde o ultimo ciclo: ' + ', '.join(resolvidos))
    L += ['', '## Problemas abertos (por gravidade)']
    for k, a in sorted(est['abertos'].items(), key=lambda x: -x[1]['sev']):
        L.append('- [%s] %s (visto %dx desde %s)' % ({3: 'GRAVE', 2: 'MEDIO', 1: 'LEVE'}.get(a['sev'], '?'), a['txt'], a['vezes'], a['desde']))
    L += ['', '## Feedback do Supervisor para o Gerente']
    L += ['- ' + x for x in fb] or ['- Nada a reclamar neste ciclo.']
    if erros_papel: L += ['', '## Falhas dos proprios vigias'] + ['- %s: %s' % kv for kv in erros_papel.items()]
    L += ['', '## Placar (estrelas; 10 estrelas = 1 presente)']
    for p in PAPEIS:
        pl = est['placar'][p]; rec = pl['recentes']
        media = sum(rec) / max(1, len(rec))
        sit = 'candidato a substituicao' if len(rec) >= 5 and media < 0.8 else 'bem'
        L.append('- %s: %d estrelas, %d presente(s), ultimas notas %s -> %s' % (p, pl['estrelas'], pl['presentes'], rec, sit))
    if pres: L += ['', 'Presente ganho neste ciclo: ' + ', '.join(pres)]
    L += ['', '_Os presentes sao simbolicos: servem para voce ver quem rende e quem precisa ser trocado._']
    txt = '\n'.join(L) + '\n'
    os.makedirs(os.path.join(RAIZ, 'banca', 'relatorios'), exist_ok=True)
    open(os.path.join(RAIZ, 'banca', 'relatorios', 'ULTIMO.md'), 'w', encoding='utf-8').write(txt)
    open(os.path.join(RAIZ, 'banca', 'relatorios', AGORA.strftime('%Y-%m-%d_%H%M') + '.md'), 'w', encoding='utf-8').write(txt)
    # guarda so os ultimos 40 relatorios
    for f in sorted(glob.glob(os.path.join(RAIZ, 'banca', 'relatorios', '2*.md')))[:-40]: os.remove(f)
    json.dump(est, open(ESTADO, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(txt)

if __name__ == '__main__':
    main()
