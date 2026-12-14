sub init()
    m.lista = m.top.findNode("lista")
    m.video = m.top.findNode("video")
    m.faixa = m.top.findNode("faixa")
    m.msg = m.top.findNode("msg")
    m.intro = m.top.findNode("intro")
    m.menu = m.top.findNode("menu")
    m.rows = m.top.findNode("rows")
    m.dAcoes = m.top.findNode("dAcoes")
    m.temps = m.top.findNode("temps")
    m.eps = m.top.findNode("eps")
    m.cAcoes = m.top.findNode("cAcoes")
    m.todos = []
    m.cats = ["Todos"]
    m.catIdx = 0
    m.filtrados = []
    m.idx = 0
    m.fonte = 0
    m.tocando = false
    m.vod = false
    m.reqs = []
    m.fichas = []
    m.porId = {}
    m.prog = {}
    m.favs = {}
    m.seasons = []
    m.det = invalid
    m.cur = invalid
    m.tela = "tv"
    m.syncUrl = "https://drekz-conta.alexandremendonca2612.workers.dev"
    m.siteUrl = "https://jogadorum.github.io/drekz-updates/"
    m.token = regLe("tok")
    m.user = regLe("usr")
    m.vincC = ""
    m.vincSeg = ""
    m.ocupado = false
    m.pendRetomar = false

    fonte("marca", "BoldSystemFontFile", 30)
    fonte("menuUser", "SystemFontFile", 22)
    fonte("titulo", "BoldSystemFontFile", 54)
    fonte("contagem", "SystemFontFile", 28)
    fonte("filtro", "BoldSystemFontFile", 28)
    fonte("chipTxt", "BoldSystemFontFile", 20)
    fonte("pCat", "SystemFontFile", 26)
    fonte("pSigla", "BoldSystemFontFile", 38)
    fonte("pNome", "BoldSystemFontFile", 50)
    fonte("pDesc", "SystemFontFile", 28)
    fonte("pDica", "SystemFontFile", 24)
    fonte("msg", "SystemFontFile", 26)
    fonte("fNome", "BoldSystemFontFile", 38)
    fonte("fCat", "SystemFontFile", 28)
    fonte("catTitulo", "BoldSystemFontFile", 54)
    fonte("catInfo", "SystemFontFile", 26)
    fonte("dTitulo", "BoldSystemFontFile", 54)
    fonte("dMeta", "SystemFontFile", 28)
    fonte("dSinopse", "SystemFontFile", 28)
    fonte("eTitulo", "BoldSystemFontFile", 50)
    fonte("cT1", "BoldSystemFontFile", 54)
    fonte("cT2", "SystemFontFile", 28)
    fonte("cPas", "SystemFontFile", 30)
    fonte("cCod", "BoldSystemFontFile", 80)
    fonte("cSite", "SystemFontFile", 28)

    ni = ["Ao vivo", "Filmes", "S" + chr(233) + "ries", "Minha lista", "Busca", "Conta"]
    m.chaves = ["tv", "filmes", "series", "lista", "busca", "conta"]
    m.menu.content = listaNos(ni)

    m.menu.observeField("itemSelected", "aoMenu")
    m.lista.observeField("itemFocused", "aoMudarItem")
    m.lista.observeField("itemSelected", "aoEscolher")
    m.rows.observeField("rowItemSelected", "aoPoster")
    m.dAcoes.observeField("itemSelected", "aoAcao")
    m.temps.observeField("itemFocused", "aoTemp")
    m.temps.observeField("itemSelected", "aoTempOk")
    m.eps.observeField("itemSelected", "aoEp")
    m.cAcoes.observeField("itemSelected", "aoContaAcao")
    m.video.observeField("state", "aoEstado")
    m.top.findNode("tFaixa").observeField("fire", "escondeFaixa")
    m.top.findNode("tIntro").observeField("fire", "aoFimIntro")
    m.top.findNode("tProg").observeField("fire", "aoTickProg")
    m.top.findNode("tVinc").observeField("fire", "aoTickVinc")
    m.top.findNode("tIntro").control = "start"

    m.msg.text = "Carregando..."
    req("canais", "canais", invalid, invalid, invalid)
    req("fichas", "fichas", invalid, invalid, invalid)
    atualizaMenuUser()
    if m.token = "" then
        ir("conta")
    else
        mostraTela("tv")
        sincroniza()
    end if
    m.menu.setFocus(true)
end sub

sub fonte(id as string, uri as string, tam as integer)
    no = m.top.findNode(id)
    if no = invalid then return
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:" + uri
    f.size = tam
    no.font = f
end sub

function listaNos(arr as object) as object
    raiz = CreateObject("roSGNode", "ContentNode")
    for each t in arr
        n = raiz.CreateChild("ContentNode")
        n.title = t
    end for
    return raiz
end function

function regLe(k as string) as string
    sec = CreateObject("roRegistrySection", "drekz")
    if sec.Exists(k) then return sec.Read(k)
    return ""
end function

sub regGrava(k as string, v as string)
    sec = CreateObject("roRegistrySection", "drekz")
    sec.Write(k, v)
    sec.Flush()
end sub

function agoraMs() as longinteger
    dt = CreateObject("roDateTime")
    return dt.AsSeconds() * 1000&
end function

