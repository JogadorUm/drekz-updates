sub init()
    m.top.functionName = "executar"
end sub

function http(url as string, corpo as dynamic) as object
    out = { code: 0, texto: "" }
    r = CreateObject("roUrlTransfer")
    porta = CreateObject("roMessagePort")
    r.SetMessagePort(porta)
    r.SetUrl(url)
    r.SetCertificatesFile("common:/certs/ca-bundle.crt")
    r.InitClientCertificates()
    r.AddHeader("User-Agent", "Mozilla/5.0 (Roku) DrekzTV")
    r.EnableEncodings(true)
    r.RetainBodyOnError(true)
    ok = false
    if corpo <> invalid then
        r.AddHeader("Content-Type", "text/plain")
        ok = r.AsyncPostFromString(corpo)
    else
        ok = r.AsyncGetToString()
    end if
    if not ok then return out
    ev = wait(25000, porta)
    if type(ev) = "roUrlEvent" then
        out.code = ev.GetResponseCode()
        s = ev.GetString()
        if s <> invalid then out.texto = s
    else
        r.AsyncCancel()
        out.code = -1
    end if
    return out
end function

function baixa(url as string) as string
    r = http(url, invalid)
    if r.code <> 200 then
        sleep(700)
        r = http(url, invalid)
    end if
    if r.code = 200 then return r.texto
    return ""
end function

sub executar()
    modo = m.top.modo
    r = { tag: m.top.tag, ok: false, code: 0, texto: "", dados: invalid }
    if modo = "get" then
        x = http(m.top.url, invalid)
        r.code = x.code
        r.texto = x.texto
        r.ok = (x.code = 200)
    else if modo = "post" then
        x = http(m.top.url, m.top.corpo)
        r.code = x.code
        r.texto = x.texto
        r.ok = (x.code > 0)
    else if modo = "canais" then
        r.dados = carregaCanais()
        r.ok = (r.dados.Count() > 0)
    else if modo = "fichas" then
        r.dados = carregaFichas()
        r.ok = (r.dados.Count() > 0)
    else if modo = "filme" then
        r.dados = fontesFilme(m.top.arg)
        r.ok = (r.dados.Count() > 0)
    else if modo = "serie" then
        r.dados = temporadas(m.top.arg)
        r.ok = (r.dados.Count() > 0)
    end if
    m.top.resp = r
end sub

' ---------- canais ao vivo ----------
function carregaCanais() as object
    txt = baixa("https://canais-saimo.pages.dev/")
    if txt = "" or Instr(1, txt, "canal:") = 0 then
        txt = baixa("https://jogadorum.github.io/drekz-updates/v2/extras.txt")
    end if
    if txt = "" then return []
    return parseCanais(txt)
end function

function parseCanais(txt as string) as object
    lista = []
    atual = invalid
    fonteAtual = invalid
    for each l in txt.Split(chr(10))
        l = l.Trim()
        if l <> "" and Left(l, 1) <> "#" then
            i = Instr(1, l, ":")
            if i >= 2 then
                k = LCase(Left(l, i - 1).Trim())
                v = Mid(l, i + 1).Trim()
                if k = "canal" then
                    atual = { title: v, cat: "Variedades", fontes: [], refs: [] }
                    lista.Push(atual)
                    fonteAtual = invalid
                else if atual <> invalid then
                    if k = "categoria" then
                        atual.cat = v
                    else if k = "fonte" then
                        fonteAtual = { url: v, referer: "", agente: "" }
                        atual.refs.Push(fonteAtual)
                    else if fonteAtual <> invalid then
                        if k = "referer" then fonteAtual.referer = v
                        if k = "agente" then fonteAtual.agente = v
                    end if
                end if
            end if
        end if
    end for
    out = []
    for each c in lista
        ok = []
        for each f in c.refs
            u = LCase(f.url)
            if Left(u, 4) = "http" and (Instr(1, u, "m3u8") > 0 or Instr(1, u, ".mp4") > 0) then ok.Push(f.url + "|" + f.referer + "|" + f.agente)
        end for
        if ok.Count() > 0 then out.Push({ title: c.title, cat: c.cat, fontes: ok })
    end for
    return out
end function

' ---------- catalogo de filmes e series ----------
function baseF() as string
    return "https://filmes-saimo.pages.dev/"
end function

