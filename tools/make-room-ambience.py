"""Generate original non-musical room ambience (optional: numpy and ffmpeg).
All prebuilt audio files are included; not needed to run or build the game.
"""
from pathlib import Path
import numpy as np
import subprocess, wave, tempfile
R=22050; T=18; N=R*T
rng=np.random.default_rng(20201229)
freq=np.fft.rfftfreq(N,1/R)
def noise(low,high):
    spectrum=np.fft.rfft(rng.normal(size=N))
    mask=(1-np.exp(-(freq/low)**4))*np.exp(-(freq/high)**4)
    signal=np.fft.irfft(spectrum*mask,n=N)
    return signal/(signal.std()+1e-10)
def pulse(buf,start,duration,f0,f1,amp,kind="tone"):
    t=np.arange(int(R*duration))/R
    env=np.sin(np.pi*t/duration)**2
    if kind=="tone":
        sig=np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/(2*duration)))*env
    else:
        sig=noise(f0,f1)[:len(t)]*env
    idx=(int(start*R)+np.arange(len(t)))%N
    buf[idx]+=amp*sig
t=np.arange(N)/R
wind=noise(75,450)*(0.65+0.2*np.sin(t*np.pi*2/T)+.15*np.cos(t*np.pi*6/T))
yard=.05*wind+.016*noise(700,3000)
for start in [1.4,1.8,5.2,5.6,10.4,10.75,11.1,15.2]:
    pulse(yard,start,.15,2350+rng.uniform(-350,350),3300,.045)
garden=.023*wind+.016*noise(1250,3500)
for start in [0.8,2.4,4.7,7.3,8.2,12.5,15.4,17.1]:
    pulse(garden,start,.11,1600,440,.075)
    pulse(garden,start+.025,.18,450,1500,.018,"noise")
village=.036*wind+.030*noise(200,850)*(0.7+.3*np.sin(t*2*np.pi/T*3))
for start in [1.1,2.8,4.2,6,9,10.1,12.6,14.4,16.3]:
    pulse(village,start,.45,240,900,.032,"noise")
    pulse(village,start+.12,.10,100,650,.041,"noise")
warehouse=.021*noise(45,180)+.009*noise(350,1000)
for start in [3.1,7.6,14.4]:
    pulse(warehouse,start,.55,110,220,.020)
    pulse(warehouse,start+.12,.38,120,670,.026,"noise")
dest=Path(__file__).resolve().parents[1]/"dist/assets"
for name,sig in [("courtyard",yard),("garden",garden),("village",village),("warehouse",warehouse)]:
    # Periodic components and wrapped sound events provide clean loop boundaries.
    sig=np.clip(sig,-.55,.55)
    with tempfile.TemporaryDirectory() as d:
        f=Path(d)/"room.wav"
        with wave.open(str(f),"wb") as w:
            w.setparams((1,2,R,N,"NONE","not compressed"))
            w.writeframes((sig*32767).astype('<i2').tobytes())
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(f),"-codec:a","libmp3lame","-b:a","48k",str(dest/(name+"-ambience.mp3"))],check=True)
