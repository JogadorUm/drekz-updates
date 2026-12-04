#!/usr/bin/env python3
"""Junta fonte/modulos/* (na ordem de ORDEM.txt) em v2/drekz2.js."""
import os
raiz=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
mod=os.path.join(raiz,'modulos')
ordem=open(os.path.join(mod,'ORDEM.txt')).read().split()
s='\n'.join(open(os.path.join(mod,n),encoding='utf-8',newline='').read() for n in ordem)
open(os.path.join(raiz,'..','v2','drekz2.js'),'w',encoding='utf-8',newline='').write(s)
print('drekz2.js montado:',len(s),'bytes')