' ---------- rede ----------
sub req(modo as string, tag as string, url as dynamic, corpo as dynamic, arg as dynamic)
    t = CreateObject("roSGNode", "NetTask")
    t.modo = modo
    t.tag = tag
    if url <> invalid then t.url = url
    if corpo <> invalid then t.corpo = corpo
    if arg <> invalid then t.arg = arg
    t.observeField("resp", "aoNet")
    m.reqs.Push(t)
    if m.reqs.Count() > 40 then m.reqs.Shift()
    t.control = "RUN"
end sub

sub api(rota as string, obj as object, tag as string)
    req("post", tag, m.syncUrl + rota, FormatJson(obj), invalid)
end sub

sub aoNet(ev as object)
    r = ev.getData()
    if r = invalid then return
    tag = r.tag
    if tag = "canais" then
        netCanais(r)
    else if tag = "fichas" then
        netFichas(r)
    else if tag = "tmdb" then
        netTmdb(r)
    else if tag = "filme" then
        netFilme(r)
    else if tag = "serie" then
        netSerie(r)
    else if tag = "vincnovo" then
        netVincNovo(r)
    else if tag = "vincver" then
        netVincVer(r)
    else if tag = "sync" then
        netSync(r)
    end if
end sub

' ---------- menu e telas ----------
sub mostraTela(nome as string)
    for each g in ["tvG", "catG", "detG", "epsG", "contaG"]
        m.top.findNode(g).visible = false
    end for
    if nome = "tv" then m.top.findNode("tvG").visible = true
    if nome = "cat" then m.top.findNode("catG").visible = true
    if nome = "det" then m.top.findNode("detG").visible = true
    if nome = "eps" then m.top.findNode("epsG").visible = true
    if nome = "conta" then m.top.findNode("contaG").visible = true
    m.tela = nome
    m.msg.text = ""
end sub

sub aoMenu()
    i = m.menu.itemSelected
    ir(m.chaves[i])
end sub

sub ir(chave as string)
    if m.token = "" and chave <> "conta" then
        m.msg.text = "Entre na conta para usar o Drekz TV."
        chave = "conta"
    end if
    if chave = "tv" then
        mostraTela("tv")
    else if chave = "filmes" then
        montaCat("Filmes", "filme")
    else if chave = "series" then
        montaCat("S" + chr(233) + "ries", "serie")
    else if chave = "lista" then
        montaCat("Minha lista", "lista")
    else if chave = "busca" then
        montaCat("Busca", "busca")
        abreTeclado()
        return
    else if chave = "conta" then
        telaConta()
    end if
    focaConteudo()
end sub

sub focaConteudo()
    if m.tela = "tv" then
        if m.filtrados.Count() > 0 then m.lista.setFocus(true) else m.top.setFocus(true)
    else if m.tela = "cat" then
        m.rows.setFocus(true)
    else if m.tela = "det" then
        m.dAcoes.setFocus(true)
    else if m.tela = "eps" then
        m.eps.setFocus(true)
    else if m.tela = "conta" then
        m.cAcoes.setFocus(true)
    end if
end sub

sub aoFimIntro()
    m.intro.visible = false
    focaConteudo()
end sub

sub atualizaMenuUser()
    if m.token = "" then
        m.top.findNode("menuUser").text = "Sem conta"
    else
        m.top.findNode("menuUser").text = m.user
    end if
end sub

' ---------- ao vivo ----------
sub netCanais(r as object)
    if not r.ok then
        m.msg.text = "N" + chr(227) + "o consegui baixar os canais (c" + chr(243) + "digo " + r.code.ToStr() + ")."
        return
    end if
    vistos = {}
    m.todos = []
    m.cats = ["Todos"]
    for each c in r.dados
        m.todos.Push(c)
        k = LCase(c.cat)
        if not vistos.DoesExist(k) then
            vistos[k] = true
            m.cats.Push(c.cat)
        end if
    end for
    if m.msg.text = "Carregando..." then m.msg.text = ""
    aplicaFiltro()
    if m.tela = "tv" and not m.intro.visible and not m.vod and not m.tocando and m.menu.hasFocus() = false then m.lista.setFocus(true)
end sub

sub aplicaFiltro()
    m.filtrados = []
    cat = m.cats[m.catIdx]
    for each c in m.todos
        if m.catIdx = 0 or c.cat = cat then m.filtrados.Push(c)
    end for
    raiz = CreateObject("roSGNode", "ContentNode")
    n = 0
    for each c in m.filtrados
        n = n + 1
        no = raiz.CreateChild("ContentNode")
        no.title = c.title
        no.shortDescriptionLine1 = n.ToStr()
    end for
    m.lista.content = raiz
    m.lista.jumpToItem = 0
    m.top.findNode("contagem").text = m.filtrados.Count().ToStr() + " canais"
    m.top.findNode("filtro").text = "<   " + cat + "   >"
    if m.filtrados.Count() > 0 then painel(0)
end sub

sub painel(i as integer)
    if i < 0 or i >= m.filtrados.Count() then return
    c = m.filtrados[i]
    m.top.findNode("pNome").text = c.title
    m.top.findNode("pCat").text = "Canal " + (i + 1).ToStr() + " - " + c.cat
    m.top.findNode("pSigla").text = siglaDe(c.title)
    m.top.findNode("pSig").color = corDe(c.title)
