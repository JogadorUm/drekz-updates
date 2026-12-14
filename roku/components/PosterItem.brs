sub init()
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:SystemFontFile"
    f.size = 24
    m.top.findNode("txt").font = f
end sub

sub mostra()
    c = m.top.itemContent
    if c = invalid then return
    m.top.findNode("txt").text = c.title
    m.top.findNode("img").uri = c.HDPosterUrl
end sub
