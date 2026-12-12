sub init()
    m.fundo = m.top.findNode("fundo")
    m.nome = m.top.findNode("nome")
    m.num = m.top.findNode("num")
    m.sig = m.top.findNode("sig")
    m.sigla = m.top.findNode("sigla")
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:SystemFontFile"
    f.size = 34
    m.nome.font = f
    f2 = CreateObject("roSGNode", "Font")
    f2.uri = "font:BoldSystemFontFile"
    f2.size = 26
    m.sigla.font = f2
    f3 = CreateObject("roSGNode", "Font")
    f3.uri = "font:BoldSystemFontFile"
    f3.size = 30
    m.num.font = f3
end sub

sub mostra()
    c = m.top.itemContent
    if c = invalid then return
    m.nome.text = c.title
    m.num.text = c.shortDescriptionLine1
    m.sigla.text = siglaDe(c.title)
    m.sig.blendColor = corDe(c.title)
    m.top.findNode("logo").uri = c.HDPosterUrl
end sub

sub foco()
    if m.top.itemHasFocus then
        m.fundo.blendColor = "0x1a2342FF"
        m.top.findNode("borda").visible = true
    else
        m.fundo.blendColor = "0x141a29FF"
        m.top.findNode("borda").visible = false
    end if
end sub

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
