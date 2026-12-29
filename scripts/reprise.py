"""Rearrange Pebble's six published Sound masters. Run at project root with
Python, NumPy, SciPy and FFmpeg. No network, samples or external music."""
from pathlib import Path
from subprocess import check_output, run
import numpy as np
from scipy import signal

ROOT = Path("public/assets/music")
SR = 48000
# BPM, pitch lift in semitones, source bars, four-bar phrases in play order,
# break, drum grid in 16ths, bass syncopation. Each entry is a separate chart.
charts = [
    (148, 1, 28, [0,1,4,5,2,3,1,6], 4, [0,3,6,8,11,14], [0,3,7,10,14]),
    (120, 0, 24, [0,2,3,0,4,1,5], 3, [0,6,10,13], [0,6,9,14]),
    (132, 1, 28, [0,1,5,3,4,2,6], 2, [0,4,8,12], [2,6,10,14]),
    (164, 1, 32, [0,3,2,1,4,6,5,7], 4, [0,2,7,9,10,14], [0,3,6,8,11,15]),
    (140, 2, 28, [0,2,3,1,4,5,2,6], 3, [0,3,5,8,11,13], [0,3,5,8,12]),
    (152, 0, 32, [0,1,4,5,2,3,6,7], 2, [0,3,6,8,11,14], [0,3,6,8,11,14]),
]

def filt(x, hz, kind):
    sos = signal.butter(3,hz,kind,fs=SR,output="sos")
    return signal.sosfiltfilt(sos, np.pad(x,((6000,6000),(0,0)),mode="wrap"),axis=0)[6000:-6000]

