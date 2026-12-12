sub init()
    m.lista = m.top.findNode("lista")
    m.video = m.top.findNode("video")
    m.faixa = m.top.findNode("faixa")
    m.msg = m.top.findNode("msg")
    m.todos = []
    m.cats = ["Todos"]
    m.catIdx = 0
    m.filtrados = []
    m.idx = 0
    m.fonte = 0
    m.tocando = false

    fonte(m.top.findNode("marca"), "BoldSystemFontFile", 34)
    fonte(m.top.findNode("titulo"), "BoldSystemFontFile", 56)
    fonte(m.top.findNode("contagem"), "SystemFontFile", 28)
    fonte(m.top.findNode("marca"), "BoldSystemFontFile", 26)
    fonte(m.top.findNode("tvTxt"), "BoldSystemFontFile", 26)
    fonte(m.top.findNode("avTxt"), "BoldSystemFontFile", 24)
    fonte(m.top.findNode("pDesc"), "SystemFontFile", 28)
    fonte(m.top.findNode("btnTxt"), "BoldSystemFontFile", 28)
    fonte(m.top.findNode("chipTxt"), "BoldSystemFontFile", 24)
    fonte(m.top.findNode("pSigla"), "BoldSystemFontFile", 52)
    fonte(m.top.findNode("pNome"), "BoldSystemFontFile", 46)
    fonte(m.top.findNode("pCat"), "SystemFontFile", 30)
    fonte(m.top.findNode("pDica"), "SystemFontFile", 26)
    fonte(m.top.findNode("msg"), "SystemFontFile", 28)
    fonte(m.top.findNode("fSigla"), "BoldSystemFontFile", 36)
    fonte(m.top.findNode("fChipTxt"), "BoldSystemFontFile", 22)
    fonte(m.top.findNode("fNome"), "BoldSystemFontFile", 38)
    fonte(m.top.findNode("fCat"), "SystemFontFile", 28)

    m.lista.observeField("itemFocused", "aoMudarItem")
    m.lista.observeField("itemSelected", "aoEscolher")
    m.video.observeField("state", "aoEstado")
    m.top.findNode("tFaixa").observeField("fire", "escondeFaixa")

    m.intro = m.top.findNode("intro")
    m.anim = m.top.findNode("animIntro")
    m.top.findNode("tIntro").observeField("fire", "aoFimIntro")
    m.top.findNode("tIntro").control = "start"
    m.anim.control = "start"

    m.msg.text = "Carregando canais..."
    b = m.top.findNode("busca")
    b.url = "https://canais-saimo.pages.dev/"
    b.observeField("canais", "aoCarregar")
    b.observeField("erro", "aoErro")
    b.observeField("status", "aoStatus")
    b.control = "RUN"
end sub

sub fonte(no as object, uri as string, tam as integer)
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:" + uri
    f.size = tam
    no.font = f
end sub

sub montaPills()
    g = m.top.findNode("pills")
    g.removeChildren(g.getChildren(-1, 0))
    x = 0
    ativoX = 0
    ativoW = 0
    for i = 0 to m.cats.Count() - 1
        l = CreateObject("roSGNode", "Label")
        fonte(l, "SystemFontFile", 26)
        l.text = m.cats[i]
        w = l.boundingRect().width + 52
        p = CreateObject("roSGNode", "Poster")
        p.uri = "pkg:/images/pill.9.png"
        p.width = w
        p.height = 50
        p.translation = [x, 0]
        l.width = w
        l.height = 50
        l.horizAlign = "center"
        l.vertAlign = "center"
        l.translation = [x, 0]
        if i = m.catIdx then
            p.blendColor = "0x8d73ffFF"
            l.color = "0xFFFFFFFF"
            ativoX = x
            ativoW = w
        else
            p.blendColor = "0x141a29FF"
            l.color = "0xc3cadbFF"
        end if
        g.appendChild(p)
        g.appendChild(l)
        x = x + w + 12
    end for
    off = 0
    if ativoX + ativoW > 940 then off = ativoX + ativoW - 940
    g.translation = [166 - off, 116]
end sub

sub aoFimIntro()
    m.intro.visible = false
end sub

sub aoStatus()
    if m.todos.Count() = 0 then m.msg.text = m.top.findNode("busca").status
end sub

sub aoErro()
    m.msg.text = m.top.findNode("busca").erro + " Verifique a internet e abra de novo."
end sub

sub aoCarregar()
    raiz = m.top.findNode("busca").canais
    if raiz = invalid then return
    vistos = {}
    for i = 0 to raiz.getChildCount() - 1
        c = raiz.getChild(i)
        m.todos.Push({ title: c.title, cat: c.description, num: c.shortDescriptionLine1, logo: c.HDPosterUrl, fontes: c.categories })
        if not vistos.DoesExist(c.description) then
            vistos[c.description] = true
            m.cats.Push(c.description)
        end if
    end for
    m.msg.text = ""
    if m.todos.Count() = 0 then
        m.msg.text = "Nenhum canal compatível com o Roku foi encontrado."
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
        no.HDPosterUrl = c.logo
    end for
    m.lista.content = raiz
    m.lista.jumpToItem = 0
    m.top.findNode("contagem").text = m.filtrados.Count().ToStr() + " canais"
    montaPills()
    if m.filtrados.Count() > 0 then painel(0)
end sub

sub painel(i as integer)
    if i < 0 or i >= m.filtrados.Count() then return
    c = m.filtrados[i]
    m.top.findNode("pNome").text = c.title
    m.top.findNode("pCat").text = "Canal " + c.num + " · " + c.cat
    m.top.findNode("pSigla").text = siglaDe(c.title)
    m.top.findNode("pSig").blendColor = corDe(c.title)
    m.top.findNode("pLogo").uri = c.logo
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
            m.msg.text = "Este canal está indisponível agora."
            m.top.findNode("fCat").text = "Indisponível no momento · tente outro canal"
            m.faixa.visible = true
        end if
    else if e = "playing" then
        m.msg.text = ""
    end if
end sub

sub mostraFaixa()
    c = m.filtrados[m.idx]
    m.top.findNode("fSigla").text = siglaDe(c.title)
    m.top.findNode("fSig").color = corDe(c.title)
    m.top.findNode("fNome").text = c.num + " · " + c.title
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
    m.msg.text = ""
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