end sub

sub aoMudarItem()
    painel(m.lista.itemFocused)
end sub

sub aoEscolher()
    toca(m.lista.itemSelected)
end sub

sub toca(i as integer)
    if i < 0 or i >= m.filtrados.Count() then return
    m.idx = i
    m.fonte = 0
    m.tocando = true
    m.vod = false
    m.video.visible = true
    m.top.setFocus(true)
    iniciaFonte()
    mostraFaixa()
end sub

sub iniciaFonte()
    c = m.filtrados[m.idx]
    partes = c.fontes[m.fonte].Split("|")
    ct = CreateObject("roSGNode", "ContentNode")
    ct.url = partes[0]
    ct.title = c.title
    ct.live = true
    if Instr(1, LCase(partes[0]), ".mp4") > 0 then ct.streamFormat = "mp4" else ct.streamFormat = "hls"
    cab = []
    if partes.Count() > 1 and partes[1] <> "" then cab.Push("Referer: " + partes[1])
    if partes.Count() > 2 and partes[2] <> "" then cab.Push("User-Agent: " + partes[2])
    if cab.Count() > 0 then ct.HttpHeaders = cab
    m.video.content = ct
    m.video.control = "play"
end sub

sub mostraFaixa()
    if m.vod then
        m.top.findNode("fNome").text = m.cur.titulo
        m.top.findNode("fCat").text = fmtTempo(m.video.position) + " / " + fmtTempo(m.video.duration)
    else
        c = m.filtrados[m.idx]
        m.top.findNode("fNome").text = (m.idx + 1).ToStr() + " - " + c.title
        m.top.findNode("fCat").text = c.cat
    end if
    m.faixa.visible = true
    t = m.top.findNode("tFaixa")
    t.control = "stop"
    t.control = "start"
end sub

sub escondeFaixa()
    m.faixa.visible = false
end sub

function fmtTempo(s as dynamic) as string
    if s = invalid then return "0:00"
    n = Int(s)
    if n < 0 then n = 0
    h = n \ 3600
    mi = (n mod 3600) \ 60
    se = n mod 60
    x = Right("0" + mi.ToStr(), 2) + ":" + Right("0" + se.ToStr(), 2)
    if h > 0 then x = h.ToStr() + ":" + x
    return x
end function

sub aoEstado()
    e = m.video.state
    if m.vod then
        if e = "error" then
            m.cur.si = m.cur.si + 1
            if m.cur.si < m.cur.srcs.Count() then
                m.msg.text = ""
                iniciaVod()
            else
                m.top.findNode("fNome").text = m.cur.titulo
                m.top.findNode("fCat").text = "Nenhuma fonte abriu. Volte e tente de novo mais tarde."
                m.faixa.visible = true
            end if
        else if e = "finished" then
            fimVod()
        end if
        return
    end if
    if e = "error" and m.tocando then
        c = m.filtrados[m.idx]
        if m.fonte + 1 < c.fontes.Count() then
            m.fonte = m.fonte + 1
            iniciaFonte()
        else
            m.top.findNode("fCat").text = "Indispon" + chr(237) + "vel no momento - tente outro canal"
            m.faixa.visible = true
        end if
    end if
end sub

sub para()
    gravaProg(false)
    m.tocando = false
    m.top.findNode("tProg").control = "stop"
    m.video.control = "stop"
    m.video.visible = false
    m.faixa.visible = false
    if m.vod then
        m.vod = false
        if m.cur <> invalid and m.cur.serie then
            mostraTela("eps")
        else
            mostraTela("det")
        end if
        sincroniza()
    end if
    focaConteudo()
end sub

' ---------- catalogo ----------
sub netFichas(r as object)
    if not r.ok then
        m.msg.text = "N" + chr(227) + "o consegui baixar o cat" + chr(225) + "logo de filmes (c" + chr(243) + "digo " + r.code.ToStr() + ")."
        return
    end if
    m.fichas = r.dados
    m.porId = {}
    for each f in m.fichas
        m.porId[f.id] = f
    end for
    if m.msg.text = "Carregando..." then m.msg.text = ""
    if m.tela = "cat" and m.catModo <> invalid and m.catModo <> "busca" then montaCat(m.catTit, m.catModo)
end sub

function noItem(raiz as object, f as object) as object
    n = raiz.CreateChild("ContentNode")
    n.title = f.title
    n.HDPosterUrl = f.poster
    n.id = f.id
    return n
end function

function fichaDeProg(id as string, p as object) as object
    if m.porId.DoesExist(id) then return m.porId[id]
    serie = (Left(id, 2) = "s_")
    pos = ""
    if p.poster <> invalid then pos = p.poster
    letra = ""
    if p.letra <> invalid then letra = p.letra
    tm = 0
    if p.tmdb <> invalid then tm = p.tmdb
    return { id: id, title: p.title, serie: serie, tmdb: tm, poster: pos, genres: [], letra: letra }
end function

