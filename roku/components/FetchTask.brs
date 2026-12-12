sub init()
    m.top.functionName = "executar"
end sub

function baixa(url as string) as string
    r = CreateObject("roUrlTransfer")
    r.SetUrl(url)
    r.SetCertificatesFile("common:/certs/ca-bundle.crt")
    r.InitClientCertificates()
    r.AddHeader("User-Agent", "Mozilla/5.0 (Roku) DrekzTV")
    r.EnableEncodings(true)
    t = r.GetToString()
    if t = invalid then return ""
    return t
end function

sub executar()
    urls = [
        "https://canais-saimo.pages.dev/",
        "https://jogadorum.github.io/drekz-updates/v2/extras.txt"
    ]
    txt = ""
    for each u in urls
        m.top.status = "Baixando canais..."
        txt = baixa(u)
        if txt = "" then
            sleep(800)
            txt = baixa(u)
        end if
        if txt <> "" and Instr(1, txt, "canal:") > 0 then exit for
        txt = ""
        m.top.status = "Servidor nao respondeu, tentando outro..."
    end for
    if txt = "" then
        m.top.erro = "Nao consegui baixar a lista de canais. Verifique a internet do Roku e abra de novo."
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
