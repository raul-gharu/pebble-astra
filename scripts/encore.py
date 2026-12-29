"""Render the original Sound masters from a private input directory.
Run at repo root with NumPy, SciPy and FFmpeg (libmp3lame)."""
from pathlib import Path
from subprocess import run
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

tracks = [("title",120,16),("tour0",148,28),("tour1",120,24),
          ("tour2",132,28),("tour3",164,32),("tour4",140,28),("tour5",152,32)]
for name,bpm,bars in tracks:
    rate, data = wavfile.read(Path(sys.argv[1])/(name+".wav"))
    assert rate==48000 and data.shape[1]==2
    x = data.astype(float)/32768
    n = round(240*bars*rate/bpm)
    song = x[:n].copy()
    # Fold the remaining reverb across the first downbeat in tempo.
    overlap = min(len(x)-n,round(rate*30/bpm))
    if overlap:
        angle = np.linspace(0,np.pi/2,overlap)[:,None]
        song[:overlap] = x[n:n+overlap]*np.cos(angle)+song[:overlap]*np.sin(angle)
    else:
        fade = np.linspace(0,1,288)[:,None]
        song[:288]*=fade
        song[-288:]*=1-fade
    song *= .148 / np.sqrt(np.mean(song**2))
    song = .86*np.tanh(song/.86)
    out = Path("public/assets/music")
    if name=="title":
        stereo = resample_poly(song,2,3,axis=0)
        wavfile.write(out/"title.wav",32000,(np.clip(stereo,-.88,.88)*32767).astype("<i2"))
    else:
        run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar","48000","-ac","2",
             "-i","-","-codec:a","libmp3lame","-b:a","160k",str(out/(name+".mp3"))],
            input=(song*32767).astype("<i2").tobytes(),check=True)