sub montaCat(titulo as string, modo as string)
    m.catTit = titulo
    m.catModo = modo
    mostraTela("cat")
    m.top.findNode("catTitulo").text = titulo
    m.top.findNode("catInfo").text = ""
    raiz = CreateObject("roSGNode", "ContentNode")
    if m.fichas.Count() = 0 and modo <> "busca" then
        m.top.findNode("catInfo").text = "Carregando cat" + chr(225) + "logo..."
        m.rows.content = raiz
        return
    end if
    if modo = "filme" or modo = "serie" then
        serie = (modo = "serie")
        linhaProg(raiz, "Continuar assistindo", modo)
        linhaFav(raiz, "Minha lista", modo)
        gen = {}
        lista = []
        for each f in m.fichas
            if f.serie = serie then
                for each g in f.genres
                    k = LCase(g)
                    if not gen.DoesExist(k) then
                        gen[k] = { nome: g, itens: [], n: 0 }
                        lista.Push(gen[k])
                    end if
                    x = gen[k]
                    x.n = x.n + 1
                    if x.itens.Count() < 40 then x.itens.Push(f)
                end for
            end if
        end for
        lista.SortBy("n", "r")
        cont = 0
        for each x in lista
            if x.n >= 6 and cont < 16 then
                lr = raiz.CreateChild("ContentNode")
                lr.title = x.nome
                for each f in x.itens
                    noItem(lr, f)
                end for
                cont = cont + 1
            end if
        end for
    else if modo = "lista" then
        linhaProg(raiz, "Continuar assistindo", "todos")
        linhaFav(raiz, "Minha lista", "todos")
        if raiz.getChildCount() = 0 then m.top.findNode("catInfo").text = "Nada por aqui ainda. Abra um filme ou s" + chr(233) + "rie e escolha Adicionar " + chr(224) + " Minha lista."
    end if
    m.rows.content = raiz
    m.rows.jumpToRow = 0
end sub

sub linhaProg(raiz as object, titulo as string, modo as string)
    ar = []
    for each id in m.prog
        p = m.prog[id]
        if type(p) = "roAssociativeArray" then
            if p.title <> invalid and (p.done = invalid or p.done = false) then
                serie = (Left(id, 2) = "s_")
                if modo = "todos" or (modo = "serie" and serie) or (modo = "filme" and not serie) then
                    u = 0
                    if p.updatedAt <> invalid then u = p.updatedAt
                    ar.Push({ id: id, u: u })
                end if
            end if
        end if
    end for
    if ar.Count() = 0 then return
    ar.SortBy("u", "r")
    lr = raiz.CreateChild("ContentNode")
    lr.title = titulo
    n = 0
    for each a in ar
        if n < 30 then noItem(lr, fichaDeProg(a.id, m.prog[a.id]))
        n = n + 1
    end for
end sub

sub linhaFav(raiz as object, titulo as string, modo as string)
    ar = []
    for each id in m.favs
        x = m.favs[id]
        if type(x) = "roAssociativeArray" then
            if x.on <> invalid and x.on <> 0 and m.porId.DoesExist(id) then
                f = m.porId[id]
                if modo = "todos" or (modo = "serie" and f.serie) or (modo = "filme" and not f.serie) then ar.Push({ f: f, t: x.t })
            end if
        end if
    end for
    if ar.Count() = 0 then return
    ar.SortBy("t", "r")
    lr = raiz.CreateChild("ContentNode")
    lr.title = titulo
    for each a in ar
        noItem(lr, a.f)
    end for
end sub

sub aoPoster()
    rc = m.rows.rowItemSelected
    if rc = invalid then return
    lr = m.rows.content.getChild(rc[0])
    if lr = invalid then return
    it = lr.getChild(rc[1])
    if it = invalid then return
    if m.porId.DoesExist(it.id) then
        abreDet(m.porId[it.id])
    else if m.prog.DoesExist(it.id) then
        abreDet(fichaDeProg(it.id, m.prog[it.id]))
    end if
end sub

' ---------- busca ----------
sub abreTeclado()
    d = CreateObject("roSGNode", "StandardKeyboardDialog")
    d.title = "Buscar filmes e s" + chr(233) + "ries"
    d.buttons = ["Buscar", "Cancelar"]
    d.observeFieldScoped("buttonSelected", "aoTeclado")
    m.dlg = d
    m.top.dialog = d
end sub

sub aoTeclado()
    d = m.dlg
    if d = invalid then return
    q = d.text
    b = d.buttonSelected
    d.close = true
    m.dlg = invalid
    if b <> 0 or q = invalid or Len(q) < 1 then
        m.rows.setFocus(true)
        return
    end if
    buscaTexto(q)
end sub

sub buscaTexto(q as string)
    lq = LCase(q)
    raiz = CreateObject("roSGNode", "ContentNode")
    lr = raiz.CreateChild("ContentNode")
    lr.title = "Resultados para " + chr(34) + q + chr(34)
    n = 0
    for each f in m.fichas
        if n < 60 and Instr(1, LCase(f.title), lq) > 0 then
            noItem(lr, f)
            n = n + 1
        end if
    end for
    if n = 0 then
        m.top.findNode("catInfo").text = "Nada encontrado. Pressione * para buscar de novo."
        raiz = CreateObject("roSGNode", "ContentNode")
    else
        m.top.findNode("catInfo").text = n.ToStr() + " resultados. Pressione * para buscar de novo."
    end if
    m.rows.content = raiz
    m.rows.setFocus(true)
end sub

