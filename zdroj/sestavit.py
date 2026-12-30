import re,sys
v=sys.argv[1]; out=sys.argv[2]; import os; os.chdir(v)
lib=open('/home/claude/lib/package/build/three.min.js').read(); esc=lambda x:re.sub(r'</(script)',r'<\\/\1',x,flags=re.I)
h=open('index.html').read()
h=h.replace('<link rel="stylesheet" href="style.css">','<style>\n'+open('style.css').read()+'</style><script>window.__ona=1</script>').replace('<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>','<script>'+esc(lib)+'</script>')
h=re.sub(r'<script src="(js/\w+\.js)"></script>',lambda m:'<script>\n'+esc(open(m[1]).read())+'</script>',h); assert 'src="js' not in h
open(out,'w').write(h)
