import re,sys
T,S,BASE=sys.argv[1],sys.argv[2],sys.argv[3]
shim=open(S+'/shim.js').read().replace("'lc-produkte.json'","LCB+'lc-produkte.json'")
fix=open(S+'/fix.css').read()
def body(fn):
    h=open(T+'/'+fn).read()
    return h[h.index('<div class="lc-ext">')+len('<div class="lc-ext">'):h.rindex('</div></main>')], h[:h.index('<link rel="stylesheet" href="lc.css">')]
LOAD="""<script>(function(){var c=document.getElementById('lcx');fetch(LCB+'%s').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){c.innerHTML=t;Array.prototype.forEach.call(c.querySelectorAll('script'),function(o){if(o.type&&o.type!='text/javascript'&&o.type!='module')return;var n=document.createElement('script');n.textContent=o.textContent;o.parentNode.replaceChild(n,o)})}).catch(function(){c.innerHTML='<p style="padding:40px">Der Showroom konnte gerade nicht geladen werden. Bitte Seite neu laden oder <a href="kontakt.html">Kontakt aufnehmen</a>.</p>'})})();</script>"""
for fn,frag in [('showroom.html','sr-body.html'),('bad-konfigurator.html','kf-body.html')]:
    b,head=body(fn)
    open(T+'/'+frag,'w').write(b)
    head=head.replace('<style>'+fix+'</style>','').replace('<script>'+open(S+'/shim.js').read()+'</script>','')
    page=head+'<script>var LCB="'+BASE+'";</script><link rel="stylesheet" href="'+BASE+'lc.css"><style>'+fix+'</style><script>'+shim+'</script><script src="a.js" defer></script></head><body><main id="m"><div class="lc-ext" id="lcx" style="min-height:80vh"></div></main>'+LOAD%frag+'</body></html>'
    page=page.replace('<script src="a.js" defer></script><script>var','<script>var',1) if page.count('a.js')>1 else page
    open(S+'/live/out/'+fn.replace('.html','.loader.html'),'w').write(page); print(fn,len(page))