' ---------- detalhe ----------
sub abreDet(f as object)
    m.det = f
    m.seasons = []
    mostraTela("det")
    m.top.findNode("dTitulo").text = f.title
    g = ""
    for each x in f.genres
        if g <> "" then g = g + " - "
        g = g + x
    end for
    m.top.findNode("dMeta").text = g
    m.top.findNode("dSinopse").text = "Carregando detalhes..."
    m.top.findNode("dPoster").uri = f.poster
    m.top.findNode("dFundo").uri = ""
    montaAcoes()
    if f.tmdb > 0 then
        tp = "movie"
        if f.serie then tp = "tv"
        req("get", "tmdb", "https://api.themoviedb.org/3/" + tp + "/" + f.tmdb.ToStr() + "?api_key=15d2ea6d0dc1d476efbca3eba2b9bbfb&language=pt-BR", invalid, { id: f.id })
    else
        m.top.findNode("dSinopse").text = ""
    end if
    m.dAcoes.setFocus(true)
end sub

sub netTmdb(r as object)
    if m.det = invalid or not r.ok then
        if m.det <> invalid and m.top.findNode("dSinopse").text = "Carregando detalhes..." then m.top.findNode("dSinopse").text = ""
        return
    end if
    j = ParseJson(r.texto)
    if j = invalid then return
    f = m.det
    sin = j.overview
    if sin = invalid then sin = ""
    m.top.findNode("dSinopse").text = sin
    meta = ""
    d = j.release_date
    if d = invalid then d = j.first_air_date
    if d <> invalid and Len(d) >= 4 then meta = Left(d, 4)
    if j.vote_average <> invalid and j.vote_average > 0 then
        if meta <> "" then meta = meta + "  -  "
        meta = meta + Str(Int(j.vote_average * 10) / 10).Trim() + " / 10"
    end if
    if j.runtime <> invalid and j.runtime > 0 then
        if meta <> "" then meta = meta + "  -  "
        meta = meta + j.runtime.ToStr() + " min"
    end if
    if j.number_of_seasons <> invalid and j.number_of_seasons > 0 then
        if meta <> "" then meta = meta + "  -  "
        meta = meta + j.number_of_seasons.ToStr() + " temporada(s)"
    end if
    g = ""
    for each x in f.genres
        if g <> "" then g = g + " - "
        g = g + x
    end for
    if g <> "" then
        if meta <> "" then meta = meta + "   |   "
        meta = meta + g
    end if
    m.top.findNode("dMeta").text = meta
    if j.backdrop_path <> invalid then m.top.findNode("dFundo").uri = "https://image.tmdb.org/t/p/w1280" + j.backdrop_path
end sub

function ehFav(id as string) as boolean
    if m.favs.DoesExist(id) then
        x = m.favs[id]
        if type(x) = "roAssociativeArray" and x.on <> invalid and x.on <> 0 then return true
    end if
    return false
end function

sub montaAcoes()
    f = m.det
    m.acoes = []
    nomes = []
    p = invalid
    if m.prog.DoesExist(f.id) then p = m.prog[f.id]
    if f.serie then
        if p <> invalid and p.s <> invalid and p.e <> invalid and (p.done = invalid or p.done = false) then
            m.acoes.Push("retomar")
            nomes.Push("Continuar T" + p.s.ToStr() + " E" + p.e.ToStr())
        end if
        m.acoes.Push("eps")
        nomes.Push("Temporadas e epis" + chr(243) + "dios")
    else
        if p <> invalid and p.t <> invalid and p.t > 60 and (p.done = invalid or p.done = false) then
            m.acoes.Push("retomar")
            nomes.Push("Continuar de " + fmtTempo(p.t))
        end if
        m.acoes.Push("play")
        nomes.Push("Assistir")
    end if
    m.acoes.Push("fav")
    if ehFav(f.id) then nomes.Push("Remover da Minha lista") else nomes.Push("Adicionar " + chr(224) + " Minha lista")
    m.dAcoes.content = listaNos(nomes)
    m.dAcoes.jumpToItem = 0
end sub

sub aoAcao()
    i = m.dAcoes.itemSelected
    a = m.acoes[i]
    f = m.det
    if a = "fav" then
        agora = agoraMs()
        on = 1
        if ehFav(f.id) then on = 0
        m.favs[f.id] = { t: agora, on: on }
        montaAcoes()
        sincroniza()
    else if a = "play" or (a = "retomar" and not f.serie) then
        m.msg.text = "Procurando fontes..."
        m.pendStart = 0
        if a = "retomar" then m.pendStart = Int(m.prog[f.id].t)
        req("filme", "filme", invalid, invalid, { title: f.title, letra: f.letra })
    else if a = "eps" or a = "retomar" then
        m.pendRetomar = (a = "retomar")
        if m.seasons.Count() > 0 then
            abreEps()
        else
            m.msg.text = "Carregando epis" + chr(243) + "dios..."
            req("serie", "serie", invalid, invalid, { title: f.title, letra: f.letra })
        end if
    end if
end sub

sub netFilme(r as object)
    m.msg.text = ""
    if not r.ok then
        m.msg.text = "N" + chr(227) + "o encontrei fonte de v" + chr(237) + "deo para este filme."
        return
    end if
    f = m.det
    m.cur = { item: f, srcs: r.dados, si: 0, serie: false, s: 0, e: 0, titulo: f.title, start: m.pendStart }
    iniciaVodTela()
