import re,sys,os,shutil
D=sys.argv[1]; O=D+'/out'
sr=open(D+'/showroom.sec.html').read(); kf=open(D+'/konfig.sec.html').read()
def fix(s):
    s=s.replace('data-planner="/pages/showroom"','data-planner="showroom.html"')
    s=s.replace("'/pages/showroom","'showroom.html").replace('"/pages/showroom','"showroom.html')
    s=re.sub(r'(src|href)="//lunaceram\.com',r'\1="https://lunaceram.com',s)
    s=s.replace('data-src="//lunaceram.com','data-src="https://lunaceram.com').replace('data-punkte="//lunaceram.com','data-punkte="https://lunaceram.com')
    s=re.sub(r'(?<![:a-z])//lunaceram\.com','https://lunaceram.com',s)
    s=s.replace("F = '/cdn/shop/files/'","F = 'https://lunaceram.com/cdn/shop/files/'")
    s=s.replace('src="/cdn/','src="https://lunaceram.com/cdn/').replace('srcset="/cdn/','srcset="https://lunaceram.com/cdn/')
    return s
SHIM=open(D+'/../shim.js').read()
FIX=open(D+'/../fix.css').read()
def page(fn,title,desc,body):
    h=f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title}</title><meta name="description" content="{desc}"><meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="Unik Fliesen"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="https://www.fliesenleger-rheine.de/{fn}"><meta property="og:image" content="https://static.wixstatic.com/media/543b71_6c2e65ee79ec453894923487623c8b77~mv2.jpg/v1/fill/w_1200,h_1200,al_c,q_85/unik-fliesen.jpg"><link rel="canonical" href="https://www.fliesenleger-rheine.de/{fn}"><link rel="icon" type="image/jpeg" href="https://static.wixstatic.com/media/543b71_6c2e65ee79ec453894923487623c8b77~mv2.jpg/v1/fill/w_96,h_96,al_c,q_85/icon.jpg"><link rel="preconnect" href="https://lunaceram.com"><link rel="stylesheet" href="s.css"><link rel="stylesheet" href="lc.css"><style>{FIX}</style><script>{SHIM}</script><script src="a.js" defer></script></head><body><main id="m"><div class="lc-ext">{body}</div></main></body></html>'''
    open(O+'/'+fn,'w').write(h); print(fn,len(h)//1024,'KB')
page('showroom.html','Showroom: Fliesen in echten Räumen ansehen | Unik Fliesen Rheine','Über 1.000 Raumbilder mit Fliesen aus Spanien und Italien. Fliese anklicken, Details sehen und direkt im Bad-Konfigurator ausprobieren.',fix(sr)+fix(kf))
page('bad-konfigurator.html','Bad-Konfigurator: Bad online planen | Unik Fliesen Rheine','Raummaße, Fliesen und Ausstattung wählen, unverbindliche Kostenschätzung sehen und als Anfrage per WhatsApp oder E-Mail senden.',fix(kf))
shutil.copy(D+'/lc.css',O+'/lc.css'); shutil.copy(D+'/lc-produkte.min.json',O+'/lc-produkte.json'); shutil.copy(D+'/s.css',O+'/s.css')
