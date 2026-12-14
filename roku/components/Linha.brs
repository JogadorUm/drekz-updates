sub init()
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:SystemFontFile"
    f.size = 30
    m.top.findNode("txt").font = f
end sub

sub ajusta()
    w = m.top.width
    h = m.top.height
    if w < 10 or h < 10 then return
    m.top.findNode("borda").width = w
    m.top.findNode("borda").height = h
    m.top.findNode("fundo").width = w - 6
    m.top.findNode("fundo").height = h - 6
    t = m.top.findNode("txt")
    t.width = w - 40
    t.height = h
end sub

sub mostra()
    c = m.top.itemContent
    if c = invalid then return
    m.top.findNode("txt").text = c.title
end sub

sub foco()
    if m.top.itemHasFocus then
        m.top.findNode("fundo").color = "0x1a2342FF"
        m.top.findNode("borda").visible = true
    else
        m.top.findNode("fundo").color = "0x141a29FF"
        m.top.findNode("borda").visible = false
    end if
end sub