end sub

sub netSerie(r as object)
    m.msg.text = ""
    if not r.ok then
        m.msg.text = "N" + chr(227) + "o encontrei epis" + chr(243) + "dios para esta s" + chr(233) + "rie."
        return
    end if
    m.seasons = r.dados
    abreEps()
end sub

' ---------- temporadas e episodios ----------
sub abreEps()
    mostraTela("eps")
    m.top.findNode("eTitulo").text = m.det.title
    nomes = []
    for each s in m.seasons
        nomes.Push("Temporada " + s.n.ToStr())
    end for
    m.temps.content = listaNos(nomes)
    ti = 0
    ei = 0
    p = invalid
    if m.prog.DoesExist(m.det.id) then p = m.prog[m.det.id]
    if p <> invalid and p.s <> invalid and p.e <> invalid then
        for a = 0 to m.seasons.Count() - 1
            if m.seasons[a].n = p.s then
                ti = a
                for b = 0 to m.seasons[a].eps.Count() - 1
                    if m.seasons[a].eps[b].n = p.e then ei = b
                end for
            end if
        end for
    end if
    m.temps.jumpToItem = ti
    mostraEps(ti)
    m.eps.jumpToItem = ei
    if m.pendRetomar then
        m.pendRetomar = false
        tocaEp(ti, ei)
        return
    end if
    m.eps.setFocus(true)
end sub

sub mostraEps(ti as integer)
    if ti < 0 or ti >= m.seasons.Count() then return
    nomes = []
    for each e in m.seasons[ti].eps
        nomes.Push("Epis" + chr(243) + "dio " + e.n.ToStr())
    end for
    m.eps.content = listaNos(nomes)
    m.epsTemp = ti
end sub

sub aoTemp()
    if m.tela = "eps" then mostraEps(m.temps.itemFocused)
end sub

sub aoTempOk()
    mostraEps(m.temps.itemSelected)
    m.eps.setFocus(true)
end sub

sub aoEp()
    tocaEp(m.epsTemp, m.eps.itemSelected)
end sub

sub tocaEp(ti as integer, ei as integer)
    if ti < 0 or ti >= m.seasons.Count() then return
    se = m.seasons[ti]
    if ei < 0 or ei >= se.eps.Count() then return
    ep = se.eps[ei]
    st = 0
    id = m.det.id
    if m.prog.DoesExist(id) then
        p = m.prog[id]
        if p.s <> invalid and p.e <> invalid and p.t <> invalid then
            if p.s = se.n and p.e = ep.n and p.t > 60 then st = Int(p.t)
        end if
    end if
    m.cur = { item: m.det, srcs: ep.sources, si: 0, serie: true, s: se.n, e: ep.n, ti: ti, ei: ei, titulo: m.det.title + " - T" + se.n.ToStr() + " E" + ep.n.ToStr(), start: st }
    if ep.sources.Count() = 0 then
        m.msg.text = "Sem fonte para este epis" + chr(243) + "dio."
        return
    end if
    iniciaVodTela()
end sub

' ---------- player de filmes e series ----------
sub iniciaVodTela()
    m.vod = true
    m.tocando = false
    m.video.visible = true
    m.top.setFocus(true)
    iniciaVod()
    m.top.findNode("tProg").control = "start"
end sub

sub iniciaVod()
    c = m.cur
    url = c.srcs[c.si]
    ct = CreateObject("roSGNode", "ContentNode")
    ct.url = url
    ct.title = c.titulo
    ct.live = false
    l = LCase(url)
    if Instr(1, l, ".m3u8") > 0 then
        ct.streamFormat = "hls"
    else if Instr(1, l, ".mkv") > 0 then
        ct.streamFormat = "mkv"
    else
        ct.streamFormat = "mp4"
    end if
    if c.start > 0 then ct.PlayStart = c.start
    m.video.content = ct
    m.video.control = "play"
    mostraFaixa()
end sub

sub gravaProg(fim as boolean)
    if not m.vod or m.cur = invalid then return
    c = m.cur
    f = c.item
    pos = m.video.position
    dur = m.video.duration
    if pos = invalid then pos = 0
    if dur = invalid then dur = 0
    if pos < 5 and not fim then return
    feito = false
    if not f.serie and dur > 0 and dur - pos < 120 then feito = true
    if fim and not f.serie then feito = true
    p = { t: Int(pos), d: Int(dur), title: f.title, poster: f.poster, serie: f.serie, s: c.s, e: c.e, season: c.s, episode: c.e, done: feito, letra: f.letra, tmdb: f.tmdb, updatedAt: agoraMs() }
    if fim and not f.serie then p.t = 0
    m.prog[f.id] = p
end sub

sub aoTickProg()
    if m.vod then
        gravaProg(false)
        sincroniza()
    end if
end sub

