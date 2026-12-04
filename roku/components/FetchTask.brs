sub init()
    m.top.functionName = "executar"
end sub

sub executar()
    r = CreateObject("roUrlTransfer")
    r.SetUrl(m.top.url)
    r.SetCertificatesFile("common:/certs/ca-bundle.crt")
    r.InitClientCertificates()
    r.AddHeader("User-Agent", "DrekzTV-Roku/2.2.45")
    r.EnableFreshConnection(true)
    txt = r.GetToString()
    if txt = invalid or txt = "" then
        m.top.erro = "Não consegui baixar a lista de canais."
        return
    end if
    m.top.canais = parseCanais(txt)
end sub

' Formato da lista (igual ao app): canal: / categoria: / logo: / fonte: / referer: / agente:
function parseCanais(txt as string) as object
    raiz = CreateObject("roSGNode", "ContentNode")
    nomes = []
    cats = {}
    atual = invalid
    fonteAtual = invalid
    lista = []
    for each l in txt.Split(chr(10))
        l = l.Trim()
        if l = "" or Left(l, 1) = "#" then goto proxima
        i = Instr(1, l, ":")
        if i < 2 then goto proxima
        k = LCase(Left(l, i - 1).Trim())
        v = Mid(l, i + 1).Trim()
        if k = "canal" then
            atual = { nome: v, cat: "Variedades", logo: "", fontes: [] }
            lista.Push(atual)
            fonteAtual = invalid
        else if atual <> invalid then
            if k = "categoria" then
                atual.cat = v
            else if k = "logo" then
                atual.logo = v
            else if k = "fonte" then
                fonteAtual = { url: v, referer: "", agente: "" }
                atual.fontes.Push(fonteAtual)
            else if fonteAtual <> invalid then
                if k = "referer" then fonteAtual.referer = v
                if k = "agente" then fonteAtual.agente = v
            end if
        end if
        proxima:
    end for
    n = 0
    for each c in lista
        ok = []
        for each f in c.fontes
            u = LCase(f.url)
            if Left(u, 4) = "http" and (Instr(1, u, "m3u8") > 0 or Instr(1, u, ".mp4") > 0) then ok.Push(f.url + "|" + f.referer + "|" + f.agente)
        end for
        if ok.Count() > 0 then
            n = n + 1
            no = raiz.CreateChild("ContentNode")
            no.title = c.nome
            no.description = c.cat
            no.shortDescriptionLine1 = n.ToStr()
            if Left(LCase(c.logo), 4) = "http" then no.HDPosterUrl = c.logo
            no.categories = ok
        end if
    end for
    return raiz
end function
