import importlib,sys
sys.path.insert(0,'/home/claude/work')
import core
for p in sys.argv[1:]: importlib.import_module(p)
core.save()
print('ok',len(core.S))