sub fimVod()
    c = m.cur
    if c.serie then
        gravaProg(false)
        ti = c.ti
        ei = c.ei + 1
        if ei >= m.seasons[ti].eps.Count() then
            ti = ti + 1
            ei = 0
        end if
        if ti < m.seasons.Count() then
            ep = m.seasons[ti].eps[ei]
            m.cur = { item: c.item, srcs: ep.sources, si: 0, serie: true, s: m.seasons[ti].n, e: ep.n, ti: ti, ei: ei, titulo: c.item.title + " - T" + m.seasons[ti].n.ToStr() + " E" + ep.n.ToStr(), start: 0 }
            m.prog[c.item.id] = { t: 0, d: 0, title: c.item.title, poster: c.item.poster, serie: true, s: m.cur.s, e: m.cur.e, season: m.cur.s, episode: m.cur.e, done: false, letra: c.item.letra, tmdb: c.item.tmdb, updatedAt: agoraMs() }
            iniciaVod()
            return
        end if
        m.prog[c.item.id].done = true
    else
        gravaProg(true)
    end if
    para()
end sub

' ---------- conta ----------
sub sincroniza()
    if m.token = "" or m.ocupado then return
    m.ocupado = true
    pr = {}
    for each k in m.prog
        p = m.prog[k]
        if type(p) = "roAssociativeArray" and p.title <> invalid then pr[k] = p
    end for
    api("/sync", { token: m.token, prog: pr, fav: m.favs, lst: {}, pid: "1", pft: 0, avh: "" }, "sync")
end sub

sub netSync(r as object)
    m.ocupado = false
    j = invalid
    if r.texto <> "" then j = ParseJson(r.texto)
    if j = invalid then return
    if j.ok = true then
        if j.prog <> invalid then m.prog = j.prog
        if j.fav <> invalid then m.favs = j.fav
        if j.u <> invalid then
            m.user = j.u
            regGrava("usr", m.user)
            atualizaMenuUser()
        end if
        if m.tela = "conta" then telaConta()
    else if r.code = 401 then
        m.token = ""
        regGrava("tok", "")
        atualizaMenuUser()
        ir("conta")
    end if
end sub

function aleatorio(n as integer) as string
    A = "abcdefghjkmnpqrstuvwxyz23456789"
    s = ""
    for i = 1 to n
        s = s + Mid(A, Rnd(Len(A)), 1)
    end for
    return s
end function

sub telaConta()
    mostraTela("conta")
    m.top.findNode("tVinc").control = "stop"
    if m.token <> "" then
        m.top.findNode("cT1").text = "Conta"
        m.top.findNode("cT2").text = "Conectado como " + m.user
        m.top.findNode("cPas").text = "Seus favoritos e o Continuar assistindo ficam iguais em todos os seus aparelhos."
        m.top.findNode("cCod").text = ""
        m.top.findNode("cSite").text = ""
        m.top.findNode("qr").visible = false
        m.top.findNode("qrFundo").visible = false
        m.cAcoes.content = listaNos(["Sincronizar agora", "Sair da conta"])
        m.contaModo = "logado"
    else
        m.top.findNode("cT1").text = "Entrar no Drekz TV"
        m.top.findNode("cT2").text = "Gerando c" + chr(243) + "digo..."
        m.top.findNode("cPas").text = ""
        m.top.findNode("cCod").text = ""
        m.top.findNode("cSite").text = ""
        m.top.findNode("qr").visible = false
        m.top.findNode("qrFundo").visible = false
        m.cAcoes.content = listaNos(["Gerar outro c" + chr(243) + "digo"])
        m.contaModo = "entrar"
        iniciaVinc()
    end if
    m.cAcoes.jumpToItem = 0
end sub

sub iniciaVinc()
    m.vincSeg = aleatorio(24)
    m.vincC = ""
    api("/vinc/novo", { s: m.vincSeg }, "vincnovo")
end sub

sub netVincNovo(r as object)
    j = invalid
    if r.texto <> "" then j = ParseJson(r.texto)
    if j = invalid or j.ok <> true or j.c = invalid then
        m.top.findNode("cT2").text = "N" + chr(227) + "o consegui gerar o c" + chr(243) + "digo. Verifique a internet e escolha Gerar outro c" + chr(243) + "digo."
        return
    end if
    m.vincC = j.c
    site = m.siteUrl + "conta/?c=" + j.c
    esc = CreateObject("roUrlTransfer")
    m.top.findNode("qr").uri = "https://api.qrserver.com/v1/create-qr-code/?size=380x380&margin=0&data=" + esc.Escape(site)
    m.top.findNode("qr").visible = true
    m.top.findNode("qrFundo").visible = true
    m.top.findNode("cT2").text = "Use o celular para entrar. O c" + chr(243) + "digo vale 5 minutos."
    m.top.findNode("cPas").text = "1. Aponte a c" + chr(226) + "mera do celular para o QR code." + chr(10) + "2. Entre ou crie a conta e toque em Vincular TV." + chr(10) + "Sem c" + chr(226) + "mera? Abra o endere" + chr(231) + "o abaixo no celular e digite o c" + chr(243) + "digo."
    cd = j.c
    if Len(cd) = 6 then cd = Left(cd, 3) + " " + Mid(cd, 4)
    m.top.findNode("cCod").text = cd
    m.top.findNode("cSite").text = m.siteUrl + "conta/"
    m.vincT0 = CreateObject("roDateTime").AsSeconds()
    m.top.findNode("tVinc").control = "start"
end sub

