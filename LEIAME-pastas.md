# Pastas deste repositório (além do que publica o app)
- `fonte/` — núcleo do Drekz TV 2 dividido em módulos + `montar.py` + `lancar.py` (veja fonte/README.md)
- `pc/` — app Windows (Electron); compila sozinho no GitHub Actions e publica em Releases (`pc-pre-alpha`)
- `roku/` — canal Roku (só Ao vivo). Instalação em `roku/LEIAME-Roku.txt`. Zip: `cd roku && zip -r ../DrekzTV-Roku.zip manifest source components images`
- `remendos/` — scripts que aplicaram o visual novo 2.2.45 (grade, ao vivo, login, início, detalhe) sobre o núcleo
- `testes/` — scripts Playwright de captura de tela/teste da TV (harness.js tem os mocks)
- `telas/` — capturas de tela da 2.2.45 para referência
- `samsung/` — config.xml e index.html usados para montar o .wgt
- `baixar/` — instaladores prontos: `baixar/tv/` (Samsung .wgt, Android TV/Box .apk, Roku .zip; gerados por `fonte/tools/pacotes.py` a cada release) e `baixar/pc/` (link do instalador Windows)
