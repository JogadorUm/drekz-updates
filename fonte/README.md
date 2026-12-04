# Fonte do Drekz TV 2 (reconstruída)

Reconstruída em 04/12/2026 a partir do `v2/drekz2.js` publicado (2.2.46), porque a pasta de trabalho original foi perdida.
- `modulos/` — o núcleo dividido por arquivo (util, nav, data, store, listas, player, watch, screens, conta, style.css, main…). `ORDEM.txt` dá a ordem de montagem.
- `tools/montar.py` — junta os módulos em `v2/drekz2.js` (idêntico ao publicado se nada for editado).
- `tools/lancar.py VERSAO BUILD "notas"` — monta, sobe versão, publica OTA, atualiza celular e Box, espera os APKs e publica os manifestos.

Diferença do original: não é mais ES modules (import/export); é o código já unido pelo esbuild, dividido nos mesmos arquivos. Edite o módulo e rode `montar.py`.
Wgt da Samsung: montado à mão a partir de `drekz2.js` + `pc/app`-like index (veja `samsung/`).