sub aoTickVinc()
    if m.vincC = "" or m.tela <> "conta" then return
    if CreateObject("roDateTime").AsSeconds() - m.vincT0 > 295 then
        m.top.findNode("tVinc").control = "stop"
        iniciaVinc()
        return
    end if
    api("/vinc/ver", { c: m.vincC, s: m.vincSeg }, "vincver")
end sub

sub netVincVer(r as object)
    if m.vincC = "" then return
    j = invalid
    if r.texto <> "" then j = ParseJson(r.texto)
    if j = invalid or j.ok <> true then return
    if j.st = "ok" and j.token <> invalid then
        m.token = j.token
        m.user = ""
        if j.u <> invalid then m.user = j.u
        regGrava("tok", m.token)
        regGrava("usr", m.user)
        m.vincC = ""
        m.top.findNode("tVinc").control = "stop"
        atualizaMenuUser()
        sincroniza()
        mostraTela("tv")
        m.msg.text = "Conectado como " + m.user
        focaConteudo()
    else if j.st = "expirou" then
        m.top.findNode("tVinc").control = "stop"
        iniciaVinc()
    end if
end sub

sub aoContaAcao()
    i = m.cAcoes.itemSelected
    if m.contaModo = "logado" then
        if i = 0 then
            sincroniza()
            m.msg.text = "Sincronizando..."
        else
            m.token = ""
            m.user = ""
            regGrava("tok", "")
            regGrava("usr", "")
            m.prog = {}
            m.favs = {}
            atualizaMenuUser()
            telaConta()
        end if
    else
        m.top.findNode("tVinc").control = "stop"
        telaConta()
    end if
end sub

' ---------- teclas ----------
function onKeyEvent(tecla as string, press as boolean) as boolean
    if not press then return false
    if m.vod then
        if tecla = "back" then
            para()
            return true
        else if tecla = "OK" or tecla = "play" then
            if m.video.state = "paused" then
                m.video.control = "resume"
            else
                m.video.control = "pause"
            end if
            mostraFaixa()
            return true
        else if tecla = "left" or tecla = "rewind" then
            m.video.seek = m.video.position - 15
            mostraFaixa()
            return true
        else if tecla = "right" or tecla = "fastforward" then
            m.video.seek = m.video.position + 30
            mostraFaixa()
            return true
        end if
        return false
    end if
    if m.tocando then
        if tecla = "back" then
            para()
            return true
        else if tecla = "up" or tecla = "channelup" then
            if m.idx > 0 then m.idx = m.idx - 1 else m.idx = m.filtrados.Count() - 1
            m.fonte = 0
            iniciaFonte()
            mostraFaixa()
            return true
        else if tecla = "down" or tecla = "channeldown" then
            if m.idx < m.filtrados.Count() - 1 then m.idx = m.idx + 1 else m.idx = 0
            m.fonte = 0
            iniciaFonte()
            mostraFaixa()
            return true
        else if tecla = "OK" then
            if m.faixa.visible then m.faixa.visible = false else mostraFaixa()
            return true
        end if
        return false
    end if
    if m.menu.hasFocus() then
        if tecla = "right" then
            focaConteudo()
            return true
        end if
        return false
    end if
    if tecla = "back" then
        if m.tela = "det" then
            if m.catModo <> invalid and m.catModo <> "" then
                mostraTela("cat")
                m.rows.setFocus(true)
            else
                mostraTela("tv")
                m.menu.setFocus(true)
            end if
        else if m.tela = "eps" then
            mostraTela("det")
            m.dAcoes.setFocus(true)
        else
            m.menu.setFocus(true)
        end if
        return true
    end if
    if m.tela = "tv" and m.todos.Count() > 0 then
        if tecla = "left" then
            m.catIdx = (m.catIdx + m.cats.Count() - 1) mod m.cats.Count()
            aplicaFiltro()
            return true
        else if tecla = "right" then
            m.catIdx = (m.catIdx + 1) mod m.cats.Count()
            aplicaFiltro()
            return true
        end if
    end if
    if m.tela = "eps" then
        if tecla = "left" and m.eps.hasFocus() then
            m.temps.setFocus(true)
            return true
        else if tecla = "right" and m.temps.hasFocus() then
            m.eps.setFocus(true)
            return true
        end if
    end if
    if m.tela = "cat" and m.catModo = "busca" and tecla = "options" then
        abreTeclado()
        return true
    end if
    return false
end function

function siglaDe(n as string) as string
    palavras = []
    for each p in n.Split(" ")
        pl = LCase(p)
        if p <> "" and pl <> "tv" and pl <> "hd" and pl <> "fhd" and pl <> "sd" and pl <> "canal" then palavras.Push(p)
    end for
    if palavras.Count() = 0 then return UCase(Left(n, 2))
    if palavras.Count() > 1 then return UCase(Left(palavras[0], 1) + Left(palavras[1], 1))
    return UCase(Left(palavras[0], 2))
end function

function corDe(n as string) as string
    h = 7
    for i = 1 to Len(n)
        h = (h * 31 + Asc(Mid(n, i, 1))) mod 100003
    end for
    r = 40 + (h mod 110)
    g = 40 + ((h \ 7) mod 110)
    b = 60 + ((h \ 49) mod 120)
    return "0x" + Right("0" + StrI(r, 16), 2) + Right("0" + StrI(g, 16), 2) + Right("0" + StrI(b, 16), 2) + "FF"
end function
