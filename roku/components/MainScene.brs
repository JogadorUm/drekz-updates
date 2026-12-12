sub init()
    m.lista = m.top.findNode("lista")
    m.video = m.top.findNode("video")
    m.faixa = m.top.findNode("faixa")
    m.msg = m.top.findNode("msg")
    m.intro = m.top.findNode("intro")
    m.todos = []
    m.cats = ["Todos"]
    m.catIdx = 0
    m.filtrados = []
    m.idx = 0
    m.fonte = 0
    m.tocando = false

    fonte("marca", "BoldSystemFontFile", 26)
    fonte("tvTxt", "BoldSystemFontFile", 26)
    fonte("titulo", "BoldSystemFontFile", 54)
    fonte("contagem", "SystemFontFile", 28)
    fonte("filtro", "BoldSystemFontFile", 28)
    fonte("chipTxt", "BoldSystemFontFile", 20)
    fonte("pCat", "SystemFontFile", 26)
    fonte("pSigla", "BoldSystemFontFile", 38)
    fonte("pNome", "BoldSystemFontFile", 50)
    fonte("pDesc", "SystemFontFile", 28)
    fonte("btnTxt", "BoldSystemFontFile", 28)
    fonte("msg", "SystemFontFile", 28)
    fonte("fNome", "BoldSystemFontFile", 38)
    fonte("fCat", "SystemFontFile", 28)

    m.lista.observeField("itemFocused", "aoMudarItem")
    m.lista.observeField("itemSelected", "aoEscolher")
    m.video.observeField("state", "aoEstado")
    m.top.findNode("tFaixa").observeField("fire", "escondeFaixa")
    m.top.findNode("tIntro").observeField("fire", "aoFimIntro")
    m.top.findNode("tIntro").control = "start"

    m.msg.text = "Carregando canais..."
    b = m.top.findNode("busca")
    b.observeField("canais", "aoCarregar")
    b.observeField("erro", "aoErro")
    b.observeField("status", "aoStatus")
    b.control = "RUN"
    m.top.setFocus(true)
end sub

sub fonte(id as string, uri as string, tam as integer)
    no = m.top.findNode(id)
    if no = invalid then return
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:" + uri
    f.size = tam
    no.font = f
end sub

sub aoFimIntro()
    m.intro.visible = false
    if m.todos.Count() > 0 then m.lista.setFocus(true)
end sub

sub aoStatus()
    if m.todos.Count() = 0 then m.msg.text = m.top.findNode("busca").status
end sub

sub aoErro()
    m.msg.text = m.top.findNode("busca").erro
end sub

sub aoCarregar()
    raiz = m.top.findNode("busca").canais
    if raiz = invalid then return
    vistos = {}
    for i = 0 to raiz.getChildCount() - 1
        c = raiz.getChild(i)
        m.todos.Push({ title: c.title, cat: c.description, num: c.shortDescriptionLine1, fontes: c.categories })
        if not vistos.DoesExist(c.description) then
            vistos[c.description] = true
            m.cats.Push(c.description)
        end if
    end for
    m.msg.text = ""
    if m.todos.Count() = 0 then
        m.msg.text = "Nenhum canal compativel com o Roku foi encontrado."
        return
    end if
    aplicaFiltro()
    m.lista.setFocus(true)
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

sub aoEstado()
    e = m.video.state
    if e = "error" and m.tocando then
        c = m.filtrados[m.idx]
        if m.fonte + 1 < c.fontes.Count() then
            m.fonte = m.fonte + 1
            iniciaFonte()
        else
            m.top.findNode("fCat").text = "Indisponivel no momento - tente outro canal"
            m.faixa.visible = true
        end if
    end if
end sub

sub mostraFaixa()
    c = m.filtrados[m.idx]
    m.top.findNode("fNome").text = (m.idx + 1).ToStr() + " - " + c.title
    m.top.findNode("fCat").text = c.cat
    m.faixa.visible = true
    t = m.top.findNode("tFaixa")
    t.control = "stop"
    t.control = "start"
end sub

sub escondeFaixa()
    m.faixa.visible = false
end sub

sub para()
    m.tocando = false
    m.video.control = "stop"
    m.video.visible = false
    m.faixa.visible = false
    m.lista.jumpToItem = m.idx
    m.lista.setFocus(true)
end sub

function onKeyEvent(tecla as string, press as boolean) as boolean
    if not press then return false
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
    if m.todos.Count() > 0 then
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
