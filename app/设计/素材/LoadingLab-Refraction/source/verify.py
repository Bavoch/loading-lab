from pathlib import Path
import subprocess as sp, sys, json, itertools
import numpy as np
from scipy.signal import correlate
from scipy.io import wavfile

root=Path(__file__).resolve().parent
video=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'Loading-Lab-Refraction.mp4'
def probe(field):
    return json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',field,'-of','json',str(video)]))
frames=probe('frame=pts_time')
pts=np.array([float(frame['pts_time']) for frame in frames['frames']])
assert len(pts)==2400 and abs(pts-np.arange(len(pts))/60).max()<.00001
print(len(pts),'frames at 60 fps')
def decode(*args):
    return sp.check_output(['ffmpeg','-v','error','-xerror','-i',str(video),*args,'-'])
luma=np.frombuffer(decode('-vf','scale=256:144:flags=area,format=gray','-an','-f','rawvideo'),dtype='uint8').reshape(-1,144,256)
assert len(luma)==2400
diff=np.array([0.]+[abs(x.astype(float)-y).mean() for x,y in zip(luma[1:],luma)])
stdev=np.std(luma,axis=(1,2))
print('weak detail', (np.where(stdev<5)[0]/60).round(3))
print('consecutive low-motion frames',[(round(i/60,3),len(seg)) for b,g in itertools.groupby(enumerate(diff),lambda v:v[1]<.08) if b and len(seg:=list(g))>5 for i,_ in seg[:1]])
peaks=np.argsort(diff)[-14:][::-1]
print('strongest transitions',list(zip((peaks/60).round(3),diff[peaks].round(2))))
print('2s boundaries',list(zip(range(2,40,2),diff[120::120].round(2))))
samplerate,reference=wavfile.read(root/'audio/refraction.wav')
x=reference.mean(1).astype(float)
audio=np.frombuffer(decode('-vn','-ac','1','-ar','48000','-f','f32le'),dtype='<f4')
for i in [0,4,8,12,16,20,24,28,32,36]:
    begin=i*samplerate
    clip=slice(begin,begin+samplerate*3)
    cc=correlate(audio[clip],x[clip],mode='full',method='fft')
    lag=cc.argmax()-len(x[clip])+1
    print('%02ds audio offset %d samples'%(i,lag))
    assert abs(lag)<120

# 对齐主要的硬切和音乐起音，连续推拉只做帧间变化检查。
spec=abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,960)[::96]*np.hanning(960),axis=1))
flux=np.maximum(np.diff(np.log1p(spec[:,4:330]/1800),axis=0),0).sum(axis=1)
for t in [4,6,8,10,12,14,16,20,24,27,30,32,34.5,35,35.5]:
    index=round(t*500)
    nearest=(np.argmax(flux[index-25:index+15])+index-25)*.002+.010
    print('Cut %4.1f  visual change %6.2f   onset %5.3f   delta %+5.1f ms'%(t,diff[round(t*60)],nearest,1000*(t-nearest)))