function carregaFichas() as object
    txt = baixa(baseF() + "fichas.txt")
    out = []
    if txt = "" then return out
    for each l in txt.Split(chr(10))
        o = l.Split(chr(9))
        if o.Count() >= 5 then
            titulo = o[1].Trim()
            if titulo <> "" then
                serie = (o[0] = "s")
                p = o[3].Trim()
                if p <> "" and Left(LCase(p), 4) <> "http" then p = "https://image.tmdb.org/t/p/w342" + p
                gs = []
                for each g in o[4].Split(",")
                    g = g.Trim()
                    if g <> "" then gs.Push(g)
                end for
                L = UCase(Left(titulo, 1))
                if Asc(L) < 65 or Asc(L) > 90 then L = "#"
                pre = "f_"
                if serie then pre = "s_"
                out.Push({ id: pre + titulo, title: titulo, serie: serie, tmdb: Val(o[2].Trim(), 10), poster: p, genres: gs, letra: L })
            end if
        end if
    end for
    return out
end function

function bases() as object
    b = {}
    rx = CreateObject("roRegex", "^\s*(?:base\s*:)?\s*(\d+)\s*[\s:=]\s*(https?://\S+)", "i")
    for each arq in ["bases.txt", "indice.txt"]
        t = baixa(baseF() + arq)
        for each l in t.Split(chr(10))
            mm = rx.Match(l)
            if mm.Count() >= 3 then
                if not b.DoesExist(mm[1]) then b[mm[1]] = mm[2].Trim()
            end if
        end for
    end for
    return b
end function

function resolveUrl(s as string, B as object) as string
    s = s.Trim()
    if Left(s, 4) = "http" then return s
    i = Instr(1, s, ":")
    if i <= 1 or i = Len(s) then return ""
    n = Left(s, i - 1)
    if not B.DoesExist(n) then return ""
    o = Mid(s, i + 1)
    if Instr(1, o, ".") > 0 then return B[n] + o
    return B[n] + o + ".mp4"
end function

function fontesFilme(a as object) as object
    B = bases()
    t = baixa(baseF() + "filmes-" + a.letra + ".txt")
    s = []
    titulo = a.title
    for each l in t.Split(chr(10))
        c = l.Split(chr(9))
        if c.Count() >= 2 then
            nm = c[0].Trim()
            if nm = titulo or Left(nm, Len(titulo)) = titulo then
                for i = 1 to c.Count() - 1
                    f = c[i].Trim()
                    e = Instr(1, f, "=")
                    if e > 1 then
                        for each mm in Mid(f, e + 1).Split(",")
                            u = resolveUrl(mm, B)
                            if u <> "" then s.Push(u)
                        end for
                    end if
                end for
                return s
            end if
        end if
    end for
    return s
end function

function temporadas(a as object) as object
    titulo = a.title
    idx = baixa(baseF() + "series-" + a.letra + ".txt")
    k = 0
    for each l in idx.Split(chr(10))
        c = l.Split(chr(9))
        if c.Count() >= 3 then
            if c[0].Trim() = titulo then
                k = Val(c[2].Trim(), 10)
                exit for
            end if
        end if
    end for
    B = bases()
    t = baixa(baseF() + "series-" + a.letra + "-" + k.ToStr() + ".txt")
    temps = {}
    ordem = []
    on = false
    for each l in t.Split(chr(10))
        if Left(l, 1) = "@" then
            if on then exit for
            pt = Mid(l, 2).Split(chr(9))
            on = (pt[0].Trim() = titulo)
        else if on then
            c = l.Split(chr(9))
            if c.Count() >= 4 then
                sn = Val(c[0].Trim(), 10)
                en = Val(c[1].Trim(), 10)
                if sn = 0 then sn = 1
                if en = 0 then en = 1
                srcs = []
                for each x in c[3].Split(",")
                    u = resolveUrl(x, B)
                    if u <> "" then srcs.Push(u)
                end for
                ks = sn.ToStr()
                if not temps.DoesExist(ks) then
                    temps[ks] = { n: sn, eps: {}, ordem: [] }
                    ordem.Push(sn)
                end if
                ke = en.ToStr()
                te = temps[ks]
                if te.eps.DoesExist(ke) then
                    for each u in srcs
                        te.eps[ke].sources.Push(u)
                    end for
                else
                    te.eps[ke] = { n: en, sources: srcs }
                    te.ordem.Push(en)
                end if
            end if
        end if
    end for
    ordem.Sort()
    out = []
    for each sn in ordem
        te = temps[sn.ToStr()]
        te.ordem.Sort()
        eps = []
        for each en in te.ordem
            eps.Push(te.eps[en.ToStr()])
        end for
        out.Push({ n: sn, eps: eps })
    end for
    return out
end function
