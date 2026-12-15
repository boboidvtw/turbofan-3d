import numpy as np, wave
rng=np.random.default_rng(462)
sr=48000; duration=76; N=sr*duration
t=np.arange(N)/sr;pi=np.pi
def shape(a,b):
 q=np.clip((t-a)/(b-a),0,1)
 return q*q*(3-2*q)
def curve(nodes):return np.interp(t,*zip(*nodes))
def fnoise(cutoff):
 n=int(N*cutoff/sr)+1
 return np.interp(t*cutoff,np.arange(n+1),rng.standard_normal(n+1))
def mono_wave(freq):
 return np.cos(2*pi/sr*np.cumsum(freq))
drive=curve([(0,.26),(3,.68),(6,.68),(9,.44),(11,.4),(13,.62),(15,.77),(19,.53),(25,.47),(32,.41),(38,.32),(40,.45),(44,.65),(54,.52),(58,.71),(60,.49),(66,.76),(69,.43),(72,.52),(75,.74),(76,.46)])
speed=1+.25*shape(.1,4)-.09*shape(6,10)+.20*shape(11.6,16)-.22*shape(16,22)+.09*shape(25,29)-.11*shape(34,37)+.17*shape(39,43)-.08*shape(47,52)+.16*shape(55,59)-.12*shape(62,68)+.19*shape(69,75)
hum=mono_wave(44.4*speed)*.42+mono_wave(88.8*speed)*.18+mono_wave(168.4*speed)*.052+mono_wave(331*speed)*.04+mono_wave(685*speed)*.02
shared=(.32*fnoise(223)+.165*fnoise(750)+.084*fnoise(2210)+.029*fnoise(7100)+hum)*drive
L=[]
for sign in [-1,1]:
 wind=fnoise(1030)*.18+fnoise(6000)*.057+fnoise(184)*.20
 whoosh=0
 for a,b in [(2.95,1.04),(7.4,.93),(14.7,2.08),(19.6,.77),(28.3,1.14),(31.2,.8),(39.65,.94),(43.7,1.33),(50.8,1.12),(58,1.05),(61.9,1.8),(70.2,1.13),(73.97,1)]:
  whoosh+=np.exp(-((t-a-sign*.16)/b)**2)
 y=shared+wind*(.47*drive+.58*whoosh)+.089*fnoise(90)*drive
 for i,start in enumerate([.1,6.1,12.1,18.1,24.1,30.1,36.1,42.1,48.1,55.1,60.1,68.1,71.5]):
  base=[55,55,65.406,73.416,55,55,43.654,49,55,65.406,73.416,55,55][i]
  idx=slice(int(start*sr),min(N,int((start+9)*sr)))
  q=t[idx]-start
  y[idx]+=.27*np.sin(2*pi*(base*q+3.43*(1-np.exp(-14*q))))*np.exp(-3.9*q)*np.clip(q*28,0,1)
  for mult,gain in [(2,.11),(3,.074),(4,.034),(6,.019),(8,.012)]:
   y[idx]+=gain*np.sin(2*pi*base*mult*q*(1+.00078*sign))*np.exp(-q*.48)*np.clip(q*(2.2+mult*.49),0,1)
 L.append(y)
z=np.array(L).T;z*=np.expand_dims(shape(0,.62)*(1-shape(74.6,76)),1)
z=np.tanh(z*.39); print('peak dB',20*np.log10(abs(z).max()),'RMS dB',10*np.log10((z*z).mean()))
with wave.open('sound.wav','wb') as f:
 f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes((z*32767).astype('<i2').tobytes())