def arrange(i):
    bpm,lift,bars,order,drop,kicks,bass=charts[i]
    raw=check_output(["ffmpeg","-loglevel","error","-i",str(ROOT/f"tour{i}.mp3"),
                      "-f","f32le","-ac","2","-ar",str(SR),"-"])
    x=np.frombuffer(raw,"<f4").reshape(-1,2).astype(float)
    beat=SR*60/bpm
    assert abs(len(x)-beat*4*bars)<100
    size=round(len(order)*16*beat)
    samples=np.arange(size)
    phrase=samples/(beat*16)
    # Club cuts retain the horn/flute calls. Crossfade pre-roll before each
    # downbeat so the next attack isn't softened. Blend circularly at the seam.
    y=np.zeros((size,2))
    for n,src in enumerate(order):
        a,b=round(n*16*beat),round((n+1)*16*beat)
        overlap=round(beat*.10)
        idx=np.arange(-overlap,b-a)
        take=x[(idx+round(src*16*beat))%len(x)]
        t=np.linspace(0,np.pi/2,overlap)[:,None]
        take[:overlap]*=np.sin(t)
        take[-overlap:]*=np.cos(t)
        y[(idx+a)%size]+=take
    sub=filt(y,136,"low")
    air=filt(y,2700,"high")
    # Dub/half-time interlude. Pull out the original bass and introduce
    # a stereo answer from a dotted delay on the upper register.
    cut=np.clip(np.minimum(phrase-drop,drop+1-phrase)*18,0,1)[:,None]
    middle=y-sub-air
    mix=y-(.31+.58*cut)*sub-(.05+.75*cut)*air
    mix+=np.roll(middle[:,::-1],round(beat*[.75,1.5,.75,.375,.5,.75][i]),axis=0)*(.061+.245*cut)
    mix+=.17*cut*np.roll(air,round(beat*2.25),axis=0)
    rng=np.random.default_rng(7080+i)
    kit=np.zeros_like(mix)
    def place(pos,clip,level,pan=0):
        k=round(pos*beat/4)
        idx=(np.arange(len(clip))+k)%size
        kit[idx]+=level*clip[:,None]*np.array([1-pan,1+pan])
    time=lambda dur:np.arange(round(SR*dur))/SR
    t=time(.32)
    foot=np.sin(2*np.pi*(51*t+2.65*(1-np.exp(-64*t))))*np.exp(-16*t)
    t=time(.26)
    noise=rng.standard_normal(len(t))
    fizz=signal.sosfilt(signal.butter(3,7300,'high',fs=SR,output='sos'),noise)
    clap=(noise*.34+np.sin(2*np.pi*(190*t+0.8*(1-np.exp(-28*t))))*.67)*np.exp(-23*t)
    rim=(np.sin(2*np.pi*(780+70*i)*t)+.4*np.sin(2*np.pi*1250*t))*np.exp(-44*t)
    for bar in range(len(order)*4):
        b=bar*16
        br=bar//4==drop
        fill=bar%4==3
        for j in ([0,10] if br else kicks):
            place(b+j,foot,.19 if j%4==0 else .115)
        for j in ([8] if br or i==4 else [4,12]):
            place(b+j,clap,.105 if i!=1 else .053)
        for j in range(2,16,4 if br else 2):
            place(b+j,fizz*np.exp(-(23 if j==14 else 74)*t),.045 if j%4 else .023,.35*(-1)**(j//2))
        for j in [[7,13],[0,3,7,10,14],[3,11],[6,9,15],[0,3,8,11],[0,6,12]][i]:
            place(b+j,rim,.069 if i in (1,4) else .035,.29*(-1)**bar)
        if fill:
            for j in [12,13.5,14,15]:
                place(b+j,clap,.055+.018*(j-12),(j-14)*.28)
        # Track the local electric bass in each half beat, then re-articulate
        # its pitch with a separate envelope. Skip non-tonal drum transients.
        for j in bass:
            if br and j%3: continue
            at=round((b+j)*beat/4)
            v=sub[(at+np.arange(-1600,8800))%size].mean(axis=1)
            spectrum=abs(np.fft.rfft(v*np.hanning(len(v)),n=SR))
            f=np.argmax(spectrum[39:136])+39
            if spectrum[f]<75: continue
            hz=440*2**(round(12*np.log2(f/440))/12)
            u=time(.34)
            phase=2*np.pi*hz*u
            note=(np.sin(phase)+.34*np.sin(2*phase)+.18*np.sin(3*phase))*np.minimum(1,260*u)*np.exp(-13*u)
            place(b+j,note,.085 if not br else .13)
            # Different doubled registers and attacks in the six ports.
            ratio=[8,8,4,8,2,4][i]
            a=phase*ratio
            bell=[.22,.84,.32,.17,.12,.55][i]
            lead=np.sin(a+bell*np.sin(2*a)*np.exp(-19*u))+.28*np.sin(2*a)
            if i==4: lead=np.tanh(2.7*lead)
            if i==5: lead+=.26*np.sin(1.5*a)
            motif=lead*np.minimum(1,480*u)*np.exp(-[16,11,18,13,10,12][i]*u)
            if j or br:
                place(b+j,motif,.068 if br else .037,(-1)**bar*.33)
                place(b+j+3,motif,.016,(-1)**(bar+1)*.53)
    mix+=kit
    if lift:
        length=round(size/2**(lift/12))
        mix=signal.resample(mix,length,axis=0)
    # Match the preceding act's programme energy. Preserve transient headroom.
    rms=lambda z:np.sqrt(np.mean(z*z))
    mix=.94*np.tanh(mix*rms(x)/rms(mix)/.94)
    mix*=rms(x)/rms(mix)
    dst=ROOT/f"reprise{i}.mp3"
    run(["ffmpeg","-y","-loglevel","error","-f","f32le","-ar",str(SR),"-ac","2","-i","-",
         "-c:a","libmp3lame","-b:a","192k",str(dst)],input=mix.astype("<f4").tobytes(),check=True)
    print(dst, len(mix)/SR, round(bpm*2**(lift/12),2),rms(x),rms(mix),abs(mix).max(),flush=True)

if __name__=="__main__":
    for world in range(6): arrange(world)
