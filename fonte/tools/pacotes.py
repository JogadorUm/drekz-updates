#!/usr/bin/env python3
"""Uso: python3 fonte/tools/pacotes.py VERSAO BUILD
Gera os instaladores de TV em baixar/tv/ (Samsung .wgt, Roku .zip, Android TV/Box .apk) a partir do codigo atual.
O lancar.py chama isto sozinho a cada versao."""
import os, re, sys, shutil, zipfile
ver, build = sys.argv[1], sys.argv[2]
U = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = os.path.join(U, 'baixar', 'tv'); os.makedirs(D, exist_ok=True)
S = os.path.join(U, 'fonte', 'samsung')
def sub(path, pat, rep):
    t = open(path, encoding='utf-8', newline='').read(); n = re.sub(pat, rep, t, 1)
    open(path, 'w', encoding='utf-8', newline='').write(n)
sub(os.path.join(S, 'config.xml'), r'(<widget[^>]*?\sversion=")[^"]+(")', r'\g<1>%s\g<2>' % ver)
sub(os.path.join(S, 'index.html'), r'var EMB=\d+', 'var EMB=%s' % build)
shutil.copy(os.path.join(U, 'v2', 'drekz2.js'), os.path.join(S, 'drekz-tv.js'))
def zipdir(destino, pasta, itens=None):
    if os.path.exists(destino): os.remove(destino)
    with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as z:
        for raiz, _, arqs in os.walk(pasta):
            for a in sorted(arqs):
                f = os.path.join(raiz, a); rel = os.path.relpath(f, pasta)
                if itens and rel.split(os.sep)[0] not in itens: continue
                z.write(f, rel)
zipdir(os.path.join(D, 'DrekzTV-Samsung.wgt'), S)
R = os.path.join(U, 'roku')
sub(os.path.join(R, 'manifest'), r'build_version=\d+', 'build_version=%s' % ver.split('.')[-1])
zipdir(os.path.join(D, 'DrekzTV-Roku.zip'), R, {'manifest', 'source', 'components', 'images'})
box = os.path.join(U, 'apk', 'DrekzTV-Box.apk')
if os.path.exists(box): shutil.copy(box, os.path.join(D, 'DrekzTV-AndroidTV-Box.apk'))
open(os.path.join(D, 'VERSAO.txt'), 'w').write('Drekz TV %s (nucleo %s)\n' % (ver, build))
print('pacotes de TV prontos em', D)
