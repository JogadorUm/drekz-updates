sub init()
    m.top.functionName = "executar"
end sub

sub executar()
    txt = ""
    cod = 0
    for tentativa = 1 to 3
        m.top.status = "Baixando a lista de canais (tentativa " + tentativa.ToStr() + " de 3)..."
        r = CreateObject("roUrlTransfer")
        porta = CreateObject("roMessagePort")
        r.SetMessagePort(porta)
        r.SetUrl(m.top.url)
        r.SetCertificatesFile("common:/certs/ca-bundle.crt")
        r.InitClientCertificates()
        r.AddHeader("User-Agent", "Mozilla/5.0 (Roku) DrekzTV/2.2.89")
        r.AddHeader("Accept", "*/*")
        r.EnableEncodings(true)
        r.RetainBodyOnError(true)
        if r.AsyncGetToString() then
            ev = wait(15000, porta)
            if type(ev) = "roUrlEvent" then
                cod = ev.GetResponseCode()
                if cod = 200 then txt = ev.GetString()
            else
                r.AsyncCancel()
                cod = -1
            end if
        end if
        if txt <> invalid and txt <> "" then exit for
        m.top.status = "Falhou (código " + cod.ToStr() + "), tentando de novo..."
        sleep(1200)
    end for
    if txt = invalid or txt = "" then
        m.top.erro = "Não consegui baixar a lista de canais (código " + cod.ToStr() + ")."
        return
    end if
    m.top.status = "Montando a lista..."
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
