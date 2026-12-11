import numpy as np, wave
SR=44100; BPM=80; beat=60/BPM; bar=4*beat
rng=np.random.default_rng(7)
def midi(n): return 440*2**((n-69)/12)
# progression: Fmaj9 | Em7 | Dm9 | Cmaj7/G  (A-section) ; Bbmaj7 | Am7 | Gm9 | C7sus (B-section)
A=[[53,57,60,64,67],[52,55,59,62,64],[50,53,57,60,64],[48,52,55,59,62]]
B=[[46,50,53,57,60],[45,48,52,55,59],[43,46,50,53,57],[48,53,55,58,62]]
form=A+A+B+A+A+B+A+A  # 32 bars
bass=[41,40,38,43, 41,40,38,43, 46,45,43,48, 41,40,38,43, 41,40,38,43, 46,45,43,48, 41,40,38,43, 41,40,38,36]
N=int(len(form)*bar*SR)+SR*4
L=np.zeros(N); R=np.zeros(N)
def env(n,a,d,s,r,total):
    e=np.ones(total)
    ai=int(a*SR); di=int(d*SR); ri=int(r*SR)
    e[:ai]=np.linspace(0,1,ai,endpoint=False) if ai>0 else e[:0]
    e[ai:ai+di]=np.linspace(1,s,len(e[ai:ai+di]))
    e[ai+di:]=s
    if ri>0: e[-ri:]*=np.linspace(1,0,ri)
    return e
def add(sig,start,pan=0.5,g=1.0):
    i=int(start*SR); j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*np.sqrt(1-pan); R[i:j]+=s*np.sqrt(pan)
def epiano(f,dur,vel):
    n=int(dur*SR); t=np.arange(n)/SR
    I=2.2*vel*np.exp(-t*3.0)
    mod=np.sin(2*np.pi*f*14*t)*0.25*np.exp(-t*25)  # tine click
    s=np.sin(2*np.pi*f*t+I*np.sin(2*np.pi*f*t))+mod
    s+=0.25*np.sin(2*np.pi*2*f*t)*np.exp(-t*2)
    trem=1+0.18*np.sin(2*np.pi*4.2*t)
    e=np.exp(-t*1.1)*(1-np.exp(-t*400))
    rel=int(0.25*SR); e[-rel:]*=np.linspace(1,0,rel)
    return s*e*trem*vel
def pad(freqs,dur):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for f in freqs:
        for det in (-0.12,0.0,0.13):
            ff=f*2**(det/12)
            ph=rng.uniform(0,2*np.pi)
            # soft saw approx (few harmonics)
            for h in range(1,6): s+=np.sin(2*np.pi*ff*h*t+ph*h)/(h**1.6)
    e=env(n,1.2,0.5,0.85,1.2,n)
    return s*e/ (len(freqs)*3)
def bassnote(f,dur):
    n=int(dur*SR); t=np.arange(n)/SR
    s=np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t)*np.exp(-t*4)
    e=(1-np.exp(-t*200))*np.exp(-t*0.9); rel=int(0.08*SR); e[-rel:]*=np.linspace(1,0,rel)
    return s*e
def kick():
    n=int(0.35*SR); t=np.arange(n)/SR
    f=45+70*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*9)
def hat(open_=False):
    n=int((0.18 if open_ else 0.06)*SR); t=np.arange(n)/SR
    s=rng.standard_normal(n); s=np.diff(np.concatenate([[0],s]))  # highpass-ish
    return s*np.exp(-t*(18 if open_ else 60))*0.5
def rim():
    n=int(0.12*SR); t=np.arange(n)/SR
    s=0.6*np.sin(2*np.pi*820*t)+0.4*rng.standard_normal(n)*np.exp(-t*80)
    return s*np.exp(-t*35)
nbars=len(form)
for b,ch in enumerate(form):
    t0=b*bar
    freqs=[midi(n) for n in ch]
    add(pad([midi(n+12) for n in ch[1:4]],bar+0.6),t0,0.5,0.10)
    # e-piano comping: syncopated rhythm
    pattern=[(0,1.0,0.9),(1.5,0.5,0.6),(2.5,1.0,0.75),(3.5,0.5,0.5)] if b%2==0 else [(0,1.5,0.85),(2.0,0.5,0.55),(3.0,1.0,0.7)]
    for pos,ln,v in pattern:
        v*=rng.uniform(0.9,1.05)
        for k,f in enumerate(freqs[1:]):
            add(epiano(f,ln*beat+0.6,v),t0+pos*beat+k*0.012,0.35+0.1*k,0.11)
    # bass
    bf=midi(bass[b])
    intro = b<2
    if not intro:
        add(bassnote(bf,1.4*beat),t0,0.5,0.32)
        add(bassnote(bf,0.5*beat),t0+1.5*beat,0.5,0.22)
        add(bassnote(bf*1.5,0.9*beat),t0+2.5*beat,0.5,0.22)
        add(bassnote(bf,0.5*beat),t0+3.5*beat,0.5,0.18)
    # drums (from bar 4, drop out bars 28-29 for breath)
    if 4<=b<nbars-1 and b not in (28,):
        add(kick(),t0,0.5,0.55); add(kick(),t0+2.5*beat,0.5,0.4)
        add(rim(),t0+1*beat,0.55,0.12); add(rim(),t0+3*beat,0.55,0.12)
        for i in range(8):
            add(hat(i==7),t0+i*beat/2+(0.03 if i%2 else 0),0.65,0.045*(1.0 if i%2==0 else 0.7))
    # little melody in B sections
    if form[b] in B and b>=8:
        mel=[ch[4]+12,ch[3]+12,ch[4]+12+2,ch[2]+12]
        for i,n in enumerate(mel):
            add(epiano(midi(n),0.9*beat+0.5,0.6),t0+(i*0.9+0.5)*beat,0.6,0.07)
# final chord
end=nbars*bar
add(pad([midi(n+12) for n in A[0][1:4]],3.5),end,0.5,0.12)
for k,n in enumerate(A[0][1:]): add(epiano(midi(n),3.2,0.7),end+k*0.03,0.4+0.1*k,0.11)
st=np.stack([L,R],1)
st/=np.max(np.abs(st))*1.12
st=st[:int((end+3.6)*SR)]
fade=int(2.5*SR); st[-fade:]*=np.linspace(1,0,fade)[:,None]
w=wave.open('raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype('<i2').tobytes()); w.close()
print('sec',len(st)/SR)
