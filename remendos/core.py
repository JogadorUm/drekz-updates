import json,sys
S=open('/home/claude/drekz2.base.js',encoding='utf8').read()
CSS=[]
def rep(old,new,cnt=1):
    global S
    assert S.count(old)>=1,("não achei: "+old[:80])
    if cnt==1: assert S.count(old)==1,("ambíguo: "+old[:80])
    S=S.replace(old,new)
def css(t): CSS.append(t)
def save():
    global S
    S=S.replace('\n  // src/main.js','\n  style_default += '+json.dumps("\n".join(CSS),ensure_ascii=False)+';\n\n  // src/main.js',1)
    open('/home/claude/drekz-updates/v2/drekz2.js','w',encoding='utf8').write(S)
    open('/home/claude/t/drekz-tv.js','w',encoding='utf8').write(S)
